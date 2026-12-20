/**
 * Idempotent migration script: data/db.json -> Supabase PostgreSQL
 *
 * Usage:
 *   node scripts/import-db-json.ts [--dry-run] [--file data/db.json] [--include-aadhaar-hashes]
 *
 * Environment (required when not running with --dry-run):
 *   SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL)
 *   SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)
 *
 * Security invariant:
 *   Aadhaar hashes are NOT imported unless --include-aadhaar-hashes is explicitly
 *   passed in a licensed deployment, and full Aadhaar numbers are NEVER present.
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "../src/types/database";

interface LegacyDocument {
  id: string;
  title: string;
  category?: string;
  uploadedAt?: string;
  fileType?: string;
  sizeLabel?: string;
  url?: string;
}

interface LegacySubscription {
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

interface LegacyUser {
  id: string;
  role: "citizen" | "lawyer";
  name: string;
  email: string;
  phone: string;
  dob: string;
  aadhaarHash?: string;
  aadhaarLast4?: string;
  verified: boolean;
  verifiedAt?: string;
  city: string;
  state: string;
  lawyerId?: string;
  documents?: LegacyDocument[];
  subscription?: LegacySubscription;
  createdAt: string;
}

interface LegacyLawyer {
  id: string;
  name: string;
  barCouncilId: string;
  barCouncilState: string;
  experienceYears: number;
  practiceAreas: string[];
  languages: string[];
  city: string;
  courtAffiliation: string;
  fixedFee: number;
  phone: string;
  email: string;
  availability: "available" | "in-call" | "offline";
  bio: string;
  signatureDataUrl?: string;
  verified: boolean;
  casesResolved: number;
}

interface LegacyChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timestamp: string;
  clarifyingQuestions?: string[];
  guidance?: Record<string, unknown>;
  feedback?: "helpful" | "not-satisfied";
}

interface LegacyChatSession {
  id: string;
  userId: string | null;
  title: string;
  detectedCategory: string;
  messages: LegacyChatMessage[];
  status: "active" | "escalated" | "resolved";
  createdAt: string;
  updatedAt: string;
}

interface LegacyBooking {
  id: string;
  userId: string;
  userName: string;
  userAadhaarLast4: string;
  lawyerId: string;
  lawyerName: string;
  category: string;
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

interface LegacyPayment {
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

interface LegacyConsultation {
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
  lawyerSignatureDataUrl?: string;
  category: string;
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

interface LegacyDatabase {
  users: LegacyUser[];
  lawyers: LegacyLawyer[];
  chats: LegacyChatSession[];
  bookings: LegacyBooking[];
  payments: LegacyPayment[];
  consultations: LegacyConsultation[];
}

export interface ImportSummary {
  dryRun: boolean;
  sourceFile: string;
  includeAadhaarHashes: boolean;
  counts: {
    users: number;
    advocates: number;
    advocatePracticeAreas: number;
    subscriptions: number;
    documents: number;
    aiChatSessions: number;
    aiChatMessages: number;
    feedback: number;
    bookings: number;
    payments: number;
    consultations: number;
  };
  warnings: string[];
}

/** Deterministic RFC-4122 v4-formatted UUID derived from namespace + legacy key */
export function deterministicUuid(namespace: string, legacyKey: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(`nyayshakti:${namespace}:${legacyKey}`)
    .digest();
  const bytes = Uint8Array.from(hash.subarray(0, 16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Buffer.from(bytes).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/** Repairs common UTF-8-as-Latin1 mojibake found in legacy db.json strings */
export function cleanText(input: string): string {
  return input
    .replaceAll("â€”", "—")
    .replaceAll("â€“", "–")
    .replaceAll("â€™", "’")
    .replaceAll("â€œ", "“")
    .replaceAll("â€\u009d", "”")
    .trim();
}

export function isAdultAtImport(dobIso: string): boolean {
  const dob = new Date(dobIso);
  if (Number.isNaN(dob.getTime())) return false;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())) {
    age -= 1;
  }
  return age >= 18;
}

export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return null;
}

