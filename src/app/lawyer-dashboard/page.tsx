"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Scale, Video, FileCheck, Eraser, Save } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DashboardSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";
import { clientFetch } from "@/lib/client-fetch";
import type { Booking, ConsultationRecord, Lawyer } from "@/lib/types";

export default function LawyerDashboardPage() {
  const { lang } = useApp();
  const copy = t(lang);

  const [lawyer, setLawyer] = useState<Lawyer | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedConsultationId, setSelectedConsultationId] = useState("");
  const [adviceNotes, setAdviceNotes] = useState("");
  const [notesError, setNotesError] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const hasDrawnRef = useRef(false);

  async function loadDashboard() {
    try {
      const res = await fetch("/api/lawyer-dashboard", { cache: "no-store" });
      if (!res.ok) {
        setError("Please sign in with an Advocate Bar Council ID to access this dashboard.");
        return;
      }
      const data = await res.json();
      setLawyer(data.lawyer);
      setBookings(data.bookings || []);
      setConsultations(data.consultations || []);
      if (data.consultations?.length > 0 && !selectedConsultationId) {
        setSelectedConsultationId(data.consultations[0].id);
        setAdviceNotes(data.consultations[0].adviceGiven || "");
      }
    } catch {
      setError("Failed to load advocate dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void loadDashboard();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateAvailability(next: "available" | "in-call" | "offline") {
    const prevLawyer = lawyer;
    // Optimistic UI update
    setLawyer((curr) => (curr ? { ...curr, availability: next } : curr));
    try {
      const res = await clientFetch("/api/lawyer-dashboard", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        timeoutMs: 6000,
        body: JSON.stringify({ availability: next }),
      });
      const data = await res.json();
      if (res.ok && data.lawyer) {
        setLawyer(data.lawyer);
      } else {
        setLawyer(prevLawyer);
      }
    } catch {
      setLawyer(prevLawyer);
    }
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    ctx.strokeStyle = "#05343A";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
    drawingRef.current = true;
    hasDrawnRef.current = true;
  }

  function draw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    ctx.lineTo((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
    ctx.stroke();
  }

  function stopDraw() {
    drawingRef.current = false;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
  }

  async function handleSaveNotesAndSignature(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage("");
    setNotesError("");

    if (!adviceNotes.trim()) {
      setNotesError("Please enter advice notes before saving to the consultation record.");
      return;
    }

    setSavingNotes(true);
    try {
      const signatureDataUrl = hasDrawnRef.current
        ? canvasRef.current?.toDataURL("image/png")
        : undefined;
      const res = await fetch("/api/lawyer-dashboard/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consultationId: selectedConsultationId || undefined,
          adviceGiven: adviceNotes,
          signatureDataUrl,
        }),
      });
      if (res.ok) {
        setSaveMessage("Post-call advice & digital signature saved to PDF record.");
        await loadDashboard();
      } else {
        setNotesError("Failed to save notes. Please try again.");
      }
    } finally {
      setSavingNotes(false);
    }
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !lawyer) {
    return (
      <div className="portal-container py-10">
        <Breadcrumbs
          items={[
            { label: copy.breadcrumbs.home, href: "/" },
            { label: copy.breadcrumbs.lawyerDashboard },
          ]}
        />
        <div className="max-w-xl mx-auto portal-card institutional-rule p-8 rounded-sm text-center space-y-4">
          <Scale className="w-8 h-8 text-teal-700 mx-auto" aria-hidden="true" />
          <h1 className="font-serif text-2xl font-bold text-graphite-900">
            {error || "Advocate Portal"}
          </h1>
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            Sign In via Advocate Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-container py-8 sm:py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.lawyerDashboard },
        ]}
      />

      {/* Advocate Header & Availability */}
      <div className="portal-card rounded-sm institutional-rule p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Advocate Dashboard • {lawyer.barCouncilId}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-graphite-900 mt-1">
            {lawyer.name}
          </h1>
          <p className="text-xs text-graphite-500 mt-0.5">{lawyer.courtAffiliation}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Availability status">
          <span className="text-xs font-semibold text-graphite-700 mr-1">
            Availability:
          </span>
          {(["available", "in-call", "offline"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateAvailability(status)}
              aria-pressed={lawyer.availability === status}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm border capitalize transition-colors duration-150 ${
                lawyer.availability === status
                  ? "bg-teal-900 text-white border-teal-900"
                  : "bg-white text-graphite-700 border-graphite-300 hover:border-teal-600"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Incoming Bookings Table */}
        <section className="lg:col-span-7 portal-card rounded-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-graphite-200 pb-3">
            <h2 className="font-serif text-xl font-bold text-graphite-900">
              Incoming Citizen Bookings
            </h2>
            <span className="text-xs font-semibold text-graphite-500">
              {bookings.length} total
            </span>
          </div>

          {bookings.length === 0 ? (
            <EmptyState
              compact
              icon={Video}
              title="No citizen bookings assigned yet"
              description="When citizens book a fixed-fee session with you, upcoming call links and issue summaries appear here."
            />
          ) : (
            <div className="overflow-x-auto border border-graphite-200 rounded-sm">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-graphite-100 text-graphite-900 text-xs uppercase tracking-wider border-b border-graphite-200">
                  <tr>
                    <th scope="col" className="p-3 font-semibold">Citizen</th>
                    <th scope="col" className="p-3 font-semibold">Issue Summary</th>
                    <th scope="col" className="p-3 font-semibold">Status</th>
                    <th scope="col" className="p-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-graphite-200 bg-white">
                  {bookings.map((b) => (
                    <tr key={b.id} className="align-top">
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-semibold text-graphite-900">{b.userName}</div>
                        <div className="text-[11px] text-graphite-500">
                          Aadhaar: XXXX-{b.userAadhaarLast4}
                        </div>
                        <div className="text-[11px] text-graphite-500 font-mono">
                          {b.id}
                        </div>
                      </td>
                      <td className="p-3 text-graphite-700 max-w-xs">
                        <p className="line-clamp-2">{b.problemSummary}</p>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`inline-block text-[11px] uppercase font-semibold px-2 py-0.5 rounded-sm border ${
                            b.status === "completed"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                              : "bg-teal-50 text-teal-800 border-teal-600/30"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        {b.status !== "completed" ? (
                          <Link
                            href={`/call/${b.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-sm transition-colors duration-150"
                          >
                            <Video className="w-3.5 h-3.5" aria-hidden="true" />
                            Join Call
                          </Link>
                        ) : (
                          <span className="text-xs text-graphite-500">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Completed Consultations Table */}
          {consultations.length > 0 && (
            <div className="pt-4 space-y-3">
              <h3 className="font-serif text-base font-bold text-graphite-900">
                Completed Consultation Records
              </h3>
              <div className="overflow-x-auto border border-graphite-200 rounded-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-graphite-100 text-graphite-900 uppercase tracking-wider border-b border-graphite-200">
                    <tr>
                      <th scope="col" className="p-2.5 font-semibold">Record ID</th>
                      <th scope="col" className="p-2.5 font-semibold">Citizen</th>
                      <th scope="col" className="p-2.5 font-semibold">Date</th>
                      <th scope="col" className="p-2.5 font-semibold">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-graphite-200 bg-white">
                    {consultations.map((c) => (
                      <tr key={c.id}>
                        <td className="p-2.5 font-mono text-teal-800">{c.id}</td>
                        <td className="p-2.5 font-medium text-graphite-900">{c.userName}</td>
                        <td className="p-2.5 text-graphite-700">{c.date}</td>
                        <td className="p-2.5 text-graphite-700">{c.durationMinutes} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Post-Call Notes & Digital Signature */}
        <section className="lg:col-span-5 portal-card rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-graphite-900 flex items-center gap-2 border-b border-graphite-200 pb-3">
            <FileCheck className="w-5 h-5 text-teal-700" aria-hidden="true" />
            Post-Call Notes &amp; Digital Signature
          </h2>

          <form onSubmit={handleSaveNotesAndSignature} noValidate className="space-y-4">
            {consultations.length > 0 && (
              <div>
                <label
                  htmlFor="consultation-select"
                  className="block text-xs font-semibold text-graphite-900 mb-1"
                >
                  Select Completed Consultation
                </label>
                <select
                  id="consultation-select"
                  value={selectedConsultationId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedConsultationId(id);
                    const match = consultations.find((c) => c.id === id);
                    setAdviceNotes(match?.adviceGiven || "");
                  }}
                  className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900 focus:border-teal-600"
                >
                  {consultations.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.userName} ({c.date})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="advice-notes"
                className="block text-xs font-semibold text-graphite-900 mb-1"
              >
                Advice Given (Printed on Signed PDF)
              </label>
              <textarea
                id="advice-notes"
                rows={4}
                value={adviceNotes}
                onChange={(e) => {
                  setAdviceNotes(e.target.value);
                  if (notesError) setNotesError("");
                }}
                aria-invalid={Boolean(notesError)}
                placeholder="Enter statutory sections cited, recommended legal notice steps, and documents to prepare..."
                className={`w-full p-3 bg-white border rounded-sm text-sm text-graphite-900 placeholder:text-graphite-500 ${
                  notesError ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                }`}
              />
              {notesError && (
                <p role="alert" className="text-xs font-semibold text-status-error mt-1">
                  {notesError}
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="signature-canvas"
                  className="text-xs font-semibold text-graphite-900"
                >
                  Draw Digital Signature (PNG embedded on PDF)
                </label>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="text-xs text-graphite-700 hover:text-teal-800 inline-flex items-center gap-1 underline"
                >
                  <Eraser className="w-3 h-3" aria-hidden="true" />
                  Clear
                </button>
              </div>
              <canvas
                id="signature-canvas"
                ref={canvasRef}
                width={420}
                height={110}
                aria-label="Digital signature drawing pad"
                onPointerDown={startDraw}
                onPointerMove={draw}
                onPointerUp={stopDraw}
                onPointerLeave={stopDraw}
                className="w-full bg-white border border-graphite-300 rounded-sm cursor-crosshair touch-none"
              />
            </div>

            {saveMessage && (
              <div
                role="status"
                className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs rounded-sm"
              >
                {saveMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={savingNotes}
              className="w-full py-2.5 px-4 bg-teal-900 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-semibold rounded-sm inline-flex items-center justify-center gap-2 transition-colors duration-150"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              {savingNotes ? "Saving..." : "Save Advice & Digital Signature"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
