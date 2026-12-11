import React, { useState, useEffect } from "react";
import { 
  User, 
  Building2, 
  GraduationCap, 
  MapPin, 
  Phone, 
  Mail, 
  FileText, 
  Award, 
  CheckCircle2, 
  Plus, 
  X, 
  Sparkles, 
  ShieldCheck, 
  Save, 
  RotateCcw,
  Briefcase,
  Layers
} from "lucide-react";
import { UserProfile, NigerianState, UserCategory, NYSCStatus, CACStatus } from "../types";
import { DEFAULT_NIGERIAN_PROFILE, GODWIN_PROFILE, CHIDUBEM_PROFILE } from "../data/presets";

interface ProfilePageProps {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  onNavigateToAnalyze: () => void;
}

export const NIGERIAN_STATES: NigerianState[] = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
  "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau",
  "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

export const USER_CATEGORIES: UserCategory[] = [
  "MSME / Startup Founder",
  "Tech Talent / Developer / Product",
  "Agri-entrepreneur / Farmer",
  "Contractor / Engineering Vendor",
  "Recent Graduate / NYSC",
  "Undergraduate Student",
  "Creative Economy / Media / Artist",
  "Researcher / Academic"
];

export const NYSC_STATUSES: NYSCStatus[] = [
  "Completed / Discharged",
  "Currently Serving",
  "Exempted",
  "Undergraduate (Not Yet)"
];

