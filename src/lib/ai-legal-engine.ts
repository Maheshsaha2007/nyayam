import type { PracticeAreaSlug } from "./types";

interface KnowledgeEntry {
  category: PracticeAreaSlug;
  categoryLabel: string;
  keywords: string[];
  clarifyingQuestions: string[];
  steps: string[];
  applicableLaws: { section: string; description: string }[];
  documentsNeeded: string[];
  summaryNote: string;
}

const LEGAL_KNOWLEDGE: KnowledgeEntry[] = [
  {
    category: "cheque-bounce",
    categoryLabel: "Cheque Bounce (Section 138 NI Act)",
    keywords: ["cheque", "bounce", "dishonour", "138", "bank memo", "payment failed"],
    clarifyingQuestions: [
      "What is the exact date printed on the Bank Cheque Return Memo?",
      "Was the cheque issued against a legally enforceable debt or loan (and do you have an invoice/agreement)?",
      "Have you already sent a written demand notice within 30 days of receiving the return memo?",
    ],
    steps: [
      "Preserve the original dishonoured cheque and the signed Bank Return Memo immediately.",
      "Send a formal statutory Demand Notice through an advocate within 30 days of receiving the return memo, giving the drawer 15 days to pay.",
      "If payment is not received within 15 days of notice delivery, file a criminal complaint before the Judicial Magistrate First Class (JMFC) within the next 30 days.",
      "You may also seek interim compensation of up to 20% of the cheque amount under Section 143A during pendency.",
    ],
    applicableLaws: [
      {
        section: "Section 138, Negotiable Instruments Act, 1881",
        description: "Makes dishonour of a cheque for insufficiency of funds a punishable offence (up to 2 years imprisonment or twice the cheque amount as fine).",
      },
      {
        section: "Section 143A, Negotiable Instruments Act, 1881",
        description: "Empowers the court to direct interim compensation up to 20% of the cheque amount to the complainant.",
      },
    ],
    documentsNeeded: [
      "Original dishonoured cheque",
      "Original Bank Cheque Return Memo with stamp",
      "Copy of legal demand notice & Speed Post receipt/tracking",
      "Underlying loan agreement, invoice, or ledger proof",
    ],
    summaryNote: "Strict statutory timelines (30 days for notice, 15 days wait, 30 days to file) apply under Section 138.",
  },
  {
    category: "cyber-crime",
    categoryLabel: "Cyber Crime & Financial Fraud",
    keywords: ["upi", "scam", "fraud", "cyber", "hack", "account freeze", "phishing", "otp", "online"],
    clarifyingQuestions: [
      "When did the unauthorized transaction or cyber incident occur (within the last 24-72 hours)?",
      "Have you already reported the transaction on the National Cyber Crime Helpline (1930) or cybercrime.gov.in?",
      "Is your own bank account frozen under a cyber-cell lien, or are you the victim of fraud?",
    ],
    steps: [
      "Immediately call 1930 and file a complaint on cybercrime.gov.in with transaction UTR numbers so funds can be put on hold.",
      "Notify your bank's fraud desk in writing within 3 working days to claim zero/limited liability under RBI guidelines.",
      "Lodge a written complaint / e-FIR at your local Cyber Crime Police Station enclosing screenshots and bank statements.",
      "If your account was wrongly frozen due to a P2P chain transaction, apply for unfreezing before the Magistrate under BNSS.",
    ],
    applicableLaws: [
      {
        section: "Section 66C & 66D, Information Technology Act, 2000",
        description: "Punishes identity theft and cheating by personation using computer resources or communication devices.",
      },
      {
        section: "Section 318, Bharatiya Nyaya Sanhita (BNS), 2023",
        description: "Covers cheating and dishonestly inducing delivery of property (replaces IPC Section 420).",
      },
      {
        section: "RBI Circular on Limited Liability in Unauthorised Electronic Transactions",
        description: "Protects customers from loss if unauthorized transactions are reported promptly.",
      },
    ],
    documentsNeeded: [
      "6-month bank statement highlighting disputed UTR / UPI reference IDs",
      "1930 / cybercrime.gov.in acknowledgement number",
      "Screenshots of chats, phishing links, SMS alerts, and caller numbers",
      "Written intimation submitted to your bank branch",
    ],
    summaryNote: "Reporting within the 'golden hour' on 1930 maximizes the chance of freezing trail funds.",
  },
  {
    category: "domestic-violence",
    categoryLabel: "Domestic Violence & Protection",
    keywords: ["domestic", "husband", "beat", "abuse", "violence", "in-laws", "dowry", "cruelty", "181"],
    clarifyingQuestions: [
      "Are you currently in a safe physical location, or do you need immediate police/181 intervention?",
      "Have you documented any injuries (medical MLC) or saved threatening messages/recordings?",
      "Are you seeking a Protection Order, Residence Order (right to stay in shared household), or monetary maintenance?",
    ],
    steps: [
      "If you are in immediate danger, call 112 (Police) or 181 (Women Helpline) right away.",
      "Visit a government hospital or clinic for a Medico-Legal Case (MLC) report if there is physical injury.",
      "File a Domestic Incident Report (DIR) through a Protection Officer or directly file an application before the Magistrate under Section 12 of PWDVA.",
      "Request interim ex-parte Protection Orders, Residence Orders, and monthly monetary relief.",
    ],
    applicableLaws: [
      {
        section: "Protection of Women from Domestic Violence Act, 2005 (PWDVA)",
        description: "Provides civil remedies including Protection Orders (Sec 18), Residence Orders (Sec 19), and Monetary Relief (Sec 20).",
      },
      {
        section: "Section 85, Bharatiya Nyaya Sanhita (BNS), 2023",
        description: "Criminalizes cruelty by husband or his relatives (replaces IPC Section 498A).",
      },
    ],
    documentsNeeded: [
      "Marriage certificate / wedding photographs",
      "Medical reports / MLC or photographs of injuries",
      "Chats, call recordings, or neighbour/witness statements",
      "Proof of shared household address and husband's income (if available)",
    ],
    summaryNote: "You have a legal right to reside in the shared household regardless of property ownership.",
  },
  {
    category: "divorce-family",
    categoryLabel: "Divorce, Custody & Family Law",
    keywords: ["divorce", "custody", "alimony", "maintenance", "marriage", "husband", "wife", "separation"],
    clarifyingQuestions: [
      "Are both spouses willing to file for a Mutual Consent Divorce, or is it a contested matter?",
      "How long have you been married and living separately?",
      "Are there minor children whose custody or maintenance needs to be decided?",
    ],
    steps: [
      "Determine whether mutual consent is viable; mutual consent divorce under Section 13B HMA is significantly faster (typically 6 months, with cooling-off waivable).",
      "Prepare a clear Memorandum of Understanding (MoU) covering alimony, Stridhan return, and child visitation/custody.",
      "If contested, gather documentary evidence of grounds (cruelty, desertion) and file before the Family Court having jurisdiction.",
      "Apply for interim maintenance if you lack independent income to support yourself or your children.",
    ],
    applicableLaws: [
      {
        section: "Section 13 & 13B, Hindu Marriage Act, 1955 (or Special Marriage Act)",
        description: "Governs contested and mutual consent divorce petitions before the Family Court.",
      },
      {
        section: "Section 144, Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023",
        description: "Entitles a spouse, minor children, or dependent parents to monthly maintenance (replaces CrPC Sec 125).",
      },
    ],
    documentsNeeded: [
      "Marriage registration certificate & wedding photos",
      "Address proof of both spouses",
      "Income/salary slips or ITRs (for maintenance determination)",
      "Birth certificates of children (if applicable)",
    ],
    summaryNote: "Family Courts encourage mediation first; a well-drafted MoU protects both parties.",
  },
  {
    category: "tenant-landlord",
    categoryLabel: "Tenant / Landlord & Deposit Disputes",
    keywords: ["rent", "tenant", "landlord", "deposit", "eviction", "lease", "flat", "house owner"],
    clarifyingQuestions: [
      "Do you have a registered or notarized written Rent Agreement, and what notice period does it specify?",
      "Is the dispute about non-refund of security deposit, sudden eviction, or unpaid rent?",
      "Have you sent a written notice via email/registered post demanding the deposit or possession?",
    ],
    steps: [
      "Review the lock-in period, notice period, and deduction clauses in your signed Rent Agreement.",
      "Document the condition of the premises at handover with timestamped photos/videos and utility bill receipts.",
      "Send a formal Legal Notice via Speed Post giving 15 days to refund the security deposit or vacate.",
      "If unresolved, file a claim before the Rent Authority / Civil Court under applicable State Rent Control or Model Tenancy Act rules.",
    ],
    applicableLaws: [
      {
        section: "Model Tenancy Act, 2021 / State Rent Control Acts",
        description: "Regulates security deposit caps, written tenancy agreements, and lawful eviction procedures.",
      },
      {
        section: "Section 106, Transfer of Property Act, 1882",
        description: "Prescribes notice requirements for termination of month-to-month leases.",
      },
    ],
    documentsNeeded: [
      "Signed Rent / Lease Agreement",
      "Bank transfer / UPI receipts for security deposit and monthly rent",
      "Handover photos, society NOC, and electricity/water final bills",
      "Copy of written notice or WhatsApp/email communication",
    ],
    summaryNote: "Landlords cannot forcibly evict or cut essential utilities without due legal process.",
  },
  {
    category: "consumer",
    categoryLabel: "Consumer Rights & Refund Disputes",
    keywords: ["consumer", "refund", "defective", "warranty", "insurance", "claim", "ecommerce", "builder", "service"],
    clarifyingQuestions: [
      "What is the total value of the product/service and when did the deficiency or rejection happen?",
      "Have you already raised a written grievance with the company's Grievance Officer or on the National Consumer Helpline (1915)?",
      "Do you have the tax invoice, warranty card, or insurance rejection letter?",
    ],
    steps: [
      "Raise a formal written complaint with the company's customer care / Grievance Officer and keep ticket numbers.",
      "Register the grievance on consumerhelpline.gov.in (NCH 1915) as a pre-litigation record.",
      "Send a 15-day Legal Notice demanding refund, replacement, or compensation for mental agony.",
      "File a complaint online via e-Daakhil (edaakhil.nic.in) before the District Consumer Disputes Redressal Commission (claims up to ₹50 lakh).",
    ],
    applicableLaws: [
      {
        section: "Consumer Protection Act, 2019 (Section 35)",
        description: "Allows consumers to file complaints for defective goods, deficiency in service, or unfair trade practices.",
      },
      {
        section: "Consumer Protection (E-Commerce) Rules, 2020",
        description: "Mandates grievance redressal timelines and prohibits arbitrary cancellation/refund denial by marketplaces.",
      },
    ],
    documentsNeeded: [
      "Tax invoice / purchase receipt / policy document",
      "Written complaint emails & company rejection/reply",
      "Photos/videos of defect or service failure",
      "Copy of Legal Notice (if sent)",
    ],
    summaryNote: "You can file a consumer complaint in the district where you reside or work, without needing to travel to the company's headquarters.",
  },
  {
    category: "labour-employment",
    categoryLabel: "Labour, Salary & Employment",
    keywords: ["salary", "terminated", "fired", "pf", "gratuity", "hr", "employer", "posh", "notice period", "job"],
    clarifyingQuestions: [
      "Are you facing unpaid salary/F&F settlement, wrongful termination, or workplace harassment?",
      "What was your role/designation and how long were you employed with the organization?",
      "Do you have your appointment letter, payslips, and termination/resignation emails?",
    ],
    steps: [
      "Preserve your offer letter, last 6 months' payslips, Form 16, and all HR email threads on a personal device.",
      "Send a polite, formal demand email to HR and Management specifying exact dues and a 15-day timeline.",
      "Issue an advocate-drafted Legal Notice for recovery of unpaid wages, gratuity, or PF.",
      "Approach the Labour Commissioner (if covered under Industrial Disputes / Shops & Establishments Act) or Civil Court for breach of contract.",
    ],
    applicableLaws: [
      {
        section: "Payment of Wages Act & Shops and Establishments Acts",
        description: "Mandates timely disbursement of earned salary and full & final settlement.",
      },
      {
        section: "Payment of Gratuity Act, 1972",
        description: "Entitles employees with 5+ years of continuous service to statutory gratuity.",
      },
      {
        section: "POSH Act, 2013",
        description: "Protects women against sexual harassment at the workplace via Internal Complaints Committee (ICC).",
      },
    ],
    documentsNeeded: [
      "Appointment / Offer Letter & Employment Contract",
      "Last 6 months' payslips and bank credit statements",
      "Termination letter / relieving letter / resignation acceptance",
      "EPFO UAN passbook (if PF is disputed)",
    ],
    summaryNote: "An employer cannot arbitrarily withhold earned wages for work already performed.",
  },
  {
    category: "property",
    categoryLabel: "Property, Land & RERA",
    keywords: ["property", "land", "rera", "builder", "ancestral", "partition", "sale deed", "registry", "encroachment"],
    clarifyingQuestions: [
      "Is this dispute regarding a builder delay (RERA), ancestral family partition, or title/encroachment?",
      "In which state and district is the immovable property situated?",
      "Do you hold the registered Sale Deed, Khata/Mutation extract, or Builder-Buyer Agreement?",
    ],
    steps: [
      "Obtain a certified Encumbrance Certificate (EC) and latest 7/12 or Khata/Jamabandi revenue extract.",
      "For builder delays, file a RERA complaint seeking possession with interest or full refund with statutory interest.",
      "For ancestral property or encroachment, issue a Legal Notice and consider a civil suit for Partition or Permanent Injunction.",
      "Have an advocate conduct a 30-year title search before signing any settlement or conveyance.",
    ],
    applicableLaws: [
      {
        section: "Real Estate (Regulation and Development) Act, 2016 (RERA)",
        description: "Protects homebuyers against project delays and structural defects.",
      },
      {
        section: "Transfer of Property Act, 1882 & Hindu Succession Act",
        description: "Governs lawful transfer of title, sale deeds, and equal coparcenary inheritance rights.",
      },
    ],
    documentsNeeded: [
      "Registered Sale Deed / Builder-Buyer Agreement",
      "Encumbrance Certificate (EC) & Mutation/Khata record",
      "Payment receipts to builder or co-owners",
      "Approved building plan / society share certificate",
    ],
    summaryNote: "Always verify original title deeds and local municipal records before any property transaction.",
  },
  {
    category: "criminal",
    categoryLabel: "Criminal Law, FIR & Bail",
    keywords: ["fir", "police", "bail", "arrest", "criminal", "complaint", "station", "summons", "41a"],
    clarifyingQuestions: [
      "Has an FIR already been registered, or are you trying to get an FIR registered by the police?",
      "Have you received a police notice (Section 35 BNSS / earlier 41A CrPC) or court summons?",
      "Which sections are mentioned in the FIR or notice?",
    ],
    steps: [
      "If police refuse to register an FIR for a cognizable offence, submit a written complaint to the Superintendent of Police (SP) and file an application under Section 175(3) BNSS before the Magistrate.",
      "If an FIR is filed against you, obtain a copy of the FIR immediately and consult an advocate before giving any statement.",
      "For offences carrying up to 7 years' punishment, cooperate with a Section 35 BNSS notice to avoid unnecessary arrest, or apply for Anticipatory Bail.",
    ],
    applicableLaws: [
      {
        section: "Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023",
        description: "Governs Zero FIR, e-FIR, arrest safeguards (Sec 35), and anticipatory/regular bail (replaces CrPC).",
      },
      {
        section: "Bharatiya Nyaya Sanhita (BNS), 2023",
        description: "Defines substantive criminal offences and punishments in India (replaces IPC).",
      },
    ],
    documentsNeeded: [
      "Copy of FIR / NCR / Police Notice",
      "Written complaint submitted to SHO / SP",
      "Identity proof and surety documents (if bail is required)",
      "Alibi, CCTV, or digital communication evidence",
    ],
    summaryNote: "Zero FIR allows you to report a cognizable offence at any police station regardless of jurisdiction.",
  },
];

