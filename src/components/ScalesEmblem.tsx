import React from "react";

export function ScalesEmblem({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="18" cy="18" r="13.5" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1.5 2" />
      <path d="M18 7V27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 27H23.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M9.5 12H26.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M9.5 12L6.5 19.5C6.5 21.2 7.85 22.5 9.5 22.5C11.15 22.5 12.5 21.2 12.5 19.5L9.5 12Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M26.5 12L23.5 19.5C23.5 21.2 24.85 22.5 26.5 22.5C28.15 22.5 29.5 21.2 29.5 19.5L26.5 12Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="7" r="1.5" fill="#C8641A" />
    </svg>
  );
}