export function parseImportArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run");
  const includeAadhaarHashes = argv.includes("--include-aadhaar-hashes");
  const fileIndex = argv.indexOf("--file");
  const fileArg =
    fileIndex !== -1 && argv[fileIndex + 1] ? argv[fileIndex + 1] : "data/db.json";
  return { dryRun, includeAadhaarHashes, filePath: path.resolve(process.cwd(), fileArg) };
}

export function buildImportPlan(
  legacy: LegacyDatabase,
  options: { dryRun: boolean; includeAadhaarHashes: boolean; sourceFile: string }
) {
  const warnings: string[] = [];
  const seenEmails = new Set<string>();

  const users = legacy.users.map((u) => {
    const id = deterministicUuid("user", u.id);
    const adult = isAdultAtImport(u.dob);
    if (!adult && u.verified) {
      warnings.push(
        `User ${u.id} (${u.name}) has DOB ${u.dob} (<18 years) despite verified=true; setting is_adult=false and kyc_status='rejected'.`
      );
    }
    if (u.aadhaarHash && !options.includeAadhaarHashes) {
      warnings.push(
        `Omitting aadhaar_hash for user ${u.id} (pass --include-aadhaar-hashes only in licensed UIDAI KUA/ASA environments).`
      );
    }
    let normalizedEmail = u.email.trim().toLowerCase();
    if (seenEmails.has(normalizedEmail)) {
      const [local, domain = "citizen.nyayshakti.in"] = normalizedEmail.split("@");
      normalizedEmail = `${local}+${u.id.replace(/[^a-z0-9-]/gi, "")}@${domain}`;
      warnings.push(`Deduplicated email for ${u.id} -> ${normalizedEmail}`);
    }
    seenEmails.add(normalizedEmail);

    const role: Database["public"]["Enums"]["user_role"] =
      u.role === "lawyer" ? "advocate" : "citizen";

    return {
      legacyId: u.id,
      id,
      role,
      fullName: cleanText(u.name),
      email: normalizedEmail,
      phone: normalizePhone(u.phone),
      dob: u.dob,
      isAdult: adult,
      kycStatus: (!adult ? "rejected" : u.verified ? "verified" : "unverified") as Database["public"]["Enums"]["kyc_status"],
      kycVerifiedAt: adult && u.verified ? u.verifiedAt ?? u.createdAt : null,
      aadhaarLast4: options.includeAadhaarHashes && u.aadhaarLast4 && /^\d{4}$/.test(u.aadhaarLast4) ? u.aadhaarLast4 : null,
      aadhaarHash: options.includeAadhaarHashes && u.aadhaarHash && /^[0-9a-f]{64}$/i.test(u.aadhaarHash) ? u.aadhaarHash.toLowerCase() : null,
      city: cleanText(u.city || ""),
      state: cleanText(u.state || ""),
      lawyerId: u.lawyerId,
      createdAt: u.createdAt,
      subscription: u.subscription,
      documents: u.documents ?? [],
    };
  });

  const userIdMap = new Map(users.map((u) => [u.legacyId, u.id]));
  const lawyerProfileMap = new Map<string, string>();
  for (const u of users) {
    if (u.role === "advocate" && u.lawyerId) {
      lawyerProfileMap.set(u.lawyerId, u.id);
    }
  }

  const advocates = legacy.lawyers.map((l) => ({
    id: deterministicUuid("advocate", l.id),
    slug: l.id,
    profile_id: lawyerProfileMap.get(l.id) ?? null,
    full_name: cleanText(l.name),
    bar_council_id: l.barCouncilId.trim(),
    bar_council_state: cleanText(l.barCouncilState),
    verification_status: (l.verified ? "verified" : "pending") as Database["public"]["Enums"]["advocate_verification_status"],
    verified_at: l.verified ? new Date().toISOString() : null,
    experience_years: l.experienceYears,
    languages: l.languages,
    city: cleanText(l.city),
    court_affiliation: cleanText(l.courtAffiliation),
    fee: l.fixedFee,
    phone: l.phone,
    email: l.email.toLowerCase().replace("@nyayam.in", "@nyayshakti.in"),
    availability: l.availability as Database["public"]["Enums"]["advocate_availability"],
    bio: cleanText(l.bio),
    signature_data_url: l.signatureDataUrl ?? null,
    cases_resolved: l.casesResolved,
    practiceAreaSlugs: l.practiceAreas,
  }));

  const advocateIdMap = new Map(advocates.map((a) => [a.slug, a.id]));

  const subscriptions: Database["public"]["Tables"]["subscriptions"]["Insert"][] = [];
  const subscriptionByUser = new Map<string, string>();
  const documents: Database["public"]["Tables"]["documents"]["Insert"][] = [];

  for (const u of users) {
    if (u.subscription) {
      const assignedAdvocateId = advocateIdMap.get(u.subscription.assignedLawyerId);
      if (assignedAdvocateId) {
        const subId = deterministicUuid("subscription", `${u.legacyId}:${u.subscription.startedAt}`);
        subscriptionByUser.set(u.legacyId, subId);
        subscriptions.push({
          id: subId,
          user_id: u.id,
          plan_id: u.subscription.planId,
          plan_name: cleanText(u.subscription.planName),
          billing_cycle: u.subscription.billingCycle,
          status: u.subscription.status,
          assigned_advocate_id: assignedAdvocateId,
          free_consultations_remaining: u.subscription.freeConsultationsRemaining,
          amount_inr: u.subscription.amountPaid,
          started_at: u.subscription.startedAt,
          renews_at: u.subscription.renewsAt,
        });
      }
    }

    for (const doc of u.documents) {
      documents.push({
        id: deterministicUuid("document", `${u.legacyId}:${doc.id}`),
        document_code: doc.id,
        user_id: u.id,
        title: cleanText(doc.title),
        category: doc.category || "others",
        file_type: doc.fileType || "PDF",
        size_label: doc.sizeLabel || "256 KB",
        storage_path: doc.url ?? null,
        created_at: doc.uploadedAt,
      });
    }
  }

  const chatSessionMap = new Map<string, string>();
  const chatSessions: Database["public"]["Tables"]["ai_chat_sessions"]["Insert"][] = [];
  const chatMessages: Database["public"]["Tables"]["ai_chat_messages"]["Insert"][] = [];
  const feedbackRows: Database["public"]["Tables"]["feedback"]["Insert"][] = [];

  for (const chat of legacy.chats) {
    const sessionId = deterministicUuid("chat", chat.id);
    chatSessionMap.set(chat.id, sessionId);
    const mappedUserId = chat.userId ? (userIdMap.get(chat.userId) ?? null) : null;

    chatSessions.push({
      id: sessionId,
      session_code: chat.id,
      user_id: mappedUserId,
      title: cleanText(chat.title),
      detected_category: chat.detectedCategory || "others",
      status: chat.status,
      created_at: chat.createdAt,
      updated_at: chat.updatedAt,
    });

    for (const msg of chat.messages) {
      const msgId = deterministicUuid("chat_msg", `${chat.id}:${msg.id}`);
      chatMessages.push({
        id: msgId,
        message_code: msg.id,
        session_id: sessionId,
        user_id: mappedUserId,
        sender: msg.sender,
        content: cleanText(msg.content),
        clarifying_questions: (msg.clarifyingQuestions ?? null) as Json,
        guidance: (msg.guidance ?? null) as Json,
        disclaimer_injected: msg.sender === "assistant",
        model_provider: msg.sender === "assistant" ? "legacy-rule-engine" : null,
        created_at: msg.timestamp,
      });

      if (msg.feedback) {
        feedbackRows.push({
          id: deterministicUuid("feedback", `${chat.id}:${msg.id}`),
          user_id: mappedUserId,
          target_type: "ai_message",
          ai_message_id: msgId,
          rating: msg.feedback,
          created_at: msg.timestamp,
        });
      }
    }
  }

  const bookingsMap = new Map<string, string>();
  const bookingPaymentMap = new Map<string, string>();
  const bookings: Database["public"]["Tables"]["bookings"]["Insert"][] = [];

  for (const b of legacy.bookings) {
    const citizenId = userIdMap.get(b.userId);
    const advocateId = advocateIdMap.get(b.lawyerId);
    if (!citizenId || !advocateId) {
      warnings.push(`Skipping booking ${b.id}: missing user (${b.userId}) or advocate (${b.lawyerId}).`);
      continue;
    }

    const bookingId = deterministicUuid("booking", b.id);
    bookingsMap.set(b.id, bookingId);
    if (b.paymentId && b.paymentId !== "RETAINER-FREE-MONTHLY") {
      bookingPaymentMap.set(b.paymentId, bookingId);
    }

    const status: Database["public"]["Enums"]["booking_status"] =
      b.status === "in-call" ? "in_call" : b.status;

    bookings.push({
      id: bookingId,
      booking_code: b.id,
      citizen_id: citizenId,
      advocate_id: advocateId,
      chat_session_id: b.chatSessionId ? (chatSessionMap.get(b.chatSessionId) ?? null) : null,
      subscription_id: b.paymentId === "RETAINER-FREE-MONTHLY" ? (subscriptionByUser.get(b.userId) ?? null) : null,
      category_slug: b.category || "others",
      problem_summary: cleanText(b.problemSummary),
      amount_inr: b.amount,
      fair_use_minutes: b.fairUseMinutes || 60,
      status,
      citizen_recording_consent: b.userRecordingConsent,
      advocate_recording_consent: b.lawyerRecordingConsent,
      room_name: `nyay-room-${b.id}`,
      confirmed_at: b.paymentStatus === "paid" ? b.createdAt : null,
      completed_at: b.status === "completed" ? b.createdAt : null,
      created_at: b.createdAt,
    });
  }

  const payments: Database["public"]["Tables"]["payments"]["Insert"][] = [];
  for (const p of legacy.payments) {
    const userId = userIdMap.get(p.userId);
    if (!userId) {
      warnings.push(`Skipping payment ${p.id}: missing user (${p.userId}).`);
      continue;
    }
    payments.push({
      id: deterministicUuid("payment", p.id),
      payment_code: p.id,
      user_id: userId,
      booking_id: p.purpose === "consultation" ? (bookingPaymentMap.get(p.id) ?? null) : null,
      subscription_id: p.purpose === "subscription" ? (subscriptionByUser.get(p.userId) ?? null) : null,
      provider: "razorpay",
      provider_order_id: p.orderId,
      provider_payment_id: p.gatewayRef || p.id,
      idempotency_key: `legacy-import:${p.id}`,
      method: p.method,
      purpose: p.purpose,
      amount_paise: Math.round(p.amount * 100),
      currency: "INR",
      description: cleanText(p.description),
      status: p.status === "success" ? "captured" : "failed",
      webhook_verified: p.status === "success",
      paid_at: p.status === "success" ? p.createdAt : null,
      created_at: p.createdAt,
    });
  }

  const consultations: Database["public"]["Tables"]["consultations"]["Insert"][] = [];
  for (const c of legacy.consultations) {
    const bookingId = bookingsMap.get(c.bookingId);
    const citizenId = userIdMap.get(c.userId);
    const advocateId = advocateIdMap.get(c.lawyerId);
    if (!bookingId || !citizenId || !advocateId) {
      warnings.push(`Skipping consultation ${c.id}: missing booking/user/advocate reference.`);
      continue;
    }
    consultations.push({
      id: deterministicUuid("consultation", c.id),
      record_code: c.id,
      booking_id: bookingId,
      citizen_id: citizenId,
      advocate_id: advocateId,
      category_slug: c.category || "others",
      consultation_date: c.date,
      consultation_time: c.time,
      duration_minutes: Math.max(1, c.durationMinutes || 1),
      problem_summary: cleanText(c.problemSummary),
      advice_given: cleanText(c.adviceGiven),
      recording_id: c.recordingId,
      recording_storage_path: c.recordingUrl,
      both_consented_to_recording: c.bothConsentedToRecording,
      advocate_signature_snapshot: c.lawyerSignatureDataUrl || null,
      created_at: c.createdAt,
    });
  }

  const advocatePracticeAreasCount = advocates.reduce(
    (sum, a) => sum + a.practiceAreaSlugs.length,
    0
  );

  const summary: ImportSummary = {
    dryRun: options.dryRun,
    sourceFile: options.sourceFile,
    includeAadhaarHashes: options.includeAadhaarHashes,
    counts: {
      users: users.length,
      advocates: advocates.length,
      advocatePracticeAreas: advocatePracticeAreasCount,
      subscriptions: subscriptions.length,
      documents: documents.length,
      aiChatSessions: chatSessions.length,
      aiChatMessages: chatMessages.length,
      feedback: feedbackRows.length,
      bookings: bookings.length,
      payments: payments.length,
      consultations: consultations.length,
    },
    warnings,
  };

  return {
    summary,
    users,
    advocates,
    subscriptions,
    documents,
    chatSessions,
    chatMessages,
    feedbackRows,
    bookings,
    payments,
    consultations,
  };
}

