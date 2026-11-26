// =====================================================================
//  SciViz 2D — domains/bio: reusable parametric SVG generators for biology & physiology.
//  Plain global script: the adapter strips the types into project/domains/bio.js and loads it after library.js.
//  Every generator returns SVG markup, draws only inside its own box, and is DETERMINISTIC:
//  the same parameters (including seed) always produce the same paths (no Math.random, no clocks).
//  Put the result inside svg(...) and animate its inner classes with GSAP on the shared timeline.
// =====================================================================

// mulberry32: a tiny seeded PRNG shared by all three generators
function bioRand(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const bioEsc = (s: unknown) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bioG = (u: number, s: number) => Math.exp(-0.5 * (u / s) * (u / s));   // gaussian bump
const f1 = (n: number) => n.toFixed(1);

// ---------------------------------------------------------------------
//  bioWaveform: mathematical ECG traces and physiological curves.
//  'sinus'  = sinus rhythm: P, QRS and T at a steady R-R interval.
//  'afib'   = atrial fibrillation: no P wave, fine f waves and a seeded, irregular R-R interval.
//  'frank-starling' = preload (x) vs stroke volume (y): a saturating curve with seeded sample points.
//  The visible path has class="bio-trace" so GSAP can draw it with strokeDashoffset.
// ---------------------------------------------------------------------
type BioWaveMode = 'sinus' | 'afib' | 'frank-starling';
interface BioWaveOptions {
  id: string; x: number; y: number; w: number; h: number;
  mode?: BioWaveMode;
  bpm?: number;       // heart rate, sinus only (default 72)
  seed?: number;      // fixes the irregular R-R, amplitudes and sample scatter
  color?: string;
  grid?: boolean;
  label?: string;
}
function bioWaveform(o: BioWaveOptions): string {
  const mode = o.mode ?? 'sinus', color = o.color ?? SCI.cyan, seed = o.seed ?? 7, rnd = bioRand(seed);
  const pts: Array<[number, number]> = [];
  let extra = '';

  if (mode === 'frank-starling') {
    const curve = (t: number) => 1 - Math.exp(-3.4 * t);              // rises, then plateaus
    for (let i = 0; i <= 140; i++) {
      const t = i / 140, v = curve(t);
      pts.push([o.x + t * o.w, o.y + o.h - (0.07 + v * 0.86) * o.h]);
    }
    for (let i = 0; i < 16; i++) {
      const t = 0.05 + 0.9 * rnd(), v = curve(t);
      const px = o.x + t * o.w + (rnd() - 0.5) * 12;
      const py = o.y + o.h - (0.07 + v * 0.86) * o.h + (rnd() - 0.5) * o.h * 0.08;
      extra += `<circle class="bio-dot" cx="${f1(px)}" cy="${f1(py)}" r="5" fill="${SCI.violet}" opacity="0.85" />`;
    }
    extra += `<path d="M${o.x} ${o.y + o.h} H${o.x + o.w} M${o.x} ${o.y} V${o.y + o.h}" fill="none" stroke="${SCI.inkSoft}" stroke-width="2" opacity="0.35" />`;
  } else {
    const beat = 60 / (o.bpm ?? 72), starts: number[] = [];
    let t = 0.22;
    for (let i = 0; i < 5; i++) {
      starts.push(t);
      // sinus: a steady interval. afib: a seeded irregular one (0.62–1.38 x the mean).
      t += mode === 'afib' ? beat * (0.62 + 0.76 * rnd()) : beat;
    }
    const amps = starts.map(() => mode === 'afib' ? 0.78 + 0.38 * rnd() : 1);
    const total = t - 0.08, n = Math.max(360, Math.round(o.w * 0.85));
    for (let i = 0; i <= n; i++) {
      const tt = (i / n) * total;
      let v = 0.012 * Math.sin(tt * 23 + seed);                 // tiny baseline drift
      if (mode === 'afib') v += 0.07 * Math.sin(tt * Math.PI * 2 * 6.7 + seed) * (0.7 + 0.3 * Math.sin(tt * 3.1));   // f waves
      for (let k = 0; k < starts.length; k++) {
        const b = starts[k], a = amps[k];
        if (mode === 'sinus') v += 0.16 * bioG(tt - (b - 0.20), 0.038);                    // P
        v += -0.13 * bioG(tt - (b - 0.030), 0.010) * a;                                    // Q
        v += 1.00 * bioG(tt - b, 0.012) * a;                                               // R
        v += -0.26 * bioG(tt - (b + 0.030), 0.013) * a;                                    // S
        v += (mode === 'sinus' ? 0.30 : 0.17) * bioG(tt - (b + 0.26), 0.055);             // T
      }
      const mid = o.y + o.h * 0.5;
      pts.push([o.x + (tt / total) * o.w, Math.max(o.y + 6, Math.min(o.y + o.h - 6, mid - v * o.h * 0.42))]);
    }
  }

  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join(' ');
  const baseline = mode === 'frank-starling' ? '' : `<path d="M${o.x} ${f1(o.y + o.h * 0.5)} H${o.x + o.w}" stroke="${SCI.inkSoft}" stroke-width="1.5" opacity="0.3" />`;
  return `<g id="${o.id}">
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="18" fill="rgba(6,10,18,0.55)" stroke="${SCI.glassBorder}" stroke-width="2" />
    ${o.grid === false ? '' : `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="18" fill="url(#sci-grid)" opacity="0.9" />`}
    ${baseline}${extra}
    <path d="${d}" fill="none" stroke="${color}" stroke-width="10" opacity="0.30" filter="url(#sci-glow)" />
    <path class="bio-trace" d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    ${o.label ? `<text x="${f1(o.x + 16)}" y="${f1(o.y + 34)}" fill="${SCI.inkSoft}" font-size="24" font-weight="700" letter-spacing="2">${bioEsc(o.label)}</text>` : ''}
  </g>`;
}

// ---------------------------------------------------------------------
//  bioMembrane: a procedural phospholipid bilayer with ion channels and transporters.
//  channels: at = 0..1 across the membrane; type = 'channel' (pore), 'pump' or 'carrier'.
//  Lipids carry class="bio-lipid", channels class="bio-channel", ions class="bio-ion".
// ---------------------------------------------------------------------
interface BioChannel { at: number; type: 'channel' | 'pump' | 'carrier'; label?: string; }
interface BioMembraneOptions {
  id: string; x: number; y: number; w: number; h: number;
  cols?: number; seed?: number; channels?: BioChannel[];
}
function bioMembrane(o: BioMembraneOptions): string {
  const cols = o.cols ?? 16, rnd = bioRand(o.seed ?? 3), ch = o.channels ?? [];
  const top = o.y + o.h * 0.34, bot = o.y + o.h * 0.66;
  const rad = Math.max(8, Math.min(15, o.w / (cols * 2.6))), dy = bot - top - rad * 2;
  let lipids = '';
  for (let i = 0; i < cols; i++) {
    const px = o.x + (i + 0.5) * o.w / cols, wig = (rnd() - 0.5) * 8;
    lipids += `<g class="bio-lipid">
      <circle cx="${f1(px)}" cy="${f1(top)}" r="${f1(rad)}" fill="${SCI.blue}" opacity="0.95" />
      <path d="M${f1(px - rad * 0.45)} ${f1(top + rad)} q${f1(wig)} ${f1(dy / 2)} 0 ${f1(dy)}" fill="none" stroke="${SCI.blue}" stroke-width="4" opacity="0.75" />
      <path d="M${f1(px + rad * 0.45)} ${f1(top + rad)} q${f1(-wig)} ${f1(dy / 2)} 0 ${f1(dy)}" fill="none" stroke="${SCI.blue}" stroke-width="4" opacity="0.5" />
      <circle cx="${f1(px)}" cy="${f1(bot)}" r="${f1(rad)}" fill="${SCI.cyan}" opacity="0.9" />
      <path d="M${f1(px - rad * 0.45)} ${f1(bot - rad)} q${f1(wig)} ${f1(-dy / 2)} 0 ${f1(-dy)}" fill="none" stroke="${SCI.cyan}" stroke-width="4" opacity="0.75" />
      <path d="M${f1(px + rad * 0.45)} ${f1(bot - rad)} q${f1(-wig)} ${f1(-dy / 2)} 0 ${f1(-dy)}" fill="none" stroke="${SCI.cyan}" stroke-width="4" opacity="0.5" />
    </g>`;
  }
  let channels = '';
  for (const c of ch) {
    const px = o.x + c.at * o.w;
    const color = c.type === 'pump' ? SCI.violet : c.type === 'carrier' ? SCI.green : SCI.amber;
    const body = c.type === 'channel'
      ? `<rect x="${f1(px - 20)}" y="${f1(top - rad - 6)}" width="40" height="${f1(bot - top + rad * 2 + 12)}" rx="16" fill="${color}" opacity="0.5" stroke="${color}" stroke-width="3" />`
      : `<rect x="${f1(px - 34)}" y="${f1(top - rad - 6)}" width="68" height="${f1(bot - top + rad * 2 + 12)}" rx="22" fill="${SCI.panel}" stroke="${color}" stroke-width="4" />`;
    channels += `<g class="bio-channel" data-type="${c.type}">
      ${body}
      <circle class="bio-ion" cx="${f1(px)}" cy="${f1(top - rad - 44)}" r="9" fill="${color}" filter="url(#sci-glow-soft)" />
      ${c.label ? `<text x="${f1(px)}" y="${f1(bot + rad + 34)}" text-anchor="middle" fill="${SCI.inkSoft}" font-size="22">${bioEsc(c.label)}</text>` : ''}
    </g>`;
  }
  return `<g id="${o.id}">
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="20" fill="rgba(11,20,36,0.6)" stroke="${SCI.glassBorder}" stroke-width="2" />
    ${lipids}${channels}
  </g>`;
}

// ---------------------------------------------------------------------
//  bioChamberPump: stylised 4-chamber heart pump (RA/RV right, LA/LV left) with valves
//  and flow vectors. phase:'systole' opens the semilunar valves and closes the AV ones.
//  Groups id-<suffix>, .bio-valve, .bio-flow and .bio-chamber are ready for GSAP.
// ---------------------------------------------------------------------
interface BioPumpOptions { id: string; x: number; y: number; scale?: number; phase?: 'systole' | 'diastole'; }
function bioChamberPump(o: BioPumpOptions): string {
  const s = o.scale ?? 1, systole = o.phase === 'systole';
  const avTilt = systole ? 70 : 0, slTilt = systole ? 0 : 70;
  const chamber = (x: number, y: number, w: number, h: number, c: string, label: string) => `<g class="bio-chamber">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="42" fill="${c}" opacity="0.2" stroke="${c}" stroke-width="4" />
    <text x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" fill="${SCI.ink}" font-size="40" font-weight="800">${label}</text>
  </g>`;
  const leaf = (name: string, x: number, y: number, tilt: number, c: string) => `<g id="${o.id}-${name}" transform="translate(${x} ${y}) rotate(${tilt})">
    <rect x="-34" y="-6" width="68" height="12" rx="6" fill="${c}" filter="url(#sci-glow-soft)" /></g>`;
  const flow = `<g class="bio-flow" id="${o.id}-flow">
    ${sciArrow(`${o.id}-in-ra`, 60, -30, 60, 40, SCI.cyan, 10)}
    ${sciArrow(`${o.id}-av-ra`, 105, 212, 105, 240, SCI.cyan, 10)}
    ${sciArrow(`${o.id}-out-rv`, 8, 310, 8, 6, SCI.cyan, 10)}
    ${sciArrow(`${o.id}-in-la`, 360, -30, 360, 40, SCI.red, 10)}
    ${sciArrow(`${o.id}-av-la`, 315, 212, 315, 240, SCI.red, 10)}
    ${sciArrow(`${o.id}-out-lv`, 412, 310, 412, 6, SCI.red, 10)}
  </g>`;
  return `<g id="${o.id}"><g transform="translate(${o.x} ${o.y}) scale(${s})">
    <rect x="-4" y="-4" width="428" height="478" rx="34" fill="rgba(6,10,18,0.55)" stroke="${SCI.glassBorder}" stroke-width="2" />
    ${chamber(20, 40, 170, 165, SCI.blue, 'AD')}
    ${chamber(20, 245, 170, 190, SCI.blue, 'VD')}
    ${chamber(230, 40, 170, 165, SCI.red, 'AI')}
    ${chamber(230, 245, 170, 190, SCI.red, 'VI')}
    <path d="M210 40 V435" stroke="${SCI.glassBorder}" stroke-width="3" stroke-dasharray="8 10" />
    <g class="bio-valve" id="${o.id}-valves">
      ${leaf('valve-tricuspid', 105, 226, avTilt, SCI.amber)}
      ${leaf('valve-mitral', 315, 226, avTilt, SCI.amber)}
      ${leaf('valve-pulmonary', 8, 20, slTilt, SCI.cyan)}
      ${leaf('valve-aortic', 412, 20, slTilt, SCI.red)}
    </g>
    ${flow}
    <text x="210" y="462" text-anchor="middle" fill="${SCI.inkSoft}" font-size="24" letter-spacing="3">${systole ? 'SÍSTOLE' : 'DIÁSTOLE'}</text>
  </g></g>`;
}