const FALLBACK_ENTRY: KnowledgeEntry = {
  category: "others",
  categoryLabel: "General Legal Consultation",
  keywords: [],
  clarifyingQuestions: [
    "Could you share the city/state where this issue arose and approximate dates?",
    "Have any written notices, agreements, or government applications already been filed?",
    "What specific outcome are you hoping to achieve?",
  ],
  steps: [
    "Document all facts chronologically with exact dates, names, and amounts.",
    "Preserve all written communications (emails, SMS, WhatsApp, postal receipts) without altering them.",
    "Send a formal written representation or Legal Notice before initiating court or tribunal proceedings.",
    "Consult a Bar Council–verified advocate to review your documents and confirm limitation periods.",
  ],
  applicableLaws: [
    {
      section: "Indian Contract Act, 1872 / Specific Relief Act, 1963",
      description: "Governs civil agreements, breach of obligations, and injunctions.",
    },
    {
      section: "Right to Information Act, 2005 (if public authority involved)",
      description: "Enables citizens to obtain official records and status from government departments within 30 days.",
    },
  ],
  documentsNeeded: [
    "Chronological summary of events",
    "Copies of relevant agreements, receipts, or notices",
    "Government ID proof (for affidavits/applications)",
  ],
  summaryNote: "Most civil and statutory claims in India have strict limitation periods; early legal review helps preserve your rights.",
};

