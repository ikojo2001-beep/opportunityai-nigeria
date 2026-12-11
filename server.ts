import crypto from "crypto";
import express, { NextFunction, Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import {
  testLlamaConnection,
  LLAMA_MODEL,
} from "./lib/ai/providers/llamaProvider.js";
import {
  testGeminiConnection,
  PRIMARY_GEMINI_MODEL,
  FALLBACK_GEMINI_MODELS,
} from "./lib/ai/providers/geminiProvider.js";
import {
  getConfiguredActiveProvider,
  isGeminiKeyConfigured,
  isLlamaKeyConfigured,
  routeAnalysis,
  routeChat,
} from "./lib/ai/aiRouter.js";
import { sanitizeSecretText } from "./lib/ai/jsonUtils.js";
import {
  AnalyzeRequestSchema,
  ChatRequestSchema,
  formatZodError,
} from "./lib/validation/schemas.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const serverStartTime = Date.now();
const MAX_BODY_BYTES = 512 * 1024;

app.set("trust proxy", 1);

export const ACTIVE_PROVIDER = getConfiguredActiveProvider();
export const PRIMARY_LLAMA_MODEL = LLAMA_MODEL;
export { PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODELS };

function isProductionEnv(): boolean {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1" ||
    Boolean(process.env.VERCEL_ENV)
  );
}

interface ServerLog {
  id: string;
  timestamp: string;
  endpoint: string;
  method: string;
  statusCode: number;
  durationMs: number;
  status: "success" | "error";
  message?: string;
  providerAttempted?: string;
  providerSucceeded?: string;
  modelAttempted?: string;
  modelSucceeded?: string;
}

const apiLogs: ServerLog[] = [];
let totalAnalysesRun = 0;
let lastAnalysisTimestamp: string | undefined;
let lastSuccessfulProvider: string =
  ACTIVE_PROVIDER === "gemini" ? "Google Gemini" : "Meta Llama (Groq)";
let lastSuccessfulModel: string =
  ACTIVE_PROVIDER === "gemini" ? PRIMARY_GEMINI_MODEL : PRIMARY_LLAMA_MODEL;
let lastAnalysisStatus: string =
  ACTIVE_PROVIDER === "gemini"
    ? `Google Gemini (${PRIMARY_GEMINI_MODEL}) Engine Initialized`
    : `Meta Llama 3.3 70B (${PRIMARY_LLAMA_MODEL}) Engine Initialized`;

function recordLog(entry: Omit<ServerLog, "id" | "timestamp">) {
  const log: ServerLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry,
    message: entry.message ? sanitizeSecretText(entry.message) : undefined,
  };
  apiLogs.unshift(log);
  if (apiLogs.length > 60) {
    apiLogs.pop();
  }
}

// Baseline security headers (preserve iframe embed compatibility for Preview)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Pre-check Content-Length and handle pre-parsed serverless bodies safely
app.use((req: Request, res: Response, next: NextFunction) => {
  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return res.status(413).setHeader("Content-Type", "application/json").json({
      error: "Request payload exceeds the 512kb server limit.",
      status: "error",
    });
  }
  if (req.body !== undefined && !(req as any)._body) {
    (req as any)._body = true;
  }
  next();
});

// Tight body size limit for JSON/form payloads
app.use(express.json({ limit: "512kb" }));
app.use(express.urlencoded({ extended: true, limit: "512kb" }));

// Production-safe CORS middleware for /api/* routes
function getStaticAllowedOrigins(): Set<string> {
  const allowed = new Set<string>([
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
  ]);

  const envCandidates = [
    process.env.APP_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : []),
  ];

  for (const candidate of envCandidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    try {
      allowed.add(new URL(trimmed).origin);
    } catch {
      // Ignore malformed env origin entries
    }
  }
  return allowed;
}

const staticAllowedOrigins = getStaticAllowedOrigins();

