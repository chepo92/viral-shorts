// =====================================================================
//  8-bit — library: procedural pixel-art primitives in pure TypeScript. No images, no Math.random.
//  Canvas 1080 x 1920 on a 6 px grid (PIXEL.pixelSize). Safe zone x 80–1000, y 160–1600.
//  Every coordinate is snapped to the grid and every shape is axis-aligned: crispEdges everywhere.
//  Determinism: pixRand(seed) (mulberry32); a given seed always draws the same pixels.
//  GSAP NOTE: ids sit on a <g> WITHOUT a transform and the position on an inner <g>.
// =====================================================================
const pixEsc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pn = (v: number) => String(Math.round(v));
function pixRand(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const snap = (v: number) => Math.round(v / PIXEL.pixelSize) * PIXEL.pixelSize;
const pixSvg = (body: string, defs = PIX_DEFS) => `<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><defs>${defs}</defs>${body}</svg>`;

// ---------------------------------------------------------------------
//  retroBackdrop: dark arcade ground with grid, dithering and deterministic square stars.
//  modes: 'night' (cells/respiratory), 'purple' (liver), 'lab' (with a horizon and hatched floor).
// ---------------------------------------------------------------------
type RetroBackdropMode = 'night' | 'purple' | 'lab';
function retroBackdrop(mode: RetroBackdropMode = 'night', seed = 8): string {
  const rnd = pixRand(seed);
  const fill = mode === 'purple' ? 'url(#pix-purple)' : 'url(#pix-night)';
  let stars = '';
  for (let i = 0; i < 28; i++) {
    const x = snap(rnd() * 1080), y = snap(rnd() * 1920);
    stars += `<rect x="${x}" y="${y}" width="${PIXEL.pixelSize}" height="${PIXEL.pixelSize}"
      fill="${i % 6 === 0 ? PIX.gold : PIX.cream}" opacity="${(0.35 + 0.6 * rnd()).toFixed(2)}" />`;
  }
  const horizon = mode === 'lab' ? `<rect x="0" y="960" width="1080" height="${PIXEL.pixelSize}" fill="${PIX.gold}" opacity="0.65" />
    <rect x="0" y="960" width="1080" height="960" fill="url(#pix-hatch)" />` : '';
  return `<g id="pix-backdrop">
    <rect width="1080" height="1920" fill="${fill}" />
    <rect width="1080" height="1920" fill="url(#pix-grid)" />
    ${horizon}
    <rect width="1080" height="1920" fill="url(#pix-dither)" opacity="0.7" />
    ${stars}
  </g>`;
}

// ---------------------------------------------------------------------
//  retroDialogBox: RPG dialog / HUD panel — stepped pixel corners, double border, HARD shadow.
//  `content` is relative to the box's top-left corner.
// ---------------------------------------------------------------------
interface RetroDialogOptions { title?: string; content?: string; accent?: string; tone?: 'dark' | 'purple'; }
function retroDialogBox(id: string, x: number, y: number, w: number, h: number, o: RetroDialogOptions = {}): string {
  const b = PIXEL.border, fill = o.tone === 'purple' ? PIX.purple : PIX.deep, border = o.accent ?? PIX.cream;
  const title = o.title ? `<rect x="${2 * b}" y="${2 * b}" width="${Math.min(w - 4 * b, o.title.length * 22 + 32)}" height="54" fill="${PIX.ink}" />
    <text x="${3 * b}" y="${2 * b + 38}" fill="${o.accent ?? PIX.gold}" font-size="26"
      font-family="${PIX.fonts.display}">${pixEsc(o.title)}</text>` : '';
  return `<g id="${id}"><g transform="translate(${x} ${y})">
    <rect x="${b}" y="0" width="${w - 2 * b}" height="${h}" fill="${PIX.ink}" filter="url(#pix-hard-shadow)" />
    <rect x="0" y="${b}" width="${w}" height="${h - 2 * b}" fill="${PIX.ink}" filter="url(#pix-hard-shadow)" />
    <rect x="${b}" y="${b}" width="${w - 2 * b}" height="${h - 2 * b}" fill="${fill}" />
    <rect x="${2 * b}" y="${2 * b}" width="${w - 4 * b}" height="${h - 4 * b}" fill="none" stroke="${border}" stroke-width="4" />
    ${title}
    <g class="pix-content">${o.content || ''}</g>
  </g></g>`;
}

// ---------------------------------------------------------------------
//  retroStatBar: segmented game bar (HP / ATP / SpO2 / pH / FC). Color follows state:
//  normal >= 60 green, warn >= 30 gold, critical < 30 red.
// ---------------------------------------------------------------------
interface RetroStatOptions { state?: 'normal' | 'warn' | 'critical'; segments?: number; }
function retroStatBar(id: string, x: number, y: number, w: number, label: string, value: number, o: RetroStatOptions = {}): string {
  const p = PIXEL.pixelSize, seg = o.segments ?? 10, gap = p, bw = Math.round((w - (seg - 1) * gap) / seg);
  const st = o.state ?? (value >= 60 ? 'normal' : value >= 30 ? 'warn' : 'critical');
  const c = st === 'normal' ? PIX.green : st === 'warn' ? PIX.gold : PIX.red;
  let bars = '';
  for (let i = 0; i < seg; i++) {
    const on = i < Math.round(value / 100 * seg);
    bars += `<rect x="${i * (bw + gap)}" y="0" width="${bw}" height="${p * 4}"
      fill="${on ? c : PIX.ink}" stroke="${on ? PIX.ink : PIX.gray}" stroke-width="3" />`;
  }
  return `<g id="${id}"><g transform="translate(${snap(x)} ${snap(y)})">
    <text x="0" y="30" fill="${PIX.cream}" font-size="28" font-family="${PIX.fonts.display}">${pixEsc(label)}</text>
    <text x="${w}" y="30" text-anchor="end" fill="${c}" font-size="30" font-family="${PIX.fonts.mono}">${Math.round(value)}%</text>
    <g transform="translate(0 44)">${bars}</g>
  </g></g>`;
}

// ---------------------------------------------------------------------
//  retroSpriteMatrix: the sprite engine. Each character in each row becomes one grid-aligned
//  <rect> with the color from `palette`. '.' and ' ' are transparent. A few bytes draw a cell,
//  a virus, a mitochondrion, a neuron or a heart — with no external asset at all.
// ---------------------------------------------------------------------
interface RetroSpriteOptions { pixel?: number; palette: Record<string, string>; }
function retroSpriteMatrix(id: string, x: number, y: number, rows: string[], o: RetroSpriteOptions): string {
  const p = o.pixel ?? PIXEL.pixelSize;
  let rects = '';
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      const ch = row[rx], c = o.palette[ch];
      if (!c || ch === '.' || ch === ' ') continue;
      rects += `<rect class="pix-pixel" x="${rx * p}" y="${ry * p}" width="${p}" height="${p}" fill="${c}" />`;
    }
  });
  return `<g id="${id}"><g transform="translate(${snap(x)} ${snap(y)})">${rects}</g></g>`;
}

