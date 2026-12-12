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
} from "lucide-react";
import { PRACTICE_AREAS, getPracticeAreaBySlug } from "@/lib/practice-areas";
import type { Lawyer } from "@/lib/types";

function LawyersContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const fromChat = searchParams.get("fromChat") || "";

  const [category, setCategory] = useState(initialCategory);
  const [language, setLanguage] = useState("");
  const [search, setSearch] = useState("");
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (language) params.set("language", language);
    if (search.trim()) params.set("search", search.trim());

    fetch(`/api/lawyers?${params.toString()}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        setLawyers(data.lawyers || []);
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError("Unable to load verified advocates.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [category, language, search]);

  const activeArea = category ? getPracticeAreaBySlug(category) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-parchment-300 pb-6 mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-saffron-600 mb-1">
          Bar Council Verified Directory
        </p>
        <h1 className="font-serif text-3xl font-bold text-navy-900">
          {activeArea
            ? `Advocates for ${activeArea.titleEn}`
            : "Find a Verified Advocate"}
        </h1>
        <p className="text-sm text-ink-700 mt-2">
          One session = one fixed payment. Consult until your immediate legal
          query is resolved (up to 60 minutes fair-use).
        </p>
      </div>

      {/* Filters */}
      <div className="bg-parchment-50 border border-parchment-300 p-4 rounded-sm mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <label htmlFor="lawyer-search" className="sr-only">
            Search advocates
          </label>
          <Search
            className="w-4 h-4 text-ink-400 absolute left-3 top-3"
            aria-hidden="true"
          />
          <input
            id="lawyer-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, city, or Bar Council ID..."
            aria-label="Search advocates"
            className="w-full pl-9 pr-3 py-2 bg-white border border-parchment-400 rounded-sm text-sm"
          />
        </div>

        <div>
          <label htmlFor="lawyer-category" className="sr-only">
            Filter by practice area
          </label>
          <select
            id="lawyer-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by practice area"
            className="w-full px-3 py-2 bg-white border border-parchment-400 rounded-sm text-sm text-ink-900"
          >
          <option value="">All Practice Areas</option>
          {PRACTICE_AREAS.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.titleEn}
            </option>
          ))}
          </select>
        </div>

        <div>
          <label htmlFor="lawyer-language" className="sr-only">
            Filter by language
          </label>
          <select
            id="lawyer-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Filter by language"
            className="w-full px-3 py-2 bg-white border border-parchment-400 rounded-sm text-sm text-ink-900"
          >
            <option value="">All Languages</option>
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
            ].map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-maroon-50 border border-maroon-100 text-maroon-800 text-sm rounded-sm mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-52 bg-parchment-200 animate-pulse rounded-sm border border-parchment-300"
            />
          ))}
        </div>
      ) : lawyers.length === 0 ? (
        <div className="p-10 bg-parchment-50 border border-parchment-300 rounded-sm text-center space-y-3">
          <Scale className="w-8 h-8 text-ink-400 mx-auto" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-navy-900">
            No advocates match those filters
          </h2>
          <p className="text-sm text-ink-700">
            Try clearing the language or search filter to view all verified
            advocates.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setLanguage("");
              setSearch("");
            }}
            className="px-4 py-2 bg-navy-900 text-white text-sm font-semibold rounded-sm"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {lawyers.map((lawyer) => {
            const bookParams = new URLSearchParams();
            if (category) bookParams.set("category", category);
            if (fromChat) bookParams.set("fromChat", fromChat);

            return (
              <article
                key={lawyer.id}
                className="bg-parchment-50 border border-parchment-300 rounded-sm p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-saffron-700 mb-1">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Bar ID: {lawyer.barCouncilId}</span>
                      </div>
                      <h2 className="font-serif text-xl font-bold text-navy-900">
                        {lawyer.name}
                      </h2>
                      <p className="text-xs text-ink-500 mt-0.5">
                        {lawyer.courtAffiliation}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-serif font-bold text-navy-900">
                        ₹{lawyer.fixedFee}
                      </div>
                      <div className="text-[11px] text-ink-500">
                        Fixed Session Fee
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-ink-700 mt-3 leading-relaxed">
                    {lawyer.bio}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-700">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-navy-700" aria-hidden="true" />
                      {lawyer.experienceYears} yrs exp
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-navy-700" aria-hidden="true" />
                      {lawyer.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Languages className="w-3.5 h-3.5 text-navy-700" aria-hidden="true" />
                      {lawyer.languages.join(", ")}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {lawyer.practiceAreas.map((slug) => (
                      <span
                        key={slug}
                        className="text-[11px] px-2 py-0.5 bg-white border border-parchment-300 text-navy-900 rounded-sm"
                      >
                        {getPracticeAreaBySlug(slug).titleEn}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-parchment-200 flex items-center justify-between gap-3">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-sm ${
                      lawyer.availability === "available"
                        ? "bg-green-50 text-green-800 border border-green-200"
                        : "bg-parchment-200 text-ink-700 border border-parchment-300"
                    }`}
                  >
                    {lawyer.availability === "available"
                      ? "Available Now"
                      : "In Consultation"}
                  </span>

                  <Link
                    href={`/book/${lawyer.id}?${bookParams.toString()}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold rounded-sm transition-colors"
                  >
                    Book &amp; Pay ₹{lawyer.fixedFee}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function LawyersPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="h-64 bg-parchment-200 animate-pulse rounded-sm" />
        </div>
      }
    >
      <LawyersContent />
    </Suspense>
  );
}
