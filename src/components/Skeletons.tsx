import React from "react";

function SkeletonBox({ className }: { className: string }) {
  return (
    <div
      className={`skeleton-shimmer rounded-sm bg-graphite-100 ${className}`}
      aria-hidden="true"
    />
  );
}

export function LawyerCardSkeleton() {
  return (
    <div className="portal-card institutional-rule rounded-sm p-6 flex flex-col justify-between min-h-[292px]">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <SkeletonBox className="w-14 h-14 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="flex gap-2">
                <SkeletonBox className="h-4 w-24" />
                <SkeletonBox className="h-4 w-20" />
              </div>
              <SkeletonBox className="h-5 w-3/4" />
              <SkeletonBox className="h-3.5 w-1/2" />
            </div>
          </div>
          <div className="space-y-1.5 shrink-0">
            <SkeletonBox className="h-6 w-14 ml-auto" />
            <SkeletonBox className="h-3 w-16" />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <SkeletonBox className="h-3.5 w-full" />
          <SkeletonBox className="h-3.5 w-5/6" />
        </div>
        <div className="mt-4 flex gap-3">
          <SkeletonBox className="h-3.5 w-20" />
          <SkeletonBox className="h-3.5 w-20" />
          <SkeletonBox className="h-3.5 w-28" />
        </div>
        <div className="mt-3 flex gap-1.5">
          <SkeletonBox className="h-5 w-24" />
          <SkeletonBox className="h-5 w-28" />
        </div>
      </div>
      <div className="mt-5 pt-4 border-t border-graphite-200 flex items-center justify-between gap-3">
        <SkeletonBox className="h-6 w-24" />
        <SkeletonBox className="h-9 w-40" />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="portal-container py-8 sm:py-10 space-y-8" aria-busy="true">
      <SkeletonBox className="h-4 w-40" />
      <div className="portal-card institutional-rule rounded-sm p-6 flex flex-col md:flex-row justify-between gap-6">
        <div className="space-y-3 flex-1">
          <SkeletonBox className="h-5 w-44" />
          <SkeletonBox className="h-8 w-64" />
          <SkeletonBox className="h-4 w-80 max-w-full" />
        </div>
        <SkeletonBox className="h-24 w-full md:w-64 shrink-0" />
      </div>
      <div className="portal-card rounded-sm p-6 space-y-4">
        <SkeletonBox className="h-6 w-72" />
        <SkeletonBox className="h-20 w-full" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonBox className="h-56 w-full" />
        <SkeletonBox className="h-56 w-full" />
        <SkeletonBox className="h-56 w-full" />
        <SkeletonBox className="h-56 w-full" />
      </div>
    </div>
  );
}

export function BookingSkeleton() {
  return (
    <div className="portal-container py-8 sm:py-10 space-y-6" aria-busy="true">
      <SkeletonBox className="h-4 w-48" />
      <SkeletonBox className="h-16 w-full" />
      <div className="space-y-2 border-b border-graphite-200 pb-5">
        <SkeletonBox className="h-4 w-36" />
        <SkeletonBox className="h-8 w-80 max-w-full" />
        <SkeletonBox className="h-4 w-64" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <SkeletonBox className="h-72 w-full" />
        </div>
        <div className="lg:col-span-5">
          <SkeletonBox className="h-80 w-full" />
        </div>
      </div>
    </div>
  );
}

export function CallRoomSkeleton() {
  return (
    <div className="portal-container py-8 sm:py-10 space-y-6" aria-busy="true">
      <SkeletonBox className="h-4 w-44" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <SkeletonBox className="h-96 w-full" />
        </div>
        <div className="lg:col-span-4 space-y-4">
          <SkeletonBox className="h-44 w-full" />
          <SkeletonBox className="h-44 w-full" />
        </div>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="portal-container py-8 sm:py-10 space-y-8" aria-busy="true">
      <SkeletonBox className="h-4 w-44" />
      <div className="portal-card institutional-rule rounded-sm p-6 flex flex-col md:flex-row justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <SkeletonBox className="h-4 w-32" />
          <SkeletonBox className="h-8 w-64" />
          <SkeletonBox className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex gap-2">
          <SkeletonBox className="h-9 w-24" />
          <SkeletonBox className="h-9 w-20" />
          <SkeletonBox className="h-9 w-20" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonBox className="h-64 w-full" />
        <SkeletonBox className="h-64 w-full" />
      </div>
    </div>
  );
}

export function ChatMessageSkeleton() {
  return (
    <div className="flex justify-start" aria-busy="true" aria-label="NYAY AI is thinking">
      <div className="max-w-xl w-full bg-white border border-graphite-200 rounded-sm p-4 space-y-2.5">
        <SkeletonBox className="h-3.5 w-32" />
        <SkeletonBox className="h-4 w-full" />
        <SkeletonBox className="h-4 w-5/6" />
        <SkeletonBox className="h-4 w-2/3" />
      </div>
    </div>
  );
}
