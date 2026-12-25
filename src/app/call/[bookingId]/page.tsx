"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  ShieldCheck,
  FileDown,
  Radio,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CallRoomSkeleton } from "@/components/Skeletons";
import { clientFetch, createIdempotencyKey } from "@/lib/client-fetch";
import type { Booking, ConsultationRecord, Lawyer } from "@/lib/types";

export default function CallRoomPage() {
  const params = useParams<{ bookingId: string }>();
  const { lang } = useApp();
  const copy = t(lang);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [lawyer, setLawyer] = useState<Lawyer | null>(null);
  const [consultation, setConsultation] = useState<ConsultationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Call & media state
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [ending, setEnding] = useState(false);
  const [cameraNotice, setCameraNotice] = useState("");
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    fetch(`/api/bookings/${params.bookingId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setBooking(data.booking);
          setLawyer(data.lawyer);
          setConsultation(data.consultation);
        }
      })
      .catch(() => setError("Unable to load consultation room."))
      .finally(() => setLoading(false));
  }, [params.bookingId]);

  const bothConsented =
    Boolean(booking?.userRecordingConsent) &&
    Boolean(booking?.lawyerRecordingConsent);

  // Start local WebRTC camera/mic preview once both parties consent
  useEffect(() => {
    if (!bothConsented || consultation) return;

    let active = true;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          if (!active) {
            stream.getTracks().forEach((tr) => tr.stop());
            return;
          }
          streamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        })
        .catch(() => {
          setCameraNotice(
            "Camera/mic permission unavailable in this browser; running in audio/simulated call mode."
          );
        });
    }

    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    return () => {
      active = false;
      clearInterval(timer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, [bothConsented, consultation]);

  async function updateConsent(field: "userRecordingConsent" | "lawyerRecordingConsent") {
    if (!booking) return;
    const prevBooking = booking;
    // Optimistic UI update
    setBooking({ ...booking, [field]: true, status: "in-call" });
    try {
      const res = await clientFetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        timeoutMs: 6000,
        body: JSON.stringify({
          [field]: true,
          status: "in-call",
        }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBooking(data.booking);
      } else {
        setBooking(prevBooking);
      }
    } catch {
      setBooking(prevBooking);
    }
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    streamRef.current?.getAudioTracks().forEach((tr) => {
      tr.enabled = !next;
    });
  }

  function toggleCamera() {
    const next = !cameraOff;
    setCameraOff(next);
    streamRef.current?.getVideoTracks().forEach((tr) => {
      tr.enabled = !next;
    });
  }

  async function handleEndCall() {
    if (!booking || ending) return;
    setEnding(true);
    try {
      const durationMinutes = Math.max(1, Math.ceil(elapsedSeconds / 60));
      const res = await clientFetch("/api/consultations/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        idempotencyKey: createIdempotencyKey(`complete_${booking.id}`),
        timeoutMs: 10_000,
        body: JSON.stringify({
          bookingId: booking.id,
          durationMinutes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.consultation) {
        setConsultation(data.consultation);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((tr) => tr.stop());
        }
      } else {
        setError(data.error || "Could not finalize consultation record.");
      }
    } finally {
      setEnding(false);
    }
  }

  function formatTimer(secs: number) {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  if (loading) {
    return <CallRoomSkeleton />;
  }

  if (error || !booking || !lawyer) {
    return (
      <div className="portal-container py-12 text-center space-y-3">
        <h1 className="font-serif text-2xl font-bold text-graphite-900">
          {error || "Consultation room unavailable"}
        </h1>
        <Link href="/profile" className="text-sm font-semibold text-teal-700 underline hover:text-teal-900">
          Return to Profile
        </Link>
      </div>
    );
  }

  // Post-call state: Show auto-generated PDF download & Profile link
  if (consultation) {
    return (
      <div className="portal-container py-8 sm:py-10">
        <Breadcrumbs
          items={[
            { label: copy.breadcrumbs.home, href: "/" },
            { label: copy.breadcrumbs.profile, href: "/profile" },
            { label: copy.breadcrumbs.call },
          ]}
        />

        <div className="max-w-3xl mx-auto portal-card rounded-sm institutional-rule p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-status-success shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-graphite-900">
                Consultation Completed &amp; Recorded
              </h1>
              <p className="text-sm text-graphite-700 mt-1">
                Record ID: <strong className="text-graphite-900">{consultation.id}</strong> • Saved to your profile
              </p>
            </div>
          </div>

          <div className="bg-graphite-50 border border-graphite-200 p-5 rounded-sm space-y-2 text-sm text-graphite-900">
            <div>
              <span className="text-graphite-500">Advocate:</span>{" "}
              <strong>{consultation.lawyerName}</strong> ({consultation.lawyerBarCouncilId})
            </div>
            <div>
              <span className="text-graphite-500">Duration:</span>{" "}
              <strong>{consultation.durationMinutes} minute(s)</strong>
            </div>
            <div>
              <span className="text-graphite-500">Recording Evidence:</span>{" "}
              <code className="text-xs bg-white border border-graphite-200 px-1.5 py-0.5 rounded-sm text-graphite-900">
                {consultation.recordingId}
              </code>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`/api/consultations/${consultation.id}/pdf`}
              className="inline-flex items-center gap-2 px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              Download Signed Consultation PDF
            </a>
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-graphite-100 border border-graphite-300 text-graphite-900 text-sm font-semibold rounded-sm transition-colors duration-150"
            >
              View in My Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-container py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.lawyers, href: "/lawyers" },
          { label: copy.breadcrumbs.call },
        ]}
      />

      {/* Mandatory Two-Party Recording Consent Prompt */}
      {!bothConsented ? (
        <div className="max-w-2xl mx-auto portal-card rounded-sm institutional-rule p-6 sm:p-7 space-y-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-7 h-7 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-graphite-900">
                Mandatory Recording Consent Required
              </h1>
              <p className="text-sm text-graphite-700 mt-1 leading-relaxed">
                Before this consultation begins, <strong className="text-graphite-900">both parties</strong>{" "}
                must consent to audio/video recording. The encrypted recording
                reference is attached to your signed Consultation Record PDF as
                evidence.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-graphite-50 border border-graphite-200 rounded-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-graphite-900">
                  1. Citizen Consent ({booking.userName})
                </div>
                <div className="text-xs text-graphite-500">
                  Aadhaar Ref: XXXX-XXXX-{booking.userAadhaarLast4}
                </div>
              </div>
              {booking.userRecordingConsent ? (
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-sm">
                  Consented
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => updateConsent("userRecordingConsent")}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-sm transition-colors duration-150"
                >
                  I Consent to Recording
                </button>
              )}
            </div>

            <div className="p-4 bg-graphite-50 border border-graphite-200 rounded-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-graphite-900">
                  2. Advocate Consent ({lawyer.name})
                </div>
                <div className="text-xs text-graphite-500">
                  Bar Council ID: {lawyer.barCouncilId}
                </div>
              </div>
              {booking.lawyerRecordingConsent ? (
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-sm">
                  Consented
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => updateConsent("lawyerRecordingConsent")}
                  className="px-4 py-2 bg-teal-900 hover:bg-teal-800 text-white text-xs font-semibold rounded-sm transition-colors duration-150"
                >
                  Confirm Advocate Consent
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Active Video Call Room */
        <div className="space-y-4">
          <div className="bg-teal-900 text-white border border-teal-800 px-5 py-3 rounded-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-status-error text-white text-xs font-bold rounded-sm">
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                REC
              </span>
              <div>
                <h1 className="font-serif font-bold text-sm sm:text-base text-white">
                  {lawyer.name} ({lawyer.barCouncilId})
                </h1>
                <p className="text-xs text-teal-100">
                  Mutual Recording Consent Verified • Booking {booking.id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono bg-graphite-900 px-3 py-1.5 rounded-sm border border-teal-700">
              <Clock className="w-3.5 h-3.5 text-teal-100" aria-hidden="true" />
              <span>{formatTimer(elapsedSeconds)}</span>
              <span className="text-graphite-300">
                / {booking.fairUseMinutes}m cap
              </span>
            </div>
          </div>

          {cameraNotice && (
            <div
              role="status"
              className="p-3 bg-teal-50 border border-teal-600/30 text-teal-800 text-xs rounded-sm"
            >
              {cameraNotice}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Advocate Video Tile */}
            <div className="lg:col-span-8 bg-graphite-900 border border-teal-800 rounded-sm aspect-video flex flex-col items-center justify-center text-teal-100 p-6">
              <div className="w-20 h-20 rounded-full bg-teal-800 border-2 border-gold-500 flex items-center justify-center font-serif text-2xl font-bold text-white mb-3">
                {lawyer.name.replace("Adv. ", "").charAt(0)}
              </div>
              <div className="font-serif font-bold text-lg text-white">
                {lawyer.name}
              </div>
              <div className="text-xs text-teal-100 mt-1">
                {lawyer.courtAffiliation} • Encrypted WebRTC Channel
              </div>
            </div>

            {/* Citizen Local Video + Case Brief */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-graphite-900 border border-teal-800 rounded-sm aspect-video overflow-hidden relative flex items-center justify-center">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={`w-full h-full object-cover ${
                    cameraOff ? "hidden" : ""
                  }`}
                />
                {cameraOff && (
                  <span className="text-xs text-teal-100">Camera Off</span>
                )}
                <span className="absolute bottom-2 left-2 text-[11px] bg-teal-900 text-white px-2 py-0.5 rounded-sm border border-teal-700">
                  You ({booking.userName})
                </span>
              </div>

              <div className="portal-card p-4 rounded-sm">
                <h2 className="text-xs font-bold uppercase tracking-wider text-graphite-900 mb-1.5">
                  Submitted Issue Summary
                </h2>
                <p className="text-xs text-graphite-700 leading-relaxed">
                  {booking.problemSummary}
                </p>
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="portal-card p-4 rounded-sm flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={toggleMute}
              className={`px-4 py-2.5 rounded-sm border text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 ${
                muted
                  ? "bg-red-50 border-status-error text-status-error"
                  : "bg-white border-graphite-300 text-graphite-900 hover:bg-graphite-100"
              }`}
            >
              {muted ? <MicOff className="w-4 h-4" aria-hidden="true" /> : <Mic className="w-4 h-4" aria-hidden="true" />}
              {muted ? "Unmute" : "Mute"}
            </button>

            <button
              type="button"
              onClick={toggleCamera}
              className={`px-4 py-2.5 rounded-sm border text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 ${
                cameraOff
                  ? "bg-red-50 border-status-error text-status-error"
                  : "bg-white border-graphite-300 text-graphite-900 hover:bg-graphite-100"
              }`}
            >
              {cameraOff ? (
                <VideoOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Video className="w-4 h-4" aria-hidden="true" />
              )}
              {cameraOff ? "Camera On" : "Camera Off"}
            </button>

            <button
              type="button"
              onClick={handleEndCall}
              disabled={ending}
              className="px-6 py-2.5 rounded-sm bg-status-error hover:bg-red-800 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors duration-150"
            >
              <PhoneOff className="w-4 h-4" aria-hidden="true" />
              {ending ? "Generating PDF Record..." : "End Call & Save Record"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
