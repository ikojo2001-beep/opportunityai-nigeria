/**
 * Shared JSON extraction and error sanitization helpers for AI providers and server routes.
 */

export function sanitizeSecretText(text: string): string {
  if (!text) return "";
  return text
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/\bgsk_[A-Za-z0-9_-]{10,}\b/g, "[REDACTED_GROQ_KEY]")
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, "[REDACTED_GEMINI_KEY]");
}

export function extractAndCleanJson(rawText: string, providerLabel = "AI model"): any {
  if (!rawText || !rawText.trim()) {
    throw new Error(`Empty response received from ${providerLabel}.`);
  }

  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const extracted = cleaned.substring(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(extracted);
      } catch {
        throw new Error(`Unable to parse structured JSON from ${providerLabel} response.`);
      }
    }
    throw new Error(`Unable to parse structured JSON from ${providerLabel} response.`);
  }
}
