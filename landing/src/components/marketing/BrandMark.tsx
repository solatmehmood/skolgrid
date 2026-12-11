import React from "react";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`sg-mark ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" role="img">
        <path
          d="M47 17 A21 21 0 1 0 47 47"
          fill="none"
          stroke="#F5F1E8"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path d="M32 29 V45" stroke="#C9A24B" strokeWidth="7" strokeLinecap="round" />
        <circle cx="32" cy="19.5" r="4.5" fill="#C9A24B" />
      </svg>
    </span>
  );
}
