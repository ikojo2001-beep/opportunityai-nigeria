export type NigerianState =
  | "Abia" | "Adamawa" | "Akwa Ibom" | "Anambra" | "Bauchi" | "Bayelsa" | "Benue" | "Borno"
  | "Cross River" | "Delta" | "Ebonyi" | "Edo" | "Ekiti" | "Enugu" | "FCT - Abuja" | "Gombe"
  | "Imo" | "Jigawa" | "Kaduna" | "Kano" | "Katsina" | "Kebbi" | "Kogi" | "Kwara"
  | "Lagos" | "Nasarawa" | "Niger" | "Ogun" | "Ondo" | "Osun" | "Oyo" | "Plateau"
  | "Rivers" | "Sokoto" | "Taraba" | "Yobe" | "Zamfara";

export type UserCategory =
  | "Undergraduate Student"
  | "Recent Graduate / NYSC"
  | "Tech Talent / Developer / Product"
  | "MSME / Startup Founder"
  | "Agri-entrepreneur / Farmer"
  | "Creative Economy / Media / Artist"
  | "Researcher / Academic"
  | "Contractor / Engineering Vendor";

export type NYSCStatus = "Completed / Discharged" | "Currently Serving" | "Exempted" | "Undergraduate (Not Yet)";

export type CACStatus = "Registered (Limited Liability / RC)" | "Registered (Business Name / BN)" | "Incorporated Trustee / NGO" | "Not Yet Registered";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  state: NigerianState;
  city: string;
  category: UserCategory;
  academicQualification: string;
  nyscStatus: NYSCStatus;
  skills: string[];
  bio: string;
  // MSME / Venture details
  businessName?: string;
  cacStatus: CACStatus;
  rcOrBnNumber?: string;
  industrySector: string;
  yearsOfOperation: string;
  monthlyRevenueRangeNaira: string;
  teamSize: string;
  targetFundingRange: string;
  pastGrantsOrAwards: string;
  cvOrSummaryText: string;
}

export type OpportunityCategory =
  | "Grant & Non-Dilutive Funding"
  | "Fellowship & Leadership Residency"
  | "Tech Accelerator & Incubation"
  | "Federal / State Government Tender"
  | "International Development (UN / USAID / EU)"
  | "Full-time / Remote Tech Job"
  | "Export & Trade Expansion"
  | "Scholarship & Academic Grant";

export interface OpportunityDetails {
  id: string;
  title: string;
  type: OpportunityCategory;
  hostOrganization: string;
  locationScope: string;
  fundingAmountOrSalary: string;
  currency: "NGN" | "USD" | "EUR" | "GBP";
  deadline: string;
  websiteOrRfpUrl?: string;
  eligibilityCriteria: string;
  description: string;
  requiredQualifications: string;
  targetApplicantType: string;
  customEvaluationFocus?: string;
}

export interface EligibilityItem {
  criterion: string;
  status: "Met" | "Partially Met" | "Unmet" | "Requires Verification";
  notes: string;
  relevanceToNigeria: string;
}

export interface GapAnalysisItem {
  gapTitle: string;
  severity: "Critical" | "Moderate" | "Minor";
  description: string;
  mitigationStrategy: string;
}

export interface RoadmapStep {
  stepNumber: number;
  title: string;
  timeline: string;
  description: string;
  deliverables: string[];
  proTip: string;
}

export interface DocumentItem {
  name: string;
  importance: "Mandatory" | "Recommended" | "Optional";
  description: string;
  howToObtainInNigeria: string;
  verifiedInProfile: boolean;
}

export interface AnalysisResult {
  id: string;
  timestamp: string;
  opportunityTitle: string;
  opportunityType: OpportunityCategory;
  hostOrganization: string;
  applicantName: string;
  overallMatchScore: number; // 0 to 100
  matchLevel: "Exceptional Match (85-100%)" | "High Match (70-84%)" | "Moderate Match (50-69%)" | "Low Match / Strategic Pivot (0-49%)";
  verdictSummary: string;
  executiveSummary: string;
  nigerianContextAnalysis: {
    cacAndComplianceStatus: string;
    taxAndRegulatoryFit: string;
    localMarketAdvantage: string;
    currencyAndFinancialFit: string;
  };
  keyStrengths: string[];
  criticalGaps: GapAnalysisItem[];
  eligibilityBreakdown: EligibilityItem[];
  actionPlanRoadmap: RoadmapStep[];
  requiredDocuments: DocumentItem[];
  winningPitchDraft: {
    headline: string;
    executivePitch: string;
    tailoredValueProposition: string;
    callToAction: string;
  };
  interviewAndReviewPrep: {
    question: string;
    bestAnswerStrategy: string;
  }[];
  isAiGenerated: boolean;
  provider?: string;
  modelUsed: string;
  executionTimeMs: number;
}

export interface DiagnosticData {
  status: "healthy" | "degraded" | "error";
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  port: number;
  activeProvider: string;
  aiProviderName: string;
  llamaModel: string;
  llamaConfigured: boolean;
  llamaProviderHost: string;
  geminiConfigured: boolean;
  geminiModel: string;
  primaryModel: string;
  fallbackModels: string[];
  lastSuccessfulProvider?: string;
  lastSuccessfulModel?: string;
  lastAnalysisStatus?: string;
  serverNodeVersion: string;
  memoryUsageMb: number;
  lastAnalysisTimestamp?: string;
  totalAnalysesRun: number;
  recentApiLogs: ApiLogEntry[];
}

export interface ApiLogEntry {
  id: string;
  timestamp: string;
  endpoint: string;
  method: string;
  statusCode: number;
  durationMs: number;
  status: "success" | "error";
  message?: string;
}
