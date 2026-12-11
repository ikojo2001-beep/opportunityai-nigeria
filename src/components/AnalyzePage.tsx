import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Building2, 
  DollarSign, 
  MapPin, 
  Clock, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  User, 
  ShieldCheck, 
  ChevronRight, 
  Loader2, 
  RotateCcw,
  Zap,
  HelpCircle
} from "lucide-react";
import { OpportunityDetails, UserProfile, OpportunityCategory, AnalysisResult } from "../types";
import { PRESET_OPPORTUNITIES } from "../data/presets";

interface AnalyzePageProps {
  profile: UserProfile;
  selectedOpportunity: OpportunityDetails;
  onSelectOpportunity: (opp: OpportunityDetails) => void;
  onAnalysisComplete: (result: AnalysisResult) => void;
  onNavigate: (tab: "home" | "profile" | "analyze" | "results" | "diagnostics") => void;
}

const CATEGORIES: OpportunityCategory[] = [
  "Grant & Non-Dilutive Funding",
  "Fellowship & Leadership Residency",
  "Tech Accelerator & Incubation",
  "Federal / State Government Tender",
  "International Development (UN / USAID / EU)",
  "Full-time / Remote Tech Job",
  "Export & Trade Expansion",
  "Scholarship & Academic Grant",
];

