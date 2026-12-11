import React, { useState } from "react";
import { 
  Compass, 
  User, 
  Sparkles, 
  BarChart3, 
  Activity, 
  Menu, 
  X,
  CheckCircle2,
  ChevronRight
} from "lucide-react";
import { UserProfile } from "../types";

interface NavbarProps {
  activeTab: "home" | "profile" | "analyze" | "results" | "diagnostics";
  setActiveTab: (tab: "home" | "profile" | "analyze" | "results" | "diagnostics") => void;
  profile: UserProfile;
  hasResults: boolean;
  isBackendHealthy: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  profile,
  hasResults,
  isBackendHealthy,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: "home" | "profile" | "analyze" | "results" | "diagnostics") => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Zone 1: Brand Wordmark (Single text element, no adjacent pill island) */}
          <div 
            id="brand-logo-btn"
            onClick={() => handleNavClick("home")}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold shadow-md shadow-emerald-950/50 group-hover:bg-emerald-500 transition-colors">
              <span className="font-display font-extrabold text-base tracking-tighter">NG</span>
              <div className="absolute -bottom-0.5 -right-0.5 flex h-2 w-3.5 rounded-xs overflow-hidden border border-slate-900 shadow-sm">
                <div className="w-1/3 bg-[#008751]" />
                <div className="w-1/3 bg-white" />
                <div className="w-1/3 bg-[#008751]" />
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
                Opportunity<span className="text-emerald-400">AI</span>
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:block tracking-wide">
                Nigeria Grants & Tenders Intelligence
              </span>
            </div>
          </div>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              id="nav-tab-home"
              onClick={() => handleNavClick("home")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === "home"
                  ? "bg-slate-800 text-emerald-400 shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-900"
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Explore Grants</span>
            </button>

            <button
              id="nav-tab-profile"
              onClick={() => handleNavClick("profile")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === "profile"
                  ? "bg-slate-800 text-emerald-400 shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-900"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>
                {profile.fullName ? `Profile: ${profile.fullName.split(" ")[0]}` : "Applicant Profile"}
              </span>
              {profile.cacStatus && profile.cacStatus.startsWith("Registered") && (
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              )}
            </button>

            <button
              id="nav-tab-results"
              onClick={() => handleNavClick("results")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === "results"
                  ? "bg-slate-800 text-emerald-400 shadow-sm"
                  : "text-slate-300 hover:text-white hover:bg-slate-900"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analysis Results</span>
              {hasResults && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>

            <button
              id="nav-tab-diagnostics"
              onClick={() => handleNavClick("diagnostics")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === "diagnostics"
                  ? "bg-slate-800 text-emerald-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Diagnostics</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isBackendHealthy ? "bg-emerald-400" : "bg-amber-400"
                }`}
                title={isBackendHealthy ? "Backend Connected" : "Connection Check"}
              />
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Desktop) + Mobile Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              id="nav-btn-analyze"
              onClick={() => handleNavClick("analyze")}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/40 transition-transform active:scale-95 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
              <span>Analyze Opportunity</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              id="mobile-nav-toggle"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-800/80 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <button
              onClick={() => handleNavClick("home")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "home"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-200 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4" />
                <span>Explore Grants & Tenders</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              onClick={() => handleNavClick("profile")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "profile"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-200 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <User className="w-4 h-4" />
                <span>My Applicant Profile</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">{profile.state || "Unset"}</span>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            </button>

            <button
              onClick={() => handleNavClick("analyze")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === "analyze"
                  ? "bg-emerald-600 text-white"
                  : "bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 hover:bg-emerald-900/60"
              }`}
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4" />
                <span>Run Opportunity Analysis</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleNavClick("results")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "results"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-200 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className="w-4 h-4" />
                <span>View Analysis Results</span>
              </div>
              {hasResults && (
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  Ready
                </span>
              )}
            </button>

            <button
              onClick={() => handleNavClick("diagnostics")}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "diagnostics"
                  ? "bg-slate-800 text-emerald-400"
                  : "text-slate-400 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4" />
                <span>System Diagnostics</span>
              </div>
              <span
                className={`w-2 h-2 rounded-full ${
                  isBackendHealthy ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
