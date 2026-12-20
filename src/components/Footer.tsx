"use client";

import React from "react";
import Link from "next/link";
import { PhoneCall, Mail } from "lucide-react";
import { useApp } from "./AppProvider";
import { t } from "@/lib/i18n";
import { PRACTICE_AREAS } from "@/lib/practice-areas";
import { ScalesEmblem } from "./ScalesEmblem";

export function Footer() {
  const { lang } = useApp();
  const copy = t(lang);
  const featuredAreas = PRACTICE_AREAS.slice(0, 6);

  return (
    <footer className="bg-teal-900 text-white border-t-4 border-gold-500 mt-12">
      {/* Public Emergency & Legal Aid Helplines Band */}
      <div className="bg-teal-800 border-b border-teal-700">
        <div className="portal-container py-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-100 mb-3">
            {copy.footer.helplinesTitle}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <a
              href="tel:15100"
              className="flex items-center gap-3 p-3 bg-teal-900 border border-teal-700 rounded-sm hover:border-gold-500 transition-colors duration-150"
            >
              <PhoneCall className="w-4 h-4 text-teal-100 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-teal-100">{copy.footer.nalsa}</div>
                <div className="text-base font-bold text-white">15100</div>
              </div>
            </a>
            <a
              href="tel:181"
              className="flex items-center gap-3 p-3 bg-teal-900 border border-teal-700 rounded-sm hover:border-gold-500 transition-colors duration-150"
            >
              <PhoneCall className="w-4 h-4 text-teal-100 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-teal-100">{copy.footer.women}</div>
                <div className="text-base font-bold text-white">181</div>
              </div>
            </a>
            <a
              href="tel:112"
              className="flex items-center gap-3 p-3 bg-teal-900 border border-teal-700 rounded-sm hover:border-gold-500 transition-colors duration-150"
            >
              <PhoneCall className="w-4 h-4 text-teal-100 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-teal-100">{copy.footer.police}</div>
                <div className="text-base font-bold text-white">112</div>
              </div>
            </a>
            <a
              href="tel:1930"
              className="flex items-center gap-3 p-3 bg-teal-900 border border-teal-700 rounded-sm hover:border-gold-500 transition-colors duration-150"
            >
              <PhoneCall className="w-4 h-4 text-teal-100 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-teal-100">{copy.footer.cyber}</div>
                <div className="text-base font-bold text-white">1930</div>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Grid (12-column) */}
      <div className="portal-container py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2.5 text-white">
            <ScalesEmblem className="w-7 h-7 text-teal-100 shrink-0" />
            <div>
              <span className="font-logo text-lg font-bold tracking-tight block">
                {copy.brandName}
              </span>
              <span className="text-[11px] text-teal-100 block">
                {copy.brandTagline}
              </span>
            </div>
          </div>
          <p className="text-sm text-teal-50 leading-relaxed">
            {copy.footer.disclaimer}
          </p>
          <p className="text-xs font-semibold text-white border-l-2 border-gold-500 pl-3 py-0.5">
            {copy.footer.aiDisclaimer}
          </p>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-100 mb-3">
            {copy.footer.sitemapTitle}
          </h3>
          <ul className="space-y-2 text-sm text-teal-50">
            <li><Link href="/" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.nav.home}</Link></li>
            <li><Link href="/lawyers" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.verifiedAdvocates}</Link></li>
            <li><Link href="/ai-chat" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.nyayAi}</Link></li>
            <li><Link href="/subscription" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.lawyerForYou}</Link></li>
            <li><Link href="/about" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.about}</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-100 mb-3">
            {copy.footer.practiceAreasTitle}
          </h3>
          <ul className="space-y-2 text-sm text-teal-50">
            {featuredAreas.map((area) => (
              <li key={area.slug}>
                <Link
                  href={`/lawyers?category=${area.slug}`}
                  className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150"
                >
                  {lang === "hi" ? area.titleHi : area.titleEn}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/practice-areas"
                className="font-semibold text-white hover:underline underline-offset-2 transition-colors duration-150"
              >
                {copy.footer.practiceAreas} →
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-100 mb-2">
              {copy.footer.grievanceTitle}
            </h3>
            <p className="text-xs text-teal-50 leading-relaxed flex items-start gap-2">
              <Mail className="w-3.5 h-3.5 text-teal-100 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{copy.footer.grievanceText}</span>
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-100 mb-2">
              {copy.footer.privacyTermsTitle}
            </h3>
            <ul className="space-y-1.5 text-sm text-teal-50">
              <li><Link href="/help" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.grievanceRedressal}</Link></li>
              <li><Link href="/about#privacy" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.privacyPolicy}</Link></li>
              <li><Link href="/about#terms" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.termsOfUse}</Link></li>
              <li><Link href="/login" className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.aadhaarLogin}</Link></li>
              <li><Link href="/lawyer-dashboard" prefetch={false} className="hover:text-white underline-offset-2 hover:underline transition-colors duration-150">{copy.footer.advocatePortal}</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Independence Disclosure & Copyright */}
      <div className="border-t border-teal-800 bg-graphite-900 py-4 px-4">
        <div className="portal-container flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-graphite-200 text-center sm:text-left">
          <p className="font-semibold text-white">
            {copy.footer.independenceNotice}
          </p>
          <p className="text-graphite-300">
            © {new Date().getFullYear()} {copy.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
