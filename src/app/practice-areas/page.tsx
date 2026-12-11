"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Scale, ShieldAlert } from "lucide-react";
import { PRACTICE_AREAS } from "@/lib/practice-areas";
import { useApp } from "@/components/AppProvider";

export default function PracticeAreasPage() {
  const { lang } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-parchment-300 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-saffron-600 mb-1">
            {lang === "hi" ? "कानूनी परामर्श श्रेणियाँ" : "Legal Consultation Directory"}
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy-900">
            {lang === "hi"
              ? "अपना कानूनी क्षेत्र चुनें"
              : "Select a Practice Area to Schedule a Meeting"}
          </h1>
          <p className="text-sm sm:text-base text-ink-700 mt-2 max-w-2xl">
            {lang === "hi"
              ? "प्रत्येक श्रेणी बार काउंसिल द्वारा सत्यापित अधिवक्ताओं और निश्चित परामर्श शुल्क से जुड़ी है।"
              : "Each practice area connects you with Bar Council–verified advocates offering transparent fixed-fee consultations (one payment, up to 60 minutes fair-use)."}
          </p>
        </div>
        <Link
          href="/ai-chat"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-sm hover:bg-navy-800 shrink-0"
        >
          <ShieldAlert className="w-4 h-4 text-saffron-500" aria-hidden="true" />
          Unsure? Ask NYAY AI First
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {PRACTICE_AREAS.map((area) => (
          <Link
            key={area.slug}
            href={`/lawyers?category=${area.slug}`}
            className="group bg-parchment-50 border border-parchment-300 hover:border-navy-900 p-6 rounded-sm flex flex-col justify-between transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="p-2 bg-parchment-200 border border-parchment-300 rounded-sm text-navy-900">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold text-maroon-700 bg-maroon-50 border border-maroon-100 px-2.5 py-0.5 rounded-sm">
                  From ₹{area.startingFee}
                </span>
              </div>

              <h2 className="font-serif text-lg font-bold text-navy-900 group-hover:text-saffron-600 transition-colors">
                {lang === "hi" ? area.titleHi : area.titleEn}
              </h2>
              <p className="text-sm text-ink-700 mt-2 leading-relaxed">
                {lang === "hi" ? area.descriptionHi : area.descriptionEn}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {area.keyStatutes.slice(0, 2).map((statute) => (
                  <span
                    key={statute}
                    className="text-[11px] px-2 py-0.5 bg-white border border-parchment-300 text-ink-500 rounded-sm"
                  >
                    {statute}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-parchment-200 flex items-center justify-between text-sm font-semibold text-navy-900">
              <span>View Verified Advocates</span>
              <ArrowRight
                className="w-4 h-4 text-saffron-600 group-hover:translate-x-1 transition-transform"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
