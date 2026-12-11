"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, CreditCard, Smartphone, CheckCircle2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import type { Lawyer, PracticeAreaSlug } from "@/lib/types";
import { getPracticeAreaBySlug } from "@/lib/practice-areas";

function BookLawyerContent() {
  const params = useParams<{ lawyerId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, refreshUser } = useApp();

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

  useEffect(() => {
    fetch("/api/lawyers")
      .then((r) => r.json())
      .then((data) => {
        const found = (data.lawyers || []).find(
          (l: Lawyer) => l.id === params.lawyerId
        );
        setLawyer(found || null);
      })
      .finally(() => setLoading(false));
  }, [params.lawyerId]);

  const hasFreeRetainer =
    user?.subscription?.status === "active" &&
    user.subscription.freeConsultationsRemaining > 0;

  async function handlePayAndBook(e: React.FormEvent) {
    e.preventDefault();
    if (!lawyer) return;
    setError("");
    setPaying(true);

    try {
      let orderId: string | undefined;

      if (!useRetainerBenefit) {
        const orderRes = await fetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: lawyer.fixedFee }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          setError(orderData.error || "Could not create payment order.");
          return;
        }
        orderId = orderData.order.orderId;
      }

      const bookRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-72 bg-parchment-200 animate-pulse rounded-sm" />
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          Advocate not found
        </h1>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-parchment-300 pb-5 mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-saffron-600">
          Consultation Checkout
        </p>
        <h1 className="font-serif text-3xl font-bold text-navy-900 mt-1">
          Schedule Session with {lawyer.name}
        </h1>
      </div>

      <form
        onSubmit={handlePayAndBook}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Case Summary & Policy */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm space-y-4">
            <h2 className="font-serif text-lg font-bold text-navy-900">
              1. Describe Your Legal Issue
            </h2>
            <p className="text-xs text-ink-500">
              Practice Area:{" "}
              <strong>
                {getPracticeAreaBySlug(category || lawyer.practiceAreas[0]).titleEn}
              </strong>
            </p>
            <textarea
              required
              rows={5}
              value={problemSummary}
              onChange={(e) => setProblemSummary(e.target.value)}
              placeholder="Briefly state key facts, dates, notices received, and what outcome you need..."
              className="w-full p-3 bg-white border border-parchment-400 rounded-sm text-sm text-ink-900"
            />

            <div className="p-3.5 bg-parchment-100 border border-parchment-300 rounded-sm text-xs text-ink-700 space-y-1">
              <div className="font-semibold text-navy-900">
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
            <div className="bg-saffron-50 border border-saffron-100 p-4 rounded-sm">
              <label className="flex items-center gap-2.5 cursor-pointer text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={useRetainerBenefit}
                  onChange={(e) => setUseRetainerBenefit(e.target.checked)}
                  className="h-4 w-4 accent-navy-900"
                />
                Use 1 Free Monthly Consultation from &ldquo;Lawyer for You&rdquo; Retainer
                ({user?.subscription?.freeConsultationsRemaining} remaining)
              </label>
            </div>
          )}
        </div>

        {/* Right: Mock Razorpay-Style Payment Box */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-parchment-400 rounded-sm institutional-rule overflow-hidden">
            <div className="bg-navy-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-parchment-300">NYAYSAKTI Pay (Mock Razorpay)</div>
                <div className="text-xl font-bold mt-0.5">
                  {useRetainerBenefit ? "₹0 (Retainer)" : `₹${lawyer.fixedFee}`}
                </div>
              </div>
              <ShieldCheck className="w-6 h-6 text-saffron-500" aria-hidden="true" />
            </div>

            <div className="p-5 space-y-4">
              {error && (
                <div className="p-3 bg-maroon-50 border border-maroon-100 text-maroon-800 text-xs rounded-sm">
                  {error}
                </div>
              )}

              {!useRetainerBenefit && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMethod("upi")}
                      className={`py-2 px-3 border rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 ${
                        method === "upi"
                          ? "border-navy-900 bg-parchment-100 text-navy-900"
                          : "border-parchment-300 text-ink-500"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                      UPI / QR
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethod("card")}
                      className={`py-2 px-3 border rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 ${
                        method === "card"
                          ? "border-navy-900 bg-parchment-100 text-navy-900"
                          : "border-parchment-300 text-ink-500"
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      Debit / Credit Card
                    </button>
                  </div>

                  {method === "upi" ? (
                    <div>
                      <label className="block text-xs font-semibold text-navy-900 mb-1">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okicici"
                        required
                        className="w-full px-3 py-2 border border-parchment-400 rounded-sm text-sm"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-navy-900 mb-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-parchment-400 rounded-sm text-sm font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          defaultValue="08/29"
                          aria-label="Expiry date"
                          className="px-3 py-2 border border-parchment-400 rounded-sm text-sm"
                        />
                        <input
                          type="password"
                          defaultValue="123"
                          aria-label="CVV"
                          className="px-3 py-2 border border-parchment-400 rounded-sm text-sm"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                disabled={paying}
                className="w-full py-3 px-4 bg-saffron-500 hover:bg-saffron-600 disabled:opacity-60 text-white font-bold text-sm rounded-sm flex items-center justify-center gap-2 transition-colors"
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

              <p className="text-[11px] text-ink-500 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" aria-hidden="true" />
                Secured Mock Razorpay Checkout • Instant Consultation Access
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
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="h-72 bg-parchment-200 animate-pulse rounded-sm" />
        </div>
      }
    >
      <BookLawyerContent />
    </Suspense>
  );
}
