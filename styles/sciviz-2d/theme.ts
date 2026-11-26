// =====================================================================
//  SciViz 2D — theme tokens: the single source of truth for the lab look.
//  Plain global script (no imports/exports): the adapter strips the types into project/theme.js
//  and loads it BEFORE library.ts, the domains and each video's visuals-sci.ts.
//  theme.css mirrors these colors as CSS variables for the HTML layers (label, title, stat card).
//  Everything is CSS/SVG: no images, no fonts, no heavy assets to download.
// =====================================================================
const SCI = {
  bg: '#060A12',          // obsidian
  panel: '#0B1424',
  grid: 'rgba(120, 170, 255, 0.055)',
  gridStrong: 'rgba(120, 170, 255, 0.11)',
  ink: '#EAF2FF',
  inkSoft: '#9DB2D0',
  cyan: '#3EE6FF',
  blue: '#4C8DFF',
  violet: '#9B7BFF',
  green: '#3DDC97',
  amber: '#FFC857',
  red: '#FF5D73',
  glass: 'rgba(14, 25, 45, 0.72)',
  glassBorder: 'rgba(150, 195, 255, 0.22)',
  gridSize: 60,
} as const;
