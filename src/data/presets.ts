import { UserProfile, OpportunityDetails } from "../types";

export const GODWIN_PROFILE: UserProfile = {
  id: "profile_godwin",
  fullName: "Godwin",
  email: "godwin.dev@opportunityai.ng",
  phone: "+234 812 345 6789",
  state: "Lagos",
  city: "Lagos Mainland, Lagos",
  category: "Tech Talent / Developer / Product",
  academicQualification: "B.Sc Computer Science / Software Engineering",
  nyscStatus: "Completed / Discharged",
  skills: [
    "Meta Llama (Llama 3.3 70B)",
    "Groq Fast Inference API",
    "Full-Stack AI Engineering",
    "TypeScript & React",
    "Node.js & Express",
    "Python AI Pipelines",
    "Prompt Engineering",
    "Zod Schema Validation",
    "Nigerian Opportunity Matching"
  ],
  bio: "Full-stack AI developer and creator of OpportunityAI Nigeria—a real, live working AI platform powered by server-side Meta Llama inference (llama-3.3-70b-versatile via Groq) that evaluates grant proposals, analyzes Nigerian statutory readiness, and generates winning pitches for African innovators.",
  businessName: "OpportunityAI Nigeria",
  cacStatus: "Not Yet Registered",
  rcOrBnNumber: "",
  industrySector: "Artificial Intelligence & Developer Tools",
  yearsOfOperation: "1 Year (Active Working Solution & Live Deployment)",
  monthlyRevenueRangeNaira: "Pre-revenue / Early-Stage AI Product",
  teamSize: "Solo Developer / Technical Creator",
  targetFundingRange: "US$5,000 (Equity-free funding & Meta Ad credits)",
  pastGrantsOrAwards: "Built and deployed live Meta Llama AI prototype (OpportunityAI Nigeria)",
  cvOrSummaryText: `Summary of Godwin's Profile & AI Portfolio:
- Developer & Creator: Godwin, Nigerian software engineer specializing in generative AI and full-stack system architecture.
- Real Working Product: Architected and deployed OpportunityAI Nigeria, a production-ready web application integrated with server-side Meta Llama (llama-3.3-70b-versatile via Groq) for single-pass structured analysis of Nigerian opportunities, statutory gap assessments, interactive proposal coaching, and real-time AI telemetry.
- Evidence of Meta AI Implementation: Hands-on implementation of Meta Llama model inference, Zod schema validation, REST API routing, responsive Tailwind UI, and sub-second token delivery.
- Goal: Pitch OpportunityAI Nigeria at GITEX Nigeria in the AI Academy Nigeria Pitchathon to scale with Meta compute, expand support for Nigerian languages, and compete for the top 2 global summit placement in Istanbul.`
};

export const DEFAULT_NIGERIAN_PROFILE: UserProfile = GODWIN_PROFILE;

export const CHIDUBEM_PROFILE: UserProfile = {
  id: "profile_ng_default",
  fullName: "Chidubem Adebayo",
  email: "chidubem.adebayo@opportunityai.ng",
  phone: "+234 803 456 7890",
  state: "Lagos",
  city: "Yaba, Lagos",
  category: "MSME / Startup Founder",
  academicQualification: "B.Sc Computer Science, University of Lagos (First Class Hons)",
  nyscStatus: "Completed / Discharged",
  skills: [
    "Software Architecture",
    "Agri-Tech Systems",
    "Product Management",
    "Financial Modeling",
    "Cold Chain Logistics",
    "React & TypeScript",
    "Python Data Pipelines"
  ],
  bio: "Founder of Agrilink West Africa, an agri-tech logistics venture connecting smallholder grain and poultry farmers in Ogun, Oyo, and Kaduna with urban FMCG processors in Lagos. Passionate about post-harvest loss reduction and sustainable African food systems.",
  businessName: "Agrilink Technologies Nigeria Ltd",
  cacStatus: "Registered (Limited Liability / RC)",
  rcOrBnNumber: "RC 1894022",
  industrySector: "Agri-Tech & Logistics",
  yearsOfOperation: "2 Years",
  monthlyRevenueRangeNaira: "₦3,500,000 - ₦8,000,000 / month",
  teamSize: "6 Full-time staff (4 Engineers, 2 Operations)",
  targetFundingRange: "₦15,000,000 - ₦50,000,000 (or $25,000 - $75,000)",
  pastGrantsOrAwards: "Lagos Innovates Workspace Grant (2024), Top 10 NITDA Hackathon Finalist",
  cvOrSummaryText: `Summary of Founder & Enterprise:
- Founder: Chidubem Adebayo, 27 years old, Nigerian citizen. Ex-Senior Software Engineer at Paystack/Flutterwave ecosystem.
- Enterprise: Agrilink Logistics (CAC RC 1894022). Active TIN and Tax Clearance from Lagos State LIRS & FIRS.
- Traction: Over 420 metric tonnes of farm produce aggregated and delivered in 2025 across South-West Nigeria. 180 registered smallholder farming clusters onboarded.
- Tech Stack: Mobile USSD + Web portal for offline rural aggregation and digital proof-of-delivery with escrow payments.
- Seeking expansion capital to establish 2 decentralized cold-storage aggregation hubs in Epe and Ibadan.`
};

