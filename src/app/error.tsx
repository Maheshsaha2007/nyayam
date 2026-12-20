"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    void error;
  }, [error]);

  return (
    <div className="portal-container py-16">
      <div className="max-w-lg mx-auto portal-card error-accent-rule p-8 rounded-sm text-center space-y-4">
        <AlertTriangle className="w-8 h-8 text-status-error mx-auto" aria-hidden="true" />
        <p className="text-xs font-bold uppercase tracking-wider text-status-error">
          500 — Unexpected Error
        </p>
        <h1 className="font-serif text-2xl font-bold text-graphite-900">
          Something went wrong while loading this page.
        </h1>
        <p className="text-sm text-graphite-700">
          Please try again or return to the NyayShakti home page.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-graphite-100 border border-graphite-300 text-graphite-900 text-sm font-semibold rounded-sm transition-colors duration-150"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
