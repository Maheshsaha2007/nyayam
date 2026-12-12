"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Scale, Video, FileCheck, Eraser, Save } from "lucide-react";
import type { Booking, ConsultationRecord, Lawyer } from "@/lib/types";

export default function LawyerDashboardPage() {
  const [lawyer, setLawyer] = useState<Lawyer | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedConsultationId, setSelectedConsultationId] = useState("");
  const [adviceNotes, setAdviceNotes] = useState("");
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
    const res = await fetch("/api/lawyer-dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ availability: next }),
    });
    const data = await res.json();
    if (res.ok && data.lawyer) {
      setLawyer(data.lawyer);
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
    ctx.strokeStyle = "#14243E";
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
    setSavingNotes(true);
    setSaveMessage("");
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
      }
    } finally {
      setSavingNotes(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="h-64 bg-parchment-200 animate-pulse rounded-sm" />
      </div>
    );
  }

  if (error || !lawyer) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <Scale className="w-8 h-8 text-maroon-700 mx-auto" aria-hidden="true" />
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          {error || "Advocate Portal"}
        </h1>
        <Link
          href="/login"
          className="inline-block px-5 py-2.5 bg-maroon-700 text-white text-sm font-semibold rounded-sm"
        >
          Sign In via Advocate Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Advocate Header & Availability */}
      <div className="bg-parchment-50 border border-parchment-300 rounded-sm institutional-rule p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-maroon-700">
            Advocate Dashboard • {lawyer.barCouncilId}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
            {lawyer.name}
          </h1>
          <p className="text-xs text-ink-500 mt-0.5">{lawyer.courtAffiliation}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-ink-700 mr-1">
            Availability:
          </span>
          {(["available", "in-call", "offline"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateAvailability(status)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm border capitalize ${
                lawyer.availability === status
                  ? "bg-navy-900 text-white border-navy-900"
                  : "bg-white text-ink-700 border-parchment-400"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Incoming Bookings */}
        <section className="lg:col-span-6 bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-navy-900">
            Incoming Citizen Bookings
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-ink-500">
              No citizen bookings assigned yet.
            </p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-parchment-300 p-4 rounded-sm space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-navy-900">
                      {b.userName} (Aadhaar: XXXX-{b.userAadhaarLast4})
                    </span>
                    <span className="text-xs uppercase font-semibold text-saffron-700">
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-ink-700">{b.problemSummary}</p>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-xs text-ink-500">Ref: {b.id}</span>
                    {b.status !== "completed" && (
                      <Link
                        href={`/call/${b.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-maroon-700 text-white text-xs font-semibold rounded-sm"
                      >
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        Join Call Room
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Post-Call Notes & Digital Signature */}
        <section className="lg:col-span-6 bg-parchment-50 border border-parchment-300 rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-navy-900 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-maroon-700" aria-hidden="true" />
            Post-Call Notes &amp; Digital Signature
          </h2>

          <form onSubmit={handleSaveNotesAndSignature} className="space-y-4">
            {consultations.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">
                  Select Completed Consultation
                </label>
                <select
                  value={selectedConsultationId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedConsultationId(id);
                    const match = consultations.find((c) => c.id === id);
                    setAdviceNotes(match?.adviceGiven || "");
                  }}
                  className="w-full px-3 py-2 bg-white border border-parchment-400 rounded-sm text-sm"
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
              <label className="block text-xs font-semibold text-navy-900 mb-1">
                Advice Given (Printed on Official PDF)
              </label>
              <textarea
                rows={4}
                value={adviceNotes}
                onChange={(e) => setAdviceNotes(e.target.value)}
                placeholder="Enter statutory sections cited, recommended legal notice steps, and documents to prepare..."
                className="w-full p-3 bg-white border border-parchment-400 rounded-sm text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-navy-900">
                  Draw Digital Signature (PNG embedded on PDF)
                </label>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="text-xs text-ink-500 hover:text-navy-900 inline-flex items-center gap-1"
                >
                  <Eraser className="w-3 h-3" aria-hidden="true" />
                  Clear
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={420}
                height={110}
                onPointerDown={startDraw}
                onPointerMove={draw}
                onPointerUp={stopDraw}
                onPointerLeave={stopDraw}
                className="w-full bg-white border border-parchment-400 rounded-sm cursor-crosshair touch-none"
              />
            </div>

            {saveMessage && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-900 text-xs rounded-sm">
                {saveMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={savingNotes}
              className="w-full py-2.5 px-4 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-sm inline-flex items-center justify-center gap-2"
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