export function detectCategory(text: string): KnowledgeEntry {
  const lower = text.toLowerCase();
  let bestMatch: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of LEGAL_KNOWLEDGE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  return bestMatch ?? FALLBACK_ENTRY;
}

export function generateAiLegalResponse(
  userMessage: string,
  turnCount: number,
  previousCategory?: PracticeAreaSlug
) {
  const detected =
    previousCategory && turnCount > 1
      ? LEGAL_KNOWLEDGE.find((k) => k.category === previousCategory) ?? detectCategory(userMessage)
      : detectCategory(userMessage);

  // On the first turn, ask clarifying questions while giving immediate initial orientation
  if (turnCount <= 1 && userMessage.trim().length < 180) {
    return {
      detectedCategory: detected.category,
      content: `I understand you are dealing with a matter related to **${detected.categoryLabel}**. To give you accurate step-by-step guidance under Indian law, could you clarify a few details?`,
      clarifyingQuestions: detected.clarifyingQuestions,
      guidance: undefined,
    };
  }

  // On turn 2+ (or detailed first message), provide full structured Indian legal guidance
  return {
    detectedCategory: detected.category,
    content: `Based on the details you shared regarding **${detected.categoryLabel}**, here is structured preliminary guidance under Indian law. ${detected.summaryNote}`,
    clarifyingQuestions: undefined,
    guidance: {
      category: detected.category,
      categoryLabel: detected.categoryLabel,
      steps: detected.steps,
      applicableLaws: detected.applicableLaws,
      documentsNeeded: detected.documentsNeeded,
    },
  };
}
