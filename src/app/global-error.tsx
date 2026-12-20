"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F7F8FA] text-[#14181F] font-sans flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#DDE1E7] border-t-4 border-t-[#B42318] p-8 rounded-sm text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B42318]">
            500 — Application Error
          </p>
          <h1 className="text-2xl font-bold">NyayShakti encountered a problem</h1>
          <p className="text-sm text-[#343B47]">
            An unexpected error occurred. Please reload or try again.
          </p>
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2.5 bg-[#0F6E74] text-white text-sm font-semibold rounded-sm"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
