// =====================================================================
//  8-bit — theme: visual DNA distilled from styles/8bit/references/ (the screenshots are NEVER embedded).
//  Plain global script (no imports/exports): the adapter strips the types into project/theme.js and
//  loads it BEFORE library.ts, the video and engine.ts. theme.css mirrors the colors for HTML titles.
//
//  From the references: deep navy #121A42 / #1E2A63 nights, magenta cells #D64F9B, gold ATP/keywords
//  #FFC23C, cyan oxygen #3FD8E8, red damage #D8433B, cream console text #FFF3D6, hard pixel shadows #080B1C.
//  Everything is drawn on a 6 px grid with crisp edges: no blur, no smooth gradients, no images.
// =====================================================================
const PIX = {
  night: '#121A42', navy: '#1E2A63', deep: '#0E1638',
  purple: '#3A1D54', violet: '#5B2E86',
  magenta: '#D64F9B', pink: '#F07AB8',
  red: '#D8433B', coral: '#FF7A45',
  gold: '#FFC23C', cream: '#FFF3D6', white: '#FFFFFF',
  cyan: '#3FD8E8', blue: '#2E3A8C',
  green: '#4FCB7A', bone: '#F2D6A2',
  ink: '#080B1C', gray: '#8E9BB8',
  fonts: {
    display: "'Press Start 2P', 'Courier New', monospace",
    body: "'VT323', 'Courier New', monospace",
    mono: "'JetBrains Mono', 'Courier New', monospace",
  },
} as const;

const PIXEL = { pixelSize: 6, grid: 60, border: 6 } as const;

// SVG defs: hard-stop (stepped) gradients, arcade grid, dithering, hatching and a hard drop shadow.
const PIX_DEFS = `
  <linearGradient id="pix-night" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${PIX.deep}" /><stop offset="0.5" stop-color="${PIX.deep}" />
    <stop offset="0.5" stop-color="${PIX.night}" /><stop offset="0.8" stop-color="${PIX.night}" />
    <stop offset="0.8" stop-color="${PIX.navy}" /><stop offset="1" stop-color="${PIX.navy}" />
  </linearGradient>
  <linearGradient id="pix-purple" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${PIX.purple}" /><stop offset="0.5" stop-color="${PIX.purple}" />
    <stop offset="0.5" stop-color="${PIX.violet}" /><stop offset="1" stop-color="${PIX.violet}" />
  </linearGradient>
  <pattern id="pix-grid" width="${PIXEL.grid}" height="${PIXEL.grid}" patternUnits="userSpaceOnUse">
    <path d="M${PIXEL.grid} 0H0V${PIXEL.grid}" fill="none" stroke="${PIX.cream}" stroke-opacity="0.10" stroke-width="2" />
  </pattern>
  <pattern id="pix-dither" width="12" height="12" patternUnits="userSpaceOnUse">
    <rect x="0" y="0" width="6" height="6" fill="${PIX.cream}" fill-opacity="0.07" />
    <rect x="6" y="6" width="6" height="6" fill="${PIX.cream}" fill-opacity="0.07" />
  </pattern>
  <pattern id="pix-hatch" width="24" height="24" patternUnits="userSpaceOnUse">
    <path d="M0 18 H6 V12 H12 V6 H18 V0 H24" fill="none" stroke="${PIX.cyan}" stroke-opacity="0.10" stroke-width="2" />
  </pattern>
  <filter id="pix-hard-shadow" x="-30%" y="-30%" width="170%" height="180%">
    <feDropShadow dx="12" dy="12" stdDeviation="0" flood-color="${PIX.ink}" flood-opacity="0.65" />
  </filter>
`;
