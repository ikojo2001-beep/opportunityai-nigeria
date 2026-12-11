import { z } from "zod";

export const MatchLevelEnum = z.enum([
  "Exceptional Match (85-100%)",
  "High Match (70-84%)",
  "Moderate Match (50-69%)",
  "Low Match / Strategic Pivot (0-49%)",
]);

export const GapSeverityEnum = z.enum(["Critical", "Moderate", "Minor"]);

export const EligibilityStatusEnum = z.enum([
  "Met",
  "Partially Met",
  "Unmet",
  "Requires Verification",
]);

export const DocumentImportanceEnum = z.enum([
  "Mandatory",
  "Recommended",
  "Optional",
]);

function normalizeMatchLevel(val: unknown): unknown {
  if (typeof val !== "string") return val;
  const lower = val.trim().toLowerCase();
  if (lower.includes("exceptional")) return "Exceptional Match (85-100%)";
  if (lower.includes("high")) return "High Match (70-84%)";
  if (lower.includes("moderate")) return "Moderate Match (50-69%)";
  if (lower.includes("low") || lower.includes("pivot")) {
    return "Low Match / Strategic Pivot (0-49%)";
  }
  return val.trim();
}

function normalizeGapSeverity(val: unknown): unknown {
  if (typeof val !== "string") return val;
  const lower = val.trim().toLowerCase();
  if (lower === "critical" || lower === "high") return "Critical";
  if (lower === "moderate" || lower === "medium") return "Moderate";
  if (lower === "minor" || lower === "low") return "Minor";
  return val.trim();
}

function normalizeEligibilityStatus(val: unknown): unknown {
  if (typeof val !== "string") return val;
  const lower = val.trim().toLowerCase();
  if (lower === "met") return "Met";
  if (lower === "partially met" || lower === "partial") return "Partially Met";
  if (lower === "unmet" || lower === "not met" || lower === "not_met") return "Unmet";
  if (
    lower === "requires verification" ||
    lower === "verify" ||
    lower === "pending verification" ||
    lower === "pending"
  ) {
    return "Requires Verification";
  }
  return val.trim();
}

function normalizeDocumentImportance(val: unknown): unknown {
  if (typeof val !== "string") return val;
  const lower = val.trim().toLowerCase();
  if (lower === "mandatory" || lower === "required") return "Mandatory";
  if (lower === "recommended") return "Recommended";
  if (lower === "optional") return "Optional";
  return val.trim();
}

export const OpportunityAnalysisSchema = z.object({
  overallMatchScore: z.coerce.number().min(0).max(100),
  matchLevel: z.preprocess(normalizeMatchLevel, MatchLevelEnum),
  verdictSummary: z.string().min(1),
  executiveSummary: z.string().min(1),
  nigerianContextAnalysis: z.object({
    cacAndComplianceStatus: z.string(),
    taxAndRegulatoryFit: z.string(),
    localMarketAdvantage: z.string(),
    currencyAndFinancialFit: z.string(),
  }),
  keyStrengths: z.array(z.string()),
  criticalGaps: z.array(
    z.object({
      gapTitle: z.string(),
      severity: z.preprocess(normalizeGapSeverity, GapSeverityEnum),
      description: z.string(),
      mitigationStrategy: z.string(),
    })
  ),
  eligibilityBreakdown: z.array(
    z.object({
      criterion: z.string(),
      status: z.preprocess(normalizeEligibilityStatus, EligibilityStatusEnum),
      notes: z.string(),
      relevanceToNigeria: z.string(),
    })
  ),
  actionPlanRoadmap: z.array(
    z.object({
      stepNumber: z.coerce.number().int().min(1),
      title: z.string(),
      timeline: z.string(),
      description: z.string(),
      deliverables: z.array(z.string()),
      proTip: z.string(),
    })
  ),
  requiredDocuments: z.array(
    z.object({
      name: z.string(),
      importance: z.preprocess(normalizeDocumentImportance, DocumentImportanceEnum),
      description: z.string(),
      howToObtainInNigeria: z.string(),
      verifiedInProfile: z.boolean(),
    })
  ),
  winningPitchDraft: z.object({
    headline: z.string(),
    executivePitch: z.string(),
    tailoredValueProposition: z.string(),
    callToAction: z.string(),
  }),
  interviewAndReviewPrep: z.array(
    z.object({
      question: z.string(),
      bestAnswerStrategy: z.string(),
    })
  ),
});

