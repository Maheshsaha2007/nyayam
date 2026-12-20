import React from "react";
import Link from "next/link";
import { Scale, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="portal-container py-16">
      <div className="max-w-lg mx-auto portal-card institutional-rule p-8 rounded-sm text-center space-y-4">
        <Scale className="w-8 h-8 text-teal-700 mx-auto" aria-hidden="true" />
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
          404 — Page Not Found
        </p>
        <h1 className="font-serif text-2xl font-bold text-graphite-900">
          This page could not be located on NyayShakti.
        </h1>
        <p className="text-sm text-graphite-700">
          Use the links below to browse verified advocates, ask NYAY AI, or return home.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            Return Home
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/lawyers"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-graphite-100 border border-graphite-300 text-graphite-900 text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            Find an Advocate
          </Link>
        </div>
      </div>
    </div>
  );
}
