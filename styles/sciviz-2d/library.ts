// =====================================================================
//  SciViz 2D — library: reusable SVG pieces and one generic scene per type.
//  Runs in the browser (the adapter strips the types). Every piece returns SVG markup (a string).
//  Frame coordinates: 1080 x 1920. Safe zone (TikTok/Reels/Shorts cover the rest):
//  x 80–1000, y 160–1600. Titles sit on top, so art lives in y 600–1380 (1600 without a stat card).
//  Palette and grid size come from theme.ts (SCI), loaded before this script.
//  Determinism: sciRand(seed) is a seeded PRNG — no Math.random(), no clocks.
//  GSAP NOTE: every piece puts its id on a <g> WITHOUT a transform and the position on an inner <g>,
//  so GSAP's x/y/scale add to the position instead of replacing it.
// =====================================================================
const sciEsc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// one shared set of definitions: the glow filters, the measuring grid and the glass/accent gradients
const SCI_DEFS = `
  <filter id="sci-glow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b1" />
    <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b2" />
    <feMerge><feMergeNode in="b2" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
  <filter id="sci-glow-soft" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b" />
    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
  <pattern id="sci-grid" width="${SCI.gridSize}" height="${SCI.gridSize}" patternUnits="userSpaceOnUse">
    <path d="M${SCI.gridSize} 0H0V${SCI.gridSize}" fill="none" stroke="${SCI.grid}" stroke-width="1" />
  </pattern>
  <linearGradient id="sci-glass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#16243E" stop-opacity="0.94" />
    <stop offset="1" stop-color="#0A1220" stop-opacity="0.80" />
  </linearGradient>
  <linearGradient id="sci-accent" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${SCI.cyan}" /><stop offset="1" stop-color="${SCI.blue}" />
  </linearGradient>
`;
const svg = (body: string, defs = SCI_DEFS) => `<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
const sciGrid = (opacity = 1) => `<rect width="1080" height="1920" fill="url(#sci-grid)" opacity="${opacity}" />`;

// mulberry32: tiny, fast and repeatable; the same seed always draws the same flow
function sciRand(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

interface SciCardOptions { title?: string; accent?: string; content?: string; }
// glassmorphism panel: frosted fill, hairline border, glowing accent rail and corner ticks.
// `content` is drawn INSIDE the panel, in coordinates relative to its top-left corner.
function sciCard(id: string, x: number, y: number, w: number, h: number, o: SciCardOptions = {}): string {
  const c = o.accent || SCI.cyan;
  const title = o.title ? `<text x="36" y="66" fill="${SCI.ink}" font-size="34" font-weight="800" letter-spacing="3">${sciEsc(o.title)}</text>
    <path d="M36 82 H${Math.min(220, 36 + o.title.length * 22)}" stroke="${c}" stroke-width="3" filter="url(#sci-glow-soft)" />` : '';
  return `<g id="${id}"><g transform="translate(${x} ${y})">
    <rect x="0" y="0" width="${w}" height="${h}" rx="30" fill="url(#sci-glass)" stroke="${SCI.glassBorder}" stroke-width="2" />
    <rect x="0" y="0" width="${w}" height="4" rx="2" fill="url(#sci-accent)" filter="url(#sci-glow-soft)" />
    ${title}
    <g class="sci-card-content">${o.content || ''}</g>
    <path d="M30 ${h - 2} H96 M${w - 96} 2 H${w - 30}" stroke="${c}" stroke-width="3" opacity="0.45" />
  </g></g>`;
}

interface SciStreamOptions { count?: number; seed?: number; color?: string; bow?: number; radius?: number; }
// a deterministic particle flow along a quadratic curve: same seed -> same particles, forever.
// the dots carry class="sci-particle" so GSAP can stagger them on the timeline.
function sciParticleStream(id: string, x0: number, y0: number, x1: number, y1: number, o: SciStreamOptions = {}): string {
  const n = o.count ?? 14, rnd = sciRand(o.seed ?? 11), c = o.color ?? SCI.cyan, bow = o.bow ?? 0, r = o.radius ?? 8;
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const cx = (x0 + x1) / 2 - dy / len * bow, cy = (y0 + y1) / 2 + dx / len * bow;
  const d = `M${x0} ${y0} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1} ${y1}`;
  let dots = '';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, it = 1 - t;
    const px = it * it * x0 + 2 * it * t * cx + t * t * x1;
    const py = it * it * y0 + 2 * it * t * cy + t * t * y1;
    const rr = (r * (0.6 + 0.8 * rnd())).toFixed(1), op = (0.55 + 0.45 * rnd()).toFixed(2);
    dots += `<circle class="sci-particle" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${rr}" fill="${i % 4 === 0 ? SCI.violet : c}" opacity="${op}" />`;
  }
  return `<g id="${id}">
    <path d="${d}" fill="none" stroke="${c}" stroke-width="2" opacity="0.28" stroke-dasharray="8 14" />
    <path d="${d}" fill="none" stroke="${c}" stroke-width="16" opacity="0.08" filter="url(#sci-glow-soft)" />
    ${dots}
  </g>`;
}

