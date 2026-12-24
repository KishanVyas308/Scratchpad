import React from 'react';

interface ScratchpadLogoProps {
  className?: string;
  showWordmark?: boolean;
}

/**
 * Custom geometric Scratchpad monogram inspired by code brackets,
 * diagonal scratch marks, and an abstract stepped "S".
 */
export const ScratchpadLogo: React.FC<ScratchpadLogoProps> = ({
  className = 'h-7 w-7',
  showWordmark = false,
}) => {
  const mark = (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle notched frame */}
      <path
        d="M3 7V3H10M22 3H29V7M29 25V29H22M10 29H3V25"
        stroke="#363631"
        strokeWidth="1.75"
        strokeLinecap="square"
      />
      {/* Abstract stepped "S" built from two crisp terminal/scratch strokes */}
      <path
        d="M21 9.5H12.5L9.5 14.5H20.5"
        stroke="#f0eee6"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M11.5 17.5H22.5L19.5 22.5H11"
        stroke="#c8ff00"
        strokeWidth="2.4"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );

  if (!showWordmark) return mark;

  return (
    <span className="inline-flex items-center gap-2.5">
      {mark}
      <span className="font-display text-[15px] font-bold tracking-[0.06em] text-[#f0eee6]">
        SCRATCHPAD
      </span>
    </span>
  );
};
