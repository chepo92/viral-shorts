// What the browser files (theme.ts, library.ts, engine.ts and each video's world.ts + visuals.ts) see as globals.
// SCENES and WORDS are written inline in project/index.html by the adapter; gsap comes from gsap.min.js.
// PIX, PIXEL, PIX_DEFS come from theme.ts; the retro* helpers come from library.ts.
type Scene = import('../../core/types.ts').Scene;
declare const SCENES: import('../../core/types.ts').Plan;
declare const WORDS: import('../../core/types.ts').Word[];

interface Visual {
  bg?: string;
  ink?: string;
  html(s: Scene): string;
  anim?(tl: gsap.core.Timeline, s: Scene, K: (key: string, fallback?: number) => number, $: (selector: string) => string): void;
}
