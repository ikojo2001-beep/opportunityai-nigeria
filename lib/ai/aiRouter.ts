import {
  analyzeWithLlama,
  chatWithLlama,
  LLAMA_MODEL,
} from "./providers/llamaProvider.js";
import {
  analyzeWithGemini,
  chatWithGemini,
  PRIMARY_GEMINI_MODEL,
  FALLBACK_GEMINI_MODELS,
} from "./providers/geminiProvider.js";
import type { OpportunityAnalysisOutput } from "../validation/schemas.js";

export type AiProviderId = "llama" | "gemini";

export interface RoutedAnalysisOutcome {
  data: OpportunityAnalysisOutput;
  provider: string;
  model: string;
  durationMs: number;
  providerAttempted: string;
  modelAttempted: string;
  fallbackUsed: boolean;
}

export interface RoutedChatOutcome {
  reply: string;
  provider: string;
  model: string;
  durationMs: number;
  providerAttempted: string;
  modelAttempted: string;
  fallbackUsed: boolean;
}

export function getConfiguredActiveProvider(): AiProviderId {
  return process.env.AI_PROVIDER?.trim().toLowerCase() === "gemini" ? "gemini" : "llama";
}

export function isLlamaKeyConfigured(): boolean {
  return Boolean(
    process.env.META_LLAMA_API_KEY && process.env.META_LLAMA_API_KEY.trim().length > 0
  );
}

export function isGeminiKeyConfigured(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0
  );
}

export async function routeAnalysis(params: {
  profile: any;
  opportunity: any;
  customPrompts?: string;
  preferredProvider?: AiProviderId;
  allowGeminiFallback?: boolean;
}): Promise<RoutedAnalysisOutcome> {
  const requestedProvider = params.preferredProvider || getConfiguredActiveProvider();

  if (requestedProvider === "gemini") {
    const geminiResult = await analyzeWithGemini(
      params.profile,
      params.opportunity,
      params.customPrompts
    );
    return {
      data: geminiResult.data,
      provider: geminiResult.provider,
      model: geminiResult.model,
      durationMs: geminiResult.durationMs,
      providerAttempted: "Google Gemini",
      modelAttempted: PRIMARY_GEMINI_MODEL,
      fallbackUsed: false,
    };
  }

  // Primary configured provider: Meta Llama (llama-3.3-70b-versatile via Groq).
  // Never silently replace llama-3.3-70b-versatile or silently fall back to Gemini
  // unless the caller explicitly sets allowGeminiFallback: true.
  try {
    const llamaResult = await analyzeWithLlama(
      params.profile,
      params.opportunity,
      params.customPrompts
    );
    return {
      data: llamaResult.data,
      provider: llamaResult.provider,
      model: llamaResult.model,
      durationMs: llamaResult.durationMs,
      providerAttempted: "Meta Llama (Groq)",
      modelAttempted: LLAMA_MODEL,
      fallbackUsed: false,
    };
  } catch (llamaError: any) {
    if (params.allowGeminiFallback === true && isGeminiKeyConfigured()) {
      const geminiFallback = await analyzeWithGemini(
        params.profile,
        params.opportunity,
        params.customPrompts
      );
      return {
        data: geminiFallback.data,
        provider: "Google Gemini (Fallback)",
        model: geminiFallback.model,
        durationMs: geminiFallback.durationMs,
        providerAttempted: "Meta Llama (Groq)",
        modelAttempted: LLAMA_MODEL,
        fallbackUsed: true,
      };
    }
    throw llamaError;
  }
}

export async function routeChat(params: {
  question: string;
  currentAnalysis?: any;
  profile?: any;
  preferredProvider?: AiProviderId;
  allowGeminiFallback?: boolean;
}): Promise<RoutedChatOutcome> {
  const requestedProvider = params.preferredProvider || getConfiguredActiveProvider();

  if (requestedProvider === "gemini") {
    const geminiResult = await chatWithGemini(
      params.question,
      params.currentAnalysis,
      params.profile
    );
    return {
      reply: geminiResult.reply,
      provider: geminiResult.provider,
      model: geminiResult.model,
      durationMs: geminiResult.durationMs,
      providerAttempted: "Google Gemini",
      modelAttempted: PRIMARY_GEMINI_MODEL,
      fallbackUsed: false,
    };
  }

  try {
    const llamaResult = await chatWithLlama(
      params.question,
      params.currentAnalysis,
      params.profile
    );
    return {
      reply: llamaResult.reply,
      provider: llamaResult.provider,
      model: llamaResult.model,
      durationMs: llamaResult.durationMs,
      providerAttempted: "Meta Llama (Groq)",
      modelAttempted: LLAMA_MODEL,
      fallbackUsed: false,
    };
  } catch (llamaError: any) {
    if (params.allowGeminiFallback === true && isGeminiKeyConfigured()) {
      const geminiFallback = await chatWithGemini(
        params.question,
        params.currentAnalysis,
        params.profile
      );
      return {
        reply: geminiFallback.reply,
        provider: "Google Gemini (Fallback)",
        model: geminiFallback.model,
        durationMs: geminiFallback.durationMs,
        providerAttempted: "Meta Llama (Groq)",
        modelAttempted: LLAMA_MODEL,
        fallbackUsed: true,
      };
    }
    throw llamaError;
  }
}

export { LLAMA_MODEL, PRIMARY_GEMINI_MODEL, FALLBACK_GEMINI_MODELS };
