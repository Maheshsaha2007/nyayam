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
  CheckCircle2,
  IndianRupee,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { PRACTICE_AREAS } from "@/lib/practice-areas";
import { ScalesEmblem } from "@/components/ScalesEmblem";

const TRUST_ICONS = [
  { Icon: ShieldCheck, color: "text-teal-700" },
  { Icon: FileCheck2, color: "text-teal-800" },
  { Icon: Lock, color: "text-teal-600" },
] as const;

const STRIP_ICONS = [ShieldCheck, IndianRupee, Lock, FileCheck2] as const;

export default function HomePage() {
  const { lang } = useApp();
  const copy = t(lang);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const topPracticeAreas = PRACTICE_AREAS.slice(0, 6);

  return (
    <div>
      {/* 1. Primary Hero Section */}
      <section className="bg-white border-b border-graphite-200">
        <div className="portal-container py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-600/20 text-teal-800 text-xs font-semibold uppercase tracking-wider rounded-sm">
              <Scale className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              {copy.hero.eyebrow}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-graphite-900 leading-[1.2] tracking-tight">
              {copy.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-graphite-700 leading-relaxed max-w-2xl">
              {copy.hero.subtext}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/lawyers"
                className="inline-flex items-center gap-2 px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-base rounded-sm transition-colors duration-150"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                {copy.hero.primaryCta}
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/ai-chat"
                className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-graphite-100 text-graphite-900 font-semibold text-base border border-graphite-300 rounded-sm transition-colors duration-150"
              >
                <MessageSquareText className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                {copy.hero.secondaryCta}
              </Link>

              <Link
                href="/practice-areas"
                className="text-sm font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-4 px-2 py-2 transition-colors duration-150"
              >
                {copy.hero.browseAreasLink}
              </Link>
            </div>

            {/* 4-Item Trust Strip */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-graphite-200">
              {copy.hero.trustStrip.map((item, idx) => {
                const Icon = STRIP_ICONS[idx];
                return (
                  <div
                    key={item.label}
                    className="bg-graphite-50 border border-graphite-200 rounded-sm p-3 flex items-start gap-2.5"
                  >
                    <Icon className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs font-bold text-graphite-900 leading-snug">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-graphite-500 leading-snug mt-0.5">
                        {item.detail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Citizen Service Charter Summary Card */}
          <aside className="lg:col-span-4 portal-card institutional-rule p-6 rounded-sm">
            <div className="flex items-center gap-3 pb-4 border-b border-graphite-200">
              <ScalesEmblem className="w-9 h-9 text-teal-800 shrink-0" />
              <div>
                <h2 className="font-serif font-bold text-base text-graphite-900">
                  {copy.charter.title}
                </h2>
                <p className="text-xs text-graphite-500">
                  {copy.charter.subtitle}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-2 py-1.5 border-b border-graphite-200">
                <dt className="text-graphite-500">{copy.charter.verificationLabel}</dt>
                <dd className="font-semibold text-graphite-900 text-right">{copy.charter.verificationValue}</dd>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-graphite-200">
                <dt className="text-graphite-500">{copy.charter.credentialLabel}</dt>
                <dd className="font-semibold text-graphite-900 text-right">{copy.charter.credentialValue}</dd>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-graphite-200">
                <dt className="text-graphite-500">{copy.charter.policyLabel}</dt>
                <dd className="font-semibold text-graphite-900 text-right">{copy.charter.policyValue}</dd>
              </div>
              <div className="flex justify-between gap-2 py-1.5">
                <dt className="text-graphite-500">{copy.charter.outputLabel}</dt>
                <dd className="font-semibold text-teal-700 text-right">{copy.charter.outputValue}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* 2. Preliminary Legal Orientation Band (NYAY AI) */}
      <section className="portal-container my-10">
        <div className="bg-teal-900 text-white border border-teal-800 gold-accent-rule rounded-sm p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-teal-100 bg-teal-800 px-2.5 py-1 rounded-sm border border-teal-700">
              {copy.emergency.badge}
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
              {copy.emergency.headline}
            </h2>
            <p className="text-sm sm:text-base text-teal-50 leading-relaxed">
              {copy.emergency.subtext}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/ai-chat"
              className="inline-flex items-center gap-2 px-5 py-3 bg-teal-600 hover:bg-teal-700 border border-teal-500 text-white font-semibold text-base rounded-sm transition-colors duration-150"
            >
              <MessageSquareText className="w-5 h-5 shrink-0" aria-hidden="true" />
              {copy.emergency.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Institutional Standards of Trust */}
      <section className="bg-graphite-100 border-y border-graphite-200 py-12">
        <div className="portal-container">
          <h2 className="font-serif text-2xl font-bold text-graphite-900 mb-6">
            {copy.trust.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {copy.trust.items.map((item, idx) => {
              const { Icon, color } = TRUST_ICONS[idx];
              return (
                <div
                  key={item.title}
                  className="portal-card p-6 rounded-sm"
                >
                  <Icon className={`w-6 h-6 ${color} mb-3`} aria-hidden="true" />
                  <h3 className="font-serif font-bold text-lg text-graphite-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-graphite-700 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Practice Areas Quick Directory + Retainer Summary */}
      <section className="portal-container py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-2xl font-bold text-graphite-900">
              {copy.footer.practiceAreasTitle}
            </h2>
            <Link
              href="/practice-areas"
              className="text-sm font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-4 transition-colors duration-150"
            >
              {copy.hero.browseAreasLink} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {topPracticeAreas.map((area) => (
              <Link
                key={area.slug}
                href={`/lawyers?category=${area.slug}`}
                className="portal-card p-4 rounded-sm hover:border-teal-600 transition-colors duration-150 flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-serif font-bold text-base text-graphite-900">
                    {lang === "hi" ? area.titleHi : area.titleEn}
                  </h3>
                  <p className="text-xs text-graphite-500 mt-0.5">
                    {lang === "hi" ? "निश्चित शुल्क ₹" : "Fixed fee from ₹"}
                    {area.startingFee}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 portal-card gold-accent-rule p-6 rounded-sm space-y-3">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-teal-700">
            {copy.subscriptionTeaser.eyebrow}
          </span>
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {copy.subscriptionTeaser.title}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {copy.subscriptionTeaser.desc}
          </p>
          <ul className="space-y-1.5 text-xs text-graphite-700 pt-1">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              {lang === "hi" ? "निश्चित मासिक या वार्षिक शुल्क" : "Transparent monthly or annual retainer"}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              {lang === "hi" ? "समर्पित बार-सत्यापित अधिवक्ता" : "Dedicated Bar-verified advocate"}
            </li>
          </ul>
          <div className="pt-2">
            <Link
              href="/subscription"
              className="inline-flex items-center justify-center w-full gap-2 px-4 py-2.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
            >
              {copy.subscriptionTeaser.cta}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </section>

      {/* 5. Frequently Asked Questions */}
      <section className="portal-container pb-8">
        <div className="max-w-3xl">
          <h2 className="font-serif text-2xl font-bold text-graphite-900 mb-5">
            {copy.faq.title}
          </h2>
          <div className="divide-y divide-graphite-200 portal-card rounded-sm">
            {copy.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-graphite-50 transition-colors duration-150"
                  >
                    <span className="font-semibold text-sm sm:text-base text-graphite-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-graphite-500 shrink-0 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-graphite-700 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
