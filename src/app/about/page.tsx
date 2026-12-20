"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Scale, Lock, FileText } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function AboutPage() {
  const { lang } = useApp();
  const copy = t(lang);

  return (
    <div className="portal-container py-8 sm:py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.about },
        ]}
      />

      <div className="border-b border-graphite-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1">
          {lang === "hi" ? "संस्थागत मिशन" : "Platform Charter & Overview"}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-graphite-900">
          {lang === "hi" ? "न्याय शक्ति के बारे में" : "About NyayShakti"}
        </h1>
        <p className="text-base text-graphite-700 mt-3 leading-relaxed max-w-3xl">
          {lang === "hi"
            ? "न्याय शक्ति एक स्वतंत्र नागरिक-प्रथम कानूनी सहायता मंच है जो पारदर्शी निश्चित-शुल्क परामर्श, सत्यापित पहचान और प्रलेखित कानूनी रिकॉर्ड के माध्यम से नागरिकों को बार काउंसिल-नामांकित अधिवक्ताओं से जोड़ता है।"
            : "NyayShakti is an independent citizen-first legal access platform built to connect Indian citizens with Bar Council–enrolled advocates through transparent fixed-fee consultations, verified identity, and documented consultation records."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="portal-card institutional-rule p-6 rounded-sm space-y-2">
          <Scale className="w-6 h-6 text-teal-700" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {lang === "hi" ? "अनुमानित निश्चित-शुल्क पहुँच" : "Predictable Fixed-Fee Access"}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {lang === "hi"
              ? "प्रत्येक अधिवक्ता स्पष्ट एकल-सत्र शुल्क सूचीबद्ध करता है। नागरिक प्रति समस्या एक बार भुगतान करते हैं और 60 मिनट तक केंद्रित परामर्श प्राप्त करते हैं।"
              : "Every advocate lists a clear single-session fee. Citizens pay once per issue and receive up to 60 minutes of focused consultation until their immediate legal path is clear."}
          </p>
        </div>

        <div className="portal-card institutional-rule p-6 rounded-sm space-y-2">
          <Lock className="w-6 h-6 text-teal-700" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {lang === "hi" ? "गोपनीयता-सुरक्षित आधार ई-केवाईसी" : "Privacy-Preserving Aadhaar e-KYC"}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {lang === "hi"
              ? "वयस्क जवाबदेही (18+) सुनिश्चित करने के लिए नागरिक आधार ओटीपी से सत्यापित करते हैं। पूर्ण 12-अंकों की संख्या कभी संग्रहीत नहीं होती।"
              : "To ensure adult accountability (18+) and prevent misuse, citizens verify via Aadhaar OTP. Full 12-digit numbers are never stored; only an irreversible hash and the last 4 digits are retained."}
          </p>
        </div>

        <div className="portal-card institutional-rule p-6 rounded-sm space-y-2">
          <FileText className="w-6 h-6 text-teal-800" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {lang === "hi" ? "हस्ताक्षरित कॉल-पश्चात PDF रिकॉर्ड" : "Accountable Post-Call PDF Records"}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {lang === "hi"
              ? "प्रत्येक पूर्ण परामर्श एक डाउनलोड करने योग्य PDF तैयार करता है जिसमें अधिवक्ता का बार काउंसिल आईडी, डिजिटल हस्ताक्षर और रिकॉर्डिंग संदर्भ होता है।"
              : "Every completed consultation produces a downloadable PDF bearing the advocate's Bar Council enrollment ID, digital signature, advice summary, and mutual-consent recording reference."}
          </p>
        </div>

        <div className="portal-card institutional-rule p-6 rounded-sm space-y-2">
          <ShieldCheck className="w-6 h-6 text-teal-700" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {lang === "hi" ? "सार्वजनिक कानूनी सहायता के साथ समन्वय" : "Aligned with Public Legal Aid"}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {lang === "hi"
              ? "कानूनी सेवा प्राधिकरण अधिनियम, 1987 के तहत निःशुल्क कानूनी सहायता के पात्र नागरिकों के लिए हम प्रत्येक पृष्ठ पर नालसा हेल्पलाइन 15100 दिखाते हैं।"
              : "For citizens eligible for free legal aid under the Legal Services Authorities Act, 1987, we prominently display NALSA Helpline 15100 and statutory emergency helplines across every page."}
          </p>
        </div>
      </div>

      {/* Privacy & Terms Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section id="privacy" className="portal-panel p-6 rounded-sm space-y-2 scroll-mt-28">
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {copy.footer.privacyPolicy}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {lang === "hi"
              ? "हम आपका पूर्ण 12-अंकों का आधार नंबर कभी संग्रहीत नहीं करते। वीडियो कॉल रिकॉर्डिंग केवल दोनों पक्षों की स्पष्ट सहमति से ही सक्रिय होती है और केवल आपके खाता रिकॉर्ड में उपलब्ध रहती है।"
              : "NyayShakti never stores your 12-digit Aadhaar number; only a salted SHA-256 hash and last 4 digits are kept for 18+ verification. Consultation recordings require explicit dual consent and are linked only to your verified account."}
          </p>
        </section>

        <section id="terms" className="portal-panel p-6 rounded-sm space-y-2 scroll-mt-28">
          <h2 className="font-serif text-lg font-bold text-graphite-900">
            {copy.footer.termsOfUse}
          </h2>
          <p className="text-sm text-graphite-700 leading-relaxed">
            {lang === "hi"
              ? "न्याय शक्ति एक स्वतंत्र मंच है और किसी भी सरकारी निकाय से संबद्ध नहीं है। NYAY AI केवल सामान्य कानूनी मार्गदर्शन देता है, औपचारिक कानूनी सलाह नहीं।"
              : "NyayShakti is an independent platform and is not affiliated with any government body. Fixed session fees cover one focused consultation up to 60 minutes. NYAY AI gives general legal orientation, not legal advice."}
          </p>
        </section>
      </div>

      <div className="bg-teal-900 text-white border border-teal-800 gold-accent-rule p-6 sm:p-8 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-white">
            {lang === "hi" ? "क्या आपको अभी प्रारंभिक मार्गदर्शन चाहिए?" : "Need preliminary orientation right now?"}
          </h2>
          <p className="text-sm text-teal-50 mt-1">
            {lang === "hi"
              ? "NYAY AI से शुरुआत करें या 12 कानूनी क्षेत्रों में सत्यापित अधिवक्ता खोजें।"
              : "Start with NYAY AI or browse verified advocates across 12 practice areas."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/ai-chat"
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 border border-teal-500 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            {copy.hero.secondaryCta}
          </Link>
          <Link
            href="/lawyers"
            className="px-4 py-2.5 bg-white hover:bg-graphite-100 text-graphite-900 text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            {copy.hero.primaryCta}
          </Link>
        </div>
      </div>
    </div>
  );
}
