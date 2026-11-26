# SciViz 2D: uso

![test](../../videos/test-sciviz/validation/storyboard.png)

Divulgación científica de alta calidad sin archivos pesados: fondo obsidiana `#060A12`, grilla sutil, tarjetas de cristal (glassmorphism), resplandor SVG (`sci-glow`), flujos de partículas deterministas y señalizadores que señalan lo que se está contando. Todo es SVG generado por matemáticas, animado en una sola línea de tiempo de GSAP a 30 fps. No hay imágenes, fuentes ni modelos 3D que descargar.

**Sirve para** biología, fisiología, física, medicina, datos y cualquier explicación que necesite precisión visual. **No sirve para** escenas con volumen real (para eso está `3d`) ni para historias con personajes dibujados (para eso está `2.5d_cartoon`).

## Instalación

```bash
npm install                      # en la raíz: TypeScript para la comprobación de tipos
cd styles/sciviz-2d && npm install
```
Se instalan las mismas versiones fijadas que `flat2d`: HyperFrames 0.8.166, GSAP 3.15.0 y esbuild 0.25.12.

## Pasos para un video

1. **Audio.** Pon tu audio en `videos/<tema>/audio.wav` (o `.mp3`/`.m4a`). Si no tienes audio, escribe `src/script.json` y corre `node core/voice.ts videos/<tema>`.
2. **Idea.** Dile qué quieres explicar y, si quieres, colores o escenas. Acaba en el campo `notes` de `src/scenes.json`.
3. **Transcripción y análisis.**
   ```bash
   .venv/bin/python core/transcribe.py videos/<tema>
   node core/analyze.ts videos/<tema>
   ```
4. **Mundo.** El mundo de este estilo va en `videos/<tema>/src/world-sci.ts` (configurado en `core/world.ts`) y sus escenas en `videos/<tema>/src/visuals-sci.ts`, con `defineVisuals({ id: { html, anim } })`. Se comprueba así:
   ```bash
   node core/world.ts videos/<tema>
   npm run typecheck
   ```
5. **Escenas.** `src/scenes.json` con `"style": "sciviz-2d"`, `"fps": 30` y los cortes marcados con palabras (o con `t0`/`t` si no hay voz). Valida el contrato:
   ```bash
   node core/scenes.ts videos/<tema>
   ```
6. **Storyboard.**
   ```bash
   node core/storyboard.ts videos/<tema>
   ```
   Mira `validation/storyboard.png` y pide cambios por número de panel.
7. **Vista previa en vivo (opcional, con audio):**
   ```bash
   node core/preview.ts videos/<tema>
   ```
   Abre http://localhost:3002 o reutiliza el que ya esté abierto. Se cierra con `node core/preview.ts videos/<tema> --stop`.
8. **Render final.**
   ```bash
   node core/render.ts videos/<tema>
   ```
   Escribe `final.mp4` y `report.md`.

## Zona segura (TikTok, Reels, Shorts)

La interfaz tapa arriba, abajo y los bordes: mantén texto, tarjetas y objetos dentro de **x 80–1000, y 160–1600** (`SAFE` en `core/style.ts`). Solo la grilla y los fondos pueden llegar a los bordes. El storyboard tiñe de rojo las zonas tapadas.

## Sin voz (un test rápido)

Sin `src/words.json` no hay `words`: `src/scenes.json` da `"duration"` en segundos, cada escena después de la primera su `"t0"`, y cada key su `"t"`, también en segundos. `scenes.ts`, `storyboard.ts` y `preview.ts` funcionan igual; `render.ts` necesita voz. El ejemplo `videos/test-sciviz/` es así y dura 4 s.

## Cómo se escribe una escena

```ts
defineVisuals({
  miEscena: {
    html: () => svg(`
      ${sciCard('card', 120, 680, 840, 620, { title: 'RITMO', content: `
        ${bioWaveform({ id: 'ecg', x: 30, y: 120, w: 780, h: 200, mode: 'sinus', bpm: 72 })}
        ${sciParticleStream('flow', 40, 420, 800, 340, { count: 14, seed: 23, bow: 70 })}
        ${sciCallout('call', 620, 520, 'R-R regular', { side: 'left' })}
      ` })}
    `),
    anim(tl, s, K, $) {                         // TIEMPOS ABSOLUTOS de video
      sciPop(tl, $('#card'), s.t0 + 0.05);
      tl.fromTo($('#ecg .bio-trace'), { strokeDashoffset: 1600 }, { strokeDashoffset: 0, duration: 1.2 }, s.t0 + 0.1);
    },
  },
});
```

- El contenido de `sciCard` se mide desde la esquina superior izquierda de la tarjeta.
- `K('clave')` devuelve cuándo se dice esa clave; `$('#x')` selecciona solo dentro de la escena.
- Nada de `Math.random()` ni relojes: todo vive en la línea de tiempo.
- Las funciones auxiliares van en `library.ts`, `domains/bio.ts` o dentro de la escena: los archivos `src/*-sci.ts` de todos los videos comparten un único ámbito global en el tipecheck.

## Piezas de `library.ts`

`SCI` (paleta y tamaño de grilla, en `theme.ts`) · `svg(body, defs?)` · `sciGrid(opacity?)` · `sciRand(seed)` · `sciCard(id, x, y, w, h, { title, accent, content })` · `sciParticleStream(id, x0, y0, x1, y1, { count, seed, color, bow, radius })` · `sciCallout(id, x, y, text, { color, side, width, size })` · `sciArrow(id, x1, y1, x2, y2, color, width)` · `sciPop(tl, selector, t, duration?)` · una escena genérica por tipo.

Los filtros `sci-glow` y `sci-glow-soft`, el patrón `sci-grid` y los degradados `sci-glass`/`sci-accent` ya están definidos en `SCI_DEFS`: cualquier `svg(...)` los puede usar por su id.

## Generadores de `domains/bio.ts`

- **`bioWaveform({ id, x, y, w, h, mode, bpm?, seed?, color?, grid?, label? })`.** `mode: 'sinus'` (P-QRS-T a intervalos regulares), `'afib'` (sin onda P, ondas f y R-R irregular determinista por `seed`) o `'frank-starling'` (curva de precarga vs. volumen sistólico con puntos muestreados). El trazado lleva `class="bio-trace"` para dibujarlo con `strokeDashoffset`.
- **`bioMembrane({ id, x, y, w, h, cols?, seed?, channels? })`.** Bicapa fosfolipídica procedural: cabezas y colas en dos filas y `channels: [{ at: 0..1, type: 'channel' | 'pump' | 'carrier', label? }]`. Clases `bio-lipid`, `bio-channel` y `bio-ion`.
- **`bioChamberPump({ id, x, y, scale?, phase? })`.** Esquema vectorial de 4 cámaras (AD/VD/AI/VI), válvulas y vectores de flujo. `phase: 'diastole' | 'systole'` cambia la abertura de las válvulas. Grupos `<id>-valves`, `<id>-flow` y clases `bio-chamber`, `bio-valve`, `bio-flow`.

## Qué se puede pedir en las notas

- **Colores:** las variables de `theme.css` (`--bg`, `--accent`, `--card`, `--stat`) y la paleta `SCI` en `theme.ts`.
- **Tipografía:** `--font` en `theme.css`.
- **Lo que no cambia:** la técnica (SVG + GSAP), la grilla, el glassmorphism, el resplandor y el determinismo.
