import React, { useState } from "react";
import { 
  BarChart3, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ShieldCheck, 
  Copy, 
  Check, 
  Printer, 
  MessageSquare, 
  Send, 
  ArrowRight, 
  Clock, 
  Layers, 
  FileText, 
  Building2, 
  HelpCircle, 
  Compass, 
  ChevronRight,
  TrendingUp,
  Award,
  Loader2
} from "lucide-react";
import { AnalysisResult, UserProfile } from "../types";

interface ResultsPageProps {
  result: AnalysisResult | null;
  profile: UserProfile;
  onNavigateToAnalyze: () => void;
  onNavigateToHome: () => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  result,
  profile,
  onNavigateToAnalyze,
  onNavigateToHome,
}) => {
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatMessages, setChatMessages] = useState<
    { role: "user" | "assistant"; text: string; timestamp: string }[]
  >([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  if (!result) {
    return (
      <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-12 text-center space-y-6 max-w-xl mx-auto my-12">
        <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 flex items-center justify-center mx-auto">
          <BarChart3 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">No Active Analysis Found</h2>
          <p className="text-sm text-stone-400">
            Select an opportunity from our curated Nigerian presets or input custom criteria to run your first AI evaluation.
          </p>
        </div>
        <div className="pt-2 flex justify-center gap-4">
          <button
            onClick={onNavigateToAnalyze}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow transition-all"
          >
            Go to Analyze Opportunity
          </button>
        </div>
      </div>
    );
  }

  const handleCopyPitch = () => {
    const fullPitch = `${result.winningPitchDraft.headline}\n\n${result.winningPitchDraft.executivePitch}\n\nKey Value Proposition:\n${result.winningPitchDraft.tailoredValueProposition}\n\nCall to Action:\n${result.winningPitchDraft.callToAction}`;
    navigator.clipboard.writeText(fullPitch);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2500);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim() || isChatLoading) return;

    const userText = chatQuestion.trim();
    setChatQuestion("");
    const newMsg = {
      role: "user" as const,
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setChatMessages((prev) => [...prev, newMsg]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/analyze/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: userText,
          currentAnalysis: result,
          profile,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      const payload = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (!response.ok) {
        throw new Error(payload?.error || `Chat request failed (${response.status})`);
      }

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant" as const,
          text: payload.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant" as const,
          text: "I encountered an error generating your follow-up answer. Please try asking again.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Score color helper
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500 bg-emerald-950/40";
    if (score >= 65) return "text-teal-400 border-teal-500 bg-teal-950/40";
    if (score >= 50) return "text-amber-400 border-amber-500 bg-amber-950/40";
    return "text-rose-400 border-rose-500 bg-rose-950/40";
  };

  return (
    <div className="space-y-10 pb-20 max-w-6xl mx-auto">
      {/* Header Bar & Actions */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
              {result.opportunityType}
            </span>
            <span className="text-[11px] font-medium text-stone-400">
              Analyzed for <strong className="text-stone-200">{result.applicantName}</strong>
            </span>
            <span className="text-[11px] text-stone-500">
              • {new Date(result.timestamp).toLocaleDateString()}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
            {result.opportunityTitle}
          </h1>

          <p className="text-xs sm:text-sm text-stone-400 flex flex-wrap items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Host: <strong className="text-stone-200">{result.hostOrganization}</strong></span>
            <span className="text-stone-600">•</span>
            <span>Provider: <strong className="text-emerald-400">{result.provider || "Meta Llama (Groq)"}</strong></span>
            <span className="text-stone-600">•</span>
            <span>Model: <strong className="text-emerald-300 font-mono">{result.modelUsed}</strong></span>
          </p>
        </div>

        {/* Score & Quick Actions */}
        <div className="flex items-center gap-4 shrink-0">
          <div
            className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 min-w-[120px] ${getScoreColor(
              result.overallMatchScore
            )}`}
          >
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {result.overallMatchScore}%
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-center mt-0.5">
              Match Score
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-xs font-medium border border-stone-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Report</span>
            </button>
            <button
              onClick={onNavigateToAnalyze}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>
      </div>

      {/* Executive Verdict Banner */}
      <div className="bg-gradient-to-r from-emerald-950/60 to-stone-900 border border-emerald-700/60 rounded-2xl p-6 space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold tracking-wider uppercase text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>AI Executive Verdict & Recommendation</span>
          </span>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-900/80 text-emerald-200 border border-emerald-700">
            {result.matchLevel}
          </span>
        </div>

        <p className="text-base sm:text-lg font-semibold text-white leading-relaxed">
          "{result.verdictSummary}"
        </p>

        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed pt-1">
          {result.executiveSummary}
        </p>
      </div>

      {/* Nigerian Regulatory & Statutory Fit Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Nigerian Statutory & Regulatory Compliance Assessment</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
              <span>CAC & Legal Incorporation</span>
              <Building2 className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              {result.nigerianContextAnalysis.cacAndComplianceStatus}
            </p>
          </div>

          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
              <span>Tax (FIRS / TCC) & Regulatory Fit</span>
              <FileText className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              {result.nigerianContextAnalysis.taxAndRegulatoryFit}
            </p>
          </div>

          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
              <span>Domestic Market & Local Traction</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              {result.nigerianContextAnalysis.localMarketAdvantage}
            </p>
          </div>

          <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300">
              <span>Budget Readiness & FX / Naira Fit</span>
              <Award className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              {result.nigerianContextAnalysis.currencyAndFinancialFit}
            </p>
          </div>
        </div>
      </div>

      {/* Strengths vs Critical Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Key Strengths & Competitive Advantage</span>
          </h2>

          <ul className="space-y-3">
            {result.keyStrengths.map((str, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0"></span>
                <span className="leading-relaxed">{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Critical Gaps & Mitigations */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>Critical Gaps & Mitigation Strategies</span>
          </h2>

          <div className="space-y-3">
            {result.criticalGaps.map((gap, idx) => (
              <div
                key={idx}
                className="bg-stone-950/80 border border-stone-800 rounded-xl p-3.5 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-stone-200 font-semibold">{gap.gapTitle}</strong>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      gap.severity === "Critical"
                        ? "bg-rose-950 text-rose-300 border border-rose-800"
                        : gap.severity === "Moderate"
                        ? "bg-amber-950 text-amber-300 border border-amber-800"
                        : "bg-sky-950 text-sky-300 border border-sky-800"
                    }`}
                  >
                    {gap.severity}
                  </span>
                </div>
                <p className="text-stone-400 leading-relaxed">{gap.description}</p>
                <div className="pt-1 text-emerald-300 flex items-start gap-1.5">
                  <span className="font-semibold text-emerald-400 shrink-0">Fix:</span>
                  <span>{gap.mitigationStrategy}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Eligibility Breakdown Matrix */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
          <Layers className="w-5 h-5 text-emerald-400" />
          <span>Eligibility Breakdown Matrix</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-stone-400 font-medium">
                <th className="pb-3 pr-4">Criterion</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Evaluation Notes</th>
                <th className="pb-3">Nigerian Ecosystem Relevance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/60">
              {result.eligibilityBreakdown.map((item, idx) => (
                <tr key={idx} className="hover:bg-stone-800/30">
                  <td className="py-3 pr-4 font-semibold text-stone-200 max-w-[200px]">
                    {item.criterion}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap ${
                        item.status === "Met"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : item.status === "Partially Met"
                          ? "bg-amber-950 text-amber-300 border border-amber-800"
                          : item.status === "Requires Verification"
                          ? "bg-sky-950 text-sky-300 border border-sky-800"
                          : "bg-rose-950 text-rose-300 border border-rose-800"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-stone-300 leading-relaxed max-w-[280px]">
                    {item.notes}
                  </td>
                  <td className="py-3 text-stone-400 leading-relaxed max-w-[240px]">
                    {item.relevanceToNigeria}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Application Submission Roadmap */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
          <Clock className="w-5 h-5 text-emerald-400" />
          <span>Strategic Application Roadmap & Milestones</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {result.actionPlanRoadmap.map((step) => (
            <div
              key={step.stepNumber}
              className="bg-stone-950 border border-stone-800 rounded-xl p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 flex items-center justify-center font-bold text-xs">
                    {step.stepNumber}
                  </span>
                  <span className="text-stone-400 font-medium px-2 py-0.5 bg-stone-900 rounded border border-stone-800">
                    {step.timeline}
                  </span>
                </div>
                <h3 className="font-bold text-white text-xs sm:text-sm">{step.title}</h3>
                <p className="text-xs text-stone-400 leading-relaxed">{step.description}</p>
              </div>

              <div className="pt-2 border-t border-stone-800/80 space-y-1 text-[11px]">
                <strong className="text-stone-300 block">Deliverables:</strong>
                <ul className="text-stone-400 space-y-0.5 list-disc list-inside">
                  {step.deliverables.map((del, dIdx) => (
                    <li key={dIdx} className="truncate">{del}</li>
                  ))}
                </ul>
                <p className="text-emerald-300 text-[10px] italic pt-1">💡 {step.proTip}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mandatory Nigerian Documents Checklist */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
          <FileText className="w-5 h-5 text-emerald-400" />
          <span>Statutory & Supporting Documents Checklist</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {result.requiredDocuments.map((doc, idx) => (
            <div
              key={idx}
              className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">{doc.name}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    doc.importance === "Mandatory"
                      ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                      : doc.importance === "Recommended"
                      ? "bg-amber-950 text-amber-300 border border-amber-800"
                      : "bg-stone-800 text-stone-300 border border-stone-700"
                  }`}
                >
                  {doc.importance}
                </span>
              </div>
              <p className="text-stone-400 leading-relaxed">{doc.description}</p>
              <div className="text-[11px] text-stone-400 pt-1 border-t border-stone-800">
                <strong className="text-stone-300">How to Obtain: </strong>
                {doc.howToObtainInNigeria}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Tailored Winning Pitch Draft */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>Tailored Winning Pitch & Proposal Draft</span>
          </h2>

          <button
            id="btn-copy-pitch"
            onClick={handleCopyPitch}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 transition-colors self-start sm:self-auto"
          >
            {copiedPitch ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-stone-400" />
                <span>Copy Entire Pitch</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-stone-950 rounded-xl p-5 border border-stone-800 space-y-4 font-sans text-xs sm:text-sm text-stone-200 leading-relaxed">
          <h3 className="text-base font-bold text-emerald-400">
            {result.winningPitchDraft.headline}
          </h3>

          <div className="whitespace-pre-line text-stone-300">
            {result.winningPitchDraft.executivePitch}
          </div>

          <div className="pt-3 border-t border-stone-800/80 space-y-1">
            <strong className="text-stone-200 font-semibold block">Unique Value Proposition:</strong>
            <p className="text-stone-300">{result.winningPitchDraft.tailoredValueProposition}</p>
          </div>

          <div className="pt-2 text-stone-400 italic">
            <strong>Call to Action: </strong>
            {result.winningPitchDraft.callToAction}
          </div>
        </div>
      </div>

      {/* Interview & Panel Defense Prep */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-stone-800 pb-3">
          <HelpCircle className="w-5 h-5 text-emerald-400" />
          <span>Interview & Review Panel Defense Strategies</span>
        </h2>

        <div className="space-y-3">
          {result.interviewAndReviewPrep.map((prep, idx) => (
            <div
              key={idx}
              className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-2 text-xs sm:text-sm"
            >
              <div className="font-bold text-white flex items-start gap-2">
                <span className="text-emerald-400 font-mono">Q{idx + 1}:</span>
                <span>{prep.question}</span>
              </div>
              <p className="text-stone-300 leading-relaxed pl-6">
                <strong className="text-emerald-400 font-semibold">Winning Strategy: </strong>
                {prep.bestAnswerStrategy}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive AI Proposal Coach (Real Meta Llama Chat) */}
      <div className="bg-stone-900 border border-emerald-700/60 rounded-2xl p-6 space-y-4 shadow-xl shadow-emerald-950/20">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <span>Live Proposal Coach (Interactive Q&A)</span>
          </h2>
          <span className="text-xs text-stone-400">
            Ask Meta Llama to draft sections, budget calculations in Naira, or refine pitches
          </span>
        </div>

        {/* Chat message feed */}
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2 text-xs sm:text-sm">
          {chatMessages.length === 0 ? (
            <div className="text-center py-6 text-stone-400 text-xs space-y-2">
              <p>No follow-up questions yet.</p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  onClick={() => setChatQuestion("Draft a 1-year financial budget breakdown in Naira for this application")}
                  className="px-3 py-1 rounded-full bg-stone-950 hover:bg-stone-800 text-stone-300 border border-stone-800 transition-colors"
                >
                  "Draft 1-year budget in Naira"
                </button>
                <button
                  onClick={() => setChatQuestion("How can I prove my job creation metrics to TEF/SMEDAN evaluators?")}
                  className="px-3 py-1 rounded-full bg-stone-950 hover:bg-stone-800 text-stone-300 border border-stone-800 transition-colors"
                >
                  "How to prove job creation metrics?"
                </button>
              </div>
            </div>
          ) : (
            chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`p-3.5 rounded-xl max-w-[85%] space-y-1 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-emerald-600 text-white rounded-br-none"
                      : "bg-stone-950 border border-stone-800 text-stone-200 rounded-bl-none whitespace-pre-line"
                  }`}
                >
                  <p>{msg.text}</p>
                  <span
                    className={`text-[10px] block ${
                      msg.role === "user" ? "text-emerald-200 text-right" : "text-stone-500"
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))
          )}

          {isChatLoading && (
            <div className="flex items-center gap-2 text-emerald-400 text-xs py-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Coach is thinking and formulating response...</span>
            </div>
          )}
        </div>

        {/* Input box */}
        <form onSubmit={handleSendChat} className="flex gap-2 pt-2">
          <input
            id="chat-input"
            type="text"
            value={chatQuestion}
            onChange={(e) => setChatQuestion(e.target.value)}
            placeholder="Ask a question or request a specific application paragraph..."
            className="flex-1 px-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-xs sm:text-sm text-stone-200 focus:outline-none focus:border-emerald-500"
          />
          <button
            id="btn-send-chat"
            type="submit"
            disabled={!chatQuestion.trim() || isChatLoading}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask Coach</span>
          </button>
        </form>
      </div>
    </div>
  );
};