export const PRESET_OPPORTUNITIES: OpportunityDetails[] = [
  {
    id: "opp_ai_academy_nigeria",
    title: "AI Academy Nigeria Pitchathon",
    type: "Tech Accelerator & Incubation",
    hostOrganization: "Meta, in partnership with 3MTT and FMCIDE, delivered by RAIN",
    locationScope: "Nigeria (10 Shortlisted pitch at GITEX Nigeria / Top 2 attend Meta AI Summit in Istanbul)",
    fundingAmountOrSalary: "Top 2 receive US$5,000 equity-free funding, Meta advertising credits & attendance at Meta AI Summit in Istanbul",
    currency: "USD",
    deadline: "August 21, 2026",
    websiteOrRfpUrl: "https://ai.meta.com",
    targetApplicantType: "Nigerian developers, startups and teams with an early-stage AI idea, working solution or product building with Meta AI technologies",
    requiredQualifications: "Open to Nigerian developers, startups, and teams with an early-stage AI idea, working solution, or product built using Meta AI technologies.",
    eligibilityCriteria: `1. Open to Nigerian developers, startups, and teams.
2. Must have an early-stage AI idea, working solution, or product.
3. Must build using Meta AI technologies (such as Meta Llama open-source models).
4. Application deadline: August 21, 2026.
5. 10 shortlisted applicants will be invited to pitch at GITEX Nigeria.
6. Top 2 winners receive US$5,000 equity-free funding, Meta advertising credits, and the opportunity to attend Meta's AI Summit in Istanbul.
7. Official Eligibility Notice: CAC corporate registration, FIRS Tax Clearance Certificates (TCC), NYSC completion, SCUML, and commercial revenue are NOT mandatory eligibility requirements.`,
    description: `The AI Academy Nigeria Pitchathon is hosted by Meta, in partnership with 3MTT and the Federal Ministry of Communications, Innovation and Digital Economy (FMCIDE), and delivered by RAIN. The program is designed for Nigerian developers, startups, and teams building early-stage AI ideas, working solutions, or products using Meta AI technologies. Ten shortlisted applicants will pitch at GITEX Nigeria, and the top 2 winners will each receive US$5,000 in equity-free funding, Meta advertising credits, and an all-expenses-paid opportunity to attend Meta's AI Summit in Istanbul.`,
    customEvaluationFocus: "Evaluate OpportunityAI Nigeria as a real working prototype utilizing server-side Meta Llama inference through Groq as direct evidence of Meta AI technology implementation. Do not invent a HealthBot or any unrelated product. Do not require CAC, FIRS/TCC, NYSC, or SCUML."
  },
  {
    id: "opp_tef_2026",
    title: "Tony Elumelu Foundation (TEF) Entrepreneurship Programme 2026",
    type: "Grant & Non-Dilutive Funding",
    hostOrganization: "The Tony Elumelu Foundation",
    locationScope: "All 36 States in Nigeria & 54 African Countries",
    fundingAmountOrSalary: "$5,000 Non-refundable Seed Capital + 12-Week Mentorship",
    currency: "USD",
    deadline: "2026-03-31",
    websiteOrRfpUrl: "https://www.tonyelumelufoundation.org",
    targetApplicantType: "Early-stage entrepreneurs, startup founders, innovators across Africa (under 5 years in operation)",
    requiredQualifications: "Open to African citizens aged 18+, legally registered business in Africa or viable MVP with commercial traction.",
    eligibilityCriteria: `1. Open to all Africans across 54 countries, with strong preference for job creation potential.
2. Businesses can be at ideation or early growth stage (0-5 years).
3. Evaluated on 5 core pillars: Feasibility, Market Opportunity, Financial Understanding, Scalability, and Leadership/Traction.
4. Applicants must submit a video pitch and business model overview.
5. Successful entrepreneurs receive $5,000 seed grant + access to TEFConnect global investor network.`,
    description: `The Tony Elumelu Foundation Entrepreneurship Programme is Africa's leading philanthropic initiative committed to empowering African entrepreneurs. Selected applicants undergo world-class business management training, bespoke mentorship, and receive a non-refundable $5,000 seed funding to scale their transformative ventures.`,
    customEvaluationFocus: "Evaluate scalability, job creation in Nigeria, and financial clarity for the $5k seed deployment."
  },
  {
    id: "opp_smedan_msme",
    title: "SMEDAN National Enterprise Development Matching Fund (NEDP)",
    type: "Grant & Non-Dilutive Funding",
    hostOrganization: "Small and Medium Enterprises Development Agency of Nigeria (SMEDAN) / BOI",
    locationScope: "Federal Republic of Nigeria (All Geopolitical Zones)",
    fundingAmountOrSalary: "₦5,000,000 to ₦25,000,000 (Blended Grant & Single-Digit Loan at 9% p.a.)",
    currency: "NGN",
    deadline: "2026-05-15",
    websiteOrRfpUrl: "https://smedan.gov.ng/matching-fund",
    targetApplicantType: "Registered Nigerian MSMEs, Cooperatives, Agro-processors, and Tech Innovators",
    requiredQualifications: "CAC Registration (RC or BN), Valid SMEDAN Unique Identification Number (SUIN), BVN, 1 Year Financial Records.",
    eligibilityCriteria: `1. Must possess a valid SMEDAN SUIN registration.
2. Verified CAC Registration Certificate (Limited or Business Name).
3. Demonstrated local value addition, employment generation for Nigerian youth, and import substitution.
4. Bank Verification Number (BVN), National Identity Number (NIN), and clear credit bureau standing.
5. Business plan detailing raw material sourcing within Nigeria.`,
    description: `SMEDAN, in partnership with the Bank of Industry (BOI), provides credit facilities and counterpart grant matching for promising Nigerian micro, small, and medium enterprises. The fund prioritizes light manufacturing, agriculture, renewable energy, and tech-enabled logistics that stimulate economic productivity.`,
    customEvaluationFocus: "Scrutinize CAC compliance, SMEDAN SUIN requirements, and local economic impact."
  },
  {
    id: "opp_3mtt_innovation",
    title: "3MTT / NITDA Tech Talent & Innovation Accelerator Fund",
    type: "Tech Accelerator & Incubation",
    hostOrganization: "National Information Technology Development Agency (NITDA) & Federal Ministry of Communications",
    locationScope: "Nigeria (Tech hubs across 36 states and FCT)",
    fundingAmountOrSalary: "₦10,000,000 Equity-free Grant + Cloud Credits ($10,000) + Federal Tech Contracts fast-track",
    currency: "NGN",
    deadline: "2026-06-30",
    websiteOrRfpUrl: "https://3mtt.nitda.gov.ng",
    targetApplicantType: "Tech founders, 3MTT Fellows, AI researchers, and Software Engineering startups",
    requiredQualifications: "Working prototype or software deployment, Nigerian founder composition (min 51%), integration of AI/deep tech.",
    eligibilityCriteria: `1. Tech startup with minimum viable product (MVP) in FinTech, AgriTech, EdTech, GovTech, or HealthTech.
2. Inclusion of 3MTT graduates/fellows on technical engineering team is highly favored.
3. Registered with CAC and compliant with Nigeria Data Protection Act (NDPA).
4. Demonstrable ability to deploy solutions addressing national economic priorities.`,
    description: `NITDA's Innovation Accelerator provides catalytic support to high-growth Nigerian digital ventures. Recipients gain direct access to government pilot projects, mentorship from leading Silicon Valley & Lagos ecosystem veterans, and non-dilutive innovation grants.`,
    customEvaluationFocus: "Focus on technical architecture, AI capability, and integration with Nigerian tech talent ecosystem."
  },
  {
    id: "opp_solar_tender_rea",
    title: "Rural Electrification Agency (REA) - Federal Solar Mini-Grid Procurement Tender",
    type: "Federal / State Government Tender",
    hostOrganization: "Rural Electrification Agency (REA) / Federal Ministry of Power",
    locationScope: "Northern & South-East Nigeria Rural Communities",
    fundingAmountOrSalary: "₦45,000,000 to ₦180,000,000 Contract Value",
    currency: "NGN",
    deadline: "2026-04-20",
    websiteOrRfpUrl: "https://rea.gov.ng/procurement",
    targetApplicantType: "Renewable energy contractors, engineering firms, indigenous EPC consortiums",
    requiredQualifications: "CAC RC Certificate, 3 Years Audited Accounts, FIRS Tax Clearance Certificate (TCC), ITF Compliance, PENCOM, NSITF, BPP Federal Contractor Database Registration.",
    eligibilityCriteria: `1. Evidence of Certificate of Incorporation with the Corporate Affairs Commission (CAC).
2. Valid Tax Clearance Certificate (TCC) for the last three years (2023, 2024, 2025).
3. Evidence of Industrial Training Fund (ITF) Compliance Certificate.
4. Evidence of Pension Commission (PENCOM) Compliance Certificate.
5. Evidence of Nigeria Social Insurance Trust Fund (NSITF) Compliance Certificate.
6. Evidence of registration on the National Database of Federal Contractors, Consultants and Service Providers (BPP).
7. Sworn Affidavit disclosing whether any officer of the relevant committees of REA or BPP is a former or present Director.`,
    description: `The Rural Electrification Agency invites sealed technical and commercial bids from competent, reputable Nigerian EPC contractors for the design, procurement, construction, and commissioning of solar hybrid mini-grids and solar home systems for unserved agricultural clusters across Nigeria.`,
    customEvaluationFocus: "Check strict Bureau of Public Procurement (BPP) and Nigerian statutory compliance."
  },
  {
    id: "opp_google_africa",
    title: "Google for Startups Accelerator: Africa (AI & Growth Cohort)",
    type: "Tech Accelerator & Incubation",
    hostOrganization: "Google for Startups Africa",
    locationScope: "Pan-Africa (Nigeria, Kenya, Ghana, South Africa, Rwanda, Egypt)",
    fundingAmountOrSalary: "$350,000 in Google Cloud Credits + Equity-Free Support + Investor Showcase",
    currency: "USD",
    deadline: "2026-07-15",
    websiteOrRfpUrl: "https://startup.google.com/accelerator/africa",
    targetApplicantType: "Seed to Series A African tech startups building scalable solutions utilizing Artificial Intelligence / Machine Learning",
    requiredQualifications: "Headquartered in Africa, proven product-market fit, demonstrated revenue or active user base, technical team utilizing AI.",
    eligibilityCriteria: `1. Startups from Seed to Series A stage with headquarters or core operations in an African nation.
2. Utilizing or planning to integrate AI/ML into their core product architecture.
3. Commitment from founders and C-level executives to participate in 10-week intensive hybrid masterclasses.
4. Strong leadership team with deep technical competency.`,
    description: `A 3-month equity-free virtual program providing African tech founders with technical mentorship from Google teams, AI masterclasses, Google Cloud credits, and direct introductions to leading global and regional venture capital investors.`,
    customEvaluationFocus: "Evaluate AI innovation depth, cloud scalability, and venture backability."
  }
];
