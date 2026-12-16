"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ShieldCheck, LogOut, User as UserIcon, Scale } from "lucide-react";
import { useApp } from "./AppProvider";
import { t } from "@/lib/i18n";
import { ScalesEmblem } from "./ScalesEmblem";

export function Header() {
  const { lang, setLang, user, authLoading, logout } = useApp();
  const copy = t(lang);
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: copy.nav.home },
    { href: "/lawyers", label: copy.nav.findLawyer },
    { href: "/how-it-works", label: copy.nav.howItWorks },
    { href: "/about", label: copy.nav.about },
    { href: "/help", label: copy.nav.help },
  ];

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 glass-header">
      {/* Institutional top bar */}
      <div className="bg-navy-950/90 backdrop-blur-md text-parchment-100 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <p className="tracking-wide text-parchment-200 truncate">
            {copy.topNotice}
          </p>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-parchment-300">
              NALSA: <strong className="text-white">15100</strong> | Women: <strong className="text-white">181</strong> | Police: <strong className="text-white">112</strong>
            </span>
            <div
              className="inline-flex items-center border border-navy-700 rounded-sm overflow-hidden"
              role="group"
              aria-label="Language selector"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2 py-0.5 text-xs font-medium transition-colors ${
                  lang === "en"
                    ? "bg-saffron-500 text-white"
                    : "bg-navy-900 text-parchment-200 hover:bg-navy-800"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`px-2 py-0.5 text-xs font-medium transition-colors ${
                  lang === "hi"
                    ? "bg-saffron-500 text-white"
                    : "bg-navy-900 text-parchment-200 hover:bg-navy-800"
                }`}
              >
                हिं
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-navy-900 hover:opacity-90"
        >
          <ScalesEmblem className="w-8 h-8 text-navy-900 shrink-0" />
          <div className="leading-tight">
            <span className="font-serif font-bold text-xl tracking-tight text-navy-900 block">
              {copy.brandName}
            </span>
            <span className="text-[11px] uppercase tracking-widest text-saffron-600 font-semibold block">
              {copy.brandTagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium py-1 border-b-2 transition-colors ${
                  active
                    ? "border-saffron-500 text-navy-900 font-semibold"
                    : "border-transparent text-ink-700 hover:text-navy-900 hover:border-parchment-400"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/lawyer-dashboard"
            prefetch={false}
            className={`text-sm font-medium py-1 border-b-2 transition-colors inline-flex items-center gap-1 ${
              pathname.startsWith("/lawyer-dashboard")
                ? "border-maroon-700 text-maroon-700 font-semibold"
                : "border-transparent text-ink-500 hover:text-navy-900"
            }`}
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            {copy.nav.lawyerPortal}
          </Link>
        </nav>

        {/* Auth Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {authLoading ? (
            <div className="w-24 h-9 bg-parchment-200 animate-pulse rounded-sm" />
          ) : user ? (
            <div className="flex items-center gap-2.5">
              <Link
                href={user.role === "lawyer" ? "/lawyer-dashboard" : "/profile"}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 glass-pill rounded-xl text-sm font-medium text-navy-900 hover:border-navy-700 transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-saffron-600" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-maroon-700 hover:bg-maroon-50 border border-transparent hover:border-maroon-100 rounded-sm"
                aria-label={copy.nav.logout}
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{copy.nav.logout}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900/95 backdrop-blur-md text-white text-sm font-semibold rounded-xl hover:bg-navy-800 shadow-sm transition-all"
            >
              <UserIcon className="w-4 h-4" aria-hidden="true" />
              {copy.nav.login}
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="lg:hidden p-2 text-navy-900 border border-parchment-300 rounded-sm"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

        {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/60 bg-parchment-50/90 backdrop-blur-xl px-4 py-4 space-y-3 shadow-lg">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-navy-900 border-b border-parchment-200"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/lawyer-dashboard"
            prefetch={false}
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-maroon-700 border-b border-parchment-200"
          >
            {copy.nav.lawyerPortal}
          </Link>
          {user ? (
            <div className="pt-2 flex flex-col gap-2">
              <Link
                href={user.role === "lawyer" ? "/lawyer-dashboard" : "/profile"}
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2 px-4 bg-white border border-parchment-300 rounded-sm text-sm font-semibold text-navy-900"
              >
                {copy.nav.profile} ({user.name})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-center py-2 px-4 bg-maroon-700 text-white rounded-sm text-sm font-semibold"
              >
                {copy.nav.logout}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center py-2.5 px-4 bg-navy-900 text-white rounded-sm text-sm font-semibold"
            >
              {copy.nav.login}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