async function ensureAuthUser(
  supabase: SupabaseClient<Database>,
  user: ReturnType<typeof buildImportPlan>["users"][number]
) {
  const { data: existing, error: getErr } = await supabase.auth.admin.getUserById(user.id);
  if (!getErr && existing?.user) {
    return;
  }

  const { error: createErr } = await supabase.auth.admin.createUser({
    id: user.id,
    email: user.email,
    email_confirm: true,
    phone: user.phone ?? undefined,
    phone_confirm: Boolean(user.phone),
    app_metadata: { role: user.role },
    user_metadata: { full_name: user.fullName },
  });

  if (createErr && !createErr.message.toLowerCase().includes("already")) {
    throw new Error(`Failed creating auth user ${user.legacyId}: ${createErr.message}`);
  }
}

async function runImport() {
  const { dryRun, includeAadhaarHashes, filePath } = parseImportArgs(process.argv.slice(2));
  if (!fs.existsSync(filePath)) {
    throw new Error(`Input file not found: ${filePath}`);
  }

  const raw = fs.readFileSync(filePath, "utf8");
  const legacy = JSON.parse(raw) as LegacyDatabase;
  const plan = buildImportPlan(legacy, {
    dryRun,
    includeAadhaarHashes,
    sourceFile: filePath,
  });

  if (dryRun) {
    console.log(JSON.stringify(plan.summary, null, 2));
    return;
  }

  const supabaseUrl =
    process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    "";

  if (!supabaseUrl || !serviceKey || supabaseUrl.includes("YOUR_PROJECT_REF")) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) must be configured for non-dry-run import."
    );
  }

  const supabase = createClient<Database>(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Auth users & profiles
  for (const user of plan.users) {
    await ensureAuthUser(supabase, user);
  }

  const profileRows: Database["public"]["Tables"]["profiles"]["Insert"][] = plan.users.map(
    (u) => ({
      id: u.id,
      legacy_id: u.legacyId,
      role: u.role,
      full_name: u.fullName,
      email: u.email,
      phone: u.phone,
      dob: u.dob,
      is_adult: u.isAdult,
      kyc_status: u.kycStatus,
      kyc_verified_at: u.kycVerifiedAt,
      aadhaar_last4: u.aadhaarLast4,
      aadhaar_hash: u.aadhaarHash,
      city: u.city,
      state: u.state,
      created_at: u.createdAt,
    })
  );
  if (profileRows.length > 0) {
    const { error } = await supabase.from("profiles").upsert(profileRows, { onConflict: "id" });
    if (error) throw new Error(`profiles upsert failed: ${error.message}`);
  }

  // 2. Practice area lookup map
  const { data: areaRows, error: areaErr } = await supabase
    .from("practice_areas")
    .select("id, slug");
  if (areaErr) throw new Error(`practice_areas select failed: ${areaErr.message}`);
  const areaBySlug = new Map((areaRows ?? []).map((a) => [a.slug, a.id]));

  // 3. Advocates & advocate_practice_areas
  const advocateRows: Database["public"]["Tables"]["advocates"]["Insert"][] = plan.advocates.map(
    ({ practiceAreaSlugs: _slugs, ...row }) => row
  );
  if (advocateRows.length > 0) {
    const { error } = await supabase.from("advocates").upsert(advocateRows, { onConflict: "slug" });
    if (error) throw new Error(`advocates upsert failed: ${error.message}`);
  }

  const apaRows: Database["public"]["Tables"]["advocate_practice_areas"]["Insert"][] = [];
  for (const adv of plan.advocates) {
    adv.practiceAreaSlugs.forEach((slug, idx) => {
      const practiceAreaId = areaBySlug.get(slug);
      if (practiceAreaId) {
        apaRows.push({
          advocate_id: adv.id,
          practice_area_id: practiceAreaId,
          is_primary: idx === 0,
        });
      }
    });
  }
  if (apaRows.length > 0) {
    const { error } = await supabase
      .from("advocate_practice_areas")
      .upsert(apaRows, { onConflict: "advocate_id,practice_area_id" });
    if (error) throw new Error(`advocate_practice_areas upsert failed: ${error.message}`);
  }

  // 4. Subscriptions & Documents
  if (plan.subscriptions.length > 0) {
    const { error } = await supabase
      .from("subscriptions")
      .upsert(plan.subscriptions, { onConflict: "id" });
    if (error) throw new Error(`subscriptions upsert failed: ${error.message}`);
  }
  if (plan.documents.length > 0) {
    const { error } = await supabase
      .from("documents")
      .upsert(plan.documents, { onConflict: "id" });
    if (error) throw new Error(`documents upsert failed: ${error.message}`);
  }

  // 5. AI Chat Sessions, Messages & Feedback
  const enrichedSessions = plan.chatSessions.map((s) => ({
    ...s,
    detected_practice_area_id: s.detected_category
      ? (areaBySlug.get(s.detected_category) ?? null)
      : null,
  }));
  if (enrichedSessions.length > 0) {
    const { error } = await supabase
      .from("ai_chat_sessions")
      .upsert(enrichedSessions, { onConflict: "id" });
    if (error) throw new Error(`ai_chat_sessions upsert failed: ${error.message}`);
  }
  if (plan.chatMessages.length > 0) {
    const { error } = await supabase
      .from("ai_chat_messages")
      .upsert(plan.chatMessages, { onConflict: "id" });
    if (error) throw new Error(`ai_chat_messages upsert failed: ${error.message}`);
  }
  if (plan.feedbackRows.length > 0) {
    const { error } = await supabase
      .from("feedback")
      .upsert(plan.feedbackRows, { onConflict: "id" });
    if (error) throw new Error(`feedback upsert failed: ${error.message}`);
  }

  // 6. Bookings, Payments & Consultations
  const enrichedBookings = plan.bookings.map((b) => ({
    ...b,
    practice_area_id: areaBySlug.get(b.category_slug) ?? null,
  }));
  if (enrichedBookings.length > 0) {
    const { error } = await supabase
      .from("bookings")
      .upsert(enrichedBookings, { onConflict: "id" });
    if (error) throw new Error(`bookings upsert failed: ${error.message}`);
  }
  if (plan.payments.length > 0) {
    const { error } = await supabase
      .from("payments")
      .upsert(plan.payments, { onConflict: "id" });
    if (error) throw new Error(`payments upsert failed: ${error.message}`);
  }
  const enrichedConsultations = plan.consultations.map((c) => ({
    ...c,
    practice_area_id: areaBySlug.get(c.category_slug) ?? null,
  }));
  if (enrichedConsultations.length > 0) {
    const { error } = await supabase
      .from("consultations")
      .upsert(enrichedConsultations, { onConflict: "id" });
    if (error) throw new Error(`consultations upsert failed: ${error.message}`);
  }

  // 7. Audit entry
  await supabase.from("audit_log").insert({
    action: "db_json_import",
    entity_type: "system",
    entity_id: "data/db.json",
    metadata: plan.summary as unknown as Json,
  });

  console.log(JSON.stringify(plan.summary, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runImport().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
