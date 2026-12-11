import React, { useId } from "react";

/**
 * School crest from design-preview (.crest-logo .crest-svg).
 * Uses the uploaded school logo when present, otherwise the Ilmchain shield.
 */
export function SchoolCrest({
  name,
  logoUrl,
  size = 34,
}: {
  name: string;
  logoUrl?: string;
  size?: number;
}) {
  const gradId = useId();
  const height = Math.round((size * 44) / 40);

  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl}
        alt={`${name} logo`}
        width={size}
        height={size}
        className="block shrink-0 rounded-[9px] object-contain"
      />
    );
  }

  return (
    <span className="grid shrink-0 place-items-center drop-shadow-[0_4px_8px_rgba(15,31,77,0.22)]">
      <svg
        width={size}
        height={height}
        viewBox="0 0 40 44"
        role="img"
        aria-label={`${name} crest`}
        className="block"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--crest-shield-top)" />
            <stop offset="1" stopColor="var(--crest-shield-bottom)" />
          </linearGradient>
        </defs>
        <path
          d="M20 1.5 L37.5 6.5 V20.5 C37.5 31.5 29.5 38.8 20 42.5 C10.5 38.8 2.5 31.5 2.5 20.5 V6.5 Z"
          fill={`url(#${gradId})`}
          stroke="var(--crest-gold)"
          strokeWidth="1.6"
        />
        <path
          d="M20 8.5 C23.2 12.4 25 14.6 25 17.4 a5 5 0 0 1 -10 0 C15 14.6 16.8 12.4 20 8.5 Z"
          fill="var(--crest-flame)"
        />
        <path
          d="M20 12.5 C21.4 14.3 22.2 15.6 22.2 17.1 a2.2 2.2 0 0 1 -4.4 0 C17.8 15.6 18.6 14.3 20 12.5 Z"
          fill="var(--crest-flame-core)"
        />
        <path d="M15.5 22.5 h9 l-1.6 3 h-5.8 Z" fill="var(--crest-gold)" />
        <path d="M18 25.5 h4 l-0.9 9 h-2.2 Z" fill="var(--crest-gold)" />
        <path
          d="M8.5 30.8 C14 28 26 28 31.5 30.8"
          fill="none"
          stroke="var(--crest-gold)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
