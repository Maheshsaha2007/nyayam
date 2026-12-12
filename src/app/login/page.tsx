"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, AlertTriangle, Scale, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "/profile";
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/profile";
  const { refreshUser } = useApp();

  const [mode, setMode] = useState<"citizen" | "lawyer">("citizen");

  // Citizen Aadhaar state
  const [step, setStep] = useState<"aadhaar" | "otp" | "age-blocked">("aadhaar");
  const [aadhaarInput, setAadhaarInput] = useState("");
  const [consent, setConsent] = useState(false);
  const [txnId, setTxnId] = useState("");
  const [maskedMobile, setMaskedMobile] = useState("");
  const [demoOtpHint, setDemoOtpHint] = useState("");
  const [otp, setOtp] = useState("");

  // Lawyer state
  const [barCouncilId, setBarCouncilId] = useState("D/1842/2013");
  const [passcode, setPasscode] = useState("123456");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ageBlockMessage, setAgeBlockMessage] = useState("");

  function formatAadhaar(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  }

  async function handleInitiateOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/aadhaar/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aadhaarNumber: aadhaarInput.replace(/\s+/g, ""),
          consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send OTP.");
        return;
      }
      setTxnId(data.txnId);
      setMaskedMobile(data.maskedMobile);
      setDemoOtpHint(data.demoOtpHint || "123456");
      setStep("otp");
    } catch {
      setError("Network error while contacting verification service.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/aadhaar/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txnId, otp }),
      });
      const data = await res.json();
      if (res.status === 403 && data.ageBlocked) {
        setAgeBlockMessage(data.error);
        setStep("age-blocked");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
        return;
      }
      await refreshUser();
      router.push(nextPath);
    } catch {
      setError("Network error during OTP verification.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLawyerLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/lawyer-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barCouncilId, passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Advocate sign-in failed.");
        return;
      }
      await refreshUser();
      router.push("/lawyer-dashboard");
    } catch {
      setError("Network error during advocate sign-in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-parchment-50 border border-parchment-300 rounded-sm institutional-rule overflow-hidden">
        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border-b border-parchment-300 bg-parchment-200/60">
          <button
            type="button"
            onClick={() => {
              setMode("citizen");
              setError("");
            }}
            className={`py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              mode === "citizen"
                ? "bg-parchment-50 text-navy-900 border-b-2 border-saffron-500"
                : "text-ink-500 hover:text-navy-900"
            }`}
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Citizen Aadhaar e-KYC
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("lawyer");
              setError("");
            }}
            className={`py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              mode === "lawyer"
                ? "bg-parchment-50 text-navy-900 border-b-2 border-maroon-700"
                : "text-ink-500 hover:text-navy-900"
            }`}
          >
            <Scale className="w-4 h-4" aria-hidden="true" />
            Advocate Login
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {mode === "citizen" ? (
            <>
              <h1 className="font-serif text-2xl font-bold text-navy-900">
                Verify Identity to Continue
              </h1>
              <p className="text-sm text-ink-700 mt-1.5">
                Aadhaar OTP verification confirms your identity and 18+ age
                eligibility. Your full 12-digit number is never stored.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 p-3.5 bg-maroon-50 border border-maroon-100 text-maroon-800 text-sm rounded-sm"
                >
                  {error}
                </div>
              )}

              {step === "age-blocked" && (
                <div className="mt-6 p-5 bg-maroon-50 border border-maroon-700 rounded-sm space-y-3">
                  <div className="flex items-center gap-2 text-maroon-800 font-bold">
                    <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                    <span>Access Restricted — Under 18 Years</span>
                  </div>
                  <p className="text-sm text-maroon-900 leading-relaxed">
                    {ageBlockMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("aadhaar");
                      setOtp("");
                      setAadhaarInput("");
                    }}
                    className="text-sm font-semibold text-navy-900 underline"
                  >
                    Return to verification
                  </button>
                </div>
              )}

              {step === "aadhaar" && (
                <form onSubmit={handleInitiateOtp} className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="aadhaar-input"
                      className="block text-sm font-semibold text-navy-900 mb-1.5"
                    >
                      12-Digit Aadhaar Number
                    </label>
                    <input
                      id="aadhaar-input"
                      type="text"
                      inputMode="numeric"
                      value={aadhaarInput}
                      onChange={(e) => setAadhaarInput(formatAadhaar(e.target.value))}
                      placeholder="1234 5678 9012"
                      required
                      className="w-full px-3.5 py-2.5 bg-white border border-parchment-400 rounded-sm text-base tracking-wider text-navy-900 focus:border-navy-900"
                    />
                    <p className="text-xs text-ink-500 mt-1.5">
                      Demo tip: Any 12 digits (e.g. <code>9876 5432 7890</code>)
                      signs in as 18+ adult. Ending in <code>0000</code> tests
                      the under-18 age block.
                    </p>
                  </div>

                  <div className="p-3.5 bg-parchment-100 border border-parchment-300 rounded-sm">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-navy-900"
                        required
                      />
                      <span className="text-xs text-ink-700 leading-relaxed">
                        <strong>e-KYC Consent:</strong> I voluntarily consent to
                        verify my identity and date of birth via Aadhaar-based
                        OTP authentication in accordance with the Aadhaar Act,
                        2016. I understand NYAYAM stores only a salted SHA-256
                        reference and the last 4 digits.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm rounded-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    {loading ? "Sending OTP..." : "Send Aadhaar OTP"}
                  </button>
                </form>
              )}

              {step === "otp" && (
                <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
                  <div className="p-3.5 bg-saffron-50 border border-saffron-100 rounded-sm text-xs text-saffron-700">
                    OTP sent to Aadhaar-linked mobile{" "}
                    <strong>{maskedMobile}</strong> (Txn: {txnId}). Demo OTP:{" "}
                    <strong className="font-mono">{demoOtpHint}</strong>
                  </div>

                  <div>
                    <label
                      htmlFor="otp-input"
                      className="block text-sm font-semibold text-navy-900 mb-1.5"
                    >
                      Enter 6-Digit OTP
                    </label>
                    <input
                      id="otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      required
                      className="w-full px-3.5 py-2.5 bg-white border border-parchment-400 rounded-sm text-base tracking-widest font-mono text-navy-900"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStep("aadhaar")}
                      className="px-4 py-2.5 border border-parchment-400 bg-white text-sm font-semibold text-ink-700 rounded-sm"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2.5 px-4 bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm rounded-sm flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      {loading ? "Verifying..." : "Verify & Sign In"}
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <>
              <h1 className="font-serif text-2xl font-bold text-navy-900">
                Advocate Portal Sign-In
              </h1>
              <p className="text-sm text-ink-700 mt-1.5">
                Access your availability status, incoming citizen bookings,
                video call room, and post-call consultation notes.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-4 p-3.5 bg-maroon-50 border border-maroon-100 text-maroon-800 text-sm rounded-sm"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleLawyerLogin} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="bar-id"
                    className="block text-sm font-semibold text-navy-900 mb-1.5"
                  >
                    Bar Council Enrollment ID
                  </label>
                  <input
                    id="bar-id"
                    type="text"
                    value={barCouncilId}
                    onChange={(e) => setBarCouncilId(e.target.value)}
                    placeholder="D/1842/2013"
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-parchment-400 rounded-sm text-sm text-navy-900"
                  />
                  <p className="text-xs text-ink-500 mt-1">
                    Demo Bar IDs: <code>D/1842/2013</code>,{" "}
                    <code>D/3109/2010</code>, <code>MAH/4418/2014</code>
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="adv-passcode"
                    className="block text-sm font-semibold text-navy-900 mb-1.5"
                  >
                    Portal Passcode
                  </label>
                  <input
                    id="adv-passcode"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-parchment-400 rounded-sm text-sm text-navy-900"
                  />
                  <p className="text-xs text-ink-500 mt-1">
                    Demo passcode: <code>123456</code>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-maroon-700 hover:bg-maroon-800 disabled:opacity-60 text-white font-semibold text-sm rounded-sm transition-colors"
                >
                  {loading ? "Signing in..." : "Enter Advocate Dashboard"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-xl mx-auto px-4 py-12">
          <div className="h-64 bg-parchment-200 animate-pulse rounded-sm" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
