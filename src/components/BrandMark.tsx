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
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="8"
          fill="#FAF9F6"
          stroke="#0F5132"
          strokeWidth="1.5"
        />
        {/* كتاب مفتوح متصل بقوس عالمي */}
        <path
          d="M8.5 23.5V13.5C8.5 12.6716 9.17157 12 10 12H15.5C16.8807 12 18 13.1193 18 14.5V25C16.7 23.9 14.9 23.5 13 23.5H8.5Z"
          stroke="#0F5132"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M27.5 23.5V13.5C27.5 12.6716 26.8284 12 26 12H20.5C19.1193 12 18 13.1193 18 14.5V25C19.3 23.9 21.1 23.5 23 23.5H27.5Z"
          stroke="#0F5132"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* مسار عالمي ونقطة اتصال باللون الذهبي الهادئ */}
        <path
          d="M12.5 9.5C15.8 7.5 20.2 7.5 23.5 9.5"
          stroke="#B5892E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="18" cy="8.2" r="2.1" fill="#B5892E" />
      </svg>
      <span
        dir="ltr"
        className="font-display text-lg font-extrabold tracking-wide text-[#0F5132] whitespace-nowrap shrink-0"
      >
        MDTD
      </span>
    </span>
  );
};
