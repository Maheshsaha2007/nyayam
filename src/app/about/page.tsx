import React from "react";
import Link from "next/link";
import { ShieldCheck, Scale, Lock, FileText } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="border-b border-parchment-300 pb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-saffron-600 mb-1">
          Institutional Mission
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900">
          About NYAYSAKTI
        </h1>
        <p className="text-base text-ink-700 mt-3 leading-relaxed">
          NYAYSAKTI is a citizen-first legal access platform built to bridge the
          gap between ordinary Indians and Bar Council–enrolled advocates through
          transparent fixed-fee consultations, verified identity, and documented
          legal records.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm space-y-2">
          <Scale className="w-6 h-6 text-navy-900" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-navy-900">
            Predictable Fixed-Fee Access
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Every advocate lists a clear single-session fee. Citizens pay once
            per issue and receive up to 60 minutes of focused consultation until
            their immediate legal path is clear.
          </p>
        </div>

        <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm space-y-2">
          <Lock className="w-6 h-6 text-saffron-600" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-navy-900">
            Privacy-Preserving Aadhaar e-KYC
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            To ensure adult accountability (18+) and prevent misuse, citizens
            verify via Aadhaar OTP. Full 12-digit numbers are never stored; only
            an irreversible hash and the last 4 digits are retained.
          </p>
        </div>

        <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm space-y-2">
          <FileText className="w-6 h-6 text-maroon-700" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-navy-900">
            Accountable Post-Call PDF Records
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Every completed consultation produces a downloadable PDF bearing the
            advocate&apos;s Bar Council enrollment ID, digital signature, advice
            summary, and mutual-consent recording reference.
          </p>
        </div>

        <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm space-y-2">
          <ShieldCheck className="w-6 h-6 text-navy-900" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-navy-900">
            Aligned with Public Legal Aid
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            For citizens eligible for free legal aid under the Legal Services
            Authorities Act, 1987, we prominently surface NALSA Helpline{" "}
            <strong>15100</strong> and emergency helplines across every page.
          </p>
        </div>
      </div>

      <div className="bg-navy-900 text-white p-7 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold">
            Need preliminary guidance right now?
          </h2>
          <p className="text-sm text-parchment-200 mt-1">
            Start with NYAY AI or browse verified advocates across 12 practice areas.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/ai-chat"
            className="px-4 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-semibold rounded-sm"
          >
            Talk to NYAY AI
          </Link>
          <Link
            href="/practice-areas"
            className="px-4 py-2.5 bg-white text-navy-900 text-sm font-semibold rounded-sm"
          >
            Find a Lawyer
          </Link>
        </div>
      </div>
    </div>
  );
}
