import React, { useState } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  GraduationCap, 
  TrendingUp, 
  Zap, 
  Award, 
  ShieldCheck, 
  Search, 
  Clock, 
  DollarSign, 
  ExternalLink,
  ChevronRight,
  UserCheck,
  FileSpreadsheet,
  AlertTriangle,
  FileCheck2,
  HelpCircle,
  ChevronDown,
  Layers,
  Target,
  Briefcase
} from "lucide-react";
import { OpportunityDetails, UserProfile } from "../types";
import { PRESET_OPPORTUNITIES } from "../data/presets";
import heroNigerianInnovatorsImg from "../assets/images/hero_nigerian_innovators_1792623440750.jpg";
import opportunityGrantAnalysisImg from "../assets/images/opportunity_grant_analysis_1792623440930.jpg";
import complianceVerificationImg from "../assets/images/compliance_verification_1792623441090.jpg";

interface HomePageProps {
  profile: UserProfile;
  onSelectOpportunity: (opp: OpportunityDetails) => void;
  onNavigate: (tab: "home" | "profile" | "analyze" | "results" | "diagnostics") => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  profile,
  onSelectOpportunity,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activePersona, setActivePersona] = useState<"startup" | "msme" | "student">("startup");
  
  // Quick Readiness Checker State
  const [quickCac, setQuickCac] = useState<"registered" | "unregistered">("registered");
  const [quickTax, setQuickTax] = useState<"tcc" | "tin_only" | "none">("tcc");
  const [quickTraction, setQuickTraction] = useState<"operating" | "idea">("operating");

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const categories = [
    "All",
    "Grant & Non-Dilutive Funding",
    "Tech Accelerator & Incubation",
    "Federal / State Government Tender",
  ];

  const filteredOpportunities = PRESET_OPPORTUNITIES.filter((opp) => {
    const matchesCategory = selectedCategory === "All" || opp.type === selectedCategory;
    const matchesQuery =
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.hostOrganization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.locationScope.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const faqs = [
    {
      q: "What is OpportunityAI Nigeria?",
      a: "OpportunityAI Nigeria is an intelligent grant, tender, and fellowship evaluation copilot. It audits your business or talent profile against actual Nigerian statutory prerequisites (CAC, FIRS Tax Clearance, SCUML, NYSC, State quotas) and uses Meta Llama AI (llama-3.3-70b-versatile) to generate winning pitch statements and compliance roadmaps."
    },
    {
      q: "Do I need a registered CAC company to use this platform?",
      a: "No! Many top programs (like the AI Academy Nigeria Pitchathon, Tony Elumelu Foundation, and student innovation grants) accept early-stage ideas and unregistered creators. OpportunityAI automatically identifies whether a program requires CAC, and if not, guides you on how to pitch effectively."
    },
    {
      q: "How does OpportunityAI analyze opportunities?",
      a: "Our backend runs server-side Meta Llama AI to perform structured, multi-factor analysis: matching your skills and traction against eligibility criteria, flagging disqualifiers (e.g., missing TCC for government tenders), estimating match probabilities, and writing tailored executive summaries."
    },
    {
      q: "Can I analyze my own custom opportunity or RFP?",
      a: "Yes! In the 'Analyze Opportunity' tab, you can select any of our verified Nigerian preset programs or paste your own custom opportunity title, guidelines, RFP text, or web link to receive an immediate tailored assessment."
    }
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section: Split 2-Column with High-Res Photographic Asset */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
        {/* Subtle Ambient Background Gradients */}
        <div className="absolute top-0 right-1/4 -mt-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 -mb-24 w-80 h-80 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-6 sm:p-10 lg:p-12 items-center">
          {/* Left Column: Core Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            {/* National Trust Marker */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-semibold">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
              <span>Nigeria's Official AI Grants & Tenders Co-Pilot</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-5.5xl font-extrabold tracking-tight text-white leading-tight font-display text-balance">
              Turn Nigerian Grants, Tenders & Capital into{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">
                Funded Proposals.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
              Over 70% of Nigerian grant and tender applicants get disqualified on technicalities before their pitch is even read. OpportunityAI audits your readiness against CAC, tax clearance (TCC), and sector criteria—generating submission-ready proposals with Meta Llama AI.
            </p>

            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                id="hero-btn-analyze"
                onClick={() => onNavigate("analyze")}
                className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-emerald-200" />
                <span>Analyze Your Opportunity</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-btn-profile"
                onClick={() => onNavigate("profile")}
                className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 hover:text-white font-medium text-sm border border-slate-700 transition-colors"
              >
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  {profile.fullName ? `Applicant Profile: ${profile.fullName.split(" ")[0]}` : "Setup Free Profile"}
                </span>
              </button>
            </div>

            {/* Trust Metric Strip */}
            <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">₦85B+ / $50M</span>
                <span>Tracked Capital</span>
              </div>
              <div className="hidden sm:block text-slate-700">•</div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">36 States & FCT</span>
                <span>Statutory Scope</span>
              </div>
              <div className="hidden sm:block text-slate-700">•</div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">Meta Llama 3.3 70B</span>
                <span>Inference Engine</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Photographic Showcase Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl group">
              <img
                src={heroNigerianInnovatorsImg}
                alt="Nigerian tech innovators and founders collaborating in Lagos on grant proposals"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 lg:h-[420px] object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              {/* Floating Overlay Badge on Image */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-slate-900/95 border border-slate-700/90 backdrop-blur-md space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Compliance Pre-Audit Active</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono-tabular">94% Fit Rate</span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2">
                  "Evaluating CAC documentation, tax clearance certificates (TCC), and commercial scalability for Nigerian funding programs."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Overview: "What is OpportunityAI Nigeria?" */}
      <section className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-10 space-y-10">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <Target className="w-4 h-4" />
            <span>Platform Overview & Mission</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            What is OpportunityAI Nigeria?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every year, billions in non-dilutive grants, Bank of Industry facilities, federal procurement tenders, and global accelerator capital go unawarded or misallocated because applicants stumble on technical compliance. OpportunityAI is a purpose-built advisory intelligence platform that bridges this gap.
          </p>
        </div>

        {/* 3 Core Pillars: The Nigerian Funding Reality */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 space-y-4 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white font-display">1. Statutory Compliance Pre-Audit</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              We verify CAC corporate status (Business Name vs Limited Liability), Tax Clearance Certificates (TCC), SCUML certificates, and BPP contractor registration before you spend weeks drafting bids.
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 space-y-4 transition-all">
            <div className="w-10 h-10 rounded-xl bg-teal-950/80 border border-teal-800/80 flex items-center justify-center text-teal-400">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white font-display">2. National & Global Opportunity Radar</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Track curated programs across all 36 Nigerian states and the FCT—spanning SMEDAN, NITDA, Tony Elumelu Foundation, REA energy tenders, and top-tier global AI accelerators.
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 space-y-4 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white font-display">3. Submission-Ready Pitch Generation</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Leverage Meta Llama 3.3 70B AI to generate tailored executive summaries, job creation justifications, local value-add statements, and line-item budget defenses aligned to donor rubrics.
            </p>
          </div>
        </div>

        {/* Persona Switcher / Target Audience Breakdown */}
        <div className="pt-6 border-t border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white font-display">Who is OpportunityAI Built For?</h3>
              <p className="text-xs text-slate-400">Select your stage to see how OpportunityAI tailors evaluation to your profile.</p>
            </div>

            {/* Persona Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800 self-start sm:self-auto">
              <button
                onClick={() => setActivePersona("startup")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activePersona === "startup"
                    ? "bg-slate-800 text-emerald-400 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Tech Founders & Startups
              </button>
              <button
                onClick={() => setActivePersona("msme")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activePersona === "msme"
                    ? "bg-slate-800 text-emerald-400 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                MSMEs & Contractors
              </button>
              <button
                onClick={() => setActivePersona("student")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activePersona === "student"
                    ? "bg-slate-800 text-emerald-400 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Youths & Talents
              </button>
            </div>
          </div>

          {/* Active Persona Spotlight Card */}
          <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl p-6 sm:p-8">
            {activePersona === "startup" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    High-Growth Tech Startups & Founders
                  </span>
                  <h4 className="text-xl font-bold text-white font-display">
                    Equity-Free Grants, Cloud Credits & Global Showcases
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Designed for founders with early prototypes, AI solutions, or MVP traction. Whether applying to the AI Academy Nigeria Pitchathon for GITEX, Google for Startups, or NITDA innovation grants, OpportunityAI frames your product traction, team credentials, and technological defensibility.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Zero CAC or TCC requirement check for early-stage idea grants</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Formulates investor-grade 90-second pitches & market scalability notes</span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-800">
                  <img
                    src={opportunityGrantAnalysisImg}
                    alt="Grant eligibility analysis workspace in Nigeria"
                    referrerPolicy="no-referrer"
                    className="w-full h-56 sm:h-64 object-cover"
                  />
                </div>
              </div>
            )}

            {activePersona === "msme" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-teal-950 text-teal-400 border border-teal-800">
                    Registered Businesses & Government Contractors
                  </span>
                  <h4 className="text-xl font-bold text-white font-display">
                    Federal Procurement, BOI Loans & Subsidized Facilities
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Ideal for registered enterprises bidding for REA solar mini-grids, state infrastructure contracts, or SMEDAN counterpart funding. OpportunityAI verifies your mandatory regulatory compliance stack before submission.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>Validates BPP, PenCom, ITF, and FIRS 3-year Tax Clearance requirements</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>Identifies disqualification risks in commercial and technical bids</span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-800">
                  <img
                    src={complianceVerificationImg}
                    alt="Nigerian business leader conducting compliance verification"
                    referrerPolicy="no-referrer"
                    className="w-full h-56 sm:h-64 object-cover"
                  />
                </div>
              </div>
            )}

            {activePersona === "student" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-amber-950 text-amber-400 border border-amber-800">
                    Graduates, NYSC Corps Members & Solo Creators
                  </span>
                  <h4 className="text-xl font-bold text-white font-display">
                    Fellowships, Youth Challenges & Seed Accelerators
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Built for youths looking to monetize technical skills or launch ventures through 3MTT, Tony Elumelu Foundation, or Federal Youth Investment Funds (NYIF). We convert your academic and side project experience into compelling funding applications.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Highlights NYSC discharge or student standing correctly per grant rules</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Transforms personal project portfolios into credible grant propositions</span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900 p-6 flex flex-col justify-center space-y-4">
                  <div className="text-xs font-mono text-emerald-400"># Youth & Innovation Fast-Track</div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Tony Elumelu Foundation</span>
                      <strong className="text-amber-400">$5,000 Seed</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>AI Academy Nigeria Pitchathon</span>
                      <strong className="text-amber-400">$5,000 + Istanbul</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>NITDA Tech Talent Grant</span>
                      <strong className="text-amber-400">₦10,000,000</strong>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate("analyze")}
                    className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
                  >
                    Match My Profile Now
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Interactive Quick Eligibility Readiness Calculator */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-10 space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <Zap className="w-4 h-4" />
            <span>Interactive 30-Second Diagnostic</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
            Check Your Nigerian Funding Readiness
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Toggle your current status below to see which types of capital, tenders, and grants you qualify for right now.
          </p>
        </div>

        {/* 3 Interactive Toggle Questions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Question 1: CAC Status */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-slate-300 block">
              1. CAC Corporate Registration
            </label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setQuickCac("registered")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors flex items-center justify-between ${
                  quickCac === "registered"
                    ? "bg-emerald-950/70 border-emerald-600 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>Registered (RC / BN)</span>
                {quickCac === "registered" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
              <button
                type="button"
                onClick={() => setQuickCac("unregistered")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors flex items-center justify-between ${
                  quickCac === "unregistered"
                    ? "bg-emerald-950/70 border-emerald-600 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>Unregistered / Early Idea</span>
                {quickCac === "unregistered" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Question 2: Tax Standing */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-slate-300 block">
              2. FIRS Tax Compliance
            </label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setQuickTax("tcc")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors flex items-center justify-between ${
                  quickTax === "tcc"
                    ? "bg-emerald-950/70 border-emerald-600 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>Valid Tax Clearance (TCC)</span>
                {quickTax === "tcc" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
              <button
                type="button"
                onClick={() => setQuickTax("tin_only")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors flex items-center justify-between ${
                  quickTax === "tin_only"
                    ? "bg-emerald-950/70 border-emerald-600 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>TIN Only / In Process</span>
                {quickTax === "tin_only" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Question 3: Operating Stage */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-bold text-slate-300 block">
              3. Operational Stage
            </label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setQuickTraction("operating")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors flex items-center justify-between ${
                  quickTraction === "operating"
                    ? "bg-emerald-950/70 border-emerald-600 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>Active Operations / Product Live</span>
                {quickTraction === "operating" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
              <button
                type="button"
                onClick={() => setQuickTraction("idea")}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors flex items-center justify-between ${
                  quickTraction === "idea"
                    ? "bg-emerald-950/70 border-emerald-600 text-emerald-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <span>Prototype / Concept Stage</span>
                {quickTraction === "idea" && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Calculated Readiness Result Box */}
        <div className="rounded-2xl bg-slate-950 border border-emerald-800/60 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                {quickCac === "registered" && quickTax === "tcc"
                  ? "Full Procurement & Grant Ready"
                  : quickCac === "registered"
                  ? "Grant & Accelerator Ready"
                  : "Ideation & Talent Grant Ready"}
              </span>
              <span className="text-xs text-slate-400 font-medium">Estimated Match Tier</span>
            </div>
            <p className="text-sm text-slate-200">
              {quickCac === "registered" && quickTax === "tcc"
                ? "You qualify for all funding tracks: Federal & State Procurement Tenders (REA, BPP), Bank of Industry loans, and International Grants."
                : quickCac === "registered"
                ? "You are eligible for MSME Innovation Grants (SMEDAN, NITDA) and Accelerators. Obtain 3-year TCC to unlock Federal Tenders."
                : "You qualify for top equity-free programs like the AI Academy Nigeria Pitchathon and Tony Elumelu Foundation that do not require CAC upfront."}
            </p>
          </div>

          <button
            onClick={() => onNavigate("analyze")}
            className="shrink-0 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-transform active:scale-95 whitespace-nowrap"
          >
            Launch Full Profile Analysis
          </button>
        </div>
      </section>

      {/* 4. Methodology: "How OpportunityAI Works in 4 Steps" */}
      <section className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
            How OpportunityAI Works in 4 Steps
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            A battle-tested methodology to turn complex Nigerian tenders, grants, and RFPs into winning submissions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 relative group hover:border-emerald-700/60 transition-colors">
            <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-900">
              Step 01
            </span>
            <h3 className="font-bold text-base text-white font-display">Build Profile</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Capture your qualifications, NYSC standing, CAC corporate details, state of origin, and verifiable traction.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 relative group hover:border-emerald-700/60 transition-colors">
            <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-900">
              Step 02
            </span>
            <h3 className="font-bold text-base text-white font-display">Select or Paste RFP</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Choose from verified Nigerian opportunities or paste custom tender guidelines, grant calls, or job specs.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 relative group hover:border-emerald-700/60 transition-colors">
            <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-900">
              Step 03
            </span>
            <h3 className="font-bold text-base text-white font-display">Run Meta Llama AI</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Our inference engine evaluates your criteria, detects statutory disqualifiers, and calculates your match score.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 relative group hover:border-emerald-700/60 transition-colors">
            <span className="text-xs font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-900">
              Step 04
            </span>
            <h3 className="font-bold text-base text-white font-display">Receive Blueprint</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get an executive pitch statement, tailored documentation checklist, and interview defense strategies.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Curated Nigerian Opportunities Directory */}
      <section id="opportunities-directory" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-display flex items-center gap-2">
              <span>Curated Opportunities in Nigeria</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                Live Presets
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Click "Analyze Match" on any program to run an instant AI eligibility evaluation.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search-opps-input"
              type="text"
              placeholder="Search by title, host, or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {/* Category filter segmented control */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Opportunities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredOpportunities.map((opp) => (
            <div
              key={opp.id}
              id={`opp-card-${opp.id}`}
              className="group flex flex-col justify-between bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-emerald-700/60 rounded-2xl p-6 transition-all duration-200 hover:shadow-xl hover:shadow-emerald-950/20"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-md bg-slate-800 text-emerald-300 border border-slate-700">
                    {opp.type}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{opp.deadline}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors font-display leading-snug">
                    {opp.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-400 mt-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{opp.hostOrganization}</span>
                  </p>
                </div>

                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {opp.description}
                </p>

                <div className="bg-slate-950 rounded-xl p-3.5 border border-slate-800/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Funding / Contract Value:</span>
                    <strong className="text-amber-400 font-bold font-mono-tabular">
                      {opp.fundingAmountOrSalary}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Geographic Scope:</span>
                    <span className="text-slate-300 font-medium truncate max-w-[190px]">
                      {opp.locationScope}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                {opp.websiteOrRfpUrl && (
                  <a
                    href={opp.websiteOrRfpUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                <button
                  id={`btn-match-${opp.id}`}
                  onClick={() => onSelectOpportunity(opp)}
                  className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all hover:scale-[1.02]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                  <span>Analyze Match</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Frequently Asked Questions (FAQ) Accordion */}
      <section className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-10 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" />
            <span>Common Questions</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Everything you need to know about navigating Nigerian opportunities with OpportunityAI.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 text-sm font-bold text-white hover:text-emerald-400 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    openFaq === idx ? "rotate-180 text-emerald-400" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 7. Bottom Call to Action Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-800/60 p-8 sm:p-12 text-center space-y-5">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
          Ready to Test Your Proposal Against Real Criteria?
        </h2>
        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300">
          Select an opportunity or paste your custom grant guidelines to calculate match percentage and generate a submission-ready pitch statement.
        </p>
        <div className="pt-2">
          <button
            onClick={() => onNavigate("analyze")}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-950/60 transition-transform hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-emerald-200" />
            <span>Start Free Opportunity Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
