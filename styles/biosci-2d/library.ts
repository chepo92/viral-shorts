// =====================================================================
//  BioSci 2D — library: procedural SVG primitives, pure TypeScript, no external images.
//  Frame 1080 x 1920. Safe zone x 80–1000, y 160–1600; art lives around y 600–1400.
//  Visual DNA (from references/, never embedded): rounded shapes, thick ink outlines (#211D2E),
//  radial-gradient volume, lavender drop shadow, cream pill labels with leader lines, dark HUD panels.
//  Determinism: bioRand(seed) (mulberry32) — no Math.random(), no clocks; everything is a function of t.
//  GSAP NOTE: put ids on a <g> WITHOUT a transform and the position on an inner <g>.
// =====================================================================
const bioEsc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n1 = (v: number) => v.toFixed(1);
function bioRand(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const bioSvg = (body: string, defs = BIO_DEFS) => `<svg viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;

// ---------------------------------------------------------------------
//  bioBackdrop: atmospheric ground — gradient, faint grid/dots, soft bokeh and vignette.
//  modes: 'peach' (cells), 'mint' (lab), 'blue' (clinical), 'hud' (dark data screen).
// ---------------------------------------------------------------------
type BioBackdropMode = 'peach' | 'mint' | 'blue' | 'hud';
function bioBackdrop(mode: BioBackdropMode = 'peach', seed = 4): string {
  const grad = mode === 'mint' ? 'bio-mint' : mode === 'blue' ? 'bio-blue' : mode === 'hud' ? 'bio-hud' : 'bio-peach';
  const rnd = bioRand(seed);
  let bokeh = '';
  for (let i = 0; i < 18; i++) {
    const x = rnd() * 1080, y = rnd() * 1920, r = 6 + rnd() * 26;
    bokeh += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="#FFFFFF" opacity="${(0.05 + rnd() * 0.1).toFixed(2)}" />`;
  }
  return `<g id="bio-backdrop">
    <rect width="1080" height="1920" fill="url(#${grad})" />
    <rect width="1080" height="1920" fill="url(#bio-dots)" />
    <rect width="1080" height="1920" fill="url(#bio-grid)" opacity="${mode === 'hud' ? 0.5 : 0.7}" />
    ${bokeh}
    <rect width="1080" height="1920" fill="url(#bio-vignette)" />
  </g>`;
}

// ---------------------------------------------------------------------
//  bioCard: data card / clinical record. 'paper' = cream with ink border (references);
//  'dark' = HUD glass panel with hairline border. `content` is relative to the card's top-left.
// ---------------------------------------------------------------------
interface BioCardOptions { title?: string; accent?: string; tone?: 'paper' | 'dark'; content?: string; spark?: boolean; }
function bioCard(id: string, x: number, y: number, w: number, h: number, o: BioCardOptions = {}): string {
  const dark = o.tone === 'dark', accent = o.accent ?? BIO.alert;
  const fill = dark ? 'url(#bio-glass)' : BIO.paper;
  const border = dark ? 'rgba(255,255,255,0.28)' : BIO.ink;
  const bw = dark ? BIO_STROKE.thin : BIO_STROKE.label;
  const title = o.title ? `<text x="34" y="62" fill="${dark ? BIO.white : BIO.ink}" font-size="34" font-weight="800"
      font-family="${BIO.fonts.display}" letter-spacing="1.5">${bioEsc(o.title)}</text>
    <rect x="34" y="76" width="${Math.min(260, 40 + o.title.length * 20)}" height="6" rx="3" fill="${accent}" />` : '';
  const spark = o.spark ? `<path d="M${w - 210} 78 l30 -14 l26 20 l28 -30 l26 22 l28 -16 l24 8" fill="none"
      stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" filter="url(#bio-glow-soft)" />` : '';
  return `<g id="${id}"><g transform="translate(${x} ${y})" filter="url(#bio-shadow)">
    <rect x="0" y="0" width="${w}" height="${h}" rx="${BIO_RADIUS.card}" fill="${fill}" stroke="${border}" stroke-width="${bw}" />
    <rect x="0" y="0" width="${w}" height="12" rx="6" fill="${accent}" />
    ${title}${spark}
    <g class="bio-card-content">${o.content || ''}</g>
    <path d="M36 20 Q26 20 26 34" fill="none" stroke="#FFFFFF" stroke-width="6" opacity="0.55" stroke-linecap="round" />
  </g></g>`;
}