export type OpportunityAnalysisOutput = z.infer<typeof OpportunityAnalysisSchema>;

// Request Validation Schemas for API Endpoints

const boundedString = (max: number) => z.string().trim().max(max);

export const ApplicantProfileInputSchema = z
  .object({
    id: boundedString(120).optional(),
    fullName: boundedString(200).optional(),
    email: boundedString(254).optional(),
    phone: boundedString(50).optional(),
    state: boundedString(80).optional(),
    city: boundedString(120).optional(),
    category: boundedString(120).optional(),
    academicQualification: boundedString(300).optional(),
    nyscStatus: boundedString(80).optional(),
    skills: z.union([z.array(boundedString(100)).max(50), boundedString(2000)]).optional(),
    bio: boundedString(3000).optional(),
    businessName: boundedString(200).optional(),
    cacStatus: boundedString(100).optional(),
    rcOrBnNumber: boundedString(80).optional(),
    industrySector: boundedString(200).optional(),
    yearsOfOperation: boundedString(120).optional(),
    monthlyRevenueRangeNaira: boundedString(120).optional(),
    teamSize: boundedString(120).optional(),
    targetFundingRange: boundedString(200).optional(),
    pastGrantsOrAwards: boundedString(1000).optional(),
    cvOrSummaryText: boundedString(15000).optional(),
  })
  .strict()
  .partial();

export const OpportunityInputSchema = z.object({
  id: boundedString(120).optional(),
  title: z.string().trim().min(1, "Opportunity title is required.").max(300),
  type: boundedString(120).optional(),
  hostOrganization: boundedString(300).optional(),
  locationScope: boundedString(300).optional(),
  fundingAmountOrSalary: boundedString(300).optional(),
  currency: z.enum(["NGN", "USD", "EUR", "GBP"]).optional(),
  deadline: boundedString(120).optional(),
  websiteOrRfpUrl: boundedString(500).optional(),
  eligibilityCriteria: boundedString(8000).optional(),
  description: boundedString(12000).optional(),
  requiredQualifications: boundedString(3000).optional(),
  targetApplicantType: boundedString(500).optional(),
  customEvaluationFocus: boundedString(1500).optional(),
});

export const ProviderPreferenceSchema = z.enum(["llama", "gemini"]);

export const AnalyzeRequestSchema = z.object({
  profile: ApplicantProfileInputSchema.optional().default({}),
  opportunity: OpportunityInputSchema,
  customPrompts: boundedString(1500).optional(),
  preferredProvider: ProviderPreferenceSchema.optional(),
  allowGeminiFallback: z.boolean().optional(),
});

export const ChatContextAnalysisSchema = z
  .object({
    opportunityTitle: boundedString(300).optional(),
    hostOrganization: boundedString(300).optional(),
    overallMatchScore: z.number().min(0).max(100).optional(),
    matchLevel: boundedString(100).optional(),
    verdictSummary: boundedString(2000).optional(),
    executiveSummary: boundedString(4000).optional(),
  })
  .passthrough();

export const ChatRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Question is required.")
    .max(2000, "Question must be 2000 characters or fewer."),
  currentAnalysis: ChatContextAnalysisSchema.nullable().optional(),
  profile: ApplicantProfileInputSchema.nullable().optional(),
  preferredProvider: ProviderPreferenceSchema.optional(),
  allowGeminiFallback: z.boolean().optional(),
});

export type AnalyzeRequestInput = z.infer<typeof AnalyzeRequestSchema>;
export type ChatRequestInput = z.infer<typeof ChatRequestSchema>;

export function formatZodError(error: z.ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join(".") || "body",
    message: issue.message,
  }));
}
