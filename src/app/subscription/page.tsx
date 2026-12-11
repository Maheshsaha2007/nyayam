"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck, Award } from "lucide-react";
import { useApp } from "@/components/AppProvider";

export default function SubscriptionPage() {
  const { user, refreshUser } = useApp();
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [subscribing, setSubscribing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubscribe(cycle: "monthly" | "yearly") {
    if (!user) {
      router.push("/login?next=/subscription");
      return;
    }
    setError("");
    setSubscribing(true);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billingCycle: cycle,
          method: "upi",
          upiId: "citizen@okicici",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to activate retainer plan.");
        return;
      }
      await refreshUser();
      setSuccess(true);
    } catch {
      setError("Network error while activating retainer.");
    } finally {
      setSubscribing(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-maroon-700 bg-maroon-50 border border-maroon-100 px-3 py-1 rounded-sm">
          <Award className="w-3.5 h-3.5" aria-hidden="true" />
          Lawyer for You — Citizen Retainer
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900">
          A Dedicated Advocate on Retainer
        </h1>
        <p className="text-sm sm:text-base text-ink-700">
          Priority calls, unlimited legal chat, contract &amp; notice review,
          and one free advocate consultation every month.
        </p>

        {/* Billing Toggle */}
        <div className="inline-flex items-center border border-parchment-400 bg-white rounded-sm p-1 mt-2">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-sm ${
              billingCycle === "monthly"
                ? "bg-navy-900 text-white"
                : "text-ink-700"
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("yearly")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-sm ${
              billingCycle === "yearly"
                ? "bg-navy-900 text-white"
                : "text-ink-700"
            }`}
          >
            Yearly (Save 17%)
          </button>
        </div>
      </div>

      {error && (
        <div className="max-w-xl mx-auto p-3.5 bg-maroon-50 border border-maroon-100 text-maroon-800 text-sm rounded-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="max-w-xl mx-auto p-4 bg-green-50 border border-green-200 text-green-900 text-sm rounded-sm flex items-center justify-between">
          <span>
            <strong>Retainer Activated!</strong> Your dedicated advocate and free
            monthly consultation are now active in your profile.
          </span>
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="px-3 py-1.5 bg-navy-900 text-white text-xs font-semibold rounded-sm"
          >
            View Profile
          </button>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <div className="bg-parchment-50 border border-parchment-300 p-7 rounded-sm flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-navy-900">
              Pay-Per-Session (Standard)
            </h2>
            <p className="text-xs text-ink-500 mt-1">
              For occasional single-issue consultations
            </p>
            <div className="text-3xl font-serif font-bold text-navy-900 mt-4">
              ₹499 – ₹999{" "}
              <span className="text-xs font-sans font-normal text-ink-500">
                / issue
              </span>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm text-ink-700">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-saffron-600" /> Fixed session fee up to 60 mins
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-saffron-600" /> Signed Consultation Record PDF
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-saffron-600" /> Preliminary NYAY AI access
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => router.push("/practice-areas")}
            className="mt-8 w-full py-2.5 border border-navy-900 text-navy-900 font-semibold text-sm rounded-sm hover:bg-parchment-200"
          >
            Book Single Session
          </button>
        </div>

        <div className="bg-white border-2 border-navy-900 p-7 rounded-sm institutional-rule flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-navy-900">
                Lawyer for You (Retainer)
              </h2>
              <span className="text-[11px] font-bold uppercase bg-saffron-50 text-saffron-700 border border-saffron-100 px-2 py-0.5 rounded-sm">
                Recommended
              </span>
            </div>
            <p className="text-xs text-ink-500 mt-1">
              Dedicated advocate for families &amp; small businesses
            </p>
            <div className="text-3xl font-serif font-bold text-navy-900 mt-4">
              {billingCycle === "monthly" ? "₹999" : "₹9,999"}{" "}
              <span className="text-xs font-sans font-normal text-ink-500">
                / {billingCycle === "monthly" ? "month" : "year"}
              </span>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm text-ink-700">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-maroon-700" /> Dedicated Bar-verified advocate
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-saffron-600" /> 1 Free Consultation every month
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-saffron-600" /> Priority call routing (&lt;15 min)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-saffron-600" /> Unlimited legal chat &amp; document review
              </li>
            </ul>
          </div>
          <button
            type="button"
            disabled={subscribing}
            onClick={() => handleSubscribe(billingCycle)}
            className="mt-8 w-full py-3 bg-maroon-700 hover:bg-maroon-800 disabled:opacity-60 text-white font-semibold text-sm rounded-sm transition-colors"
          >
            {subscribing
              ? "Activating Retainer..."
              : `Activate ${billingCycle === "monthly" ? "Monthly" : "Annual"} Retainer`}
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-parchment-50 border border-parchment-300 rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-navy-900 text-white text-xs uppercase tracking-wider">
            <tr>
              <th className="p-4">Feature</th>
              <th className="p-4">Pay-Per-Session</th>
              <th className="p-4">Lawyer for You</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-parchment-300">
            <tr>
              <td className="p-4 font-medium">Dedicated Advocate on Retainer</td>
              <td className="p-4 text-ink-500">—</td>
              <td className="p-4 font-semibold text-navy-900">Included</td>
            </tr>
            <tr>
              <td className="p-4 font-medium">Monthly Free Consultation</td>
              <td className="p-4 text-ink-500">—</td>
              <td className="p-4 font-semibold text-navy-900">1 / month (up to 60 min)</td>
            </tr>
            <tr>
              <td className="p-4 font-medium">Document &amp; Notice Review</td>
              <td className="p-4 text-ink-500">During call only</td>
              <td className="p-4 font-semibold text-navy-900">Unlimited</td>
            </tr>
            <tr>
              <td className="p-4 font-medium">Signed PDF Consultation Record</td>
              <td className="p-4 font-semibold text-navy-900">Included</td>
              <td className="p-4 font-semibold text-navy-900">Included</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