export const CAC_STATUSES: CACStatus[] = [
  "Registered (Limited Liability / RC)",
  "Registered (Business Name / BN)",
  "Incorporated Trustee / NGO",
  "Not Yet Registered"
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  onSaveProfile,
  onNavigateToAnalyze,
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [newSkill, setNewSkill] = useState("");
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Sync local form state when parent profile prop changes (e.g. workspace reset)
  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  // Calculate profile completeness
  const calculateCompleteness = () => {
    let score = 0;
    if (formData.fullName) score += 15;
    if (formData.email) score += 10;
    if (formData.phone) score += 10;
    if (formData.state) score += 10;
    if (formData.skills && formData.skills.length > 0) score += 15;
    if (formData.academicQualification) score += 10;
    if (formData.bio) score += 10;
    if (formData.cacStatus && formData.cacStatus !== "Not Yet Registered") score += 10;
    if (formData.cvOrSummaryText) score += 10;
    return Math.min(100, score);
  };

  const completeness = calculateCompleteness();

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(formData);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleLoadGodwin = () => {
    setFormData(GODWIN_PROFILE);
    onSaveProfile(GODWIN_PROFILE);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const handleLoadChidubem = () => {
    setFormData(CHIDUBEM_PROFILE);
    onSaveProfile(CHIDUBEM_PROFILE);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-900/90 border border-stone-800 rounded-2xl p-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <User className="w-6 h-6 text-emerald-400" />
            <span>My Nigerian Applicant & Developer Profile</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            This information powers our Meta Llama AI matching engine to evaluate technical skills, project prototypes, and opportunity readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-load-godwin-profile"
            type="button"
            onClick={handleLoadGodwin}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 hover:text-emerald-100 text-xs font-semibold border border-emerald-700/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Load Godwin (AI Dev)</span>
          </button>

          <button
            id="btn-load-sample-profile"
            type="button"
            onClick={handleLoadChidubem}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-xs font-medium border border-stone-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-stone-400" />
            <span>Load Chidubem (MSME)</span>
          </button>

          <button
            id="btn-save-profile-top"
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-all hover:scale-[1.02]"
          >
            <Save className="w-3.5 h-3.5 text-emerald-200" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Saved Notification Toast */}
      {showSavedToast && (
        <div className="bg-emerald-950 border border-emerald-700 text-emerald-200 px-4 py-3 rounded-xl flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Profile successfully saved to your local workspace.</span>
          </div>
          <button
            onClick={onNavigateToAnalyze}
            className="text-xs font-bold text-white underline hover:text-emerald-300"
          >
            Analyze Opportunity Now →
          </button>
        </div>
      )}

      {/* Profile Readiness & Nigerian Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-400">Profile Readiness</span>
            <span className="text-sm font-bold text-emerald-400">{completeness}%</span>
          </div>
          <div className="w-full h-2.5 bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${completeness}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-stone-400 leading-tight">
            {completeness >= 80
              ? "Comprehensive profile! High AI evaluation accuracy guaranteed."
              : "Fill in CAC status and track record to maximize matching accuracy."}
          </p>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-400">
            <span>CAC Registration</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-base font-bold text-white truncate">
            {formData.cacStatus.split(" ")[0]} {formData.rcOrBnNumber ? `(${formData.rcOrBnNumber})` : ""}
          </p>
          <p className="text-[11px] text-stone-400">
            {formData.cacStatus.includes("RC")
              ? "Eligible for Federal Tenders & BOI Loans"
              : formData.cacStatus.includes("BN")
              ? "Eligible for SMEDAN Grants & Youth Funds"
              : "Eligible for Student & Ideation Fellowships"}
          </p>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-400">
            <span>Location & NYSC</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-base font-bold text-white">
            {formData.state} • {formData.nyscStatus.split(" ")[0]}
          </p>
          <p className="text-[11px] text-stone-400">
            Geopolitical zone verified for state-allocated funding quotas.
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Personal & Geographic Details */}
        <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white border-b border-stone-800 pb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-400" />
            <span>1. Personal & Contact Information</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Full Name (As on NIN / Bank Account)</label>
              <input
                id="profile-fullName"
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                placeholder="e.g. Chidubem Adebayo"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Email Address</label>
              <input
                id="profile-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="e.g. chidubem@example.com"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Phone Number (Nigerian Code)</label>
              <input
                id="profile-phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="e.g. +234 803 456 7890"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Primary State in Nigeria</label>
              <select
                id="profile-state"
                value={formData.state}
                onChange={(e) => handleInputChange("state", e.target.value as NigerianState)}
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              >
                {NIGERIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">City / Local Government Area (LGA)</label>
              <input
                id="profile-city"
                type="text"
                value={formData.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
                placeholder="e.g. Yaba, Lagos Mainland LGA"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Applicant Archetype / Category</label>
              <select
                id="profile-category"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value as UserCategory)}
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              >
                {USER_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Education, NYSC & Skills */}
        <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white border-b border-stone-800 pb-3 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span>2. Academic Background, NYSC & Skills</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Highest Academic Qualification</label>
              <input
                id="profile-academic"
                type="text"
                value={formData.academicQualification}
                onChange={(e) => handleInputChange("academicQualification", e.target.value)}
                placeholder="e.g. B.Sc Computer Science (UNILAG) / HND / OND / M.Sc"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">NYSC Standing</label>
              <select
                id="profile-nysc"
                value={formData.nyscStatus}
                onChange={(e) => handleInputChange("nyscStatus", e.target.value as NYSCStatus)}
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              >
                {NYSC_STATUSES.map((stat) => (
                  <option key={stat} value={stat}>
                    {stat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Skills Multi-Tag */}
          <div className="space-y-2">
            <label className="text-stone-300 text-xs font-medium">Core Skills & Competencies</label>
            <div className="flex gap-2">
              <input
                id="profile-skill-input"
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="e.g. Agri-Tech, Financial Modeling, React, Solar EPC (Press Enter)"
                className="flex-1 px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-lg text-xs sm:text-sm text-stone-200 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-emerald-400 font-semibold text-xs border border-stone-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 text-xs font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3: Enterprise & CAC Compliance (Crucial for Nigerian Tenders & Grants) */}
        <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white border-b border-stone-800 pb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>3. Enterprise, CAC & Financial Track Record</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Registered Business / Venture Name</label>
              <input
                id="profile-bizName"
                type="text"
                value={formData.businessName || ""}
                onChange={(e) => handleInputChange("businessName", e.target.value)}
                placeholder="e.g. Agrilink Technologies Nigeria Ltd"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Corporate Affairs Commission (CAC) Status</label>
              <select
                id="profile-cacStatus"
                value={formData.cacStatus}
                onChange={(e) => handleInputChange("cacStatus", e.target.value as CACStatus)}
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              >
                {CAC_STATUSES.map((cac) => (
                  <option key={cac} value={cac}>
                    {cac}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">RC / BN Registration Number</label>
              <input
                id="profile-rcNumber"
                type="text"
                value={formData.rcOrBnNumber || ""}
                onChange={(e) => handleInputChange("rcOrBnNumber", e.target.value)}
                placeholder="e.g. RC 1894022 or BN 310492"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Industry Sector</label>
              <input
                id="profile-industry"
                type="text"
                value={formData.industrySector}
                onChange={(e) => handleInputChange("industrySector", e.target.value)}
                placeholder="e.g. Agri-Tech, Renewable Energy, FinTech, Creative"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Years in Operation</label>
              <input
                id="profile-yearsOp"
                type="text"
                value={formData.yearsOfOperation}
                onChange={(e) => handleInputChange("yearsOfOperation", e.target.value)}
                placeholder="e.g. 2 Years"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Monthly Revenue Range (NGN)</label>
              <input
                id="profile-monthlyRev"
                type="text"
                value={formData.monthlyRevenueRangeNaira}
                onChange={(e) => handleInputChange("monthlyRevenueRangeNaira", e.target.value)}
                placeholder="e.g. ₦3,500,000 - ₦8,000,000 / month"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Team Size</label>
              <input
                id="profile-teamSize"
                type="text"
                value={formData.teamSize}
                onChange={(e) => handleInputChange("teamSize", e.target.value)}
                placeholder="e.g. 6 Full-time staff (4 Engineers, 2 Operations)"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Target Funding / Contract Range</label>
              <input
                id="profile-targetFunding"
                type="text"
                value={formData.targetFundingRange}
                onChange={(e) => handleInputChange("targetFundingRange", e.target.value)}
                placeholder="e.g. ₦15,000,000 - ₦50,000,000 (or $25k - $75k)"
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs sm:text-sm">
            <label className="text-stone-300 font-medium">Past Grants, Tenders or Awards</label>
            <input
              id="profile-pastGrants"
              type="text"
              value={formData.pastGrantsOrAwards}
              onChange={(e) => handleInputChange("pastGrantsOrAwards", e.target.value)}
              placeholder="e.g. Lagos Innovates Workspace Grant (2024), TEF Alumnus, NITDA Hackathon Finalist"
              className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Section 4: Narrative Bio & Summary */}
        <div className="bg-stone-900/80 border border-stone-800 rounded-xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white border-b border-stone-800 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>4. Professional Bio & Track Record Summary</span>
          </h2>

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">Short Executive Bio</label>
              <textarea
                id="profile-bio"
                rows={3}
                value={formData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
                placeholder="Brief summary of your background, vision, and leadership in Nigeria..."
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-stone-300 font-medium">
                CV / Enterprise Traction / Proposal Narrative (Paste text)
              </label>
              <textarea
                id="profile-cvText"
                rows={5}
                value={formData.cvOrSummaryText}
                onChange={(e) => handleInputChange("cvOrSummaryText", e.target.value)}
                placeholder="Paste key CV milestones, company metrics, technology stack, smallholder farmer count, or commercial traction here..."
                className="w-full px-3.5 py-2.5 bg-stone-950 border border-stone-800 rounded-lg text-stone-200 font-mono text-xs focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Bottom Save Action */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            id="btn-save-profile-bottom"
            type="submit"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/40 transition-all hover:scale-[1.01]"
          >
            <Save className="w-4 h-4 text-emerald-100" />
            <span>Save Profile & Continue</span>
          </button>
        </div>
      </form>
    </div>
  );
};