export const AnalyzePage: React.FC<AnalyzePageProps> = ({
  profile,
  selectedOpportunity,
  onSelectOpportunity,
  onAnalysisComplete,
  onNavigate,
}) => {
  const [formData, setFormData] = useState<OpportunityDetails>(selectedOpportunity);
  const [customPrompts, setCustomPrompts] = useState<string>(
    selectedOpportunity.customEvaluationFocus || ""
  );
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync formData whenever selectedOpportunity prop updates
  useEffect(() => {
    setFormData(selectedOpportunity);
    setCustomPrompts(selectedOpportunity.customEvaluationFocus || "");
    setErrorMessage(null);
  }, [selectedOpportunity]);

  const steps = [
    "Connecting to server-side Meta Llama 3.3 70B engine...",
    "Evaluating Nigerian regulatory compliance (CAC, FIRS TCC, SMEDAN, SCUML)...",
    "Cross-referencing applicant experience & traction against RFP prerequisites...",
    "Computing objective match index & identifying critical disqualifiers...",
    "Synthesizing winning pitch draft & step-by-step submission roadmap...",
  ];

  const handlePresetSelect = (oppId: string) => {
    const found = PRESET_OPPORTUNITIES.find((o) => o.id === oppId);
    if (found) {
      setFormData(found);
      setCustomPrompts(found.customEvaluationFocus || "");
      onSelectOpportunity(found);
      setErrorMessage(null);
    }
  };

  const handleInputChange = (field: keyof OpportunityDetails, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisStep(0);

    // Step progress interval for responsive user feedback
    const stepInterval = setInterval(() => {
      setAnalysisStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profile,
          opportunity: formData,
          customPrompts,
        }),
      });

      clearInterval(stepInterval);

      const contentType = response.headers.get("content-type") || "";
      const payload = contentType.includes("application/json")
        ? await response.json()
        : null;

      if (!response.ok) {
        const detailText = Array.isArray(payload?.details)
          ? payload.details.map((d: any) => `${d.path}: ${d.message}`).join("; ")
          : "";
        throw new Error(
          detailText
            ? `${payload?.error || "Validation error"} (${detailText})`
            : payload?.error || `Server responded with status ${response.status}`
        );
      }

      const result: AnalysisResult = payload;
      onAnalysisComplete(result);
    } catch (err: any) {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
      setErrorMessage(
        err?.message || "An unexpected error occurred during opportunity analysis."
      );
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Sparkles className="w-6 h-6 text-emerald-400" />
              <span>Analyze Opportunity & Proposal Readiness</span>
            </h1>
            <p className="text-xs sm:text-sm text-stone-400 mt-1">
              Select a verified Nigerian program preset or paste any tender, grant, or RFP to receive real AI evaluation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("profile")}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs text-stone-300 hover:text-white border border-stone-700 transition-colors"
          >
            <User className="w-3.5 h-3.5 text-emerald-400" />
            <span>Applicant: <strong>{profile.fullName || "Unset"}</strong></span>
          </button>
        </div>

        {/* Preset Selector Buttons */}
        <div className="mt-5 pt-4 border-t border-stone-800 space-y-2">
          <label className="text-xs font-semibold text-stone-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Choose a Verified Nigerian Opportunity Preset:</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_OPPORTUNITIES.map((preset) => (
              <button
                key={preset.id}
                id={`preset-btn-${preset.id}`}
                type="button"
                onClick={() => handlePresetSelect(preset.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  formData.id === preset.id
                    ? "bg-emerald-600 text-white shadow-sm border border-emerald-500"
                    : "bg-stone-950 text-stone-400 hover:text-stone-200 border border-stone-800 hover:border-stone-700"
                }`}
              >
                {preset.title.length > 38 ? preset.title.substring(0, 38) + "..." : preset.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error notification */}
      {errorMessage && (
        <div className="bg-red-950/80 border border-red-800 text-red-200 p-4 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-bold text-red-300">Analysis Failed</p>
            <p>{errorMessage}</p>
            <p className="text-stone-400 text-xs">
              Check the <strong>System Diagnostics</strong> tab to verify your Meta Llama (Groq) API connection or retry with the preset options.
            </p>
          </div>
        </div>
      )}

      {/* Active Candidate Strip */}
      <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-950 border border-emerald-700 flex items-center justify-center text-emerald-300 font-bold">
            {profile.fullName ? profile.fullName.charAt(0) : "N"}
          </div>
          <div>
            <p className="text-white font-semibold">{profile.fullName} ({profile.category})</p>
            <p className="text-stone-400">{profile.state}, Nigeria • {profile.businessName || "No Enterprise Specified"}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-stone-300">
          <span className="px-2.5 py-1 rounded bg-stone-800 border border-stone-700">
            CAC: <strong>{profile.cacStatus.split(" ")[0]}</strong>
          </span>
          <span className="px-2.5 py-1 rounded bg-stone-800 border border-stone-700">
            NYSC: <strong>{profile.nyscStatus.split(" ")[0]}</strong>
          </span>
          <button
            onClick={() => onNavigate("profile")}
            className="text-emerald-400 hover:text-emerald-300 font-semibold underline"
          >
            Edit
          </button>
        </div>
      </div>

      {/* Analysis Form */}
      <form onSubmit={handleRunAnalysis} className="space-y-6">
        <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white border-b border-stone-800 pb-3 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Target Opportunity Details & Requirements</span>
            </span>
            <span className="text-xs font-normal text-stone-400">
              Customize or paste RFP text
            </span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-stone-300 font-medium">Opportunity / Tender / Grant Title</label>
              <input
                id="opp-title"
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="e.g. Tony Elumelu Foundation 2026 / SMEDAN National Matching Fund"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Host Organization / Agency</label>
              <input
                id="opp-host"
                type="text"
                required
                value={formData.hostOrganization}
                onChange={(e) => handleInputChange("hostOrganization", e.target.value)}
                placeholder="e.g. Bank of Industry, TEF, NITDA, USAID"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Opportunity Category</label>
              <select
                id="opp-category"
                value={formData.type}
                onChange={(e) => handleInputChange("type", e.target.value as OpportunityCategory)}
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Funding / Grant / Contract Value</label>
              <input
                id="opp-funding"
                type="text"
                value={formData.fundingAmountOrSalary}
                onChange={(e) => handleInputChange("fundingAmountOrSalary", e.target.value)}
                placeholder="e.g. ₦10,000,000 or $5,000 Seed Capital"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Currency</label>
              <select
                id="opp-currency"
                value={formData.currency}
                onChange={(e) => handleInputChange("currency", e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="NGN">NGN - Nigerian Naira (₦)</option>
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
                <option value="GBP">GBP - British Pound (£)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Location Scope / State Eligibility</label>
              <input
                id="opp-location"
                type="text"
                value={formData.locationScope}
                onChange={(e) => handleInputChange("locationScope", e.target.value)}
                placeholder="e.g. All 36 States in Nigeria / South-West / Pan-Africa"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Application Deadline</label>
              <input
                id="opp-deadline"
                type="text"
                value={formData.deadline}
                onChange={(e) => handleInputChange("deadline", e.target.value)}
                placeholder="e.g. 2026-04-30 or Rolling"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Eligibility Criteria & Strict Prerequisites</label>
              <textarea
                id="opp-eligibility"
                rows={4}
                required
                value={formData.eligibilityCriteria}
                onChange={(e) => handleInputChange("eligibilityCriteria", e.target.value)}
                placeholder="Paste minimum requirements: CAC registration, years of operation, educational qualifications, etc."
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500 leading-relaxed font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Opportunity Description & Objectives</label>
              <textarea
                id="opp-description"
                rows={3}
                required
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Overview of the program, expected impact, and deliverables..."
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Special User Instructions / AI Focus (Optional)</label>
              <input
                id="opp-customPrompt"
                type="text"
                value={customPrompts}
                onChange={(e) => setCustomPrompts(e.target.value)}
                placeholder="e.g. Scrutinize our CAC compliance and draft a pitch tailored for poultry logistics..."
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Submit & Loading Display */}
        <div className="space-y-4">
          {isAnalyzing ? (
            <div className="bg-stone-900 border border-emerald-700/60 rounded-2xl p-8 text-center space-y-4 shadow-xl shadow-emerald-950/40">
              <div className="flex items-center justify-center">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full border-4 border-emerald-900 border-t-emerald-400 animate-spin"></div>
                  <Sparkles className="w-6 h-6 text-emerald-300 absolute inset-0 m-auto animate-pulse" />
                </div>
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-white">
                  OpportunityAI Engine Analyzing...
                </h3>
                <p className="text-xs sm:text-sm text-emerald-300 font-medium">
                  {steps[analysisStep]}
                </p>
                <div className="w-full bg-stone-800 rounded-full h-2 overflow-hidden mt-3">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-700"
                    style={{ width: `${((analysisStep + 1) / steps.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-stone-900/60 border border-stone-800 rounded-xl p-5">
              <div className="text-xs text-stone-400">
                <span className="font-semibold text-stone-200">Engine:</span> Meta Llama 3.3 70B (Groq) • Real-time server execution
              </div>

              <button
                id="btn-run-analysis"
                type="submit"
                className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-900/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4 text-emerald-100" />
                <span>Run AI Opportunity Analysis</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
