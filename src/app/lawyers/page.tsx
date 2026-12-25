"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  ShieldCheck,
  MapPin,
  Languages,
  Clock,
  ArrowRight,
  Scale,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PRACTICE_AREAS, getPracticeAreaBySlug } from "@/lib/practice-areas";
import type { Lawyer, PaginationMeta } from "@/lib/types";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AdvocatePortrait } from "@/components/AdvocatePortrait";
import { LawyerCardSkeleton } from "@/components/Skeletons";
import { EmptyState } from "@/components/EmptyState";
import { useDebounce } from "@/hooks/useDebounce";
import { clientFetch } from "@/lib/client-fetch";

function LawyersContent() {
  const { lang } = useApp();
  const copy = t(lang);
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const fromChat = searchParams.get("fromChat") || "";

  const [category, setCategory] = useState(initialCategory);
  const [language, setLanguage] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [page, setPage] = useState(1);

  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");
  const [error, setError] = useState("");

  const requestKey = `${category}|${language}|${debouncedSearch.trim()}|${page}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (language) params.set("language", language);
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    params.set("page", String(page));
    params.set("limit", "8");

    clientFetch(`/api/lawyers?${params.toString()}`, {
      signal: controller.signal,
      timeoutMs: 8000,
    })
      .then((res) => res.json())
      .then((data) => {
        setLawyers(data.lawyers || []);
        setPagination(data.pagination || null);
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(
            lang === "hi"
              ? "सत्यापित अधिवक्ताओं की सूची लोड करने में असमर्थ।"
              : "Unable to load verified advocates."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadedKey(requestKey);
        }
      });

    return () => controller.abort();
  }, [category, language, debouncedSearch, page, lang, requestKey]);

  const activeArea = category ? getPracticeAreaBySlug(category) : null;
  const isDebouncing = search.trim() !== debouncedSearch.trim();

  return (
    <div className="portal-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.lawyers },
        ]}
      />

      <div className="border-b border-graphite-200 pb-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-1">
          {lang === "hi"
            ? "बार काउंसिल सत्यापित निर्देशिका"
            : "Bar Council Verified Directory"}
        </p>
        <h1 className="font-serif text-3xl font-bold text-graphite-900">
          {activeArea
            ? lang === "hi"
              ? `${activeArea.titleHi} के लिए अधिवक्ता`
              : `Advocates for ${activeArea.titleEn}`
            : lang === "hi"
              ? "सत्यापित अधिवक्ता खोजें"
              : "Find a Verified Advocate"}
        </h1>
        <p className="text-sm sm:text-base text-graphite-700 mt-2 max-w-3xl">
          {lang === "hi"
            ? "एक सत्र = एक निश्चित शुल्क। अपनी तात्कालिक कानूनी समस्या स्पष्ट होने तक परामर्श लें (60 मिनट तक उचित उपयोग सीमा)।"
            : "One session = one fixed payment. Consult until your immediate legal query is addressed (up to 60 minutes fair-use)."}
        </p>
      </div>

      {/* Filters */}
      <section
        aria-label={lang === "hi" ? "अधिवक्ता फ़िल्टर" : "Advocate filters"}
        className="portal-card p-4 rounded-sm mb-8 grid grid-cols-1 md:grid-cols-12 gap-4"
      >
        <div className="md:col-span-5">
          <label
            htmlFor="lawyer-search"
            className="block text-xs font-semibold text-graphite-900 mb-1.5"
          >
            {lang === "hi"
              ? "नाम, शहर या बार आईडी से खोजें"
              : "Search by name, city, or Bar Council ID"}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-graphite-500 absolute left-3 top-2.5"
              aria-hidden="true"
            />
            <input
              id="lawyer-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                lang === "hi"
                  ? "नाम, शहर या बार काउंसिल आईडी..."
                  : "Search by name, city, or Bar Council ID..."
              }
              aria-label="Search advocates"
              className="w-full pl-9 pr-16 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900 placeholder:text-graphite-500 focus:border-teal-600"
            />
            {isDebouncing && (
              <span className="absolute right-3 top-2.5 text-[11px] text-teal-700 font-medium">
                {lang === "hi" ? "खोज..." : "Typing..."}
              </span>
            )}
          </div>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="lawyer-category"
            className="block text-xs font-semibold text-graphite-900 mb-1.5"
          >
            {lang === "hi" ? "कानूनी क्षेत्र" : "Practice Area"}
          </label>
          <select
            id="lawyer-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by practice area"
            className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900 focus:border-teal-600"
          >
            <option value="">
              {lang === "hi" ? "सभी कानूनी क्षेत्र" : "All Practice Areas"}
            </option>
            {PRACTICE_AREAS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {lang === "hi" ? p.titleHi : p.titleEn}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="lawyer-language"
            className="block text-xs font-semibold text-graphite-900 mb-1.5"
          >
            {lang === "hi" ? "भाषा" : "Language"}
          </label>
          <select
            id="lawyer-language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by language"
            className="w-full px-3 py-2 bg-white border border-graphite-300 rounded-sm text-sm text-graphite-900 focus:border-teal-600"
          >
            <option value="">
              {lang === "hi" ? "सभी भाषाएं" : "All Languages"}
            </option>
            {[
              "Hindi",
              "English",
              "Marathi",
              "Tamil",
              "Telugu",
              "Bengali",
              "Gujarati",
              "Punjabi",
              "Kannada",
              "Malayalam",
            ].map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="p-4 bg-red-50 border border-status-error/30 border-l-4 border-l-status-error text-status-error text-sm rounded-sm mb-6"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <LawyerCardSkeleton key={n} />
          ))}
        </div>
      ) : lawyers.length === 0 ? (
        <EmptyState
          icon={Scale}
          title={
            lang === "hi"
              ? "इन फ़िल्टर से कोई अधिवक्ता नहीं मिला"
              : "No advocates match those filters"
          }
          description={
            lang === "hi"
              ? "सभी सत्यापित अधिवक्ताओं को देखने के लिए भाषा या खोज फ़िल्टर हटाएँ।"
              : "Try clearing the language, practice area, or search filter to view all Bar Council–verified advocates."
          }
          actionLabel={lang === "hi" ? "फ़िल्टर रीसेट करें" : "Reset Filters"}
          onAction={() => {
            setCategory("");
            setLanguage("");
            setSearch("");
            setPage(1);
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {lawyers.map((lawyer) => {
              const bookParams = new URLSearchParams();
              if (category) bookParams.set("category", category);
              if (fromChat) bookParams.set("fromChat", fromChat);

              return (
                <article
                  key={lawyer.id}
                  data-testid="lawyer-card"
                  className="portal-card institutional-rule rounded-sm p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <AdvocatePortrait
                          lawyerId={lawyer.id}
                          name={lawyer.name}
                          photoUrl={lawyer.photoUrl}
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            {lawyer.verified && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300 text-[11px] font-bold uppercase tracking-wider rounded-sm">
                                <CheckCircle2
                                  className="w-3 h-3"
                                  aria-hidden="true"
                                />
                                {copy.advocateCard.verifiedBadge}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-graphite-900">
                              <ShieldCheck
                                className="w-3.5 h-3.5 text-teal-700"
                                aria-hidden="true"
                              />
                              <span>{lawyer.barCouncilId}</span>
                            </span>
                          </div>
                          <h2 className="font-serif text-lg sm:text-xl font-bold text-graphite-900 leading-snug">
                            {lawyer.name}
                          </h2>
                          <p className="text-xs text-graphite-500 mt-0.5">
                            {lawyer.courtAffiliation}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xl font-serif font-bold text-graphite-900">
                          ₹{lawyer.fixedFee}
                        </div>
                        <div className="text-[11px] text-graphite-500">
                          {copy.advocateCard.fixedFeeLabel}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-graphite-700 mt-3 leading-relaxed">
                      {lawyer.bio}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-graphite-700">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          className="w-3.5 h-3.5 text-teal-700"
                          aria-hidden="true"
                        />
                        {lawyer.experienceYears}{" "}
                        {copy.advocateCard.experienceUnit}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin
                          className="w-3.5 h-3.5 text-teal-700"
                          aria-hidden="true"
                        />
                        {lawyer.city}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Languages
                          className="w-3.5 h-3.5 text-teal-700"
                          aria-hidden="true"
                        />
                        {lawyer.languages.join(", ")}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {lawyer.practiceAreas.map((slug) => {
                        const area = getPracticeAreaBySlug(slug);
                        return (
                          <span
                            key={slug}
                            className="text-[11px] font-medium px-2 py-0.5 bg-graphite-50 border border-graphite-200 text-graphite-900 rounded-sm"
                          >
                            {lang === "hi" ? area.titleHi : area.titleEn}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-graphite-200 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-sm border ${
                        lawyer.availability === "available"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : "bg-graphite-100 text-graphite-700 border-graphite-200"
                      }`}
                    >
                      {lawyer.availability === "available"
                        ? copy.advocateCard.available
                        : lawyer.availability === "in-call"
                          ? copy.advocateCard.inCall
                          : copy.advocateCard.offline}
                    </span>

                    <Link
                      href={`/book/${lawyer.id}?${bookParams.toString()}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
                    >
                      {copy.advocateCard.bookCta} (₹{lawyer.fixedFee})
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <nav
              aria-label="Advocate directory pagination"
              className="mt-8 pt-6 border-t border-graphite-200 flex flex-wrap items-center justify-between gap-4 min-h-[44px]"
            >
              <p className="text-xs text-graphite-600">
                {lang === "hi"
                  ? `पृष्ठ ${pagination.page} / ${pagination.totalPages} (${pagination.total} अधिवक्ता)`
                  : `Page ${pagination.page} of ${pagination.totalPages} (${pagination.total} verified advocates)`}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border border-graphite-300 rounded-sm text-graphite-900 hover:border-teal-600 disabled:opacity-40 transition-colors duration-150"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  {lang === "hi" ? "पिछला" : "Previous"}
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white border border-graphite-300 rounded-sm text-graphite-900 hover:border-teal-600 disabled:opacity-40 transition-colors duration-150"
                >
                  {lang === "hi" ? "अगला" : "Next"}
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default function LawyersPage() {
  return (
    <Suspense
      fallback={
        <div className="portal-container py-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <LawyerCardSkeleton key={n} />
          ))}
        </div>
      }
    >
      <LawyersContent />
    </Suspense>
  );
}