// ---------------------------------------------------------------------
//  bioCallout: cream pill label + leader line + glowing dot pointing at a structure.
//  side 'right' puts the pill to the right of the dot, 'left' to the left.
// ---------------------------------------------------------------------
interface BioCalloutOptions { color?: string; side?: 'left' | 'right'; size?: number; width?: number; tone?: 'paper' | 'dark'; }
function bioCallout(id: string, x: number, y: number, text: string, o: BioCalloutOptions = {}): string {
  const color = o.color ?? BIO.alert, side = o.side ?? 'right', size = o.size ?? 30;
  const dark = o.tone === 'dark', dir = side === 'right' ? 1 : -1;
  const w = o.width ?? Math.max(170, Math.min(420, Math.round(text.length * size * 0.56 + 48)));
  const px = dir === 1 ? 74 : -(74 + w), pillTop = -118;
  return `<g id="${id}"><g transform="translate(${x} ${y})">
    <circle r="12" fill="${color}" filter="url(#bio-glow)" />
    <circle r="4" fill="#FFFFFF" />
    <path d="M0 0 L${n1(dir * 36)} -52 L${n1(dir * 74)} -52" fill="none" stroke="${dark ? BIO.white : BIO.ink}"
      stroke-width="${BIO_STROKE.label}" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="${n1(px)}" y="${pillTop}" width="${w}" height="64" rx="32"
      fill="${dark ? BIO.hudPanel : BIO.paper}" stroke="${dark ? 'rgba(255,255,255,0.4)' : BIO.ink}" stroke-width="${dark ? 2 : 4}" />
    <text x="${n1(px + w / 2)}" y="${pillTop + 44}" text-anchor="middle" fill="${dark ? BIO.white : BIO.ink}"
      font-size="${size}" font-weight="800" font-family="${BIO.fonts.display}">${bioEsc(text)}</text>
  </g></g>`;
}

// ---------------------------------------------------------------------
//  bioParticleFlow: deterministic ions/cells/blood along a quadratic trajectory.
//  count, seed, bow (curvature), color and radius are all parameters; dots carry class="bio-particle".
// ---------------------------------------------------------------------
interface BioParticleOptions { count?: number; seed?: number; color?: string; bow?: number; radius?: number; stroke?: string; }
function bioParticleFlow(id: string, x0: number, y0: number, x1: number, y1: number, o: BioParticleOptions = {}): string {
  const n = o.count ?? 14, rnd = bioRand(o.seed ?? 11), color = o.color ?? BIO.signal, bow = o.bow ?? 0;
  const r = o.radius ?? 9, stroke = o.stroke ?? BIO.ink;
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const cx = (x0 + x1) / 2 - dy / len * bow, cy = (y0 + y1) / 2 + dx / len * bow;
  const d = `M${n1(x0)} ${n1(y0)} Q${n1(cx)} ${n1(cy)} ${n1(x1)} ${n1(y1)}`;
  let dots = '';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, it = 1 - t;
    const px = it * it * x0 + 2 * it * t * cx + t * t * x1;
    const py = it * it * y0 + 2 * it * t * cy + t * t * y1;
    const rr = r * (0.65 + 0.7 * rnd());
    dots += `<circle class="bio-particle" cx="${n1(px)}" cy="${n1(py)}" r="${n1(rr)}" fill="${i % 5 === 0 ? BIO.molecular : color}"
      stroke="${stroke}" stroke-width="2" opacity="${(0.75 + 0.25 * rnd()).toFixed(2)}" />`;
  }
  return `<g id="${id}">
    <path d="${d}" fill="none" stroke="${color}" stroke-width="3" opacity="0.35" stroke-dasharray="10 14" />
    <path d="${d}" fill="none" stroke="${color}" stroke-width="18" opacity="0.1" filter="url(#bio-glow-soft)" />
    ${dots}
  </g>`;
}

