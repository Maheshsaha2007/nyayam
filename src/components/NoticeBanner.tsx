import React from "react";
import { AlertCircle } from "lucide-react";

export function NoticeBanner({
  title,
  body,
  className = "",
}: {
  title: string;
  body: string;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={`bg-white border border-graphite-200 border-l-4 border-l-status-warning rounded-sm px-4 py-3 flex items-start gap-3 ${className}`}
    >
      <AlertCircle className="w-4 h-4 text-status-warning shrink-0 mt-0.5" aria-hidden="true" />
      <p className="text-xs sm:text-sm text-graphite-900 leading-relaxed">
        <strong className="font-semibold">{title}: </strong>
        {body}
      </p>
    </div>
  );
}