function isOriginAllowed(origin: string, req: Request): boolean {
  let normalizedOrigin: string;
  try {
    normalizedOrigin = new URL(origin).origin;
  } catch {
    return false;
  }

  if (staticAllowedOrigins.has(normalizedOrigin)) {
    return true;
  }

  // Allow exact same-origin requests behind reverse proxy / preview / Vercel host
  const forwardedHost = (req.get("x-forwarded-host") || req.get("host") || "").trim();
  if (forwardedHost) {
    const allowedProto = (req.get("x-forwarded-proto") || req.protocol || "https")
      .split(",")[0]
      .trim();
    const expectedSameOrigin = `${allowedProto}://${forwardedHost}`;
    if (normalizedOrigin === expectedSameOrigin) {
      return true;
    }
    if (
      normalizedOrigin === `https://${forwardedHost}` ||
      normalizedOrigin === `http://${forwardedHost}`
    ) {
      return true;
    }
  }

  return false;
}

app.use("/api", (req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Vary", "Origin");
  const origin = req.get("origin");

  if (origin) {
    if (!isOriginAllowed(origin, req)) {
      return res.status(403).json({ error: "Origin not allowed by CORS policy." });
    }

    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, X-Diagnostics-Token"
    );
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  next();
});

// Protect or disable sensitive diagnostic and provider-test endpoints in production
function verifyDiagnosticsToken(req: Request): boolean {
  const expected = process.env.DIAGNOSTICS_ACCESS_TOKEN?.trim();
  if (!expected) return false;

  const authHeader = req.get("authorization") || "";
  const bearer = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const headerToken = (req.get("x-diagnostics-token") || "").trim();
  const candidate = bearer || headerToken;
  if (!candidate) return false;

  const expectedBuf = Buffer.from(expected, "utf8");
  const candidateBuf = Buffer.from(candidate, "utf8");
  if (expectedBuf.length !== candidateBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, candidateBuf);
}

function requireDiagnosticsAccess(req: Request, res: Response, next: NextFunction) {
  if (!isProductionEnv()) {
    return next();
  }

  if (!process.env.DIAGNOSTICS_ACCESS_TOKEN?.trim()) {
    return res.status(403).json({
      error: "Diagnostics and provider test endpoints are disabled in production.",
    });
  }

  if (!verifyDiagnosticsToken(req)) {
    return res.status(401).json({
      error: "Unauthorized. Valid diagnostics credentials are required.",
    });
  }

  return next();
}

// Simple sliding-window in-memory rate limiter for expensive AI endpoints
function createAiRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  endpointLabel: string;
}) {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";

    if (hits.size > 1000) {
      for (const [key, timestamps] of hits.entries()) {
        const active = timestamps.filter((ts) => ts > cutoff);
        if (active.length === 0) {
          hits.delete(key);
        } else {
          hits.set(key, active);
        }
      }
    }

    const existing = (hits.get(clientIp) || []).filter((ts) => ts > cutoff);
    if (existing.length >= options.maxRequests) {
      const oldest = existing[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        error: `Rate limit exceeded for ${options.endpointLabel}. Please wait ${retryAfterSec}s before retrying.`,
        retryAfterSeconds: retryAfterSec,
      });
    }

    existing.push(now);
    hits.set(clientIp, existing);
    next();
  };
}

const analyzeRateLimiter = createAiRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: Number(process.env.RATE_LIMIT_ANALYZE_MAX) || 20,
  endpointLabel: "/api/analyze",
});

const chatRateLimiter = createAiRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: Number(process.env.RATE_LIMIT_CHAT_MAX) || 30,
  endpointLabel: "/api/analyze/chat",
});

const diagnosticAiRateLimiter = createAiRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: Number(process.env.RATE_LIMIT_DIAGNOSTICS_MAX) || 15,
  endpointLabel: "AI diagnostics",
});

// 1. Health check endpoint (minimal public surface in production)
app.get("/api/health", (_req: Request, res: Response) => {
  const start = Date.now();
  const currentActiveProvider = getConfiguredActiveProvider();

  if (isProductionEnv()) {
    res.json({
      status: "ok",
      app: "OpportunityAI Nigeria",
      activeProvider: currentActiveProvider,
      timestamp: new Date().toISOString(),
    });
    return;
  }

  const uptimeSeconds = Math.floor((Date.now() - serverStartTime) / 1000);
  const memUsage = process.memoryUsage();

  const responseData = {
    status: "ok",
    app: "OpportunityAI Nigeria",
    version: "1.2.0",
    activeProvider: currentActiveProvider,
    uptimeSeconds,
    port: PORT,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    memoryUsageMb: Math.round(memUsage.heapUsed / 1024 / 1024),
  };

  recordLog({
    endpoint: "/api/health",
    method: "GET",
    statusCode: 200,
    durationMs: Date.now() - start,
    status: "success",
    message: "Health check OK",
  });

  res.json(responseData);
});

