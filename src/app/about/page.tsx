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
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
          About NYAYAM
        </h1>
        <p className="text-base text-ink-700 mt-3 leading-relaxed">
          NYAYAM is a citizen-first legal access platform built to bridge the
          gap between ordinary Indians and Bar Council–enrolled advocates through
          transparent fixed-fee consultations, verified identity, and documented
          legal records.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-2xl space-y-2">
          <Scale className="w-6 h-6 text-white" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-white">
            Predictable Fixed-Fee Access
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Every advocate lists a clear single-session fee. Citizens pay once
            per issue and receive up to 60 minutes of focused consultation until
            their immediate legal path is clear.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-2">
          <Lock className="w-6 h-6 text-saffron-600" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-white">
            Privacy-Preserving Aadhaar e-KYC
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            To ensure adult accountability (18+) and prevent misuse, citizens
            verify via Aadhaar OTP. Full 12-digit numbers are never stored; only
            an irreversible hash and the last 4 digits are retained.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-2">
          <FileText className="w-6 h-6 text-maroon-700" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-white">
            Accountable Post-Call PDF Records
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            Every completed consultation produces a downloadable PDF bearing the
            advocate&apos;s Bar Council enrollment ID, digital signature, advice
            summary, and mutual-consent recording reference.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-2">
          <ShieldCheck className="w-6 h-6 text-white" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-white">
            Aligned with Public Legal Aid
          </h2>
          <p className="text-sm text-ink-700 leading-relaxed">
            For citizens eligible for free legal aid under the Legal Services
            Authorities Act, 1987, we prominently surface NALSA Helpline{" "}
            <strong>15100</strong> and emergency helplines across every page.
          </p>
        </div>
      </div>

      <div className="glass-dark text-white p-7 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
            className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-200 text-black text-sm font-semibold rounded-xl transition-all"
          >
            Talk to NYAY AI
          </Link>
          <Link
            href="/practice-areas"
            className="px-4 py-2.5 bg-zinc-900 text-black text-sm font-semibold rounded-xl hover:bg-zinc-800 transition-all"
          >
            Find a Lawyer
          </Link>
        </div>
      </div>
    </div>
  );
}