// ---------------------------------------------------------------------
//  retroPixelFlow: deterministic square ions/electrons/blood cells moving in discrete grid steps.
// ---------------------------------------------------------------------
interface RetroFlowOptions { count?: number; seed?: number; color?: string; size?: number; jitter?: number; }
function retroPixelFlow(id: string, x0: number, y0: number, x1: number, y1: number, o: RetroFlowOptions = {}): string {
  const p = PIXEL.pixelSize, n = o.count ?? 12, rnd = pixRand(o.seed ?? 7), c = o.color ?? PIX.cyan;
  const size = o.size ?? p * 2;
  let dots = '';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = snap(x0 + (x1 - x0) * t);
    const y = snap(y0 + (y1 - y0) * t + (rnd() - 0.5) * (o.jitter ?? 18));
    dots += `<rect class="pix-dot" x="${x}" y="${y}" width="${size}" height="${size}"
      fill="${i % 5 === 0 ? PIX.gold : c}" stroke="${PIX.ink}" stroke-width="2" />`;
  }
  return `<g id="${id}">${dots}</g>`;
}

// ---------------------------------------------------------------------
//  retroOscilloscope: monitor with a STAIRCASE trace (only horizontal and vertical segments),
//  drawn on a retro grid. modes: 'ecg' | 'sine' | 'action' | 'flat'.
// ---------------------------------------------------------------------
type RetroScopeMode = 'ecg' | 'sine' | 'action' | 'flat';
interface RetroScopeOptions { mode?: RetroScopeMode; seed?: number; color?: string; label?: string; }
function retroOscilloscope(id: string, x: number, y: number, w: number, h: number, o: RetroScopeOptions = {}): string {
  const p = PIXEL.pixelSize, mode = o.mode ?? 'ecg', color = o.color ?? PIX.cyan, seed = o.seed ?? 5;
  const rnd = pixRand(seed), steps = Math.floor(w / p), beats = 5;
  const gauss = (u: number, s: number) => Math.exp(-0.5 * (u / s) * (u / s));
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let v = 0;
    if (mode === 'sine') v = 0.7 * Math.sin(t * Math.PI * 2 * 3);
    else if (mode === 'action') {
      if (t < 0.06) v = -0.25;
      else if (t < 0.12) v = -0.25 + (t - 0.06) / 0.06 * 1.35;
      else if (t < 0.45) v = 1.10 - (t - 0.12) / 0.33 * 0.18;
      else if (t < 0.58) v = 0.92 - (t - 0.45) / 0.13 * 1.2;
      else if (t < 0.68) v = -0.28 - (t - 0.58) / 0.10 * 0.10;
      else v = -0.38 + (t - 0.68) / 0.32 * 0.13;
    } else if (mode === 'ecg') {
      const phase = (t * beats) % 1;
      v = 0.13 * gauss(phase - 0.24, 0.04) - 0.12 * gauss(phase - 0.46, 0.012)
        + gauss(phase - 0.5, 0.012) - 0.24 * gauss(phase - 0.54, 0.015)
        + 0.26 * gauss(phase - 0.7, 0.06) + (rnd() - 0.5) * 0.01;
    }
    const xx = x + i * p, yy = snap(y + h * 0.5 - v * h * 0.4);
    d += i === 0 ? `M${xx} ${yy}` : ` H${xx} V${yy}`;
  }
  return `<g id="${id}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PIX.deep}" stroke="${PIX.violet}" stroke-width="6" filter="url(#pix-hard-shadow)" />
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#pix-grid)" />
    <path class="pix-trace" d="${d}" fill="none" stroke="${color}" stroke-width="5" />
    ${o.label ? `<rect x="${x + 6}" y="${y + 6}" width="${Math.min(w - 12, o.label.length * 18 + 24)}" height="36" fill="${PIX.ink}" />
      <text x="${x + 16}" y="${y + 32}" fill="${PIX.cream}" font-size="22" font-family="${PIX.fonts.mono}">${pixEsc(o.label)}</text>` : ''}
  </g>`;
}