// 2. Diagnostics endpoint (disabled or token-protected in production)
app.get("/api/diagnostics", requireDiagnosticsAccess, (_req: Request, res: Response) => {
  const start = Date.now();
  const hasLlamaKey = isLlamaKeyConfigured();
  const hasGeminiKey = isGeminiKeyConfigured();
  const currentActiveProvider = getConfiguredActiveProvider();

  if (isProductionEnv()) {
    res.json({
      status: hasLlamaKey || hasGeminiKey ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      environment: "production",
      activeProvider: currentActiveProvider,
      aiProviderName: currentActiveProvider === "gemini" ? "Google Gemini" : "Meta Llama",
      llamaModel: PRIMARY_LLAMA_MODEL,
      llamaConfigured: hasLlamaKey,
      geminiConfigured: hasGeminiKey,
      geminiModel: PRIMARY_GEMINI_MODEL,
      primaryModel:
        currentActiveProvider === "gemini" ? PRIMARY_GEMINI_MODEL : PRIMARY_LLAMA_MODEL,
      fallbackModels: FALLBACK_GEMINI_MODELS,
      lastSuccessfulProvider,
      lastSuccessfulModel,
      lastAnalysisTimestamp,
      totalAnalysesRun,
      recentApiLogs: [],
    });
    return;
  }

  const uptimeSeconds = Math.floor((Date.now() - serverStartTime) / 1000);
  const memUsage = process.memoryUsage();

  const diagnosticPayload = {
    status: hasLlamaKey ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    uptimeSeconds,
    environment: process.env.NODE_ENV || "development",
    port: PORT,
    activeProvider: currentActiveProvider,
    aiProviderName: currentActiveProvider === "gemini" ? "Google Gemini" : "Meta Llama",
    llamaModel: PRIMARY_LLAMA_MODEL,
    llamaConfigured: hasLlamaKey,
    llamaProviderHost: "Groq (https://api.groq.com/openai/v1)",
    geminiConfigured: hasGeminiKey,
    geminiModel: PRIMARY_GEMINI_MODEL,
    primaryModel:
      currentActiveProvider === "gemini" ? PRIMARY_GEMINI_MODEL : PRIMARY_LLAMA_MODEL,
    fallbackModels: FALLBACK_GEMINI_MODELS,
    lastSuccessfulProvider,
    lastSuccessfulModel,
    lastAnalysisStatus,
    serverNodeVersion: process.version,
    memoryUsageMb: Math.round(memUsage.heapUsed / 1024 / 1024),
    lastAnalysisTimestamp,
    totalAnalysesRun,
    recentApiLogs: apiLogs.slice(0, 30),
  };

  recordLog({
    endpoint: "/api/diagnostics",
    method: "GET",
    statusCode: 200,
    durationMs: Date.now() - start,
    status: "success",
    message: `Diagnostics: activeProvider=${currentActiveProvider}, llamaConfigured=${hasLlamaKey}, geminiConfigured=${hasGeminiKey}`,
  });

  res.json(diagnosticPayload);
});

