"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck, Award } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { clientFetch, createIdempotencyKey } from "@/lib/client-fetch";

export default function SubscriptionPage() {
  const { lang, user, refreshUser } = useApp();
  const copy = t(lang);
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
      const res = await clientFetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        idempotencyKey: createIdempotencyKey(`sub_${cycle}`),
        timeoutMs: 10_000,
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
    <div className="portal-container py-8 sm:py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.subscription },
        ]}
      />

      <div className="border-b border-graphite-200 pb-6 space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-600/20 px-3 py-1 rounded-sm">
          <Award className="w-3.5 h-3.5" aria-hidden="true" />
          Lawyer for You — Citizen Retainer
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-graphite-900">
          {lang === "hi" ? "रिटेनर पर एक समर्पित अधिवक्ता" : "A Dedicated Advocate on Retainer"}
        </h1>
        <p className="text-sm sm:text-base text-graphite-700 max-w-2xl">
          {lang === "hi"
            ? "प्राथमिकता कॉल, असीमित कानूनी चैट, अनुबंध एवं नोटिस समीक्षा, और हर महीने एक निःशुल्क अधिवक्ता परामर्श।"
            : "Priority calls, unlimited legal chat, contract & notice review, and one free advocate consultation every month."}
        </p>

        {/* Billing Toggle */}
        <div
          role="group"
          aria-label="Billing cycle"
          className="inline-flex items-center border border-graphite-300 bg-graphite-100 rounded-sm p-1 mt-2"
        >
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            aria-pressed={billingCycle === "monthly"}
            className={`px-4 py-1.5 text-xs font-semibold rounded-sm transition-colors duration-150 ${
              billingCycle === "monthly"
                ? "bg-teal-900 text-white"
                : "text-graphite-700 hover:text-graphite-900"
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("yearly")}
            aria-pressed={billingCycle === "yearly"}
            className={`px-4 py-1.5 text-xs font-semibold rounded-sm transition-colors duration-150 ${
              billingCycle === "yearly"
                ? "bg-teal-900 text-white"
                : "text-graphite-700 hover:text-graphite-900"
            }`}
          >
            Yearly (Save 17%)
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 bg-red-50 border border-status-error/30 border-l-4 border-l-status-error text-status-error text-sm rounded-sm"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm rounded-sm flex flex-wrap items-center justify-between gap-3"
        >
          <span>
            <strong>Retainer Activated!</strong> Your dedicated advocate and free
            monthly consultation are now active in your profile.
          </span>
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="px-3.5 py-1.5 bg-teal-900 hover:bg-teal-800 text-white text-xs font-semibold rounded-sm transition-colors duration-150"
          >
            View Profile
          </button>
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <div className="portal-card p-7 rounded-sm flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-graphite-900">
              Pay-Per-Session (Standard)
            </h2>
            <p className="text-xs text-graphite-500 mt-1">
              For occasional single-issue consultations
            </p>
            <div className="text-3xl font-serif font-bold text-graphite-900 mt-4">
              ₹499 – ₹999{" "}
              <span className="text-xs font-sans font-normal text-graphite-500">
                / issue
              </span>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm text-graphite-700">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" /> Fixed session fee up to 60 mins
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" /> Signed Consultation Record PDF
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" /> Preliminary NYAY AI access
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => router.push("/practice-areas")}
            className="mt-8 w-full py-2.5 border border-graphite-300 text-graphite-900 font-semibold text-sm rounded-sm hover:bg-graphite-100 transition-colors duration-150"
          >
            Book Single Session
          </button>
        </div>

        <div className="portal-card border-2 border-teal-700 gold-accent-rule p-7 rounded-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold text-graphite-900">
                Lawyer for You (Retainer)
              </h2>
              <span className="text-[11px] font-bold uppercase bg-teal-50 text-teal-800 border border-teal-600/30 px-2 py-0.5 rounded-sm">
                Recommended
              </span>
            </div>
            <p className="text-xs text-graphite-500 mt-1">
              Dedicated advocate for families &amp; small businesses
            </p>
            <div className="text-3xl font-serif font-bold text-graphite-900 mt-4">
              {billingCycle === "monthly" ? "₹999" : "₹9,999"}{" "}
              <span className="text-xs font-sans font-normal text-graphite-500">
                / {billingCycle === "monthly" ? "month" : "year"}
              </span>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm text-graphite-700">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-800 shrink-0" aria-hidden="true" /> Dedicated Bar-verified advocate
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" /> 1 Free Consultation every month
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" /> Priority call routing (&lt;15 min)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" /> Unlimited legal chat &amp; document review
              </li>
            </ul>
          </div>
          <button
            type="button"
            disabled={subscribing}
            onClick={() => handleSubscribe(billingCycle)}
            className="mt-8 w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm rounded-sm transition-colors duration-150"
          >
            {subscribing
              ? "Activating Retainer..."
              : `Activate ${billingCycle === "monthly" ? "Monthly" : "Annual"} Retainer`}
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="portal-card rounded-sm overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-teal-900 text-white text-xs uppercase tracking-wider">
            <tr>
              <th scope="col" className="p-4 font-semibold">Feature</th>
              <th scope="col" className="p-4 font-semibold">Pay-Per-Session</th>
              <th scope="col" className="p-4 font-semibold">Lawyer for You</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-graphite-200 text-graphite-900">
            <tr>
              <td className="p-4 font-medium">Dedicated Advocate on Retainer</td>
              <td className="p-4 text-graphite-500">—</td>
              <td className="p-4 font-semibold text-teal-800">Included</td>
            </tr>
            <tr className="bg-graphite-50">
              <td className="p-4 font-medium">Monthly Free Consultation</td>
              <td className="p-4 text-graphite-500">—</td>
              <td className="p-4 font-semibold text-teal-800">1 / month (up to 60 min)</td>
            </tr>
            <tr>
              <td className="p-4 font-medium">Document &amp; Notice Review</td>
              <td className="p-4 text-graphite-500">During call only</td>
              <td className="p-4 font-semibold text-teal-800">Unlimited</td>
            </tr>
            <tr className="bg-graphite-50">
              <td className="p-4 font-medium">Signed PDF Consultation Record</td>
              <td className="p-4 font-semibold text-teal-800">Included</td>
              <td className="p-4 font-semibold text-teal-800">Included</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