// ---------------------------------------------------------------------
//  retroCallout: console label with a stepped pixel pointer and a hard-shadow box.
// ---------------------------------------------------------------------
interface RetroCalloutOptions { color?: string; side?: 'left' | 'right'; size?: number; width?: number; }
function retroCallout(id: string, x: number, y: number, text: string, o: RetroCalloutOptions = {}): string {
  const p = PIXEL.pixelSize, dir = o.side === 'left' ? -1 : 1, c = o.color ?? PIX.gold;
  const size = o.size ?? 24, w = o.width ?? Math.max(190, Math.round(text.length * size * 0.95 + 34));
  const bx = dir === 1 ? 6 * p : -(6 * p + w);
  const by = -4 * p - 48;
  return `<g id="${id}"><g transform="translate(${snap(x)} ${snap(y)})">
    <rect x="-6" y="-6" width="12" height="12" fill="${c}" stroke="${PIX.ink}" stroke-width="3" />
    <path d="M0 0 H${dir * 3 * p} V${-4 * p} H${dir * 6 * p}" fill="none" stroke="${c}" stroke-width="4" />
    <rect x="${bx}" y="${by}" width="${w}" height="48" fill="${PIX.ink}" stroke="${c}" stroke-width="4" filter="url(#pix-hard-shadow)" />
    <text x="${bx + 12}" y="${by + 34}" fill="${PIX.cream}" font-size="${size}" font-family="${PIX.fonts.body}">${pixEsc(text)}</text>
  </g></g>`;
}

