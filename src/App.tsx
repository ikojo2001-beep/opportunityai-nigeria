import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { HomePage } from "./components/HomePage";
import { ProfilePage } from "./components/ProfilePage";
import { AnalyzePage } from "./components/AnalyzePage";
import { ResultsPage } from "./components/ResultsPage";
import { DiagnosticsPage } from "./components/DiagnosticsPage";
import { UserProfile, OpportunityDetails, AnalysisResult } from "./types";
import { DEFAULT_NIGERIAN_PROFILE, PRESET_OPPORTUNITIES } from "./data/presets";
import { Sparkles, ShieldCheck, Heart } from "lucide-react";

const PROFILE_STORAGE_KEY = "opportunityai_profile_v2";
const LEGACY_PROFILE_STORAGE_KEY = "opportunityai_profile";
const RESULT_STORAGE_KEY = "opportunityai_latest_result_v2";
const LEGACY_RESULT_STORAGE_KEY = "opportunityai_latest_result";

function loadInitialProfile(): UserProfile {
  try {
    const savedV2 = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      if (parsed && typeof parsed === "object") {
        return { ...DEFAULT_NIGERIAN_PROFILE, ...parsed };
      }
    }

    const legacySaved = localStorage.getItem(LEGACY_PROFILE_STORAGE_KEY);
    if (legacySaved) {
      const parsedLegacy = JSON.parse(legacySaved);
      if (parsedLegacy && typeof parsedLegacy === "object") {
        const migrated: UserProfile = { ...DEFAULT_NIGERIAN_PROFILE, ...parsedLegacy };
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(migrated));
        localStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
        return migrated;
      }
    }
  } catch (e) {
    console.error("Failed to load profile from localStorage:", e);
  }
  return DEFAULT_NIGERIAN_PROFILE;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "home" | "profile" | "analyze" | "results" | "diagnostics"
  >("home");

  // Load profile from canonical localStorage key with safe migration from legacy key
  const [profile, setProfile] = useState<UserProfile>(loadInitialProfile);

  // Selected opportunity for analysis
  const [selectedOpportunity, setSelectedOpportunity] = useState<OpportunityDetails>(
    PRESET_OPPORTUNITIES[0]
  );

  // Latest analysis result (only populated when a real analysis is run or updated)
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(() => {
    try {
      const stale = localStorage.getItem(LEGACY_RESULT_STORAGE_KEY);
      if (stale) {
        localStorage.removeItem(LEGACY_RESULT_STORAGE_KEY);
      }
      const saved = localStorage.getItem(RESULT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  // Backend health status
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean>(true);

  // Sync profile changes to canonical localStorage key
  const handleSaveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(newProfile));
    localStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
  };

  // Select an opportunity and jump to analyze page
  const handleSelectOpportunity = (opp: OpportunityDetails) => {
    setSelectedOpportunity(opp);
    setActiveTab("analyze");
  };

  // When analysis completes from backend
  const handleAnalysisComplete = (result: AnalysisResult) => {
    setCurrentResult(result);
    localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(result));
    setActiveTab("results");
  };

  // Reset demo workspace
  const handleResetAllData = () => {
    localStorage.removeItem(LEGACY_PROFILE_STORAGE_KEY);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(LEGACY_RESULT_STORAGE_KEY);
    localStorage.removeItem(RESULT_STORAGE_KEY);
    setProfile(DEFAULT_NIGERIAN_PROFILE);
    setSelectedOpportunity(PRESET_OPPORTUNITIES[0]);
    setCurrentResult(null);
    setActiveTab("home");
  };

  // Check health on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch("/api/health");
        setIsBackendHealthy(res.ok);
      } catch (err) {
        setIsBackendHealthy(false);
      }
    };
    checkHealth();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        hasResults={Boolean(currentResult)}
        isBackendHealthy={isBackendHealthy}
      />

      {/* Main Page Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === "home" && (
          <HomePage
            profile={profile}
            onSelectOpportunity={handleSelectOpportunity}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "profile" && (
          <ProfilePage
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onNavigateToAnalyze={() => setActiveTab("analyze")}
          />
        )}

        {activeTab === "analyze" && (
          <AnalyzePage
            profile={profile}
            selectedOpportunity={selectedOpportunity}
            onSelectOpportunity={setSelectedOpportunity}
            onAnalysisComplete={handleAnalysisComplete}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "results" && (
          <ResultsPage
            result={currentResult}
            profile={profile}
            onNavigateToAnalyze={() => setActiveTab("analyze")}
            onNavigateToHome={() => setActiveTab("home")}
          />
        )}

        {activeTab === "diagnostics" && (
          <DiagnosticsPage onResetAllData={handleResetAllData} />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/90 bg-slate-950 py-8 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-3 w-5 rounded-xs overflow-hidden border border-slate-800 shadow-sm">
              <div className="w-1/3 bg-[#008751]" />
              <div className="w-1/3 bg-white" />
              <div className="w-1/3 bg-[#008751]" />
            </div>
            <span className="font-bold text-slate-200 font-display">
              OpportunityAI Nigeria
            </span>
            <span className="text-slate-500 hidden md:inline">• Empowering Nigerian Talents, MSMEs & Innovators</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400">
            <button
              onClick={() => setActiveTab("home")}
              className="hover:text-slate-200 transition-colors"
            >
              Explore Grants
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className="hover:text-slate-200 transition-colors"
            >
              Applicant Profile
            </button>
            <button
              onClick={() => setActiveTab("analyze")}
              className="hover:text-slate-200 transition-colors"
            >
              Analyze Opportunity
            </button>
            <button
              onClick={() => setActiveTab("diagnostics")}
              className="hover:text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isBackendHealthy ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              <span>System Status</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