// ---------------------------------------------------------------------
//  bioMembrane: phospholipid bilayer with protein channels and a concentration gradient.
//  channels: at 0..1 across the membrane; type 'channel' | 'pump' | 'carrier'.
//  Classes: bio-lipid, bio-channel, bio-ion.
// ---------------------------------------------------------------------
interface BioChannel { at: number; type: 'channel' | 'pump' | 'carrier'; label?: string; }
interface BioMembraneOptions { id: string; x: number; y: number; w: number; h: number; cols?: number; seed?: number; channels?: BioChannel[]; gradient?: string; }
function bioMembrane(o: BioMembraneOptions): string {
  const cols = o.cols ?? 15, rnd = bioRand(o.seed ?? 3), ch = o.channels ?? [];
  const top = o.y + o.h * 0.34, bot = o.y + o.h * 0.66, rad = Math.max(8, Math.min(16, o.w / (cols * 2.6)));
  const dy = bot - top - rad * 2, grad = o.gradient ?? BIO.signalLight;
  let lipids = '';
  for (let i = 0; i < cols; i++) {
    const px = o.x + (i + 0.5) * o.w / cols, wig = (rnd() - 0.5) * 8;
    lipids += `<g class="bio-lipid">
      <circle cx="${n1(px)}" cy="${n1(top)}" r="${n1(rad)}" fill="url(#bio-cell)" stroke="${BIO.ink}" stroke-width="3" />
      <path d="M${n1(px - rad * 0.45)} ${n1(top + rad)} q${n1(wig)} ${n1(dy / 2)} 0 ${n1(dy)}" fill="none" stroke="${BIO.gold}" stroke-width="5" stroke-linecap="round" />
      <path d="M${n1(px + rad * 0.45)} ${n1(top + rad)} q${n1(-wig)} ${n1(dy / 2)} 0 ${n1(dy)}" fill="none" stroke="${BIO.gold}" stroke-width="5" stroke-linecap="round" />
      <circle cx="${n1(px)}" cy="${n1(bot)}" r="${n1(rad)}" fill="url(#bio-cell)" stroke="${BIO.ink}" stroke-width="3" />
      <path d="M${n1(px - rad * 0.45)} ${n1(bot - rad)} q${n1(wig)} ${n1(-dy / 2)} 0 ${n1(-dy)}" fill="none" stroke="${BIO.gold}" stroke-width="5" stroke-linecap="round" />
      <path d="M${n1(px + rad * 0.45)} ${n1(bot - rad)} q${n1(-wig)} ${n1(-dy / 2)} 0 ${n1(-dy)}" fill="none" stroke="${BIO.gold}" stroke-width="5" stroke-linecap="round" />
    </g>`;
  }
  let channels = '';
  for (const c of ch) {
    const px = o.x + c.at * o.w;
    const color = c.type === 'pump' ? BIO.molecular : c.type === 'carrier' ? BIO.normal : BIO.signal;
    const body = c.type === 'channel'
      ? `<rect x="${n1(px - 22)}" y="${n1(top - rad - 8)}" width="44" height="${n1(bot - top + rad * 2 + 16)}" rx="18"
           fill="${color}" stroke="${BIO.ink}" stroke-width="5" />`
      : `<rect x="${n1(px - 36)}" y="${n1(top - rad - 8)}" width="72" height="${n1(bot - top + rad * 2 + 16)}" rx="24"
           fill="${BIO.paper}" stroke="${color}" stroke-width="6" />`;
    channels += `<g class="bio-channel" data-type="${c.type}">
      ${body}
      <circle class="bio-ion" cx="${n1(px)}" cy="${n1(top - rad - 46)}" r="10" fill="${color}" stroke="${BIO.ink}" stroke-width="3" filter="url(#bio-glow-soft)" />
      ${c.label ? `<text x="${n1(px)}" y="${n1(bot + rad + 36)}" text-anchor="middle" fill="${BIO.ink}" font-size="24"
        font-weight="800" font-family="${BIO.fonts.body}">${bioEsc(c.label)}</text>` : ''}
    </g>`;
  }
  return `<g id="${o.id}">
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h * 0.34}" rx="18" fill="${grad}" opacity="0.18" />
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="20" fill="rgba(255,247,233,0.28)" stroke="${BIO.ink}" stroke-width="3" />
    ${lipids}${channels}
  </g>`;
}

