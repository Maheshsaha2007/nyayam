"use client";

import React from "react";
import Link from "next/link";
import { PhoneCall, HelpCircle, ShieldAlert } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function HelpPage() {
  const { lang } = useApp();
  const copy = t(lang);

  const helplines = [
    {
      name: lang === "hi" ? "नालसा निःशुल्क कानूनी सहायता हेल्पलाइन" : "NALSA Free Legal Aid Helpline",
      number: "15100",
      hours: lang === "hi" ? "24x7 राष्ट्रीय टोल-फ्री" : "24x7 National Toll-Free",
    },
    {
      name: lang === "hi" ? "महिला हेल्पलाइन (घरेलू हिंसा / सुरक्षा)" : "Women Helpline (Domestic Violence / Safety)",
      number: "181",
      hours: lang === "hi" ? "24x7 आपातकालीन" : "24x7 Emergency",
    },
    {
      name: lang === "hi" ? "आपातकालीन पुलिस / ERSS" : "Emergency Police / ERSS",
      number: "112",
      hours: lang === "hi" ? "24x7 तत्काल सहायता" : "24x7 Immediate Dispatch",
    },
    {
      name: lang === "hi" ? "राष्ट्रीय साइबर अपराध हेल्पलाइन" : "National Cyber Crime Helpline",
      number: "1930",
      hours: lang === "hi" ? "24x7 वित्तीय धोखाधड़ी सहायता" : "24x7 Financial Fraud Freeze",
    },
    {
      name: lang === "hi" ? "चाइल्डलाइन इंडिया" : "Childline India",
      number: "1098",
      hours: lang === "hi" ? "24x7 बाल संरक्षण" : "24x7 Child Protection",
    },
    {
      name: lang === "hi" ? "राष्ट्रीय उपभोक्ता हेल्पलाइन" : "National Consumer Helpline",
      number: "1915",
      hours: lang === "hi" ? "सोम–शनि उपभोक्ता शिकायतें" : "Mon–Sat Consumer Grievances",
    },
  ];

  return (
    <div className="portal-container py-8 sm:py-10 space-y-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.help },
        ]}
      />

      <div className="border-b border-graphite-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1">
          {lang === "hi" ? "नागरिक सहायता और हेल्पलाइन" : "Citizen Support & Helplines"}
        </p>
        <h1 className="font-serif text-3xl font-bold text-graphite-900">
          {lang === "hi" ? "सहायता एवं आपातकालीन कानूनी निर्देशिका" : "Help & Emergency Legal Directory"}
        </h1>
        <p className="text-base text-graphite-700 mt-2 max-w-3xl">
          {lang === "hi"
            ? "यदि आप तत्काल खतरे, सक्रिय साइबर धोखाधड़ी का सामना कर रहे हैं या निःशुल्क कानूनी सहायता चाहते हैं, तो नीचे दिए गए हेल्पलाइन नंबरों का उपयोग करें।"
            : "If you are facing an immediate physical threat, active cyber fraud, or require free statutory legal aid, use the public helplines below."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {helplines.map((h) => (
          <a
            key={h.number}
            href={`tel:${h.number}`}
            className="portal-card p-5 rounded-sm hover:border-teal-600 transition-colors duration-150 block"
          >
            <div className="flex items-center justify-between mb-2">
              <PhoneCall className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span className="text-xs font-medium text-graphite-500">{h.hours}</span>
            </div>
            <div className="text-2xl font-serif font-bold text-graphite-900">
              {h.number}
            </div>
            <div className="text-sm font-medium text-graphite-700 mt-1">{h.name}</div>
          </a>
        ))}
      </div>

      <section className="portal-card institutional-rule p-6 rounded-sm space-y-4">
        <div className="flex items-center gap-2 text-graphite-900">
          <HelpCircle className="w-5 h-5 text-teal-700" aria-hidden="true" />
          <h2 className="font-serif text-xl font-bold">
            {lang === "hi" ? "मंच उपयोग मार्गदर्शन" : "Platform Guidance"}
          </h2>
        </div>
        <ul className="space-y-3 text-sm text-graphite-700 leading-relaxed">
          <li>
            <strong className="text-graphite-900">
              {lang === "hi" ? "आधार सत्यापन:" : "Aadhaar Verification:"}
            </strong>{" "}
            {lang === "hi"
              ? "इस पोर्टल के परीक्षण के लिए कोई भी 12-अंकों की संख्या और OTP 123456 दर्ज करें। 0000 से समाप्त होने वाली संख्याएं 18 वर्ष से कम आयु का परीक्षण दर्शाती हैं।"
              : "For testing this portal, enter any 12-digit number and OTP "}
            <code className="px-1.5 py-0.5 bg-graphite-100 border border-graphite-200 rounded-sm text-graphite-900">123456</code>
            {lang === "hi"
              ? ""
              : ". Numbers ending in "}
            {lang !== "hi" && (
              <code className="px-1.5 py-0.5 bg-graphite-100 border border-graphite-200 rounded-sm text-graphite-900">0000</code>
            )}
            {lang !== "hi" && " simulate an under-18 user to demonstrate the statutory age gate."}
          </li>
          <li>
            <strong className="text-graphite-900">
              {lang === "hi" ? "परामर्श उचित-उपयोग नीति:" : "Consultation Fair-Use Policy:"}
            </strong>{" "}
            {lang === "hi"
              ? "एक सत्र का भुगतान 60 मिनट तक के परामर्श को कवर करता है। कॉल शुरू होने से पहले दोनों पक्षों को रिकॉर्डिंग सहमति देनी होगी।"
              : "One session payment covers resolution of your stated issue up to 60 minutes. Both parties must grant recording consent before the call room opens."}
          </li>
          <li>
            <strong className="text-graphite-900">
              {lang === "hi" ? "परामर्श रिकॉर्ड डाउनलोड करना:" : "Downloading Consultation Records:"}
            </strong>{" "}
            {lang === "hi"
              ? "कॉल समाप्त करने के बाद आपका हस्ताक्षरित PDF रिकॉर्ड और रिकॉर्डिंग संदर्भ स्वतः सहेज लिया जाता है: "
              : "After ending a call, your signed PDF record and recording reference are automatically saved to "}
            <Link href="/profile" className="text-teal-700 underline font-semibold hover:text-teal-900">
              {copy.nav.profile}
            </Link>
            .
          </li>
        </ul>
      </section>

      <div className="bg-red-50 border border-status-error/25 border-l-4 border-l-status-error p-5 rounded-sm flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-status-error shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-graphite-900 space-y-1">
          <p>
            <strong>{lang === "hi" ? "शिकायत निवारण अधिकारी:" : "Grievance Redressal:"}</strong>{" "}
            {lang === "hi"
              ? "बिलिंग विसंगतियों या अधिवक्ता आचरण संबंधी शिकायतों के लिए अपने परामर्श रिकॉर्ड आईडी के साथ ईमेल करें: "
              : "For billing discrepancies or advocate conduct complaints, email "}
            <span className="underline font-semibold">grievance@nyayshakti.in</span>{" "}
            {lang === "hi" ? "" : "with your Consultation Record ID."}
          </p>
          <p className="text-xs text-graphite-700">
            {copy.footer.grievanceText}
          </p>
        </div>
      </div>
    </div>
  );
}
