"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, CreditCard, Smartphone, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NoticeBanner } from "@/components/NoticeBanner";
import { BookingSkeleton } from "@/components/Skeletons";
import { clientFetch, createIdempotencyKey } from "@/lib/client-fetch";
import type { Lawyer, PracticeAreaSlug } from "@/lib/types";
import { getPracticeAreaBySlug } from "@/lib/practice-areas";

function BookLawyerContent() {
  const params = useParams<{ lawyerId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { lang, user, refreshUser } = useApp();
  const copy = t(lang);

  const category = (searchParams.get("category") || "") as PracticeAreaSlug;
  const fromChat = searchParams.get("fromChat") || "";

  const [lawyer, setLawyer] = useState<Lawyer | null>(null);
  const [loading, setLoading] = useState(true);
  const [problemSummary, setProblemSummary] = useState("");
  const [method, setMethod] = useState<"upi" | "card">("upi");
  const [upiId, setUpiId] = useState("citizen@okicici");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [useRetainerBenefit, setUseRetainerBenefit] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    clientFetch(`/api/lawyers/${params.lawyerId}`, { timeoutMs: 8000 })
      .then((r) => (r.ok ? r.json() : { lawyer: null }))
      .then((data) => {
        setLawyer(data.lawyer || null);
      })
      .catch(() => setLawyer(null))
      .finally(() => setLoading(false));
  }, [params.lawyerId]);

  const hasFreeRetainer =
    user?.subscription?.status === "active" &&
    user.subscription.freeConsultationsRemaining > 0;

  async function handlePayAndBook(e: React.FormEvent) {
    e.preventDefault();
    if (!lawyer) return;
    setError("");
    setSummaryError("");
    setPaymentError("");

    if (problemSummary.trim().length < 5) {
      setSummaryError(
        lang === "hi"
          ? "कृपया अपनी कानूनी समस्या का संक्षिप्त विवरण दर्ज करें।"
          : "Please enter a brief summary of your legal issue."
      );
      return;
    }

    if (!useRetainerBenefit) {
      if (method === "upi" && !upiId.includes("@")) {
        setPaymentError(
          lang === "hi"
            ? "कृपया वैध यूपीआई आईडी दर्ज करें (उदा. citizen@okicici)।"
            : "Please enter a valid UPI ID (e.g. citizen@okicici)."
        );
        return;
      }
      if (method === "card" && cardNumber.replace(/\s+/g, "").length < 12) {
        setPaymentError(
          lang === "hi"
            ? "कृपया वैध कार्ड नंबर दर्ज करें।"
            : "Please enter a valid card number."
        );
        return;
      }
    }

    setPaying(true);

    try {
      let orderId: string | undefined;

      if (!useRetainerBenefit) {
        const orderRes = await clientFetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          idempotencyKey: createIdempotencyKey("order"),
          timeoutMs: 8000,
          body: JSON.stringify({ amount: lawyer.fixedFee }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          setError(orderData.error || "Could not create payment order.");
          return;
        }
        orderId = orderData.order.orderId;
      }

      const bookRes = await clientFetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        idempotencyKey: createIdempotencyKey("bkg"),
        timeoutMs: 10_000,
        body: JSON.stringify({
          lawyerId: lawyer.id,
          category: category || lawyer.practiceAreas[0],
          problemSummary,
          chatSessionId: fromChat || undefined,
          orderId,
          method,
          upiId,
          useRetainerBenefit,
        }),
      });

      const bookData = await bookRes.json();
      if (!bookRes.ok) {
        setError(bookData.error || "Payment or booking failed.");
        return;
      }

      await refreshUser();
      router.push(`/call/${bookData.booking.id}`);
    } catch {
      setError("Network error during checkout.");
    } finally {
      setPaying(false);
    }
  }

  if (loading) {
    return <BookingSkeleton />;
  }

  if (!lawyer) {
    return (
      <div className="portal-container py-12 text-center">
        <h1 className="font-serif text-2xl font-bold text-graphite-900">
          Advocate not found
        </h1>
      </div>
    );
  }

  const activePracticeArea = getPracticeAreaBySlug(category || lawyer.practiceAreas[0]);

  return (
    <div className="portal-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.lawyers, href: "/lawyers" },
          { label: copy.breadcrumbs.book },
        ]}
      />

      <NoticeBanner
        title={copy.notices.bookingTitle}
        body={copy.notices.bookingBody}
        className="mb-6"
      />

      <div className="border-b border-graphite-200 pb-5 mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          {lang === "hi" ? "परामर्श बुकिंग और भुगतान" : "Consultation Checkout"}
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-graphite-900 mt-1">
          {lang === "hi"
            ? `${lawyer.name} के साथ सत्र शेड्यूल करें`
            : `Schedule Session with ${lawyer.name}`}
        </h1>
        <p className="text-xs text-graphite-500 mt-1">
          Bar Council ID: <strong className="text-graphite-900">{lawyer.barCouncilId}</strong> • {lawyer.courtAffiliation}
        </p>
      </div>

      <form
        onSubmit={handlePayAndBook}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Case Summary & Policy */}
        <div className="lg:col-span-7 space-y-6">
          <div className="portal-card p-6 rounded-sm space-y-4">
            <h2 className="font-serif text-lg font-bold text-graphite-900">
              {lang === "hi" ? "1. अपनी कानूनी समस्या का विवरण दें" : "1. Describe Your Legal Issue"}
            </h2>
            <p className="text-xs text-graphite-700">
              {lang === "hi" ? "कानूनी क्षेत्र:" : "Practice Area:"}{" "}
              <strong className="text-graphite-900">
                {lang === "hi" ? activePracticeArea.titleHi : activePracticeArea.titleEn}
              </strong>
            </p>
            <div>
              <label
                htmlFor="problem-summary"
                className="block text-sm font-semibold text-graphite-900 mb-1.5"
              >
                {lang === "hi" ? "समस्या का सारांश" : "Issue Summary"}
              </label>
              <textarea
                id="problem-summary"
                rows={5}
                value={problemSummary}
                onChange={(e) => {
                  setProblemSummary(e.target.value);
                  if (summaryError) setSummaryError("");
                }}
                aria-invalid={Boolean(summaryError)}
                aria-describedby={summaryError ? "summary-error" : undefined}
                placeholder="Briefly state key facts, dates, notices received, and what outcome you need..."
                className={`w-full p-3 bg-white border rounded-sm text-sm text-graphite-900 placeholder:text-graphite-500 ${
                  summaryError ? "border-status-error" : "border-graphite-300 focus:border-teal-600"
                }`}
              />
              {summaryError && (
                <p id="summary-error" role="alert" className="text-xs font-semibold text-status-error mt-1.5">
                  {summaryError}
                </p>
              )}
            </div>

            <div className="p-3.5 bg-graphite-50 border border-graphite-200 rounded-sm text-xs text-graphite-700 space-y-1">
              <div className="font-semibold text-graphite-900">
                One Session = One Payment Policy
              </div>
              <p>
                You pay once for this issue and can speak with the advocate
                until resolved (up to 60 minutes fair-use cap). Both parties
                will be asked for recording consent before the call begins.
              </p>
            </div>
          </div>

          {hasFreeRetainer && (
            <div className="bg-teal-50 border border-teal-600/30 p-4 rounded-sm">
              <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-graphite-900">
                <input
                  type="checkbox"
                  checked={useRetainerBenefit}
                  onChange={(e) => setUseRetainerBenefit(e.target.checked)}
                  className="h-4 w-4 accent-teal-600"
                />
                Use 1 Free Monthly Consultation from &ldquo;Lawyer for You&rdquo; Retainer
                ({user?.subscription?.freeConsultationsRemaining} remaining)
              </label>
            </div>
          )}
        </div>

        {/* Right: Razorpay-Adapter Payment Box */}
        <div className="lg:col-span-5">
          <div className="portal-card rounded-sm institutional-rule overflow-hidden">
            <div className="bg-teal-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-teal-100">NyayShakti Pay (Razorpay Adapter)</div>
                <div className="text-xl font-bold mt-0.5">
                  {useRetainerBenefit ? "₹0 (Retainer)" : `₹${lawyer.fixedFee}`}
                </div>
              </div>
              <ShieldCheck className="w-6 h-6 text-teal-100" aria-hidden="true" />
            </div>

            <div className="p-5 space-y-4">
              {(error || paymentError) && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-status-error/30 border-l-4 border-l-status-error text-status-error text-xs rounded-sm"
                >
                  {error || paymentError}
                </div>
              )}

              {!useRetainerBenefit && (
                <>
                  <div className="grid grid-cols-2 gap-2" role="group" aria-label="Payment method">
                    <button
                      type="button"
                      onClick={() => setMethod("upi")}
                      aria-pressed={method === "upi"}
                      className={`py-2 px-3 border rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150 ${
                        method === "upi"
                          ? "border-teal-900 bg-teal-900 text-white"
                          : "border-graphite-300 bg-white text-graphite-700 hover:border-teal-600"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                      UPI / QR
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethod("card")}
                      aria-pressed={method === "card"}
                      className={`py-2 px-3 border rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150 ${
                        method === "card"
                          ? "border-teal-900 bg-teal-900 text-white"
                          : "border-graphite-300 bg-white text-graphite-700 hover:border-teal-600"
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      Debit / Credit Card
                    </button>
                  </div>

                  {method === "upi" ? (
                    <div>
                      <label htmlFor="upi-id" className="block text-xs font-semibold text-graphite-900 mb-1">
                        UPI ID
                      </label>
                      <input
                        id="upi-id"
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okicici"
                        className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900 focus:border-teal-600"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <label htmlFor="card-number" className="block text-xs font-semibold text-graphite-900 mb-1">
                          Card Number
                        </label>
                        <input
                          id="card-number"
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm font-mono text-graphite-900 focus:border-teal-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="card-expiry" className="block text-xs font-semibold text-graphite-900 mb-1">
                            Expiry
                          </label>
                          <input
                            id="card-expiry"
                            type="text"
                            defaultValue="08/29"
                            className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900"
                          />
                        </div>
                        <div>
                          <label htmlFor="card-cvv" className="block text-xs font-semibold text-graphite-900 mb-1">
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            type="password"
                            defaultValue="123"
                            className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                disabled={paying}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm rounded-sm flex items-center justify-center gap-2 transition-colors duration-150"
              >
                {paying ? (
                  "Processing Payment..."
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    {useRetainerBenefit
                      ? "Confirm Free Retainer Session"
                      : `Pay ₹${lawyer.fixedFee} & Enter Call Room`}
                  </>
                )}
              </button>

              <p className="text-[11px] text-graphite-500 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" aria-hidden="true" />
                Secured Razorpay Checkout • Instant Consultation Access
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function BookLawyerPage() {
  return (
    <Suspense fallback={<BookingSkeleton />}>
      <BookLawyerContent />
    </Suspense>
  );
}
