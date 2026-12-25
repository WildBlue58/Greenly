import React from "react";

export type PlantGlyphName =
  | "water"
  | "light"
  | "temperature"
  | "humidity"
  | "fertilize"
  | "prune"
  | "repot"
  | "other"
  | "leaf"
  | "sparkle";

interface PlantGlyphProps {
  name: PlantGlyphName;
  className?: string;
  size?: number;
}

const glyphPaths: Record<PlantGlyphName, React.ReactNode> = {
  water: (
    <path d="M12 3.2c3.1 3.7 5.2 6.4 5.2 9a5.2 5.2 0 0 1-10.4 0c0-2.6 2.1-5.3 5.2-9Z" />
  ),
  light: (
    <>
      <circle cx="12" cy="12" r="3.8" />
      <path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6" />
    </>
  ),
  temperature: (
    <>
      <path d="M10.2 13.6V5.4a1.8 1.8 0 0 1 3.6 0v8.2a3.4 3.4 0 1 1-3.6 0Z" />
      <path d="M12 8.6v6.8" />
    </>
  ),
  humidity: (
    <>
      <path d="M12 3.2c3.1 3.7 5.2 6.4 5.2 9a5.2 5.2 0 0 1-10.4 0c0-2.6 2.1-5.3 5.2-9Z" />
      <path d="M8.8 14.6c1 .8 2.1.2 3.2-.4s2.2-1.1 3.2-.3" />
    </>
  ),
  fertilize: (
    <>
      <path d="M12 20v-7.2" />
      <path d="M12 13.2c-3.2 0-5.2-1.8-5.2-4.8 3 0 5.2 1.6 5.2 4.8Z" />
      <path d="M12 11.4c0-2.6 1.8-4.4 4.8-4.4 0 2.8-1.8 4.4-4.8 4.4Z" />
    </>
  ),
  prune: (
    <>
      <circle cx="6.4" cy="7" r="2.1" />
      <circle cx="6.4" cy="17" r="2.1" />
      <path d="M8.1 8.4 19 16.4M8.1 15.6 19 7.6" />
    </>
  ),
  repot: (
    <>
      <path d="M5 10h14l-1.6 9.2H6.6L5 10Z" />
      <path d="M4 10h16" />
      <path d="M12 10V4.2" />
      <path d="M12 7.4c-2.2 0-3.6-1.2-3.6-3.2 2.2 0 3.6 1.2 3.6 3.2Z" />
    </>
  ),
  other: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
      <path d="M8.5 8h7M8.5 12h7M8.5 16h4.5" />
    </>
  ),
  leaf: (
    <>
      <path d="M19.2 4.8C11 4.8 5 8.2 5 14.2c0 2.8 2.1 5 5 5 6 0 9.2-6 9.2-14.4Z" />
      <path d="M4.8 19.2c2.8-4.4 6.2-7.4 10.6-9.6" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3.5l1.6 4.9 4.9 1.6-4.9 1.6L12 16.5l-1.6-4.9L5.5 10l4.9-1.6L12 3.5Z" />
      <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </>
  ),
};

export const PlantGlyph: React.FC<PlantGlyphProps> = ({
  name,
  className = "",
  size = 20,
}) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {glyphPaths[name]}
  </svg>
);

export default PlantGlyph;
