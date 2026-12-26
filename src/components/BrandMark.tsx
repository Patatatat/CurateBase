import React from 'react';

interface BrandMarkProps {
  size?: number;
}

/**
 * Placeholder SVG emblem representing stacked reference cards on a research shelf.
 * Documented in docs/design-decisions.md; replaceable with an approved PlanVisual asset.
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
    <rect x="2" y="2" width="28" height="28" rx="7" fill="var(--accent, #1f4e79)" />
    <rect x="7.5" y="7.5" width="4.5" height="17" rx="1.4" fill="#ffffff" fillOpacity="0.95" />
    <rect x="13.8" y="9.5" width="4.5" height="15" rx="1.4" fill="#ffffff" fillOpacity="0.78" />
    <path
      d="M20.2 8.2L24.5 9.6L21.9 24.1L17.6 22.7L20.2 8.2Z"
      fill="#ffffff"
      fillOpacity="0.92"
    />
  </svg>
);
