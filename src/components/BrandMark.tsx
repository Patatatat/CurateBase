import React from 'react';

interface BrandMarkProps {
  size?: number;
}

/**
 * CurateBase bookplate & ribbon-bookmark emblem matching the approved
 * Direction B (Warm Personal Research Notebook) visual direction selected on PlanVisual.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M7 2.5H25C25 4.8 27.2 7 29.5 7V25C27.2 25 25 27.2 25 29.5H7C7 27.2 4.8 25 2.5 25V7C4.8 7 7 4.8 7 2.5Z"
      fill="var(--surface, #fffdf8)"
      stroke="var(--accent, #2d6a58)"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 5H23.5C23.9 6.6 25.4 8.1 27 8.5V23.5C25.4 23.9 23.9 25.4 23.5 27H8.5C8.1 25.4 6.6 23.9 5 23.5V8.5C6.6 8.1 8.1 6.6 8.5 5Z"
      stroke="var(--border-strong, #c7b99f)"
      strokeWidth="1"
    />
    <path
      d="M11 8.5H21V23.2L16 19.3L11 23.2V8.5Z"
      fill="var(--accent, #2d6a58)"
    />
  </svg>
);
