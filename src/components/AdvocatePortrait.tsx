"use client";

import React, { useState } from "react";
import Image from "next/image";

interface AdvocatePortraitProps {
  lawyerId: string;
  name: string;
  photoUrl?: string;
  size?: "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  return name
    .replace(/^Adv\.\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

const SIZE_MAP = {
  sm: { px: 40, cls: "w-10 h-10 text-sm" },
  md: { px: 56, cls: "w-14 h-14 text-lg" },
  lg: { px: 72, cls: "w-[72px] h-[72px] text-xl" },
} as const;

export function AdvocatePortrait({
  lawyerId,
  name,
  photoUrl,
  size = "md",
}: AdvocatePortraitProps) {
  const [failed, setFailed] = useState(false);
  const { px, cls } = SIZE_MAP[size];
  const src = photoUrl || `/images/advocates/${lawyerId}.webp`;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`Portrait of ${name}`}
        className={`${cls} aspect-square shrink-0 bg-teal-900 text-teal-50 border border-teal-800 rounded-sm flex items-center justify-center font-serif font-bold select-none`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <div
      className={`${cls} aspect-square shrink-0 relative overflow-hidden rounded-sm border border-teal-800 bg-teal-900`}
    >
      <Image
        src={src}
        alt={`Verified portrait of ${name}`}
        width={px}
        height={px}
        loading="lazy"
        sizes={`${px}px`}
        onError={() => setFailed(true)}
        className="object-cover w-full h-full"
      />
    </div>
  );
}
