import React from "react";

export default function RootLoading() {
  return (
    <div className="portal-container py-10 space-y-4" aria-busy="true">
      <div className="h-8 w-64 bg-graphite-100 border border-graphite-200 rounded-sm" />
      <div className="h-44 bg-graphite-100 border border-graphite-200 rounded-sm" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-36 bg-graphite-100 border border-graphite-200 rounded-sm" />
        <div className="h-36 bg-graphite-100 border border-graphite-200 rounded-sm" />
      </div>
    </div>
  );
}
