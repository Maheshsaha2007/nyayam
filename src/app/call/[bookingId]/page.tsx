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
import type { Booking, ConsultationRecord, Lawyer } from "@/lib/types";

export default function CallRoomPage() {
  const params = useParams<{ bookingId: string }>();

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
            stream.getTracks().forEach((t) => t.stop());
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
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [bothConsented, consultation]);

  async function updateConsent(field: "userRecordingConsent" | "lawyerRecordingConsent") {
    if (!booking) return;
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        [field]: true,
        status: "in-call",
      }),
    });
    const data = await res.json();
    if (res.ok && data.booking) {
      setBooking(data.booking);
    }
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  }

  function toggleCamera() {
    const next = !cameraOff;
    setCameraOff(next);
    streamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !next;
    });
  }

  async function handleEndCall() {
    if (!booking || ending) return;
    setEnding(true);
    try {
      const durationMinutes = Math.max(1, Math.ceil(elapsedSeconds / 60));
      const res = await fetch("/api/consultations/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          durationMinutes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.consultation) {
        setConsultation(data.consultation);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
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
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-96 bg-parchment-200 animate-pulse rounded-sm" />
      </div>
    );
  }

  if (error || !booking || !lawyer) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-3">
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          {error || "Consultation room unavailable"}
        </h1>
        <Link href="/profile" className="text-sm font-semibold text-navy-900 underline">
          Return to Profile
        </Link>
      </div>
    );
  }

  // Post-call state: Show auto-generated PDF download & Profile link
  if (consultation) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-parchment-50 border border-parchment-300 rounded-sm institutional-rule p-8 space-y-6">
          <div className="flex items-center gap-3 text-navy-900">
            <CheckCircle2 className="w-7 h-7 text-saffron-600" aria-hidden="true" />
            <div>
              <h1 className="font-serif text-2xl font-bold">
                Consultation Completed &amp; Recorded
              </h1>
              <p className="text-sm text-ink-700">
                Record ID: <strong>{consultation.id}</strong> • Saved to your profile
              </p>
            </div>
          </div>

          <div className="bg-white border border-parchment-300 p-5 rounded-sm space-y-2 text-sm">
            <div>
              <span className="text-ink-500">Advocate:</span>{" "}
              <strong>{consultation.lawyerName}</strong> ({consultation.lawyerBarCouncilId})
            </div>
            <div>
              <span className="text-ink-500">Duration:</span>{" "}
              <strong>{consultation.durationMinutes} minute(s)</strong>
            </div>
            <div>
              <span className="text-ink-500">Recording Evidence:</span>{" "}
              <code className="text-xs bg-parchment-100 px-1.5 py-0.5 rounded">
                {consultation.recordingId}
              </code>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`/api/consultations/${consultation.id}/pdf`}
              className="inline-flex items-center gap-2 px-5 py-3 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-sm"
            >
              <FileDown className="w-4 h-4 text-saffron-500" aria-hidden="true" />
              Download Signed Consultation PDF
            </a>
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-parchment-400 text-navy-900 text-sm font-semibold rounded-sm"
            >
              View in My Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Mandatory Two-Party Recording Consent Prompt */}
      {!bothConsented ? (
        <div className="max-w-2xl mx-auto bg-parchment-50 border border-parchment-300 rounded-sm institutional-rule p-7 space-y-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-7 h-7 text-saffron-600 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-serif text-2xl font-bold text-navy-900">
                Mandatory Recording Consent Required
              </h1>
              <p className="text-sm text-ink-700 mt-1 leading-relaxed">
                Before this consultation begins, <strong>both parties</strong>{" "}
                must consent to audio/video recording. The encrypted recording
                reference is attached to your signed Consultation Record PDF as
                evidence.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-white border border-parchment-300 rounded-sm flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-navy-900">
                  1. Citizen Consent ({booking.userName})
                </div>
                <div className="text-xs text-ink-500">
                  Aadhaar Ref: XXXX-XXXX-{booking.userAadhaarLast4}
                </div>
              </div>
              {booking.userRecordingConsent ? (
                <span className="text-xs font-bold text-green-800 bg-green-50 border border-green-200 px-3 py-1 rounded-sm">
                  Consented
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => updateConsent("userRecordingConsent")}
                  className="px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold rounded-sm"
                >
                  I Consent to Recording
                </button>
              )}
            </div>

            <div className="p-4 bg-white border border-parchment-300 rounded-sm flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-navy-900">
                  2. Advocate Consent ({lawyer.name})
                </div>
                <div className="text-xs text-ink-500">
                  Bar Council ID: {lawyer.barCouncilId}
                </div>
              </div>
              {booking.lawyerRecordingConsent ? (
                <span className="text-xs font-bold text-green-800 bg-green-50 border border-green-200 px-3 py-1 rounded-sm">
                  Consented
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => updateConsent("lawyerRecordingConsent")}
                  className="px-4 py-2 bg-maroon-700 hover:bg-maroon-800 text-white text-xs font-semibold rounded-sm"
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
          <div className="bg-navy-900 text-white px-5 py-3 rounded-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-maroon-700 text-white text-xs font-bold rounded-sm">
                <Radio className="w-3.5 h-3.5 animate-pulse" aria-hidden="true" />
                REC
              </span>
              <div>
                <div className="font-serif font-bold text-sm sm:text-base">
                  {lawyer.name} ({lawyer.barCouncilId})
                </div>
                <div className="text-xs text-parchment-300">
                  Mutual Recording Consent Verified • Booking {booking.id}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono bg-navy-950 px-3 py-1.5 rounded-sm border border-navy-700">
              <Clock className="w-3.5 h-3.5 text-saffron-500" aria-hidden="true" />
              <span>{formatTimer(elapsedSeconds)}</span>
              <span className="text-parchment-400">
                / {booking.fairUseMinutes}m cap
              </span>
            </div>
          </div>

          {cameraNotice && (
            <div className="p-3 bg-saffron-50 border border-saffron-100 text-saffron-700 text-xs rounded-sm">
              {cameraNotice}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Advocate Video Tile */}
            <div className="lg:col-span-2 bg-navy-950 border border-navy-800 rounded-sm aspect-video flex flex-col items-center justify-center text-parchment-200 p-6 relative">
              <div className="w-20 h-20 rounded-full bg-navy-800 border border-saffron-500 flex items-center justify-center font-serif text-2xl font-bold text-white mb-3">
                {lawyer.name.replace("Adv. ", "").charAt(0)}
              </div>
              <div className="font-serif font-bold text-lg text-white">
                {lawyer.name}
              </div>
              <div className="text-xs text-parchment-300 mt-1">
                {lawyer.courtAffiliation} • Encrypted WebRTC Channel
              </div>
            </div>

            {/* Citizen Local Video + Case Brief */}
            <div className="space-y-4">
              <div className="bg-navy-950 border border-navy-800 rounded-sm aspect-video overflow-hidden relative flex items-center justify-center">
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
                  <span className="text-xs text-parchment-300">Camera Off</span>
                )}
                <span className="absolute bottom-2 left-2 text-[11px] bg-navy-900/80 text-white px-2 py-0.5 rounded-sm">
                  You ({booking.userName})
                </span>
              </div>

              <div className="bg-parchment-50 border border-parchment-300 p-4 rounded-sm">
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-1.5">
                  Submitted Issue Summary
                </h2>
                <p className="text-xs text-ink-700 leading-relaxed">
                  {booking.problemSummary}
                </p>
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="bg-parchment-50 border border-parchment-300 p-4 rounded-sm flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={toggleMute}
              className={`px-4 py-2.5 rounded-sm border text-sm font-semibold inline-flex items-center gap-2 ${
                muted
                  ? "bg-maroon-50 border-maroon-700 text-maroon-800"
                  : "bg-white border-parchment-400 text-navy-900"
              }`}
            >
              {muted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {muted ? "Unmute" : "Mute"}
            </button>

            <button
              type="button"
              onClick={toggleCamera}
              className={`px-4 py-2.5 rounded-sm border text-sm font-semibold inline-flex items-center gap-2 ${
                cameraOff
                  ? "bg-maroon-50 border-maroon-700 text-maroon-800"
                  : "bg-white border-parchment-400 text-navy-900"
              }`}
            >
              {cameraOff ? (
                <VideoOff className="w-4 h-4" />
              ) : (
                <Video className="w-4 h-4" />
              )}
              {cameraOff ? "Camera On" : "Camera Off"}
            </button>

            <button
              type="button"
              onClick={handleEndCall}
              disabled={ending}
              className="px-6 py-2.5 rounded-sm bg-maroon-700 hover:bg-maroon-800 text-white text-sm font-bold inline-flex items-center gap-2"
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
