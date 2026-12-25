"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FileText,
  MessageSquareText,
  Briefcase,
  Scale,
  FileDown,
  CreditCard,
  Award,
  Plus,
  Video,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProfileSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";
import { AdvocatePortrait } from "@/components/AdvocatePortrait";
import { clientFetch, createIdempotencyKey } from "@/lib/client-fetch";
import type {
  Booking,
  ChatSession,
  ConsultationRecord,
  Lawyer,
  PaymentRecord,
  User,
  UserDocument,
} from "@/lib/types";

interface ProfilePayload {
  user: User;
  chats: ChatSession[];
  bookings: Booking[];
  consultations: ConsultationRecord[];
  payments: PaymentRecord[];
  consultedLawyers: Lawyer[];
}

export default function ProfilePage() {
  const { lang } = useApp();
  const copy = t(lang);

  const [data, setData] = useState<ProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [docError, setDocError] = useState("");
  const [addingDoc, setAddingDoc] = useState(false);

  async function loadProfile() {
    try {
      const res = await clientFetch("/api/profile", {
        cache: "no-store",
        timeoutMs: 8000,
      });
      if (!res.ok) {
        setError("Please sign in to view your citizen profile.");
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      setError("Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadProfile();
    });
  }, []);

  async function handleAddDocument(e: React.FormEvent) {
    e.preventDefault();
    setDocError("");
    const trimmedTitle = docTitle.trim();
    if (!trimmedTitle) {
      setDocError(
        lang === "hi"
          ? "कृपया दस्तावेज़ का शीर्षक दर्ज करें।"
          : "Please enter a document title."
      );
      return;
    }

    // Optimistic UI update
    const tempId = `optimistic-${Date.now()}`;
    const optimisticDoc: UserDocument = {
      id: tempId,
      title: trimmedTitle,
      category: "general",
      uploadedAt: new Date().toISOString(),
      fileType: "PDF",
      sizeLabel: "Saving...",
    };

    const previousDocs = data?.user.documents ?? [];
    setDocTitle("");
    setData((prev) =>
      prev
        ? {
            ...prev,
            user: {
              ...prev.user,
              documents: [optimisticDoc, ...prev.user.documents],
            },
          }
        : prev
    );
    setAddingDoc(true);

    try {
      const res = await clientFetch("/api/profile/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        idempotencyKey: createIdempotencyKey("doc"),
        timeoutMs: 8000,
        body: JSON.stringify({ title: trimmedTitle, category: "general" }),
      });
      if (res.ok) {
        const saved = await res.json();
        setData((prev) =>
          prev
            ? {
                ...prev,
                user: {
                  ...prev.user,
                  documents: prev.user.documents.map((d) =>
                    d.id === tempId ? saved.document : d
                  ),
                },
              }
            : prev
        );
      } else {
        // Rollback optimistic update on failure
        setData((prev) =>
          prev
            ? { ...prev, user: { ...prev.user, documents: previousDocs } }
            : prev
        );
        setDocTitle(trimmedTitle);
        setDocError("Unable to save document title.");
      }
    } catch {
      setData((prev) =>
        prev
          ? { ...prev, user: { ...prev.user, documents: previousDocs } }
          : prev
      );
      setDocTitle(trimmedTitle);
      setDocError("Network error while saving document.");
    } finally {
      setAddingDoc(false);
    }
  }

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="portal-container py-12">
        <Breadcrumbs
          items={[
            { label: copy.breadcrumbs.home, href: "/" },
            { label: copy.breadcrumbs.profile },
          ]}
        />
        <div className="max-w-xl mx-auto portal-card institutional-rule p-8 rounded-sm text-center space-y-4">
          <h1 className="font-serif text-2xl font-bold text-graphite-900">
            {error || "Profile unavailable"}
          </h1>
          <Link
            href="/login?next=/profile"
            className="inline-block px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            Sign In with Aadhaar e-KYC
          </Link>
        </div>
      </div>
    );
  }

  const { user, chats, bookings, consultations, payments, consultedLawyers } = data;

  return (
    <div className="portal-container py-8 sm:py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.profile },
        ]}
      />

      {/* Header & Personal Details */}
      <section className="portal-card rounded-sm institutional-rule p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-sm">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            {user.verified ? "Aadhaar e-KYC Verified (18+)" : "Pending Verification"}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-graphite-900">
            {user.name}
          </h1>
          <p className="text-sm text-graphite-700">
            Aadhaar Ref: <strong className="text-graphite-900">XXXX-XXXX-{user.aadhaarLast4 || "0000"}</strong> •{" "}
            {user.city}, {user.state} • DOB: {user.dob}
          </p>
        </div>

        {/* Subscription Status Card */}
        <div className="bg-graphite-50 border border-graphite-200 p-4 rounded-sm w-full md:w-auto md:min-w-[260px]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 mb-1">
            <Award className="w-4 h-4" aria-hidden="true" />
            Subscription Status
          </div>
          {user.subscription?.status === "active" ? (
            <div className="space-y-1">
              <div className="text-sm font-bold text-graphite-900">
                {user.subscription.planName}
              </div>
              <div className="text-xs text-graphite-700">
                Dedicated Advocate: {user.subscription.assignedLawyerName}
              </div>
              <div className="text-xs font-semibold text-teal-700">
                Free consultations left: {user.subscription.freeConsultationsRemaining}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-sm text-graphite-700">No active retainer plan</div>
              <Link
                href="/subscription"
                className="inline-block text-xs font-semibold text-teal-700 underline hover:text-teal-900"
              >
                Explore &ldquo;Lawyer for You&rdquo; Retainer
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Consultation Records & Recordings (PDFs) */}
      <section className="portal-card rounded-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-graphite-200 pb-3">
          <h2 className="font-serif text-xl font-bold text-graphite-900 flex items-center gap-2">
            <FileDown className="w-5 h-5 text-teal-700" aria-hidden="true" />
            Consultation Records &amp; Recordings
          </h2>
          <span className="text-xs font-semibold text-graphite-500">
            {consultations.length} record(s)
          </span>
        </div>

        {consultations.length === 0 ? (
          <EmptyState
            compact
            icon={FileDown}
            title="No completed consultations yet"
            description="After a lawyer video call ends, your digitally signed PDF record and encrypted recording reference appear here."
            actionLabel="Find a Verified Advocate"
            actionHref="/lawyers"
          />
        ) : (
          <div className="space-y-3">
            {consultations.map((c) => (
              <div
                key={c.id}
                className="bg-graphite-50 border border-graphite-200 p-4 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-graphite-900">
                    {c.lawyerName} ({c.lawyerBarCouncilId}) — {c.date} {c.time}
                  </div>
                  <p className="text-xs text-graphite-700 line-clamp-2">
                    {c.problemSummary}
                  </p>
                  <div className="text-xs text-graphite-500">
                    Duration: {c.durationMinutes} min • Recording Evidence:{" "}
                    <code className="bg-white border border-graphite-200 px-1.5 py-0.5 rounded-sm text-graphite-900">
                      {c.recordingId}
                    </code>
                  </div>
                </div>
                <a
                  href={`/api/consultations/${c.id}/pdf`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-teal-900 hover:bg-teal-800 text-white text-xs font-semibold rounded-sm shrink-0 transition-colors duration-150"
                >
                  <FileDown className="w-4 h-4 text-teal-100" aria-hidden="true" />
                  Download Signed PDF
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Past Problems / Bookings */}
        <section className="portal-card rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-graphite-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-teal-700" aria-hidden="true" />
            Past Problems &amp; Bookings
          </h2>
          {bookings.length === 0 ? (
            <EmptyState
              compact
              icon={Briefcase}
              title="No advocate bookings yet"
              description="Schedule a fixed-fee session with a Bar Council–verified advocate when you are ready."
              actionLabel="Browse Advocates"
              actionHref="/lawyers"
            />
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-graphite-50 border border-graphite-200 p-3.5 rounded-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-graphite-900 truncate">
                      {b.lawyerName}
                    </div>
                    <div className="text-xs text-graphite-700 truncate">
                      {b.problemSummary}
                    </div>
                    <div className="text-[11px] uppercase text-teal-700 font-semibold mt-1">
                      Status: {b.status} • Ref: {b.id}
                    </div>
                  </div>
                  {b.status !== "completed" && (
                    <Link
                      href={`/call/${b.id}`}
                      className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-sm inline-flex items-center gap-1 shrink-0 transition-colors duration-150"
                    >
                      <Video className="w-3.5 h-3.5" aria-hidden="true" />
                      Join Call
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Past NYAY AI Chats */}
        <section className="portal-card rounded-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-graphite-900 flex items-center gap-2">
              <MessageSquareText className="w-5 h-5 text-teal-700" aria-hidden="true" />
              Past NYAY AI Chats
            </h2>
            <Link
              href="/ai-chat"
              className="text-xs font-semibold text-teal-700 underline hover:text-teal-900"
            >
              Open NYAY AI
            </Link>
          </div>
          {chats.length === 0 ? (
            <EmptyState
              compact
              icon={MessageSquareText}
              title="No saved AI chat sessions"
              description="Describe your legal question in plain words to receive step-by-step statutory orientation."
              actionLabel="Start NYAY AI Chat"
              actionHref="/ai-chat"
            />
          ) : (
            <div className="space-y-2.5">
              {chats.map((c) => (
                <div
                  key={c.id}
                  className="bg-graphite-50 border border-graphite-200 p-3.5 rounded-sm"
                >
                  <div className="text-sm font-semibold text-graphite-900">
                    {c.title}
                  </div>
                  <div className="text-xs text-graphite-500 mt-1">
                    Category: {c.detectedCategory} • {c.messages.length} messages
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Documents */}
        <section className="portal-card rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-graphite-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-700" aria-hidden="true" />
            My Legal Documents
          </h2>
          <form onSubmit={handleAddDocument} noValidate className="space-y-2">
            <label htmlFor="doc-title" className="block text-xs font-semibold text-graphite-900">
              Document title
            </label>
            <div className="flex gap-2">
              <input
                id="doc-title"
                type="text"
                value={docTitle}
                onChange={(e) => {
                  setDocTitle(e.target.value);
                  if (docError) setDocError("");
                }}
                placeholder="Document title (e.g. Bank Return Memo)..."
                aria-label="Document title"
                aria-invalid={Boolean(docError)}
                className={`flex-1 px-3 py-2 bg-white border rounded-sm text-xs text-graphite-900 ${
                  docError ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                }`}
              />
              <button
                type="submit"
                disabled={addingDoc}
                className="px-3.5 py-2 bg-teal-900 hover:bg-teal-800 text-white text-xs font-semibold rounded-sm inline-flex items-center gap-1 transition-colors duration-150"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add
              </button>
            </div>
            {docError && (
              <p role="alert" className="text-xs font-semibold text-status-error">
                {docError}
              </p>
            )}
          </form>
          {user.documents.length === 0 ? (
            <EmptyState
              compact
              icon={FileText}
              title="No legal documents added yet"
              description="Track key evidence like lease agreements, return memos, or notices above before your consultation."
            />
          ) : (
            <ul className="space-y-2">
              {user.documents.map((d) => (
                <li
                  key={d.id}
                  className="bg-graphite-50 border border-graphite-200 px-3.5 py-2.5 rounded-sm flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-graphite-900">{d.title}</span>
                  <span className="text-graphite-500">
                    {d.fileType} • {d.sizeLabel}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Consulted Lawyers & Payments */}
        <section className="portal-card rounded-sm p-6 space-y-5">
          <div>
            <h2 className="font-serif text-lg font-bold text-graphite-900 flex items-center gap-2 mb-3">
              <Scale className="w-5 h-5 text-teal-700" aria-hidden="true" />
              Consulted Advocates
            </h2>
            {consultedLawyers.length === 0 ? (
              <EmptyState
                compact
                icon={Scale}
                title="No advocates consulted yet"
                description="Your previously consulted advocates and their Bar Council IDs will appear here."
              />
            ) : (
              <div className="space-y-2">
                {consultedLawyers.map((l) => (
                  <div
                    key={l.id}
                    className="bg-graphite-50 border border-graphite-200 p-3 rounded-sm text-xs flex items-center gap-3"
                  >
                    <AdvocatePortrait
                      lawyerId={l.id}
                      name={l.name}
                      photoUrl={l.photoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-graphite-900 truncate">{l.name}</div>
                      <div className="text-graphite-500">
                        {l.barCouncilId} • {l.city}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-graphite-200">
            <h2 className="font-serif text-lg font-bold text-graphite-900 flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-teal-700" aria-hidden="true" />
              Payment History
            </h2>
            {payments.length === 0 ? (
              <EmptyState
                compact
                icon={CreditCard}
                title="No payments recorded yet"
                description="Receipts for single-session consultations and retainer plans will be listed here."
              />
            ) : (
              <div className="space-y-2">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="bg-graphite-50 border border-graphite-200 p-3 rounded-sm flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-graphite-900">
                        {p.description}
                      </div>
                      <div className="text-graphite-500">
                        {p.gatewayRef} • {p.method.toUpperCase()}
                      </div>
                    </div>
                    <div className="font-bold text-graphite-900">₹{p.amount}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
