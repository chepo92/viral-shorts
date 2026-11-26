// What the browser files (theme.ts, library.ts, engine.ts and each video's world.ts + visuals.ts) see as globals.
// SCENES and WORDS are written inline in project/index.html by the adapter; gsap comes from gsap.min.js.
// BIO, BIO_DEFS, BIO_STROKE, BIO_RADIUS come from theme.ts; the bio* helpers come from library.ts.
type Scene = import('../../core/types.ts').Scene;
declare const SCENES: import('../../core/types.ts').Plan;
declare const WORDS: import('../../core/types.ts').Word[];

// a scene's art: background, title color, SVG and its animation on the shared timeline (absolute video times)
interface Visual {
  bg?: string;
  ink?: string;
  html(s: Scene): string;
  anim?(tl: gsap.core.Timeline, s: Scene, K: (key: string, fallback?: number) => number, $: (selector: string) => string): void;
}
