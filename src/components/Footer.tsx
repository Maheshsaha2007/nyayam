"use client";

import React from "react";
import Link from "next/link";
import { PhoneCall } from "lucide-react";
import { useApp } from "./AppProvider";
import { t } from "@/lib/i18n";
import { ScalesEmblem } from "./ScalesEmblem";

export function Footer() {
  const { lang } = useApp();
  const copy = t(lang);

  return (
    <footer className="bg-navy-950/95 backdrop-blur-xl text-parchment-200 border-t-4 border-saffron-500 mt-16">
      {/* National Helplines Band */}
      <div className="bg-navy-900/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-saffron-100 mb-3">
            {copy.footer.helplinesTitle}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <a
              href="tel:15100"
              className="flex items-center gap-3 p-3.5 bg-white/5 backdrop-blur-md border border-white/15 rounded-xl hover:border-saffron-500/80 hover:bg-white/10 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-saffron-500 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-parchment-300">{copy.footer.nalsa}</div>
                <div className="text-base font-bold text-white">15100</div>
              </div>
            </a>
            <a
              href="tel:181"
              className="flex items-center gap-3 p-3.5 bg-white/5 backdrop-blur-md border border-white/15 rounded-xl hover:border-saffron-500/80 hover:bg-white/10 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-saffron-500 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-parchment-300">{copy.footer.women}</div>
                <div className="text-base font-bold text-white">181</div>
              </div>
            </a>
            <a
              href="tel:112"
              className="flex items-center gap-3 p-3.5 bg-white/5 backdrop-blur-md border border-white/15 rounded-xl hover:border-saffron-500/80 hover:bg-white/10 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-saffron-500 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-parchment-300">{copy.footer.police}</div>
                <div className="text-base font-bold text-white">112</div>
              </div>
            </a>
            <a
              href="tel:1930"
              className="flex items-center gap-3 p-3.5 bg-white/5 backdrop-blur-md border border-white/15 rounded-xl hover:border-saffron-500/80 hover:bg-white/10 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-saffron-500 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-parchment-300">{copy.footer.cyber}</div>
                <div className="text-base font-bold text-white">1930</div>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5 text-white">
            <ScalesEmblem className="w-7 h-7 text-saffron-500" />
              <span className="font-serif text-lg font-bold tracking-tight">
                {copy.brandName}
              </span>
          </div>
          <p className="text-sm text-parchment-300 leading-relaxed max-w-md">
            {copy.footer.disclaimer}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-parchment-300 mb-3">
            {copy.footer.platformTitle}
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/practice-areas" className="hover:text-white">{copy.footer.practiceAreas}</Link></li>
            <li><Link href="/lawyers" className="hover:text-white">{copy.footer.verifiedAdvocates}</Link></li>
            <li><Link href="/ai-chat" className="hover:text-white">{copy.footer.nyayAi}</Link></li>
            <li><Link href="/how-it-works" className="hover:text-white">{copy.footer.howItWorks}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-parchment-300 mb-3">
            {copy.footer.institutionalTitle}
          </h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">{copy.footer.about}</Link></li>
            <li><Link href="/help" className="hover:text-white">{copy.footer.help}</Link></li>
            <li><Link href="/login" className="hover:text-white">{copy.footer.aadhaarLogin}</Link></li>
            <li><Link href="/lawyer-dashboard" prefetch={false} className="hover:text-white">{copy.footer.advocatePortal}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800 py-4 text-center text-xs text-parchment-400 px-4">
        © {new Date().getFullYear()} {copy.footer.copyright}
      </div>
    </footer>
  );
}