// ---------------------------------------------------------------------
//  bioSignalWave: mathematical physiological traces.
//  modes: 'sinus' (P-QRS-T), 'arrhythmia' (f waves + seeded irregular R-R),
//         'action' (action potential), 'hemo' (saturating preload/stroke-volume curve).
//  The visible trace carries class="bio-trace" for GSAP strokeDashoffset drawing.
// ---------------------------------------------------------------------
type BioSignalMode = 'sinus' | 'arrhythmia' | 'action' | 'hemo';
interface BioSignalOptions { id: string; x: number; y: number; w: number; h: number; mode?: BioSignalMode; bpm?: number; seed?: number; color?: string; grid?: boolean; label?: string; }
function bioSignalWave(o: BioSignalOptions): string {
  const mode = o.mode ?? 'sinus', color = o.color ?? BIO.normal, seed = o.seed ?? 7, rnd = bioRand(seed);
  const pts: Array<[number, number]> = [];
  let extra = '';
  const gauss = (u: number, s: number) => Math.exp(-0.5 * (u / s) * (u / s));

  if (mode === 'hemo') {
    const curve = (t: number) => 1 - Math.exp(-3.4 * t);
    for (let i = 0; i <= 140; i++) {
      const t = i / 140, v = curve(t);
      pts.push([o.x + t * o.w, o.y + o.h - (0.07 + v * 0.86) * o.h]);
    }
    for (let i = 0; i < 14; i++) {
      const t = 0.05 + 0.9 * rnd(), v = curve(t);
      extra += `<circle class="bio-dot" cx="${n1(o.x + t * o.w + (rnd() - 0.5) * 12)}"
        cy="${n1(o.y + o.h - (0.07 + v * 0.86) * o.h + (rnd() - 0.5) * o.h * 0.08)}" r="7"
        fill="${BIO.molecular}" stroke="${BIO.ink}" stroke-width="3" />`;
    }
    extra += `<path d="M${o.x} ${o.y + o.h} H${o.x + o.w} M${o.x} ${o.y} V${o.y + o.h}" fill="none"
      stroke="${BIO.ink}" stroke-width="3" opacity="0.35" />`;
  } else if (mode === 'action') {
    for (let i = 0; i <= 240; i++) {
      const p = i / 240;
      let v: number;
      if (p < 0.06) v = -0.25;
      else if (p < 0.12) v = -0.25 + (p - 0.06) / 0.06 * 1.35;
      else if (p < 0.45) v = 1.10 - (p - 0.12) / 0.33 * 0.18;
      else if (p < 0.58) v = 0.92 - (p - 0.45) / 0.13 * 1.20;
      else if (p < 0.68) v = -0.28 - (p - 0.58) / 0.10 * 0.10;
      else v = -0.38 + (p - 0.68) / 0.32 * 0.13;
      pts.push([o.x + p * o.w, o.y + o.h * 0.5 - v * o.h * 0.42]);
    }
    extra += `<text x="${n1(o.x + o.w - 12)}" y="${n1(o.y + o.h - 12)}" text-anchor="end" fill="${BIO.inkSoft}"
      font-size="22" font-family="${BIO.fonts.mono}">t</text>`;
  } else {
    const beat = 60 / (o.bpm ?? 72), starts: number[] = [];
    let t = 0.22;
    for (let i = 0; i < 5; i++) {
      starts.push(t);
      t += mode === 'arrhythmia' ? beat * (0.62 + 0.76 * rnd()) : beat;
    }
    const amps = starts.map(() => mode === 'arrhythmia' ? 0.78 + 0.38 * rnd() : 1);
    const total = t - 0.08, n = Math.max(360, Math.round(o.w * 0.85));
    for (let i = 0; i <= n; i++) {
      const tt = (i / n) * total;
      let v = 0.012 * Math.sin(tt * 23 + seed);
      if (mode === 'arrhythmia') v += 0.07 * Math.sin(tt * Math.PI * 2 * 6.7 + seed) * (0.7 + 0.3 * Math.sin(tt * 3.1));
      for (let k = 0; k < starts.length; k++) {
        const b = starts[k], a = amps[k];
        if (mode === 'sinus') v += 0.16 * gauss(tt - (b - 0.20), 0.038);
        v += -0.13 * gauss(tt - (b - 0.030), 0.010) * a;
        v += 1.00 * gauss(tt - b, 0.012) * a;
        v += -0.26 * gauss(tt - (b + 0.030), 0.013) * a;
        v += (mode === 'sinus' ? 0.30 : 0.17) * gauss(tt - (b + 0.26), 0.055);
      }
      pts.push([o.x + (tt / total) * o.w, Math.max(o.y + 6, Math.min(o.y + o.h - 6, o.y + o.h * 0.5 - v * o.h * 0.42))]);
    }
    extra += `<path d="M${o.x} ${n1(o.y + o.h * 0.5)} H${o.x + o.w}" stroke="${BIO.ink}" stroke-width="2" opacity="0.25" />`;
  }

  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${n1(p[0])} ${n1(p[1])}`).join(' ');
  return `<g id="${o.id}">
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="18" fill="rgba(255,247,233,0.9)" stroke="${BIO.ink}" stroke-width="4" />
    ${o.grid === false ? '' : `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="18" fill="url(#bio-grid)" opacity="0.45" />`}
    ${extra}
    <path d="${d}" fill="none" stroke="${color}" stroke-width="12" opacity="0.25" filter="url(#bio-glow)" />
    <path class="bio-trace" d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
    ${o.label ? `<text x="${n1(o.x + 18)}" y="${n1(o.y + 38)}" fill="${BIO.ink}" font-size="26" font-weight="800"
      font-family="${BIO.fonts.body}">${bioEsc(o.label)}</text>` : ''}
  </g>`;
}

// ---------------------------------------------------------------------
//  bioOrganChamber: 4-chamber pump with radial-gradient volume, glow, valves and flow vectors.
//  phase 'systole' opens semilunar valves and closes AV valves; 'diastole' is the reverse.
//  Groups: <id>-valves, <id>-flow; classes bio-chamber, bio-valve, bio-flow.
// ---------------------------------------------------------------------
interface BioOrganOptions { id: string; x: number; y: number; scale?: number; phase?: 'systole' | 'diastole'; label?: string; }
function bioArrow(id: string, x1: number, y1: number, x2: number, y2: number, c: string, w = 10): string {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.4;
  return `<g id="${id}"><line x1="${x1}" y1="${y1}" x2="${n1(x2 - Math.cos(a) * h * 0.6)}" y2="${n1(y2 - Math.sin(a) * h * 0.6)}"
    stroke="${BIO.ink}" stroke-width="${w + 5}" stroke-linecap="round" />
    <line x1="${x1}" y1="${y1}" x2="${n1(x2 - Math.cos(a) * h * 0.6)}" y2="${n1(y2 - Math.sin(a) * h * 0.6)}"
    stroke="${c}" stroke-width="${w}" stroke-linecap="round" filter="url(#bio-glow-soft)" />
    <path d="M${n1(x2)} ${n1(y2)} L${n1(x2 - Math.cos(a - 0.5) * h)} ${n1(y2 - Math.sin(a - 0.5) * h)}
      L${n1(x2 - Math.cos(a + 0.5) * h)} ${n1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${c}" stroke="${BIO.ink}" stroke-width="3" /></g>`;
}
function bioOrganChamber(o: BioOrganOptions): string {
  const s = o.scale ?? 1, systole = o.phase === 'systole';
  const avTilt = systole ? 70 : 0, slTilt = systole ? 0 : 70;
  const chamber = (x: number, y: number, w: number, h: number, c: string, label: string) => `<g class="bio-chamber">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="42" fill="${c}" stroke="${BIO.ink}" stroke-width="${BIO_STROKE.shape}" filter="url(#bio-shadow)" />
    <rect x="${x + 14}" y="${y + 14}" width="${w * 0.42}" height="${h * 0.5}" rx="30" fill="url(#bio-highlight)" opacity="0.5" />
    <text x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle" fill="${BIO.white}" font-size="40"
      font-weight="800" font-family="${BIO.fonts.display}">${label}</text>
  </g>`;
  const leaf = (name: string, x: number, y: number, tilt: number, c: string) => `<g id="${o.id}-${name}"
    transform="translate(${x} ${y}) rotate(${tilt})">
    <rect x="-34" y="-7" width="68" height="14" rx="7" fill="${c}" stroke="${BIO.ink}" stroke-width="4" /></g>`;
  return `<g id="${o.id}"><g transform="translate(${o.x} ${o.y}) scale(${s})">
    <rect x="-6" y="-6" width="432" height="486" rx="36" fill="${BIO.paper}" stroke="${BIO.ink}" stroke-width="5" />
    ${chamber(20, 40, 170, 165, BIO.signal, 'AD')}
    ${chamber(20, 245, 170, 190, BIO.signalLight, 'VD')}
    ${chamber(230, 40, 170, 165, BIO.blood, 'AI')}
    ${chamber(230, 245, 170, 190, BIO.alert, 'VI')}
    <path d="M210 40 V435" stroke="${BIO.ink}" stroke-width="4" stroke-dasharray="10 12" opacity="0.6" />
    <g class="bio-valve" id="${o.id}-valves">
      ${leaf('valve-tricuspid', 105, 226, avTilt, BIO.gold)}
      ${leaf('valve-mitral', 315, 226, avTilt, BIO.gold)}
      ${leaf('valve-pulmonary', 8, 20, slTilt, BIO.signal)}
      ${leaf('valve-aortic', 412, 20, slTilt, BIO.alert)}
    </g>
    <g class="bio-flow" id="${o.id}-flow">
      ${bioArrow(`${o.id}-in-ra`, 60, -30, 60, 40, BIO.signal)}
      ${bioArrow(`${o.id}-av-ra`, 105, 212, 105, 240, BIO.signal)}
      ${bioArrow(`${o.id}-out-rv`, 8, 310, 8, 6, BIO.signal)}
      ${bioArrow(`${o.id}-in-la`, 360, -30, 360, 40, BIO.alert)}
      ${bioArrow(`${o.id}-av-la`, 315, 212, 315, 240, BIO.alert)}
      ${bioArrow(`${o.id}-out-lv`, 412, 310, 412, 6, BIO.alert)}
    </g>
    ${o.label ? `<text x="210" y="464" text-anchor="middle" fill="${BIO.ink}" font-size="26" font-weight="800"
      font-family="${BIO.fonts.body}">${bioEsc(o.label)}</text>` : ''}
  </g></g>`;
}

// pops an element in (scale 0 -> 1 with a little bounce)
const bioPop = (tl: gsap.core.Timeline, sel: string, t: number, d = 0.45) => tl.fromTo(sel, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: d, ease: 'back.out(2)' }, t);

