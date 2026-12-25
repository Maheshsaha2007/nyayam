"use client";

import React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`bg-graphite-50 border border-dashed border-graphite-300 rounded-sm text-center flex flex-col items-center justify-center ${
        compact ? "p-6 space-y-2" : "p-10 space-y-3"
      }`}
    >
      <div className="w-10 h-10 rounded-sm bg-white border border-graphite-200 flex items-center justify-center text-teal-700">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif font-bold text-base text-graphite-900">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-graphite-600 max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-1 inline-flex items-center px-4 py-2 bg-teal-900 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold rounded-sm transition-colors duration-150"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="mt-1 inline-flex items-center px-4 py-2 bg-teal-900 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold rounded-sm transition-colors duration-150"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
