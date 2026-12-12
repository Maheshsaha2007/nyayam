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
import type {
  Booking,
  ChatSession,
  ConsultationRecord,
  Lawyer,
  PaymentRecord,
  User,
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
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [addingDoc, setAddingDoc] = useState(false);

  async function loadProfile() {
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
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
    if (!docTitle.trim()) return;
    setAddingDoc(true);
    try {
      const res = await fetch("/api/profile/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: docTitle.trim(), category: "general" }),
      });
      if (res.ok) {
        setDocTitle("");
        await loadProfile();
      }
    } finally {
      setAddingDoc(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-4">
        <div className="h-32 bg-parchment-200 animate-pulse rounded-sm" />
        <div className="h-64 bg-parchment-200 animate-pulse rounded-sm" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          {error || "Profile unavailable"}
        </h1>
        <Link
          href="/login?next=/profile"
          className="inline-block px-5 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-sm"
        >
          Sign In with Aadhaar e-KYC
        </Link>
      </div>
    );
  }

  const { user, chats, bookings, consultations, payments, consultedLawyers } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header & Personal Details */}
      <section className="bg-parchment-50 border border-parchment-300 rounded-sm institutional-rule p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-50 border border-saffron-100 px-2.5 py-0.5 rounded-sm">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            {user.verified ? "Aadhaar e-KYC Verified (18+)" : "Pending Verification"}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            {user.name}
          </h1>
          <p className="text-sm text-ink-700">
            Aadhaar Ref: <strong>XXXX-XXXX-{user.aadhaarLast4 || "0000"}</strong> •{" "}
            {user.city}, {user.state} • DOB: {user.dob}
          </p>
        </div>

        {/* Subscription Status Card */}
        <div className="bg-white border border-parchment-300 p-4 rounded-sm min-w-[260px]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-maroon-700 mb-1">
            <Award className="w-4 h-4" aria-hidden="true" />
            Subscription Status
          </div>
          {user.subscription?.status === "active" ? (
            <div className="space-y-1">
              <div className="text-sm font-bold text-navy-900">
                {user.subscription.planName}
              </div>
              <div className="text-xs text-ink-700">
                Dedicated Advocate: {user.subscription.assignedLawyerName}
              </div>
              <div className="text-xs font-semibold text-saffron-700">
                Free consultations left: {user.subscription.freeConsultationsRemaining}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-sm text-ink-700">No active retainer plan</div>
              <Link
                href="/subscription"
                className="inline-block text-xs font-semibold text-maroon-700 underline"
              >
                Explore &ldquo;Lawyer for You&rdquo; Retainer
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Consultation Records & Recordings (PDFs) */}
      <section className="bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-navy-900 flex items-center gap-2">
            <FileDown className="w-5 h-5 text-maroon-700" aria-hidden="true" />
            Consultation Records &amp; Recordings
          </h2>
          <span className="text-xs text-ink-500">
            {consultations.length} record(s)
          </span>
        </div>

        {consultations.length === 0 ? (
          <p className="text-sm text-ink-500">
            No completed consultations yet. After a lawyer call ends, your signed
            PDF record and recording evidence link appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {consultations.map((c) => (
              <div
                key={c.id}
                className="bg-white border border-parchment-300 p-4 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-navy-900">
                    {c.lawyerName} ({c.lawyerBarCouncilId}) — {c.date} {c.time}
                  </div>
                  <p className="text-xs text-ink-700 line-clamp-2">
                    {c.problemSummary}
                  </p>
                  <div className="text-xs text-ink-500">
                    Duration: {c.durationMinutes} min • Recording Evidence:{" "}
                    <code className="bg-parchment-100 px-1.5 py-0.5 rounded">
                      {c.recordingId}
                    </code>
                  </div>
                </div>
                <a
                  href={`/api/consultations/${c.id}/pdf`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold rounded-sm shrink-0"
                >
                  <FileDown className="w-4 h-4 text-saffron-500" aria-hidden="true" />
                  Download Signed PDF
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Past Problems / Bookings */}
        <section className="bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-navy-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-navy-900" aria-hidden="true" />
            Past Problems &amp; Bookings
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-ink-500">No lawyer bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-parchment-300 p-3.5 rounded-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-navy-900 truncate">
                      {b.lawyerName}
                    </div>
                    <div className="text-xs text-ink-500 truncate">
                      {b.problemSummary}
                    </div>
                    <div className="text-[11px] uppercase text-saffron-700 font-semibold mt-1">
                      Status: {b.status} • Ref: {b.id}
                    </div>
                  </div>
                  {b.status !== "completed" && (
                    <Link
                      href={`/call/${b.id}`}
                      className="px-3 py-1.5 bg-saffron-500 text-white text-xs font-semibold rounded-sm inline-flex items-center gap-1 shrink-0"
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
        <section className="bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-navy-900 flex items-center gap-2">
              <MessageSquareText className="w-5 h-5 text-saffron-600" aria-hidden="true" />
              Past NYAY AI Chats
            </h2>
            <Link
              href="/ai-chat"
              className="text-xs font-semibold text-navy-900 underline"
            >
              Open NYAY AI
            </Link>
          </div>
          {chats.length === 0 ? (
            <p className="text-sm text-ink-500">No saved AI chat sessions.</p>
          ) : (
            <div className="space-y-2.5">
              {chats.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-parchment-300 p-3.5 rounded-sm"
                >
                  <div className="text-sm font-semibold text-navy-900">
                    {c.title}
                  </div>
                  <div className="text-xs text-ink-500 mt-1">
                    Category: {c.detectedCategory} • {c.messages.length} messages
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Documents */}
        <section className="bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-navy-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-navy-900" aria-hidden="true" />
            My Legal Documents
          </h2>
          <form onSubmit={handleAddDocument} className="flex gap-2">
            <label htmlFor="doc-title" className="sr-only">
              Document title
            </label>
            <input
              id="doc-title"
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Document title (e.g. Bank Return Memo)..."
              aria-label="Document title"
              className="flex-1 px-3 py-2 bg-white border border-parchment-400 rounded-sm text-xs"
            />
            <button
              type="submit"
              disabled={addingDoc}
              className="px-3 py-2 bg-navy-900 text-white text-xs font-semibold rounded-sm inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add
            </button>
          </form>
          {user.documents.length === 0 ? (
            <p className="text-sm text-ink-500">No uploaded documents yet.</p>
          ) : (
            <ul className="space-y-2">
              {user.documents.map((d) => (
                <li
                  key={d.id}
                  className="bg-white border border-parchment-300 px-3.5 py-2.5 rounded-sm flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-navy-900">{d.title}</span>
                  <span className="text-ink-500">
                    {d.fileType} • {d.sizeLabel}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Consulted Lawyers & Payments */}
        <section className="bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-5">
          <div>
            <h2 className="font-serif text-lg font-bold text-navy-900 flex items-center gap-2 mb-3">
              <Scale className="w-5 h-5 text-navy-900" aria-hidden="true" />
              Consulted Advocates
            </h2>
            {consultedLawyers.length === 0 ? (
              <p className="text-sm text-ink-500">No advocates consulted yet.</p>
            ) : (
              <div className="space-y-2">
                {consultedLawyers.map((l) => (
                  <div
                    key={l.id}
                    className="bg-white border border-parchment-300 p-3 rounded-sm text-xs"
                  >
                    <div className="font-bold text-navy-900">{l.name}</div>
                    <div className="text-ink-500">
                      {l.barCouncilId} • {l.city}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-parchment-300">
            <h2 className="font-serif text-lg font-bold text-navy-900 flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-saffron-600" aria-hidden="true" />
              Payment History
            </h2>
            {payments.length === 0 ? (
              <p className="text-sm text-ink-500">No payments recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-parchment-300 p-3 rounded-sm flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-navy-900">
                        {p.description}
                      </div>
                      <div className="text-ink-500">
                        {p.gatewayRef} • {p.method.toUpperCase()}
                      </div>
                    </div>
                    <div className="font-bold text-navy-900">₹{p.amount}</div>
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