// generic scenes by type: { bg?, ink?, html(s), anim(tl, s, K, $) }
const LIBRARY: Record<string, Visual> = {
  question: {
    html: () => bioSvg(`${bioBackdrop('peach')} ${bioCard('qCard', 170, 700, 740, 500, { title: 'PREGUNTA', content: `<text x="370" y="260" text-anchor="middle" fill="${BIO.alert}" font-size="170" font-weight="800" font-family="${BIO.fonts.display}" stroke="${BIO.ink}" stroke-width="6" paint-order="stroke">?</text>` })}`),
    anim: (tl, s, K, $) => bioPop(tl, $('#qCard'), s.t0 + 0.1),
  },
  object: {
    html: () => bioSvg(`${bioBackdrop('mint')} ${bioCard('oCard', 170, 700, 740, 500, { content: `<circle cx="370" cy="250" r="130" fill="url(#bio-cell)" stroke="${BIO.ink}" stroke-width="7" filter="url(#bio-shadow)" /><circle cx="340" cy="220" r="52" fill="url(#bio-nucleus)" stroke="${BIO.ink}" stroke-width="5" />` })}`),
    anim: (tl, s, K, $) => bioPop(tl, $('#oCard'), s.t0 + 0.1),
  },
  process: {
    html: () => bioSvg(`${bioBackdrop('blue')} ${bioCard('pCard', 150, 700, 780, 500, { title: 'PROCESO', content: bioParticleFlow('pFlow', 70, 280, 710, 260, { count: 12, seed: 5, color: BIO.gold, bow: 60 }) })}`),
    anim: (tl, s, K, $) => { bioPop(tl, $('#pCard'), s.t0 + 0.1); tl.fromTo($('#pFlow .bio-particle'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, s.t0 + 0.2); },
  },
  comparison: {
    html: () => bioSvg(`${bioBackdrop('peach')} ${bioCard('cA', 130, 700, 380, 500, { accent: BIO.normal, title: 'NORMAL' })} ${bioCard('cB', 570, 700, 380, 500, { accent: BIO.alert, title: 'ALTERADO' })}`),
    anim: (tl, s, K, $) => { bioPop(tl, $('#cA'), s.t0 + 0.1); bioPop(tl, $('#cB'), s.t0 + 0.25); },
  },
  stat: {
    html: () => bioSvg(`${bioBackdrop('hud')} ${bioCard('sCard', 170, 700, 740, 500, { tone: 'dark', accent: BIO.alert, spark: true })}`),
    anim: (tl, s, K, $) => bioPop(tl, $('#sCard'), K('stat', s.t0 + 0.4)),
  },
  map: {
    html: () => bioSvg(`${bioBackdrop('mint')} ${bioCard('mCard', 150, 700, 780, 500, { title: 'MAPA', content: `${bioParticleFlow('mFlow', 60, 330, 720, 150, { count: 12, seed: 9 })}${bioCallout('mCall', 380, 260, 'AQUÍ', { side: 'left', width: 220 })}` })}`),
    anim: (tl, s, K, $) => bioPop(tl, $('#mCard'), s.t0 + 0.1),
  },
  asset: {
    html: (s) => bioSvg(`${bioBackdrop('hud')} ${bioCard('aCard', 130, 660, 820, 600, { tone: 'dark', content: `<image href="assets/${bioEsc(s.asset || '')}" x="30" y="0" width="760" height="480" preserveAspectRatio="xMidYMid meet" />` })}`),
    anim: (tl, s, K, $) => bioPop(tl, $('#aCard'), s.t0 + 0.1),
  },
  closing: {
    html: () => bioSvg(`${bioBackdrop('peach')} ${bioCard('zCard', 170, 700, 740, 500, { accent: BIO.normal, title: 'FIN', content: `<circle cx="370" cy="250" r="120" fill="url(#bio-nucleus)" stroke="${BIO.ink}" stroke-width="7" filter="url(#bio-glow)" />` })}`),
    anim: (tl, s, K, $) => bioPop(tl, $('#zCard'), s.t0 + 0.1),
  },
};

// each video's visuals.ts fills this with defineVisuals({ sceneId: { bg, ink, html, anim }, ... })
const VISUALS: Record<string, Visual> = {};
function defineVisuals(v: Record<string, Visual>) { Object.assign(VISUALS, v); }
