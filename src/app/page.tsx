"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Lock,
  FileCheck2,
  ChevronDown,
  MessageSquareText,
  Scale,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { ScalesEmblem } from "@/components/ScalesEmblem";

export default function HomePage() {
  const { lang } = useApp();
  const copy = t(lang);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* 1. Primary Hero / Institutional Header Area */}
      <section className="bg-parchment-50 border-b border-parchment-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-parchment-200 border border-parchment-300 text-navy-900 text-xs font-semibold uppercase tracking-wider rounded-sm">
              <Scale className="w-3.5 h-3.5 text-saffron-600" aria-hidden="true" />
              {copy.hero.eyebrow}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-navy-900 leading-[1.2] tracking-tight">
              {copy.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-ink-700 leading-relaxed max-w-2xl">
              {copy.hero.subtext}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/lawyers"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-navy-900 text-white font-semibold text-base rounded-sm hover:bg-navy-800 transition-colors border border-navy-950"
              >
                <CalendarCheck className="w-5 h-5 text-saffron-500" aria-hidden="true" />
                {copy.hero.primaryCta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/practice-areas"
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-navy-900 font-semibold text-sm rounded-sm border border-parchment-400 hover:border-navy-700 transition-colors"
              >
                {copy.hero.secondaryCta}
              </Link>
            </div>

            <p className="text-xs text-ink-500 pt-1 font-medium">
              {copy.hero.trustLine}
            </p>
          </div>

          {/* Institutional Ledger Box */}
          <div className="lg:col-span-4 bg-white border border-parchment-300 p-6 rounded-sm institutional-rule">
            <div className="flex items-center gap-3 pb-4 border-b border-parchment-200">
              <ScalesEmblem className="w-9 h-9 text-navy-900" />
              <div>
                <h2 className="font-serif font-bold text-base text-navy-900">
                  {copy.charter.title}
                </h2>
                <p className="text-xs text-ink-500">
                  {copy.charter.subtitle}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between py-1.5 border-b border-parchment-200">
                <dt className="text-ink-500">{copy.charter.verificationLabel}</dt>
                <dd className="font-semibold text-navy-900">{copy.charter.verificationValue}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-parchment-200">
                <dt className="text-ink-500">{copy.charter.credentialLabel}</dt>
                <dd className="font-semibold text-navy-900">{copy.charter.credentialValue}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-parchment-200">
                <dt className="text-ink-500">{copy.charter.policyLabel}</dt>
                <dd className="font-semibold text-navy-900">{copy.charter.policyValue}</dd>
              </div>
              <div className="flex justify-between py-1.5">
                <dt className="text-ink-500">{copy.charter.outputLabel}</dt>
                <dd className="font-semibold text-maroon-700">{copy.charter.outputValue}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 2. Full-Width Emergency Hero Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">
        <div className="bg-navy-900 text-white border border-navy-950 rounded-sm saffron-accent-rule p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-saffron-100 bg-navy-800 px-2.5 py-1 rounded-sm border border-navy-700">
              {copy.emergency.badge}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              {copy.emergency.headline}
            </h2>
            <p className="text-sm sm:text-base text-parchment-200 leading-relaxed">
              {copy.emergency.subtext}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/ai-chat"
              className="inline-flex items-center gap-2.5 px-6 py-4 bg-saffron-500 hover:bg-saffron-600 text-white font-bold text-base rounded-sm transition-colors"
            >
              <MessageSquareText className="w-5 h-5" aria-hidden="true" />
              {copy.emergency.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. How It Works (4 steps) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="max-w-2xl mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            {copy.howItWorks.title}
          </h2>
          <p className="text-sm sm:text-base text-ink-700 mt-2">
            {copy.howItWorks.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {copy.howItWorks.steps.map((step) => (
            <div
              key={step.num}
              className="bg-parchment-50 border border-parchment-300 p-5 rounded-sm flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-bold tracking-widest text-saffron-600 mb-2">
                  STEP {step.num}
                </div>
                <h3 className="font-serif font-bold text-lg text-navy-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-ink-700 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Trust & Institutional Safeguards */}
      <section className="bg-parchment-200/70 border-y border-parchment-300 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900 mb-8">
            {copy.trust.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm">
              <ShieldCheck className="w-6 h-6 text-navy-900 mb-3" aria-hidden="true" />
              <h3 className="font-serif font-bold text-lg text-navy-900 mb-2">
                {copy.trust.items[0].title}
              </h3>
              <p className="text-sm text-ink-700 leading-relaxed">
                {copy.trust.items[0].desc}
              </p>
            </div>
            <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm">
              <FileCheck2 className="w-6 h-6 text-maroon-700 mb-3" aria-hidden="true" />
              <h3 className="font-serif font-bold text-lg text-navy-900 mb-2">
                {copy.trust.items[1].title}
              </h3>
              <p className="text-sm text-ink-700 leading-relaxed">
                {copy.trust.items[1].desc}
              </p>
            </div>
            <div className="bg-parchment-50 border border-parchment-300 p-6 rounded-sm">
              <Lock className="w-6 h-6 text-saffron-600 mb-3" aria-hidden="true" />
              <h3 className="font-serif font-bold text-lg text-navy-900 mb-2">
                {copy.trust.items[2].title}
              </h3>
              <p className="text-sm text-ink-700 leading-relaxed">
                {copy.trust.items[2].desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Subscription Teaser ("Lawyer for You") */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-parchment-50 border border-parchment-300 border-l-4 border-l-maroon-700 p-7 sm:p-10 rounded-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-maroon-700">
              {copy.subscriptionTeaser.eyebrow}
            </span>
            <h2 className="font-serif text-2xl font-bold text-navy-900">
              {copy.subscriptionTeaser.title}
            </h2>
            <p className="text-sm sm:text-base text-ink-700 leading-relaxed">
              {copy.subscriptionTeaser.desc}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/subscription"
              className="inline-flex items-center gap-2 px-5 py-3 bg-maroon-700 hover:bg-maroon-800 text-white font-semibold text-sm rounded-sm transition-colors"
            >
              {copy.subscriptionTeaser.cta}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900 mb-6">
          {copy.faq.title}
        </h2>
        <div className="divide-y divide-parchment-300 border border-parchment-300 bg-parchment-50 rounded-sm">
          {copy.faq.items.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-parchment-100 transition-colors"
                >
                  <span className="font-semibold text-sm sm:text-base text-navy-900">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-500 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-ink-700 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
