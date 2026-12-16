"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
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
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { ScalesEmblem } from "@/components/ScalesEmblem";

const Scales3DScene = dynamic(
  () => import("@/components/Scales3DScene").then((m) => m.Scales3DScene),
  { ssr: false }
);

const TRUST_ICONS = [
  { Icon: ShieldCheck, color: "text-navy-900" },
  { Icon: FileCheck2, color: "text-maroon-700" },
  { Icon: Lock, color: "text-saffron-600" },
] as const;

export default function HomePage() {
  const { lang } = useApp();
  const copy = t(lang);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Scroll progress bar
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
          },
        });
      }

      // Hero staggered entrance
      gsap.from(".gsap-hero-item", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
      });

      // Emergency card scroll reveal
      gsap.from(".gsap-emergency", {
        y: 36,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-emergency",
          start: "top 85%",
          once: true,
        },
      });

      // Trust section heading & staggered cards
      gsap.from(".gsap-trust-title", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".gsap-trust-section",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".gsap-trust-card", {
        y: 32,
        opacity: 0,
        duration: 0.65,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-trust-grid",
          start: "top 85%",
          once: true,
        },
      });

      // FAQ section reveal
      gsap.from(".gsap-faq-section", {
        y: 30,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-faq-section",
          start: "top 85%",
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      {/* GSAP Scroll Progress Bar */}
      <div
        ref={progressRef}
        style={{ transform: "scaleX(0)" }}
        className="fixed top-0 left-0 right-0 h-0.5 bg-saffron-500 origin-left z-50 pointer-events-none"
        aria-hidden="true"
      />

      {/* 1. Primary Hero / Institutional Header Area with 3D Cursor-Following Background */}
      <section className="relative overflow-hidden bg-parchment-50/40 border-b border-white/60">
        <Scales3DScene variant="background" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="gsap-hero-item inline-flex items-center gap-2 px-3.5 py-1.5 glass-pill text-navy-900 text-xs font-semibold uppercase tracking-wider rounded-full">
              <Scale className="w-3.5 h-3.5 text-saffron-600" aria-hidden="true" />
              {copy.hero.eyebrow}
            </div>

            <h1 className="gsap-hero-item font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-navy-900 leading-[1.2] tracking-tight">
              {copy.hero.headline}
            </h1>

            <p className="gsap-hero-item text-base sm:text-lg text-ink-700 leading-relaxed max-w-2xl">
              {copy.hero.subtext}
            </p>

            <div className="gsap-hero-item pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/lawyers"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-navy-900/95 backdrop-blur-md text-white font-semibold text-base rounded-xl hover:bg-navy-800 transition-all shadow-lg shadow-navy-900/15 border border-white/15"
              >
                <CalendarCheck className="w-5 h-5 text-saffron-500" aria-hidden="true" />
                {copy.hero.primaryCta}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/practice-areas"
                className="inline-flex items-center gap-2 px-5 py-3.5 glass-surface text-navy-900 font-semibold text-sm rounded-xl hover:bg-white/85 transition-all"
              >
                {copy.hero.secondaryCta}
              </Link>
            </div>

            <p className="gsap-hero-item text-xs text-ink-500 pt-1 font-medium">
              {copy.hero.trustLine}
            </p>
          </div>

          {/* Institutional Ledger Box */}
          <div className="gsap-hero-item lg:col-span-4 glass-surface p-6 rounded-2xl institutional-rule">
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
      <section className="gsap-emergency max-w-7xl mx-auto px-4 sm:px-6 mt-8 mb-14">
        <div className="glass-dark text-white rounded-2xl saffron-accent-rule p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-saffron-100 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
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
              className="inline-flex items-center gap-2.5 px-6 py-4 bg-saffron-500 hover:bg-saffron-600 text-white font-bold text-base rounded-xl shadow-lg shadow-saffron-500/25 transition-all"
            >
              <MessageSquareText className="w-5 h-5" aria-hidden="true" />
              {copy.emergency.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Trust & Institutional Safeguards */}
      <section className="gsap-trust-section bg-parchment-200/40 backdrop-blur-sm border-y border-white/60 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="gsap-trust-title font-serif text-2xl sm:text-3xl font-bold text-navy-900 mb-8">
            {copy.trust.title}
          </h2>
          <div className="gsap-trust-grid grid grid-cols-1 md:grid-cols-3 gap-6">
            {copy.trust.items.map((item, idx) => {
              const { Icon, color } = TRUST_ICONS[idx];
              return (
                <div
                  key={item.title}
                  className="gsap-trust-card glass-card p-6 rounded-2xl hover:border-navy-700/40"
                >
                  <Icon className={`w-6 h-6 ${color} mb-3`} aria-hidden="true" />
                  <h3 className="font-serif font-bold text-lg text-navy-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-ink-700 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FAQs */}
      <section className="gsap-faq-section max-w-4xl mx-auto px-4 sm:px-6 py-14 pb-8">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900 mb-6">
          {copy.faq.title}
        </h2>
        <div className="divide-y divide-parchment-300/60 glass-surface rounded-2xl overflow-hidden">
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
                    className={`w-4 h-4 text-ink-500 shrink-0 transition-transform duration-200 ${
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
