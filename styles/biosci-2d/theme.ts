// =====================================================================
//  BioSci 2D — theme: visual DNA distilled from references/ (NOT copied: no screenshots are embedded).
//  Plain global script (no imports/exports): the adapter strips the types into project/theme.js and
//  loads it BEFORE library.ts, the video and engine.ts. theme.css mirrors the colors for the HTML titles.
//
//  From the references: peach #F4A07F / mint #BFE3DC / clinical blue #2E8FD3 / near-black HUD #0D0F13;
//  thick ink outlines #211D2E, radial-gradient volume, lavender shadow #6E5FA8, cream labels #FFF7E9.
//  Semantic color: green = normal/homeostasis, orange/red = alert/pathology, blue = signal/precision,
//  violet = molecular, gold = data/measurement.
// =====================================================================
const BIO = {
  peach: '#F4A07F', peachLight: '#FBD2BB', peachDeep: '#E98263',
  mint: '#BFE3DC', mintLight: '#E6F4F0', mintDeep: '#8FC9C0',
  blue: '#2E8FD3', blueDark: '#1E3A6D', blueDeep: '#1D5EA6',
  hud: '#0D0F13', hudPanel: '#171B23',
  paper: '#FFF7E9', white: '#FFFFFF',
  ink: '#211D2E', inkSoft: '#5B5568',
  normal: '#159A55', normalDark: '#0F7A42',
  alert: '#FF6B3D', alertDark: '#D84622',
  blood: '#D64038', bloodLight: '#F0705F',
  signal: '#2F6BDD', signalLight: '#63A6FF',
  molecular: '#7C6BD6', molecularLight: '#C9BEF6',
  gold: '#F2B62E', goldDeep: '#D98E1B',
  shadow: '#6E5FA8',
  fonts: {
    display: "'Space Grotesk', 'Arial Rounded MT Bold', 'Trebuchet MS', sans-serif",
    body: "'Inter', 'Segoe UI', Arial, sans-serif",
    mono: "'JetBrains Mono', Consolas, monospace",
  },
} as const;

const BIO_STROKE = { thin: 2, label: 4, shape: 7, hero: 9 } as const;
const BIO_RADIUS = { pill: 999, card: 34, cell: 46 } as const;

// every gradient, pattern and filter the style uses, in one place. engine.ts injects these into the scene's <defs>.
const BIO_DEFS = `
  <linearGradient id="bio-peach" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${BIO.peachLight}" /><stop offset="0.55" stop-color="${BIO.peach}" /><stop offset="1" stop-color="${BIO.peachDeep}" />
  </linearGradient>
  <linearGradient id="bio-mint" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${BIO.mintLight}" /><stop offset="0.6" stop-color="${BIO.mint}" /><stop offset="1" stop-color="${BIO.mintDeep}" />
  </linearGradient>
  <linearGradient id="bio-blue" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${BIO.signalLight}" /><stop offset="0.55" stop-color="${BIO.blue}" /><stop offset="1" stop-color="${BIO.blueDeep}" />
  </linearGradient>
  <linearGradient id="bio-hud" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1A1A20" /><stop offset="1" stop-color="${BIO.hud}" />
  </linearGradient>
  <radialGradient id="bio-vignette" cx="50%" cy="42%" r="74%">
    <stop offset="0.55" stop-color="#000000" stop-opacity="0" /><stop offset="1" stop-color="#101024" stop-opacity="0.32" />
  </radialGradient>
  <pattern id="bio-grid" width="60" height="60" patternUnits="userSpaceOnUse">
    <path d="M60 0H0V60" fill="none" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="1.5" />
  </pattern>
  <pattern id="bio-dots" width="46" height="46" patternUnits="userSpaceOnUse">
    <circle cx="5" cy="5" r="2" fill="#FFFFFF" fill-opacity="0.18" />
  </pattern>
  <radialGradient id="bio-cell" cx="34%" cy="26%" r="80%">
    <stop offset="0" stop-color="#FFFFFF" /><stop offset="0.5" stop-color="#FFF1EE" /><stop offset="1" stop-color="#F2B7A9" />
  </radialGradient>
  <radialGradient id="bio-nucleus" cx="34%" cy="28%" r="78%">
    <stop offset="0" stop-color="${BIO.molecularLight}" /><stop offset="1" stop-color="${BIO.molecular}" />
  </radialGradient>
  <linearGradient id="bio-blood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${BIO.bloodLight}" /><stop offset="1" stop-color="${BIO.blood}" />
  </linearGradient>
  <linearGradient id="bio-plasma" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#EAF6FA" /><stop offset="1" stop-color="#B9DCE8" />
  </linearGradient>
  <linearGradient id="bio-glass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#242833" stop-opacity="0.92" /><stop offset="1" stop-color="${BIO.hudPanel}" stop-opacity="0.82" />
  </linearGradient>
  <linearGradient id="bio-highlight" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.75" /><stop offset="1" stop-color="#FFFFFF" stop-opacity="0" />
  </linearGradient>
  <filter id="bio-glow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b1" />
    <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b2" />
    <feMerge><feMergeNode in="b2" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
  <filter id="bio-glow-soft" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b" />
    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
  <filter id="bio-shadow" x="-40%" y="-40%" width="180%" height="190%">
    <feDropShadow dx="0" dy="16" stdDeviation="12" flood-color="${BIO.shadow}" flood-opacity="0.38" />
  </filter>
`;
