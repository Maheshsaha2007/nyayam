"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, AlertTriangle, Scale, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "/profile";
  const nextPath =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/profile";
  const { lang, refreshUser } = useApp();
  const copy = t(lang);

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
  const [fieldErrors, setFieldErrors] = useState<{
    aadhaar?: string;
    consent?: string;
    otp?: string;
    barCouncilId?: string;
    passcode?: string;
  }>({});
  const [ageBlockMessage, setAgeBlockMessage] = useState("");

  function formatAadhaar(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 12);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  }

  async function handleInitiateOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const digits = aadhaarInput.replace(/\s+/g, "");
    const nextFieldErrors: typeof fieldErrors = {};
    if (digits.length !== 12) {
      nextFieldErrors.aadhaar =
        lang === "hi"
          ? "कृपया 12 अंकों का वैध आधार नंबर दर्ज करें।"
          : "Please enter a valid 12-digit Aadhaar number.";
    }
    if (!consent) {
      nextFieldErrors.consent =
        lang === "hi"
          ? "आगे बढ़ने के लिए ई-केवाईसी सहमति आवश्यक है।"
          : "Please confirm e-KYC consent to proceed.";
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/auth/aadhaar/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aadhaarNumber: digits,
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
    if (otp.trim().length !== 6) {
      setFieldErrors({
        otp:
          lang === "hi"
            ? "कृपया 6 अंकों का ओटीपी दर्ज करें।"
            : "Please enter the 6-digit OTP.",
      });
      return;
    }
    setFieldErrors({});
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
    const nextFieldErrors: typeof fieldErrors = {};
    if (!barCouncilId.trim()) {
      nextFieldErrors.barCouncilId =
        lang === "hi"
          ? "बार काउंसिल नामांकन आईडी आवश्यक है।"
          : "Bar Council Enrollment ID is required.";
    }
    if (!passcode.trim()) {
      nextFieldErrors.passcode =
        lang === "hi" ? "पासकोड आवश्यक है।" : "Portal passcode is required.";
    }
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }
    setFieldErrors({});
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
    <div className="portal-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.login },
        ]}
      />

      <div className="max-w-xl mx-auto">
        <div className="portal-card institutional-rule rounded-sm overflow-hidden">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label={lang === "hi" ? "लॉगिन प्रकार" : "Account login mode"}
            className="grid grid-cols-2 border-b border-graphite-200 bg-graphite-100"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "citizen"}
              onClick={() => {
                setMode("citizen");
                setError("");
                setFieldErrors({});
              }}
              className={`py-3.5 px-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors duration-150 ${
                mode === "citizen"
                  ? "bg-white text-graphite-900 border-b-2 border-teal-600"
                  : "text-graphite-700 hover:text-graphite-900"
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              {lang === "hi" ? "नागरिक आधार ई-केवाईसी" : "Citizen Aadhaar e-KYC"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "lawyer"}
              onClick={() => {
                setMode("lawyer");
                setError("");
                setFieldErrors({});
              }}
              className={`py-3.5 px-3 text-sm font-semibold flex items-center justify-center gap-2 transition-colors duration-150 border-l border-graphite-200 ${
                mode === "lawyer"
                  ? "bg-white text-graphite-900 border-b-2 border-gold-500"
                  : "text-graphite-700 hover:text-graphite-900"
              }`}
            >
              <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
              {lang === "hi" ? "अधिवक्ता लॉगिन" : "Advocate Login"}
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {mode === "citizen" ? (
              <>
                <h1 className="font-serif text-2xl font-bold text-graphite-900">
                  {lang === "hi" ? "आगे बढ़ने के लिए पहचान सत्यापित करें" : "Verify Identity to Continue"}
                </h1>
                <p className="text-sm text-graphite-700 mt-1.5 leading-relaxed">
                  {lang === "hi"
                    ? "आधार ओटीपी सत्यापन आपकी पहचान और 18+ आयु पात्रता की पुष्टि करता है। आपका पूरा 12 अंकों का नंबर कभी संग्रहीत नहीं किया जाता।"
                    : "Aadhaar OTP verification confirms your identity and 18+ age eligibility. Your full 12-digit number is never stored."}
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 p-3.5 bg-red-50 border border-status-error/30 border-l-4 border-l-status-error text-status-error text-sm rounded-sm"
                  >
                    {error}
                  </div>
                )}

                {step === "age-blocked" && (
                  <div
                    role="alert"
                    className="mt-6 p-5 bg-red-50 border border-status-error rounded-sm space-y-3"
                  >
                    <div className="flex items-center gap-2 text-status-error font-bold">
                      <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Access Restricted — Under 18 Years</span>
                    </div>
                    <p className="text-sm text-graphite-900 leading-relaxed">
                      {ageBlockMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("aadhaar");
                        setOtp("");
                        setAadhaarInput("");
                      }}
                      className="text-sm font-semibold text-teal-700 underline hover:text-teal-900"
                    >
                      Return to verification
                    </button>
                  </div>
                )}

                {step === "aadhaar" && (
                  <form onSubmit={handleInitiateOtp} noValidate className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="aadhaar-input"
                        className="block text-sm font-semibold text-graphite-900 mb-1.5"
                      >
                        12-Digit Aadhaar Number
                      </label>
                      <input
                        id="aadhaar-input"
                        type="text"
                        inputMode="numeric"
                        value={aadhaarInput}
                        onChange={(e) => {
                          setAadhaarInput(formatAadhaar(e.target.value));
                          if (fieldErrors.aadhaar) {
                            setFieldErrors((p) => ({ ...p, aadhaar: undefined }));
                          }
                        }}
                        placeholder="1234 5678 9012"
                        aria-invalid={Boolean(fieldErrors.aadhaar)}
                        aria-describedby={fieldErrors.aadhaar ? "aadhaar-error" : "aadhaar-help"}
                        className={`w-full px-3.5 py-2.5 bg-white border rounded-sm text-base tracking-wider text-graphite-900 placeholder:text-graphite-500 ${
                          fieldErrors.aadhaar ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                        }`}
                      />
                      {fieldErrors.aadhaar && (
                        <p id="aadhaar-error" role="alert" className="text-xs font-semibold text-status-error mt-1.5">
                          {fieldErrors.aadhaar}
                        </p>
                      )}
                      <p id="aadhaar-help" className="text-xs text-graphite-500 mt-1.5">
                        Demo tip: Any 12 digits (e.g.{" "}
                        <code className="px-1 bg-graphite-100 rounded-sm text-graphite-900">9876 5432 7890</code>) signs in as 18+ adult. Ending in{" "}
                        <code className="px-1 bg-graphite-100 rounded-sm text-graphite-900">0000</code> tests the under-18 age block.
                      </p>
                    </div>

                    <div className="p-3.5 bg-graphite-50 border border-graphite-200 rounded-sm">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => {
                            setConsent(e.target.checked);
                            if (fieldErrors.consent) {
                              setFieldErrors((p) => ({ ...p, consent: undefined }));
                            }
                          }}
                          aria-invalid={Boolean(fieldErrors.consent)}
                          className="mt-1 h-4 w-4 accent-teal-600 shrink-0"
                        />
                        <span className="text-xs text-graphite-700 leading-relaxed">
                          <strong className="text-graphite-900">e-KYC Consent:</strong> I voluntarily consent to
                          verify my identity and date of birth via Aadhaar-based
                          OTP authentication in accordance with the Aadhaar Act,
                          2016. I understand NyayShakti stores only a salted SHA-256
                          reference and the last 4 digits.
                        </span>
                      </label>
                      {fieldErrors.consent && (
                        <p role="alert" className="text-xs font-semibold text-status-error mt-2">
                          {fieldErrors.consent}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm rounded-sm transition-colors duration-150 flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      {loading ? "Sending OTP..." : "Send Aadhaar OTP"}
                    </button>
                  </form>
                )}

                {step === "otp" && (
                  <form onSubmit={handleVerifyOtp} noValidate className="mt-6 space-y-5">
                    <div className="p-3.5 bg-teal-50 border border-teal-600/30 rounded-sm text-xs text-teal-800">
                      OTP sent to Aadhaar-linked mobile{" "}
                      <strong>{maskedMobile}</strong> (Txn: {txnId}). Demo OTP:{" "}
                      <strong className="font-mono">{demoOtpHint}</strong>
                    </div>

                    <div>
                      <label
                        htmlFor="otp-input"
                        className="block text-sm font-semibold text-graphite-900 mb-1.5"
                      >
                        Enter 6-Digit OTP
                      </label>
                      <input
                        id="otp-input"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => {
                          setOtp(e.target.value.replace(/\D/g, ""));
                          if (fieldErrors.otp) {
                            setFieldErrors((p) => ({ ...p, otp: undefined }));
                          }
                        }}
                        placeholder="123456"
                        aria-invalid={Boolean(fieldErrors.otp)}
                        aria-describedby={fieldErrors.otp ? "otp-error" : undefined}
                        className={`w-full px-3.5 py-2.5 bg-white border rounded-sm text-base tracking-widest font-mono text-graphite-900 ${
                          fieldErrors.otp ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                        }`}
                      />
                      {fieldErrors.otp && (
                        <p id="otp-error" role="alert" className="text-xs font-semibold text-status-error mt-1.5">
                          {fieldErrors.otp}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setStep("aadhaar");
                          setFieldErrors({});
                        }}
                        className="px-4 py-2.5 border border-graphite-300 bg-white hover:bg-graphite-100 text-sm font-semibold text-graphite-900 rounded-sm transition-colors duration-150"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm rounded-sm flex items-center justify-center gap-2 transition-colors duration-150"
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
                <h1 className="font-serif text-2xl font-bold text-graphite-900">
                  {lang === "hi" ? "अधिवक्ता पोर्टल साइन-इन" : "Advocate Portal Sign-In"}
                </h1>
                <p className="text-sm text-graphite-700 mt-1.5 leading-relaxed">
                  {lang === "hi"
                    ? "अपनी उपलब्धता स्थिति, नागरिक बुकिंग, वीडियो कॉल रूम और परामर्श नोट्स प्रबंधित करें।"
                    : "Access your availability status, incoming citizen bookings, video call room, and post-call consultation notes."}
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 p-3.5 bg-red-50 border border-status-error/30 border-l-4 border-l-status-error text-status-error text-sm rounded-sm"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleLawyerLogin} noValidate className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="bar-id"
                      className="block text-sm font-semibold text-graphite-900 mb-1.5"
                    >
                      Bar Council Enrollment ID
                    </label>
                    <input
                      id="bar-id"
                      type="text"
                      value={barCouncilId}
                      onChange={(e) => {
                        setBarCouncilId(e.target.value);
                        if (fieldErrors.barCouncilId) {
                          setFieldErrors((p) => ({ ...p, barCouncilId: undefined }));
                        }
                      }}
                      placeholder="D/1842/2013"
                      aria-invalid={Boolean(fieldErrors.barCouncilId)}
                      className={`w-full px-3.5 py-2.5 bg-white border rounded-sm text-sm text-graphite-900 ${
                        fieldErrors.barCouncilId ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                      }`}
                    />
                    {fieldErrors.barCouncilId && (
                      <p role="alert" className="text-xs font-semibold text-status-error mt-1">
                        {fieldErrors.barCouncilId}
                      </p>
                    )}
                    <p className="text-xs text-graphite-500 mt-1">
                      Demo Bar IDs: <code className="px-1 bg-graphite-100 rounded-sm text-graphite-900">D/1842/2013</code>,{" "}
                      <code className="px-1 bg-graphite-100 rounded-sm text-graphite-900">D/3109/2010</code>,{" "}
                      <code className="px-1 bg-graphite-100 rounded-sm text-graphite-900">MAH/4418/2014</code>
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="adv-passcode"
                      className="block text-sm font-semibold text-graphite-900 mb-1.5"
                    >
                      Portal Passcode
                    </label>
                    <input
                      id="adv-passcode"
                      type="password"
                      value={passcode}
                      onChange={(e) => {
                        setPasscode(e.target.value);
                        if (fieldErrors.passcode) {
                          setFieldErrors((p) => ({ ...p, passcode: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.passcode)}
                      className={`w-full px-3.5 py-2.5 bg-white border rounded-sm text-sm text-graphite-900 ${
                        fieldErrors.passcode ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                      }`}
                    />
                    {fieldErrors.passcode && (
                      <p role="alert" className="text-xs font-semibold text-status-error mt-1">
                        {fieldErrors.passcode}
                      </p>
                    )}
                    <p className="text-xs text-graphite-500 mt-1">
                      Demo passcode: <code className="px-1 bg-graphite-100 rounded-sm text-graphite-900">123456</code>
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-teal-900 hover:bg-teal-800 disabled:opacity-60 text-white font-semibold text-sm rounded-sm transition-colors duration-150"
                  >
                    {loading ? "Signing in..." : "Enter Advocate Dashboard"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="portal-container py-12">
          <div className="max-w-xl mx-auto h-64 skeleton-shimmer bg-graphite-100 border border-graphite-200 rounded-sm" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
