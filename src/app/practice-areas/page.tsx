"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Scale, MessageSquareText } from "lucide-react";
import { PRACTICE_AREAS } from "@/lib/practice-areas";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function PracticeAreasPage() {
  const { lang } = useApp();
  const copy = t(lang);

  return (
    <div className="portal-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.practiceAreas },
        ]}
      />

      <div className="border-b border-graphite-200 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1">
            {lang === "hi" ? "कानूनी परामर्श श्रेणियाँ" : "Legal Consultation Categories"}
          </p>
          <h1 className="font-serif text-3xl font-bold text-graphite-900">
            {lang === "hi"
              ? "अपना कानूनी क्षेत्र चुनें"
              : "12 Practice Areas with Fixed Session Fees"}
          </h1>
          <p className="text-sm sm:text-base text-graphite-700 mt-2 max-w-2xl">
            {lang === "hi"
              ? "प्रत्येक श्रेणी बार काउंसिल द्वारा सत्यापित अधिवक्ताओं और निश्चित परामर्श शुल्क से जुड़ी है।"
              : "Each category connects you with Bar Council–verified advocates offering transparent fixed-fee consultations (one payment, up to 60 minutes fair-use)."}
          </p>
        </div>
        <Link
          href="/ai-chat"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-900 hover:bg-teal-800 text-white text-sm font-semibold rounded-sm shrink-0 transition-colors duration-150"
        >
          <MessageSquareText className="w-4 h-4 text-teal-100" aria-hidden="true" />
          {lang === "hi" ? "असमंजस में हैं? NYAY AI से पूछें" : "Unsure? Ask NYAY AI First"}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {PRACTICE_AREAS.map((area) => (
          <Link
            key={area.slug}
            href={`/lawyers?category=${area.slug}`}
            className="portal-card p-6 rounded-sm hover:border-teal-600 transition-colors duration-150 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="p-2 bg-teal-50 border border-graphite-200 rounded-sm text-teal-700">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-600/20 px-2.5 py-0.5 rounded-sm">
                  {lang === "hi" ? `₹${area.startingFee} से` : `From ₹${area.startingFee}`}
                </span>
              </div>

              <h2 className="font-serif text-lg font-bold text-graphite-900">
                {lang === "hi" ? area.titleHi : area.titleEn}
              </h2>
              <p className="text-sm text-graphite-700 mt-2 leading-relaxed">
                {lang === "hi" ? area.descriptionHi : area.descriptionEn}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {area.keyStatutes.slice(0, 2).map((statute) => (
                  <span
                    key={statute}
                    className="text-[11px] px-2 py-0.5 bg-graphite-50 border border-graphite-200 text-graphite-700 rounded-sm"
                  >
                    {statute}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-graphite-200 flex items-center justify-between text-sm font-semibold text-teal-800">
              <span>{lang === "hi" ? "सत्यापित अधिवक्ता देखें" : "View Verified Advocates"}</span>
              <ArrowRight className="w-4 h-4 text-teal-700" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