// 3. Real Meta Llama live test endpoint (disabled or token-protected in production)
const handleTestLlamaRequest = async (req: Request, res: Response) => {
  const start = Date.now();
  console.log(
    `[OpportunityAI Server] ${req.method} /api/test-llama received. Initiating real request to Groq (${PRIMARY_LLAMA_MODEL})...`
  );

  res.setHeader("Content-Type", "application/json");

  try {
    if (!isLlamaKeyConfigured()) {
      const durationMs = Date.now() - start;
      console.warn(
        "[OpportunityAI Server] /api/test-llama failed: META_LLAMA_API_KEY is not configured."
      );
      recordLog({
        endpoint: "/api/test-llama",
        method: req.method,
        statusCode: 400,
        durationMs,
        status: "error",
        message: "Meta Llama test failed: META_LLAMA_API_KEY is not configured.",
        providerAttempted: "Meta Llama (Groq)",
        modelAttempted: PRIMARY_LLAMA_MODEL,
      });

      res.status(400).json({
        success: false,
        provider: "Meta Llama (Groq)",
        model: PRIMARY_LLAMA_MODEL,
        response: isProductionEnv()
          ? "Primary provider is not configured."
          : "META_LLAMA_API_KEY environment variable is missing or empty.",
        error: isProductionEnv()
          ? "Primary provider is not configured."
          : "META_LLAMA_API_KEY environment variable is missing or empty.",
        ...(isProductionEnv()
          ? {}
          : { hint: "Please set META_LLAMA_API_KEY in your server environment variables." }),
        latencyMs: durationMs,
      });
      return;
    }

    const testResult = await testLlamaConnection();
    const durationMs = Date.now() - start;

    lastSuccessfulProvider = "Meta Llama (Groq)";
    lastSuccessfulModel = PRIMARY_LLAMA_MODEL;
    lastAnalysisStatus = `Meta Llama live test successful (${testResult.latencyMs}ms)`;

    recordLog({
      endpoint: "/api/test-llama",
      method: req.method,
      statusCode: 200,
      durationMs,
      status: "success",
      message: `Meta Llama live test passed (${testResult.latencyMs}ms)`,
      providerAttempted: "Meta Llama (Groq)",
      providerSucceeded: "Meta Llama (Groq)",
      modelAttempted: PRIMARY_LLAMA_MODEL,
      modelSucceeded: PRIMARY_LLAMA_MODEL,
    });

    res.status(200).json({
      success: true,
      provider: "Meta Llama (Groq)",
      model: PRIMARY_LLAMA_MODEL,
      response: testResult.response,
      latencyMs: testResult.latencyMs,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    const durationMs = Date.now() - start;
    const errMsg = sanitizeSecretText(
      error?.message || "Failed to communicate with Meta Llama Groq API"
    );
    console.error(
      `[OpportunityAI Server] Groq request failed for ${PRIMARY_LLAMA_MODEL}: ${errMsg}`
    );

    const isModelNotFound =
      errMsg.includes("model_not_found") || errMsg.includes("does not exist");
    const hint = isModelNotFound
      ? "Your Groq API key is authenticated, but the associated Groq account/project does not currently have access to llama-3.3-70b-versatile. Please enable llama-3.3-70b-versatile access in your Groq Console or supply an API key with access."
      : "Verify your META_LLAMA_API_KEY in the server environment variables.";

    recordLog({
      endpoint: "/api/test-llama",
      method: req.method,
      statusCode: 502,
      durationMs,
      status: "error",
      message: `Meta Llama live test failed: ${errMsg}`,
      providerAttempted: "Meta Llama (Groq)",
      modelAttempted: PRIMARY_LLAMA_MODEL,
    });

    const publicErr = isProductionEnv()
      ? "Provider connection test failed."
      : errMsg;

    res.status(502).json({
      success: false,
      provider: "Meta Llama (Groq)",
      model: PRIMARY_LLAMA_MODEL,
      response: publicErr,
      error: publicErr,
      ...(isProductionEnv() ? {} : { hint }),
      latencyMs: durationMs,
    });
  }
};

app.all(
  "/api/test-llama",
  requireDiagnosticsAccess,
  diagnosticAiRateLimiter,
  handleTestLlamaRequest
);

// 4. Ping Gemini AI model (disabled or token-protected in production)
app.post(
  "/api/diagnostics/ping-gemini",
  requireDiagnosticsAccess,
  diagnosticAiRateLimiter,
  async (_req: Request, res: Response) => {
    const start = Date.now();
    try {
      const outcome = await testGeminiConnection();
      const durationMs = Date.now() - start;

      recordLog({
        endpoint: "/api/diagnostics/ping-gemini",
        method: "POST",
        statusCode: 200,
        durationMs,
        status: "success",
        message: `Gemini ping OK via ${outcome.model} in ${durationMs}ms`,
        providerAttempted: "Google Gemini",
        providerSucceeded: "Google Gemini",
        modelAttempted: PRIMARY_GEMINI_MODEL,
        modelSucceeded: outcome.model,
      });

      res.json({
        success: true,
        provider: "Google Gemini",
        model: outcome.model,
        latencyMs: durationMs,
        message: outcome.message,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      const durationMs = Date.now() - start;
      const errMsg = sanitizeSecretText(
        error?.message || "Failed to communicate with Gemini API"
      );

      recordLog({
        endpoint: "/api/diagnostics/ping-gemini",
        method: "POST",
        statusCode: 503,
        durationMs,
        status: "error",
        message: `Gemini ping failed: ${errMsg}`,
        providerAttempted: "Google Gemini",
        modelAttempted: PRIMARY_GEMINI_MODEL,
      });

      res.status(503).json({
        success: false,
        provider: "Google Gemini",
        model: PRIMARY_GEMINI_MODEL,
        error: isProductionEnv() ? "Gemini connection test failed." : errMsg,
        latencyMs: durationMs,
      });
    }
  }
);

// 5. Core Opportunity Analysis Endpoint (Validated with Zod, routed via aiRouter)
app.post("/api/analyze", analyzeRateLimiter, async (req: Request, res: Response) => {
  const start = Date.now();
  const parsedBody = AnalyzeRequestSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const durationMs = Date.now() - start;
    const details = formatZodError(parsedBody.error);
    recordLog({
      endpoint: "/api/analyze",
      method: "POST",
      statusCode: 400,
      durationMs,
      status: "error",
      message: `Validation error: ${details.map((d) => `${d.path}: ${d.message}`).join("; ")}`,
    });

    res.status(400).json({
      error: "Invalid request payload for opportunity analysis.",
      details,
    });
    return;
  }

  const {
    profile,
    opportunity,
    customPrompts,
    preferredProvider,
    allowGeminiFallback,
  } = parsedBody.data;
  const targetProvider = preferredProvider || getConfiguredActiveProvider();

  if (targetProvider === "llama" && !isLlamaKeyConfigured() && !allowGeminiFallback) {
    const durationMs = Date.now() - start;
    recordLog({
      endpoint: "/api/analyze",
      method: "POST",
      statusCode: 400,
      durationMs,
      status: "error",
      message: "META_LLAMA_API_KEY is not configured.",
      providerAttempted: "Meta Llama (Groq)",
      modelAttempted: PRIMARY_LLAMA_MODEL,
    });
    res.status(isProductionEnv() ? 503 : 400).json({
      error: isProductionEnv()
        ? "AI analysis service is temporarily unavailable."
        : "META_LLAMA_API_KEY is not configured in server environment variables.",
      provider: "Meta Llama (Groq)",
      model: PRIMARY_LLAMA_MODEL,
      ...(isProductionEnv()
        ? {}
        : {
            hint: "Please provide a valid META_LLAMA_API_KEY with access to llama-3.3-70b-versatile to run real server-side inference.",
          }),
    });
    return;
  }

  if (targetProvider === "gemini" && !isGeminiKeyConfigured()) {
    const durationMs = Date.now() - start;
    recordLog({
      endpoint: "/api/analyze",
      method: "POST",
      statusCode: 400,
      durationMs,
      status: "error",
      message: "GEMINI_API_KEY is not configured.",
      providerAttempted: "Google Gemini",
      modelAttempted: PRIMARY_GEMINI_MODEL,
    });
    res.status(isProductionEnv() ? 503 : 400).json({
      error: isProductionEnv()
        ? "AI analysis service is temporarily unavailable."
        : "GEMINI_API_KEY is not configured in server environment variables.",
      provider: "Google Gemini",
      model: PRIMARY_GEMINI_MODEL,
    });
    return;
  }

  try {
    const outcome = await routeAnalysis({
      profile,
      opportunity,
      customPrompts,
      preferredProvider,
      allowGeminiFallback,
    });

    const durationMs = Date.now() - start;
    totalAnalysesRun += 1;
    lastAnalysisTimestamp = new Date().toISOString();
    lastSuccessfulProvider = outcome.provider;
    lastSuccessfulModel = outcome.model;
    lastAnalysisStatus = `Analysis completed by ${outcome.provider} (${outcome.model})`;

    const finalResult = {
      id: `analysis_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      timestamp: new Date().toISOString(),
      opportunityTitle: opportunity.title,
      opportunityType: opportunity.type || "Grant & Non-Dilutive Funding",
      hostOrganization: opportunity.hostOrganization || "Host Organization",
      applicantName: profile?.fullName || "Applicant",
      overallMatchScore: outcome.data.overallMatchScore,
      matchLevel: outcome.data.matchLevel,
      verdictSummary: outcome.data.verdictSummary,
      executiveSummary: outcome.data.executiveSummary,
      nigerianContextAnalysis: outcome.data.nigerianContextAnalysis,
      keyStrengths: outcome.data.keyStrengths,
      criticalGaps: outcome.data.criticalGaps,
      eligibilityBreakdown: outcome.data.eligibilityBreakdown,
      actionPlanRoadmap: outcome.data.actionPlanRoadmap,
      requiredDocuments: outcome.data.requiredDocuments,
      winningPitchDraft: outcome.data.winningPitchDraft,
      interviewAndReviewPrep: outcome.data.interviewAndReviewPrep,
      isAiGenerated: true,
      provider: outcome.provider,
      modelUsed: outcome.model,
      executionTimeMs: durationMs,
    };

    recordLog({
      endpoint: "/api/analyze",
      method: "POST",
      statusCode: 200,
      durationMs,
      status: "success",
      message: `Analyzed "${opportunity.title}" via ${outcome.provider} (${outcome.model}) in ${durationMs}ms`,
      providerAttempted: outcome.providerAttempted,
      providerSucceeded: outcome.provider,
      modelAttempted: outcome.modelAttempted,
      modelSucceeded: outcome.model,
    });

    res.json(finalResult);
  } catch (error: any) {
    const durationMs = Date.now() - start;
    const errMsg = sanitizeSecretText(
      error?.message || "Failed to analyze opportunity with AI"
    );
    const attemptedProvider =
      targetProvider === "gemini" ? "Google Gemini" : "Meta Llama (Groq)";
    const attemptedModel =
      targetProvider === "gemini" ? PRIMARY_GEMINI_MODEL : PRIMARY_LLAMA_MODEL;

    console.error(`[OpportunityAI Server] /api/analyze error (${attemptedModel}): ${errMsg}`);

    recordLog({
      endpoint: "/api/analyze",
      method: "POST",
      statusCode: 503,
      durationMs,
      status: "error",
      message: `Analysis error: ${errMsg}`,
      providerAttempted: attemptedProvider,
      modelAttempted: attemptedModel,
    });

    const isModelNotFound =
      errMsg.includes("model_not_found") || errMsg.includes("does not exist");
    const devHint = isModelNotFound
      ? "Your Groq API key is authenticated, but does not have access to llama-3.3-70b-versatile. Please enable model access in your Groq Console or update META_LLAMA_API_KEY."
      : "The AI inference engine returned an error. Verify server API key configuration and upstream provider availability.";

    res.status(503).json({
      error: isProductionEnv()
        ? "AI analysis service encountered an upstream error. Please try again later."
        : errMsg,
      provider: attemptedProvider,
      model: attemptedModel,
      ...(isProductionEnv() ? {} : { hint: devHint }),
    });
  }
});

// 6. Follow-up Chat Q&A Endpoint (Validated with Zod, honest provider routing)
app.post("/api/analyze/chat", chatRateLimiter, async (req: Request, res: Response) => {
  const start = Date.now();
  const parsedBody = ChatRequestSchema.safeParse(req.body);

  if (!parsedBody.success) {
    const durationMs = Date.now() - start;
    const details = formatZodError(parsedBody.error);
    recordLog({
      endpoint: "/api/analyze/chat",
      method: "POST",
      statusCode: 400,
      durationMs,
      status: "error",
      message: `Chat validation error: ${details.map((d) => `${d.path}: ${d.message}`).join("; ")}`,
    });

    res.status(400).json({
      error: "Invalid chat request payload.",
      details,
    });
    return;
  }

  const {
    question,
    currentAnalysis,
    profile,
    preferredProvider,
    allowGeminiFallback,
  } = parsedBody.data;
  const targetProvider = preferredProvider || getConfiguredActiveProvider();

  try {
    const outcome = await routeChat({
      question,
      currentAnalysis,
      profile,
      preferredProvider,
      allowGeminiFallback,
    });

    const durationMs = Date.now() - start;

    recordLog({
      endpoint: "/api/analyze/chat",
      method: "POST",
      statusCode: 200,
      durationMs,
      status: "success",
      message: `Chat answered via ${outcome.provider} (${outcome.model}) in ${durationMs}ms`,
      providerAttempted: outcome.providerAttempted,
      providerSucceeded: outcome.provider,
      modelAttempted: outcome.modelAttempted,
      modelSucceeded: outcome.model,
    });

    res.json({
      reply: outcome.reply,
      provider: outcome.provider,
      modelUsed: outcome.model,
      timestamp: new Date().toISOString(),
      durationMs,
    });
  } catch (error: any) {
    const durationMs = Date.now() - start;
    const errMsg = sanitizeSecretText(
      error?.message || "Failed to process question with AI"
    );
    const attemptedProvider =
      targetProvider === "gemini" ? "Google Gemini" : "Meta Llama (Groq)";
    const attemptedModel =
      targetProvider === "gemini" ? PRIMARY_GEMINI_MODEL : PRIMARY_LLAMA_MODEL;

    console.error(`[OpportunityAI Server] /api/analyze/chat error (${attemptedModel}): ${errMsg}`);

    recordLog({
      endpoint: "/api/analyze/chat",
      method: "POST",
      statusCode: 503,
      durationMs,
      status: "error",
      message: `Chat error: ${errMsg}`,
      providerAttempted: attemptedProvider,
      modelAttempted: attemptedModel,
    });

    res.status(503).json({
      error: isProductionEnv()
        ? "AI proposal coach is temporarily unavailable. Please try again later."
        : errMsg,
      provider: attemptedProvider,
      model: attemptedModel,
      ...(isProductionEnv()
        ? {}
        : { hint: "AI service encountered an error processing your chat question." }),
    });
  }
});

// Explicit 404 handler for any unhandled /api routes
app.all(["/api", "/api/*"], (req: Request, res: Response) => {
  res.status(404).setHeader("Content-Type", "application/json").json({
    error: `API route ${req.method} ${req.path} not found on server.`,
    ...(isProductionEnv()
      ? {}
      : {
          availableEndpoints: [
            "/api/health",
            "/api/diagnostics",
            "/api/test-llama",
            "/api/diagnostics/ping-gemini",
            "/api/analyze",
            "/api/analyze/chat",
          ],
        }),
  });
});

// Global JSON error handler (safe status mapping for oversized payloads and invalid JSON)
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.type === "entity.too.large" || err?.status === 413) {
    return res.status(413).setHeader("Content-Type", "application/json").json({
      error: "Request payload exceeds the 512kb server limit.",
      status: "error",
    });
  }

  if (err instanceof SyntaxError && (err as any)?.status === 400) {
    return res.status(400).setHeader("Content-Type", "application/json").json({
      error: "Malformed JSON request body.",
      status: "error",
    });
  }

  const safeMsg = sanitizeSecretText(err?.message || "Internal server error");
  console.error("[OpportunityAI Server Error]", safeMsg);
  res.status(500).setHeader("Content-Type", "application/json").json({
    error: isProductionEnv() ? "Internal server error." : safeMsg,
    status: "error",
  });
});

// Setup Vite middleware in local dev or static files in standalone Cloud Run / Node production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const activeProvider = getConfiguredActiveProvider();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `OpportunityAI Nigeria server running on http://0.0.0.0:${PORT} (Primary AI: ${
        activeProvider === "gemini"
          ? `Google Gemini / ${PRIMARY_GEMINI_MODEL}`
          : `Meta Llama / ${PRIMARY_LLAMA_MODEL} via Groq`
      })`
    );
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