// pops an element in with a step-like bounce, keeping integer positions
const pixPop = (tl: gsap.core.Timeline, sel: string, t: number, d = 0.4) => tl.fromTo(sel, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: d, ease: 'steps(4)' }, t);

// generic scenes by type: { bg?, ink?, html(s), anim(tl, s, K, $) }
const LIBRARY: Record<string, Visual> = {
  question: {
    html: () => pixSvg(`${retroBackdrop('night')} ${retroDialogBox('qBox', 170, 700, 740, 500, { title: 'PREGUNTA', content: `<text x="370" y="280" text-anchor="middle" fill="${PIX.gold}" font-size="180" font-family="${PIX.fonts.display}">?</text>` })}`),
    anim: (tl, s, K, $) => pixPop(tl, $('#qBox'), s.t0 + 0.1),
  },
  object: {
    html: () => pixSvg(`${retroBackdrop('lab')} ${retroDialogBox('oBox', 170, 700, 740, 500, { content: `<rect x="286" y="160" width="168" height="168" fill="${PIX.magenta}" stroke="${PIX.ink}" stroke-width="6" /><rect x="316" y="190" width="108" height="108" fill="${PIX.blue}" stroke="${PIX.ink}" stroke-width="6" />` })}`),
    anim: (tl, s, K, $) => pixPop(tl, $('#oBox'), s.t0 + 0.1),
  },
  process: {
    html: () => pixSvg(`${retroBackdrop('purple')} ${retroDialogBox('pBox', 150, 700, 780, 500, { title: 'PROCESO', content: retroPixelFlow('pFlow', 70, 280, 710, 260, { count: 12, seed: 5, color: PIX.cyan }) })}`),
    anim: (tl, s, K, $) => { pixPop(tl, $('#pBox'), s.t0 + 0.1); tl.fromTo($('#pFlow .pix-dot'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, s.t0 + 0.2); },
  },
  comparison: {
    html: () => pixSvg(`${retroBackdrop('night')} ${retroDialogBox('cA', 130, 700, 380, 500, { accent: PIX.green, title: 'A' })} ${retroDialogBox('cB', 570, 700, 380, 500, { accent: PIX.red, title: 'B' })}`),
    anim: (tl, s, K, $) => { pixPop(tl, $('#cA'), s.t0 + 0.1); pixPop(tl, $('#cB'), s.t0 + 0.25); },
  },
  stat: {
    html: () => pixSvg(`${retroBackdrop('night')} ${retroDialogBox('sBox', 170, 700, 740, 500, { accent: PIX.gold, title: 'DATO' })}`),
    anim: (tl, s, K, $) => pixPop(tl, $('#sBox'), K('stat', s.t0 + 0.4)),
  },
  map: {
    html: () => pixSvg(`${retroBackdrop('lab')} ${retroDialogBox('mBox', 150, 700, 780, 500, { title: 'MAPA', content: retroCallout('mCall', 380, 300, 'AQUÍ', { side: 'left' }) })}`),
    anim: (tl, s, K, $) => pixPop(tl, $('#mBox'), s.t0 + 0.1),
  },
  asset: {
    html: (s) => pixSvg(`${retroBackdrop('night')} ${retroDialogBox('aBox', 130, 660, 820, 600, { content: `<image href="assets/${pixEsc(s.asset || '')}" x="30" y="30" width="760" height="480" style="image-rendering:pixelated" />` })}`),
    anim: (tl, s, K, $) => pixPop(tl, $('#aBox'), s.t0 + 0.1),
  },
  closing: {
    html: () => pixSvg(`${retroBackdrop('night')} ${retroDialogBox('zBox', 170, 700, 740, 500, { accent: PIX.gold, title: 'FIN', content: `<rect x="316" y="200" width="108" height="108" fill="${PIX.gold}" stroke="${PIX.ink}" stroke-width="6" />` })}`),
    anim: (tl, s, K, $) => pixPop(tl, $('#zBox'), s.t0 + 0.1),
  },
};

// each video's visuals.ts fills this with defineVisuals({ sceneId: { bg, ink, html, anim }, ... })
const VISUALS: Record<string, Visual> = {};
function defineVisuals(v: Record<string, Visual>) { Object.assign(VISUALS, v); }
