// What the browser files (theme.ts, library.ts, domains/*, engine.ts and each video's visuals-sci.ts) see as globals.
// SCENES and WORDS are written inline in project/index.html by the adapter; gsap comes from gsap.min.js.
// SCI comes from theme.ts and the bio* helpers from domains/bio.ts (all loaded as plain scripts, in that order).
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
