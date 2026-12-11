import { GoogleGenAI, Type } from "@google/genai";
import { extractAndCleanJson, sanitizeSecretText } from "../jsonUtils.js";
import {
  OpportunityAnalysisSchema,
  type OpportunityAnalysisOutput,
} from "../../validation/schemas.js";
import { buildAnalysisPrompts, buildChatPrompts } from "./llamaProvider.js";

export const PRIMARY_GEMINI_MODEL = "gemini-4-hydrogen";
export const FALLBACK_GEMINI_MODELS = [
  "gemini-4-hydrogen",
  "gemini-3.5-flash-lite",
];

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error("GEMINI_API_KEY environment variable is missing or empty.");
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const GEMINI_ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    overallMatchScore: { type: Type.NUMBER },
    matchLevel: {
      type: Type.STRING,
      enum: [
        "Exceptional Match (85-100%)",
        "High Match (70-84%)",
        "Moderate Match (50-69%)",
        "Low Match / Strategic Pivot (0-49%)",
      ],
    },
    verdictSummary: { type: Type.STRING },
    executiveSummary: { type: Type.STRING },
    nigerianContextAnalysis: {
      type: Type.OBJECT,
      properties: {
        cacAndComplianceStatus: { type: Type.STRING },
        taxAndRegulatoryFit: { type: Type.STRING },
        localMarketAdvantage: { type: Type.STRING },
        currencyAndFinancialFit: { type: Type.STRING },
      },
      required: [
        "cacAndComplianceStatus",
        "taxAndRegulatoryFit",
        "localMarketAdvantage",
        "currencyAndFinancialFit",
      ],
    },
    keyStrengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    criticalGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          gapTitle: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["Critical", "Moderate", "Minor"] },
          description: { type: Type.STRING },
          mitigationStrategy: { type: Type.STRING },
        },
        required: ["gapTitle", "severity", "description", "mitigationStrategy"],
      },
    },
    eligibilityBreakdown: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criterion: { type: Type.STRING },
          status: {
            type: Type.STRING,
            enum: ["Met", "Partially Met", "Unmet", "Requires Verification"],
          },
          notes: { type: Type.STRING },
          relevanceToNigeria: { type: Type.STRING },
        },
        required: ["criterion", "status", "notes", "relevanceToNigeria"],
      },
    },
    actionPlanRoadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          timeline: { type: Type.STRING },
          description: { type: Type.STRING },
          deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
          proTip: { type: Type.STRING },
        },
        required: [
          "stepNumber",
          "title",
          "timeline",
          "description",
          "deliverables",
          "proTip",
        ],
      },
    },
    requiredDocuments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          importance: { type: Type.STRING, enum: ["Mandatory", "Recommended", "Optional"] },
          description: { type: Type.STRING },
          howToObtainInNigeria: { type: Type.STRING },
          verifiedInProfile: { type: Type.BOOLEAN },
        },
        required: [
          "name",
          "importance",
          "description",
          "howToObtainInNigeria",
          "verifiedInProfile",
        ],
      },
    },
    winningPitchDraft: {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING },
        executivePitch: { type: Type.STRING },
        tailoredValueProposition: { type: Type.STRING },
        callToAction: { type: Type.STRING },
      },
      required: [
        "headline",
        "executivePitch",
        "tailoredValueProposition",
        "callToAction",
      ],
    },
    interviewAndReviewPrep: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          bestAnswerStrategy: { type: Type.STRING },
        },
        required: ["question", "bestAnswerStrategy"],
      },
    },
  },
  required: [
    "overallMatchScore",
    "matchLevel",
    "verdictSummary",
    "executiveSummary",
    "nigerianContextAnalysis",
    "keyStrengths",
    "criticalGaps",
    "eligibilityBreakdown",
    "actionPlanRoadmap",
    "requiredDocuments",
    "winningPitchDraft",
    "interviewAndReviewPrep",
  ],
};

async function runWithGeminiChain(options: {
  userPrompt: string;
  systemInstruction?: string;
  responseMimeType?: string;
  responseSchema?: any;
}): Promise<{ text: string; modelUsed: string; durationMs: number }> {
  const startTime = Date.now();
  const ai = getGeminiClient();
  const errorsAcc: string[] = [];

  for (const model of FALLBACK_GEMINI_MODELS) {
    try {
      const config: Record<string, any> = {};
      if (options.systemInstruction) config.systemInstruction = options.systemInstruction;
      if (options.responseMimeType) config.responseMimeType = options.responseMimeType;
      if (options.responseSchema) config.responseSchema = options.responseSchema;

      const response = await ai.models.generateContent({
        model,
        contents: options.userPrompt,
        config,
      });

      const rawText = (response.text || "").trim();
      if (!rawText) {
        throw new Error(`Gemini model "${model}" returned an empty response.`);
      }

      return {
        text: rawText,
        modelUsed: model,
        durationMs: Date.now() - startTime,
      };
    } catch (err: any) {
      const safeErr = sanitizeSecretText(err?.message || String(err));
      errorsAcc.push(`${model}: ${safeErr}`);
    }
  }

  throw new Error(`All Gemini models failed: ${errorsAcc.join(" | ")}`);
}

export async function testGeminiConnection(): Promise<{
  success: boolean;
  provider: string;
  model: string;
  message: string;
  latencyMs: number;
}> {
  const outcome = await runWithGeminiChain({
    userPrompt:
      "Respond in 1 short sentence confirming OpportunityAI Nigeria Gemini connectivity.",
  });

  return {
    success: true,
    provider: "Google Gemini",
    model: outcome.modelUsed,
    message: outcome.text,
    latencyMs: outcome.durationMs,
  };
}

export async function analyzeWithGemini(
  profile: any,
  opportunity: any,
  customPrompts?: string
): Promise<{
  data: OpportunityAnalysisOutput;
  model: string;
  provider: string;
  durationMs: number;
}> {
  const { systemInstruction, userPrompt } = buildAnalysisPrompts(
    profile,
    opportunity,
    customPrompts
  );

  const outcome = await runWithGeminiChain({
    userPrompt,
    systemInstruction,
    responseMimeType: "application/json",
    responseSchema: GEMINI_ANALYSIS_RESPONSE_SCHEMA,
  });

  const parsedJson = extractAndCleanJson(outcome.text, `Google Gemini (${outcome.modelUsed})`);
  const validated = OpportunityAnalysisSchema.parse(parsedJson);

  return {
    data: validated,
    model: outcome.modelUsed,
    provider: "Google Gemini",
    durationMs: outcome.durationMs,
  };
}

export async function chatWithGemini(
  question: string,
  currentAnalysis: any,
  profile: any
): Promise<{
  reply: string;
  model: string;
  provider: string;
  durationMs: number;
}> {
  const { systemInstruction, userPrompt } = buildChatPrompts(
    question,
    currentAnalysis,
    profile
  );

  const outcome = await runWithGeminiChain({
    userPrompt,
    systemInstruction,
  });

  return {
    reply: outcome.text,
    model: outcome.modelUsed,
    provider: "Google Gemini",
    durationMs: outcome.durationMs,
  };
}
