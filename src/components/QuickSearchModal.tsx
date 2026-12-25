"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Scale, ShieldCheck } from "lucide-react";
import { PRACTICE_AREAS } from "@/lib/practice-areas";
import { useApp } from "./AppProvider";
import { useDebounce } from "@/hooks/useDebounce";
import { clientFetch } from "@/lib/client-fetch";
import { EmptyState } from "./EmptyState";
import type { Lawyer } from "@/lib/types";

interface QuickSearchModalProps {
  onClose: () => void;
}

export function QuickSearchModal({ onClose }: QuickSearchModalProps) {
  const { lang } = useApp();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    inputRef.current?.focus();
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      return;
    }
    const controller = new AbortController();
    clientFetch(`/api/lawyers?search=${encodeURIComponent(trimmed)}&limit=4`, {
      signal: controller.signal,
      timeoutMs: 6000,
    })
      .then((r) => r.json())
      .then((data) => {
        setLawyers(Array.isArray(data.lawyers) ? data.lawyers.slice(0, 4) : []);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  function handleQueryChange(next: string) {
    setQuery(next);
    if (next.trim().length < 2) {
      setLawyers([]);
      setSearching(false);
    } else {
      setSearching(true);
    }
  }

  const q = query.trim().toLowerCase();
  const matchingAreas = PRACTICE_AREAS.filter((area) => {
    if (!q) return false;
    return (
      area.titleEn.toLowerCase().includes(q) ||
      area.titleHi.toLowerCase().includes(q) ||
      area.descriptionEn.toLowerCase().includes(q)
    );
  }).slice(0, 4);

  const quickLinks = [
    { href: "/lawyers", label: lang === "hi" ? "अधिवक्ता निर्देशिका" : "Find a Verified Advocate" },
    { href: "/ai-chat", label: lang === "hi" ? "NYAY AI मार्गदर्शन" : "Ask NYAY AI (Legal Orientation)" },
    { href: "/practice-areas", label: lang === "hi" ? "सभी 12 कानूनी क्षेत्र" : "Browse All 12 Practice Areas" },
    { href: "/help", label: lang === "hi" ? "आपातकालीन हेल्पलाइन और सहायता" : "Emergency Helplines & Grievance Help" },
  ].filter((item) => !q || item.label.toLowerCase().includes(q));

  function navigate(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-graphite-900/50 flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === "hi" ? "त्वरित खोज" : "Quick search"}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-graphite-200 rounded-sm shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-graphite-200">
          <Search className="w-4 h-4 text-teal-600 shrink-0" aria-hidden="true" />
          <label htmlFor="quick-search-input" className="sr-only">
            {lang === "hi" ? "अधिवक्ता, कानूनी क्षेत्र या पृष्ठ खोजें" : "Search advocates, practice areas, or pages"}
          </label>
          <input
            ref={inputRef}
            id="quick-search-input"
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={
              lang === "hi"
                ? "अधिवक्ता, कानूनी क्षेत्र, शहर या बार आईडी खोजें..."
                : "Search advocates, practice areas, city, or Bar ID..."
            }
            className="flex-1 text-sm text-graphite-900 placeholder:text-graphite-500 bg-transparent focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="p-1 text-graphite-500 hover:text-graphite-900 transition-colors duration-150"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-3 space-y-4">
          {searching && (
            <p className="text-xs text-graphite-500 px-2">
              {lang === "hi" ? "खोज रहा है..." : "Searching advocates..."}
            </p>
          )}

          {lawyers.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-graphite-500 px-2 mb-1.5">
                {lang === "hi" ? "सत्यापित अधिवक्ता" : "Verified Advocates"}
              </p>
              <div className="space-y-1">
                {lawyers.map((lawyer) => (
                  <button
                    key={lawyer.id}
                    type="button"
                    onClick={() => navigate(`/book/${lawyer.id}`)}
                    className="w-full text-left px-3 py-2 rounded-sm hover:bg-teal-50 flex items-center justify-between gap-3 transition-colors duration-150"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-graphite-900 flex items-center gap-1.5 truncate">
                        <ShieldCheck className="w-3.5 h-3.5 text-status-success shrink-0" aria-hidden="true" />
                        <span className="truncate">{lawyer.name}</span>
                      </div>
                      <div className="text-xs text-graphite-500">
                        {lawyer.barCouncilId} • {lawyer.city}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-teal-700 shrink-0">
                      ₹{lawyer.fixedFee}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingAreas.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-graphite-500 px-2 mb-1.5">
                {lang === "hi" ? "कानूनी क्षेत्र" : "Practice Areas"}
              </p>
              <div className="space-y-1">
                {matchingAreas.map((area) => (
                  <Link
                    key={area.slug}
                    href={`/lawyers?category=${area.slug}`}
                    onClick={onClose}
                    className="px-3 py-2 rounded-sm hover:bg-teal-50 flex items-center justify-between gap-3 transition-colors duration-150"
                  >
                    <span className="text-sm font-medium text-graphite-900 flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-teal-600 shrink-0" aria-hidden="true" />
                      {lang === "hi" ? area.titleHi : area.titleEn}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-graphite-500" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {quickLinks.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-graphite-500 px-2 mb-1.5">
                {lang === "hi" ? "त्वरित लिंक" : "Quick Actions"}
              </p>
              <div className="space-y-1">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className="px-3 py-2 rounded-sm hover:bg-teal-50 flex items-center justify-between gap-3 text-sm text-graphite-900 transition-colors duration-150"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-graphite-500" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {q && lawyers.length === 0 && matchingAreas.length === 0 && quickLinks.length === 0 && !searching && (
            <EmptyState
              compact
              icon={Search}
              title={lang === "hi" ? "कोई परिणाम नहीं मिला" : "No matching results"}
              description={
                lang === "hi"
                  ? "अन्य शहर, कानूनी क्षेत्र या बार काउंसिल आईडी से प्रयास करें।"
                  : "Try another city, practice area, or Bar Council ID."
              }
            />
          )}
        </div>

        <div className="px-4 py-2 bg-graphite-50 border-t border-graphite-200 flex items-center justify-between text-[11px] text-graphite-500">
          <span>{lang === "hi" ? "बंद करने के लिए Esc दबाएं" : "Press Esc to close"}</span>
          <span>Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
}
