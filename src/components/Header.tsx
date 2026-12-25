"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ShieldCheck, LogOut, User as UserIcon, Scale, Phone, Search } from "lucide-react";
import { useApp } from "./AppProvider";
import { t } from "@/lib/i18n";
import { ScalesEmblem } from "./ScalesEmblem";
import { QuickSearchModal } from "./QuickSearchModal";

export function Header() {
  const { lang, setLang, textSize, setTextSize, user, authLoading, logout } = useApp();
  const copy = t(lang);
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const navItems = [
    { href: "/", label: copy.nav.home },
    { href: "/lawyers", label: copy.nav.findLawyer },
    { href: "/practice-areas", label: copy.nav.practiceAreas },
    { href: "/ai-chat", label: copy.nav.nyayAi },
    { href: "/help", label: copy.nav.help },
  ];

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/");
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-graphite-200 shadow-[0_1px_2px_rgba(20,24,31,0.06)]">
        {/* Slim Utility Bar */}
        <div className="bg-teal-900 text-white text-xs border-b border-teal-800">
          <div className="portal-container py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#main-content"
                className="text-teal-50 hover:text-white underline underline-offset-2 font-medium transition-colors duration-150"
              >
                {copy.accessibility.skipToContent}
              </a>
              <span className="hidden md:inline text-teal-600" aria-hidden="true">
                |
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-teal-100">
                <Phone className="w-3 h-3 text-teal-100 shrink-0" aria-hidden="true" />
                {copy.accessibility.helplineSummary}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Text Size Controls */}
              <div
                className="inline-flex items-center border border-teal-700 rounded-sm overflow-hidden"
                role="group"
                aria-label={copy.accessibility.textSizeGroup}
              >
                <button
                  type="button"
                  onClick={() => setTextSize("sm")}
                  aria-label={copy.accessibility.decreaseText}
                  aria-pressed={textSize === "sm"}
                  className={`px-2 py-0.5 text-xs font-semibold transition-colors duration-150 ${
                    textSize === "sm"
                      ? "bg-gold-500 text-graphite-900"
                      : "bg-teal-800 text-white hover:bg-teal-700"
                  }`}
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setTextSize("md")}
                  aria-label={copy.accessibility.resetText}
                  aria-pressed={textSize === "md"}
                  className={`px-2 py-0.5 text-xs font-semibold border-x border-teal-700 transition-colors duration-150 ${
                    textSize === "md"
                      ? "bg-gold-500 text-graphite-900"
                      : "bg-teal-800 text-white hover:bg-teal-700"
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => setTextSize("lg")}
                  aria-label={copy.accessibility.increaseText}
                  aria-pressed={textSize === "lg"}
                  className={`px-2 py-0.5 text-xs font-semibold transition-colors duration-150 ${
                    textSize === "lg"
                      ? "bg-gold-500 text-graphite-900"
                      : "bg-teal-800 text-white hover:bg-teal-700"
                  }`}
                >
                  A+
                </button>
              </div>

              {/* Language Toggle */}
              <div
                className="inline-flex items-center border border-teal-700 rounded-sm overflow-hidden"
                role="group"
                aria-label={copy.accessibility.languageGroup}
              >
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  aria-pressed={lang === "en"}
                  className={`px-2.5 py-0.5 text-xs font-semibold transition-colors duration-150 ${
                    lang === "en"
                      ? "bg-gold-500 text-graphite-900"
                      : "bg-teal-800 text-white hover:bg-teal-700"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang("hi")}
                  aria-pressed={lang === "hi"}
                  className={`px-2.5 py-0.5 text-xs font-semibold border-l border-teal-700 transition-colors duration-150 ${
                    lang === "hi"
                      ? "bg-gold-500 text-graphite-900"
                      : "bg-teal-800 text-white hover:bg-teal-700"
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="portal-container h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-teal-900 hover:text-teal-700 transition-colors duration-150 shrink-0"
          >
            <ScalesEmblem className="w-8 h-8 text-teal-700 shrink-0" />
            <div className="leading-tight">
              <span className="font-logo font-bold text-xl tracking-tight text-graphite-900 block">
                {copy.brandName}
              </span>
              <span className="text-[11px] font-semibold text-teal-700 block">
                {copy.brandTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Main navigation">
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-sm font-medium py-1.5 border-b-2 transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? "border-teal-600 text-teal-800 font-semibold"
                      : "border-transparent text-graphite-700 hover:text-teal-800 hover:border-graphite-300"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/lawyer-dashboard"
              prefetch={false}
              aria-current={pathname.startsWith("/lawyer-dashboard") ? "page" : undefined}
              className={`text-sm font-medium py-1.5 border-b-2 transition-colors duration-150 inline-flex items-center gap-1 whitespace-nowrap ${
                pathname.startsWith("/lawyer-dashboard")
                  ? "border-gold-500 text-graphite-900 font-semibold"
                  : "border-transparent text-graphite-700 hover:text-teal-800 hover:border-graphite-300"
              }`}
            >
              <Scale className="w-3.5 h-3.5" aria-hidden="true" />
              {copy.nav.lawyerPortal}
            </Link>
          </nav>

          {/* Search & Auth Actions */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={copy.accessibility.quickSearch}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-graphite-50 border border-graphite-200 hover:border-teal-600 rounded-sm text-xs font-medium text-graphite-700 transition-colors duration-150"
            >
              <Search className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
              <span>{copy.accessibility.quickSearch}</span>
              <kbd className="px-1.5 py-0.5 bg-white border border-graphite-200 rounded-sm text-[10px] font-mono text-graphite-700">
                {copy.accessibility.quickSearchShortcut}
              </kbd>
            </button>

            {authLoading ? (
              <div className="w-28 h-9 skeleton-shimmer bg-graphite-100 border border-graphite-200 rounded-sm" aria-hidden="true" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={user.role === "lawyer" ? "/lawyer-dashboard" : "/profile"}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-graphite-50 border border-graphite-300 rounded-sm text-sm font-medium text-graphite-900 hover:border-teal-600 transition-colors duration-150"
                >
                  <ShieldCheck className="w-4 h-4 text-status-success shrink-0" aria-hidden="true" />
                  <span className="max-w-[120px] truncate">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-status-error hover:bg-graphite-50 border border-graphite-200 rounded-sm transition-colors duration-150"
                  aria-label={copy.nav.logout}
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.nav.logout}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
              >
                <UserIcon className="w-4 h-4" aria-hidden="true" />
                {copy.nav.login}
              </Link>
            )}
          </div>

          {/* Mobile Search + Menu Buttons */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={copy.accessibility.quickSearch}
              className="p-2 text-graphite-900 border border-graphite-200 bg-graphite-50 rounded-sm hover:bg-graphite-100 transition-colors duration-150"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="p-2 text-graphite-900 border border-graphite-200 bg-graphite-50 rounded-sm hover:bg-graphite-100 transition-colors duration-150"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-graphite-200 bg-graphite-50 px-4 py-4 space-y-2"
          >
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block py-2 px-2 text-sm font-medium border-b border-graphite-200 ${
                    active ? "text-teal-800 font-semibold bg-white" : "text-graphite-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/lawyer-dashboard"
              prefetch={false}
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-2 text-sm font-medium text-teal-800 border-b border-graphite-200"
            >
              {copy.nav.lawyerPortal}
            </Link>
            {user ? (
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href={user.role === "lawyer" ? "/lawyer-dashboard" : "/profile"}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2 px-4 bg-white border border-graphite-300 rounded-sm text-sm font-semibold text-graphite-900"
                >
                  {copy.nav.profile} ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-2 px-4 bg-status-error text-white rounded-sm text-sm font-semibold"
                >
                  {copy.nav.logout}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-2.5 px-4 bg-teal-600 text-white rounded-sm text-sm font-semibold mt-2"
              >
                {copy.nav.login}
              </Link>
            )}
          </nav>
        )}
      </header>

      {searchOpen && <QuickSearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
}
