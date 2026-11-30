import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill="#0B5D3B" />
        <path
          d="M9.5 23.5V13.8C9.5 13 10.15 12.35 10.95 12.35H15.5C16.88 12.35 18 13.47 18 14.85V24.8C16.75 23.85 15 23.5 13.2 23.5H9.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M26.5 23.5V13.8C26.5 13 25.85 12.35 25.05 12.35H20.5C19.12 12.35 18 13.47 18 14.85V24.8C19.25 23.85 21 23.5 22.8 23.5H26.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="8.2" r="2.2" fill="#C88A1E" />
      </svg>
      <span
        dir="ltr"
        className="font-display text-lg font-extrabold tracking-wide text-[var(--color-brand)] whitespace-nowrap shrink-0"
      >
        MDTD
      </span>
    </span>
  );
};
