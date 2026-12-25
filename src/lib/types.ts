export type Language = "en" | "hi";

export type PracticeAreaSlug =
  | "divorce-family"
  | "criminal"
  | "property"
  | "consumer"
  | "cyber-crime"
  | "labour-employment"
  | "womens-rights"
  | "domestic-violence"
  | "tenant-landlord"
  | "corporate-startup"
  | "cheque-bounce"
  | "others";

export interface PracticeArea {
  slug: PracticeAreaSlug;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  keyStatutes: string[];
  startingFee: number;
}

export type UserRole = "citizen" | "lawyer" | "admin";

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  dob: string; // YYYY-MM-DD
  aadhaarHash?: string; // SHA-256 hash — full Aadhaar is NEVER stored
  aadhaarLast4?: string;
  passwordHash?: string; // Argon2id PHC hash — never sent to client
  verified: boolean;
  verifiedAt?: string;
  city: string;
  state: string;
  lawyerId?: string;
  documents: UserDocument[];
  subscription?: UserSubscription;
  createdAt: string;
}

export interface UserDocument {
  id: string;
  title: string;
  category: string;
  uploadedAt: string;
  fileType: string;
  sizeLabel: string;
  url?: string;
}

export interface UserSubscription {
  planId: "monthly-retainer" | "yearly-retainer";
  planName: string;
  billingCycle: "monthly" | "yearly";
  status: "active" | "cancelled";
  assignedLawyerId: string;
  assignedLawyerName: string;
  freeConsultationsRemaining: number;
  startedAt: string;
  renewsAt: string;
  amountPaid: number;
}

export interface Lawyer {
  id: string;
  name: string;
  barCouncilId: string;
  barCouncilState: string;
  experienceYears: number;
  practiceAreas: PracticeAreaSlug[];
  languages: string[];
  city: string;
  courtAffiliation: string;
  fixedFee: number;
  phone: string;
  email: string;
  availability: "available" | "in-call" | "offline";
  bio: string;
  photoUrl?: string; // WebP portrait path
  passcodeHash?: string; // Argon2id PHC hash — never sent to client
  signatureDataUrl?: string; // PNG data URL for digital signature on PDF
  verified: boolean;
  casesResolved: number;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timestamp: string;
  clarifyingQuestions?: string[];
  guidance?: {
    category: PracticeAreaSlug;
    categoryLabel: string;
    steps: string[];
    applicableLaws: { section: string; description: string }[];
    documentsNeeded: string[];
  };
  feedback?: "helpful" | "not-satisfied";
}

export interface ChatSession {
  id: string;
  userId: string | null;
  title: string;
  detectedCategory: PracticeAreaSlug;
  messages: ChatMessage[];
  status: "active" | "escalated" | "resolved";
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userAadhaarLast4: string;
  lawyerId: string;
  lawyerName: string;
  category: PracticeAreaSlug;
  problemSummary: string;
  chatSessionId?: string;
  amount: number;
  fairUseMinutes: number;
  paymentId: string;
  paymentStatus: "paid" | "pending";
  status: "scheduled" | "in-call" | "completed";
  userRecordingConsent: boolean;
  lawyerRecordingConsent: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  orderId: string;
  gatewayRef: string;
  method: "upi" | "card";
  amount: number;
  purpose: "consultation" | "subscription";
  description: string;
  status: "success" | "failed";
  createdAt: string;
}

export interface ConsultationRecord {
  id: string;
  bookingId: string;
  userId: string;
  userName: string;
  userAadhaarLast4: string;
  lawyerId: string;
  lawyerName: string;
  lawyerBarCouncilId: string;
  lawyerPhone: string;
  lawyerEmail: string;
  lawyerSignatureDataUrl: string;
  category: PracticeAreaSlug;
  date: string;
  time: string;
  durationMinutes: number;
  problemSummary: string;
  adviceGiven: string;
  recordingId: string;
  recordingUrl: string;
  bothConsentedToRecording: boolean;
  createdAt: string;
}

export interface SessionPayload {
  userId: string;
  role: UserRole;
  name: string;
  lawyerId?: string;
  exp: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