interface SciCalloutOptions { color?: string; side?: 'left' | 'right'; width?: number; size?: number; }
// a leader line, a glowing dot and a label: points at whatever the narration is naming.
function sciCallout(id: string, x: number, y: number, text: string, o: SciCalloutOptions = {}): string {
  const c = o.color ?? SCI.amber, side = o.side ?? 'right', w = o.width ?? 300, size = o.size ?? 30, dir = side === 'right' ? 1 : -1;
  return `<g id="${id}"><g transform="translate(${x} ${y})">
    <circle r="10" fill="${c}" filter="url(#sci-glow)" />
    <path d="M0 0 H${dir * 56} L${dir * 78} -26 H${dir * w}" fill="none" stroke="${c}" stroke-width="3" opacity="0.8" />
    <text x="${dir * 82}" y="${-34}" text-anchor="${side === 'right' ? 'start' : 'end'}" fill="${SCI.ink}"
      font-size="${size}" font-weight="700">${sciEsc(text)}</text>
  </g></g>`;
}

function sciArrow(id: string, x1: number, y1: number, x2: number, y2: number, c: string, w = 12): string {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.4;
  return `<g id="${id}"><line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}"
      stroke="${c}" stroke-width="${w}" stroke-linecap="round" />
    <path d="M${x2} ${y2} L${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${c}" /></g>`;
}

// pops an element in (scale 0 -> 1 with a little bounce): the most common entrance
const sciPop = (tl: gsap.core.Timeline, sel: string, t: number, d = 0.45) => tl.fromTo(sel, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: d, ease: 'back.out(2)' }, t);

// generic scenes by type: { bg?, ink?, html(s), anim(tl, s, K, $) }.
const LIBRARY: Record<string, Visual> = {
  question: {
    html: () => svg(`${sciGrid()} ${sciCard('qCard', 170, 700, 740, 500, { title: 'PREGUNTA', content: `<text x="370" y="230" text-anchor="middle" fill="${SCI.cyan}" font-size="180" font-weight="900" filter="url(#sci-glow)">?</text>` })}`),
    anim: (tl, s, K, $) => sciPop(tl, $('#qCard'), s.t0 + 0.1),
  },
  object: {
    html: () => svg(`${sciGrid()} ${sciCard('oCard', 170, 700, 740, 500, { content: `<circle class="sci-object" cx="370" cy="200" r="130" fill="none" stroke="${SCI.cyan}" stroke-width="10" filter="url(#sci-glow)" /><circle cx="370" cy="200" r="70" fill="${SCI.blue}" opacity="0.45" />` })}`),
    anim: (tl, s, K, $) => { sciPop(tl, $('#oCard'), s.t0 + 0.1); tl.to($('.sci-object'), { rotation: 360, transformOrigin: '50% 50%', duration: s.t1 - s.t0, ease: 'none' }, s.t0); },
  },
  process: {
    html: () => svg(`${sciGrid()} ${sciCard('pCard', 150, 700, 780, 500, { title: 'PROCESO', content: `${sciParticleStream('pFlow', 70, 250, 710, 250, { count: 10, seed: 5, bow: 60 })}` })}`),
    anim: (tl, s, K, $) => { sciPop(tl, $('#pCard'), s.t0 + 0.1); tl.fromTo($('#pFlow .sci-particle'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, s.t0 + 0.2); },
  },
  comparison: {
    html: () => svg(`${sciGrid()} ${sciCard('cA', 130, 700, 380, 500, { accent: SCI.blue, title: 'A' })} ${sciCard('cB', 570, 700, 380, 500, { accent: SCI.violet, title: 'B' })}`),
    anim: (tl, s, K, $) => { sciPop(tl, $('#cA'), s.t0 + 0.1); sciPop(tl, $('#cB'), s.t0 + 0.25); },
  },
  stat: {
    html: () => svg(`${sciGrid()} <circle class="sci-ring" cx="540" cy="1000" r="250" fill="none" stroke="${SCI.cyan}" stroke-width="6" opacity="0.35" filter="url(#sci-glow-soft)" />`),
    anim: (tl, s, K, $) => tl.fromTo($('.sci-ring'), { scale: 0.5, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'back.out(2)' }, K('stat', s.t0 + 0.4)),
  },
  map: {
    html: () => svg(`${sciGrid()} ${sciCard('mCard', 150, 700, 780, 500, { title: 'MAPA', content: `${sciParticleStream('mFlow', 60, 330, 720, 120, { count: 12, seed: 9 })}${sciCallout('mCall', 380, 250, 'AQUÍ', { side: 'left', width: 220 })}` })}`),
    anim: (tl, s, K, $) => sciPop(tl, $('#mCard'), s.t0 + 0.1),
  },
  asset: {
    html: (s) => svg(`${sciGrid()} ${sciCard('aCard', 130, 660, 820, 600, { content: `<image href="assets/${sciEsc(s.asset || '')}" x="30" y="0" width="760" height="480" preserveAspectRatio="xMidYMid meet" />` })}`),
    anim: (tl, s, K, $) => sciPop(tl, $('#aCard'), s.t0 + 0.1),
  },
  closing: {
    html: () => svg(`${sciGrid()} ${sciCard('zCard', 170, 700, 740, 500, { content: `<circle class="sci-ring" cx="370" cy="200" r="120" fill="none" stroke="${SCI.cyan}" stroke-width="8" filter="url(#sci-glow)" />` })}`),
    anim: (tl, s, K, $) => { sciPop(tl, $('#zCard'), s.t0 + 0.1); tl.to($('.sci-ring'), { rotation: 90, transformOrigin: '50% 50%', duration: s.t1 - s.t0, ease: 'none' }, s.t0); },
  },
};

// each video's visuals-sci.ts fills this with defineVisuals({ sceneId: { bg, ink, html, anim }, ... })
const VISUALS: Record<string, Visual> = {};
function defineVisuals(v: Record<string, Visual>) { Object.assign(VISUALS, v); }
