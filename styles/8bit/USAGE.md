# 8-bit: manual técnico

![demo](../../videos/test-8bit/validation/storyboard.png)

Divulgación científica con estética arcade / pixel-art. Todo se dibuja con código: sprites por matriz, letras de consola, barras segmentadas y osciloscopios de escalones. **No se usan las capturas de `8bit/` ni imágenes externas**: cero archivos pesados y cero descargas.

**Ideal para:** células, mitocondrias, virus, neuronas, corazones, ATP, potenciales de acción y cualquier explicación que se preste a "videojuego de biología". **No para:** realismo, texturas suaves ni escenas 3D (usa `3d`).

## ADN visual extraído de las referencias

| Uso | HEX | Semántica |
|---|---|---|
| Fondo noche / azul profundo | `#121A42`, `#1E2A63`, `#0E1638` | cielo, citoplasma, fondos de HUD |
| Morado / violeta | `#3A1D54`, `#5B2E86` | hígado, fondos alternativos, marcos |
| Magenta / rosa célula | `#D64F9B`, `#F07AB8` | células, pulmones, tejido |
| Rojo / coral | `#D8433B`, `#FF7A45` | daño, patología, alerta, sangre |
| **Dorado** | `#FFC23C` | ATP, energía, palabras clave, timer |
| **Cian** | `#3FD8E8` | oxígeno, electrones, señal eléctrica |
| **Verde** | `#4FCB7A` | flujo normal, valor saludable |
| Crema / blanco | `#FFF3D6`, `#FFFFFF` | texto de consola, hueso |
| Azul núcleo | `#2E3A8C` | núcleos celulares |
| Gris | `#8E9BB8` | segmentos vacíos, texto secundario |
| Tinta / sombra dura | `#080B1C` | contorno y sombra cuadrada (sin difuminar) |

**Regla de color:** dorado = energía/ATP; verde = normal; amarillo = alerta; rojo = crítico/daño; cian = señal eléctrica u oxígeno; magenta = célula.

**Geometría:** rejilla de **6 px** (`PIXEL.pixelSize`), esquinas escalonadas, doble borde, sombra dura desplazada 12 px con `stdDeviation="0"`, tramado 2×2 (`pix-dither`) y grilla arcade de 60 px. **Nunca** `Math.random()`, nunca relojes, nunca degradados suaves: los gradientes del tema tienen paradas duras (stepped).

**Tipografía:** `Press Start 2P` para títulos y rótulos, `VT323` para texto de consola, `JetBrains Mono` para números; si no están instaladas se usa `Courier New`/`monospace`. Todos los textos llevan sombra dura de 6 px.

## Regla técnica crítica

`pixSvg()` pone `shape-rendering="crispEdges"` en el SVG raíz, `theme.css` pone `image-rendering: pixelated` y `-webkit-font-smoothing: none`, y `engine.ts` **inyecta automáticamente** los `<defs>` (`PIX_DEFS`) y fuerza `crispEdges` en cualquier SVG de escena. No quites ninguna de las tres cosas o los píxels se verán borrosos.

## Zona segura y determinismo

Lienzo 1080×1920. Zona segura **x 80–1000, y 160–1600**; títulos en y 202–450, arte en y 600–1600. Todo en múltiplos de 6 px. Usa `pixRand(seed)` (mulberry32) o $$t$$: la misma semilla siempre genera los mismos píxeles.

## Archivos de un video

- `src/world.ts`: matrices de sprites y piezas reutilizables + `defineVisuals({ planoId: {...} })` para los planos de `src/world.json`.
- `src/world.json`: `{ "style": "8bit", "shots": [ { "id", "title", "duration", "snap": [...], "keys": [...] } ] }` (tiempos en segundos desde el inicio del plano).
- `src/scenes.json`: `"style": "8bit"`, `"fps": 30`, `"format": "9:16"`; sin voz, `"duration"` y `t0`/`t` en segundos; con voz, índices de palabra (`from`, `at`).
- `src/visuals.ts`: `defineVisuals({ escenaId: { html(s), anim(tl, s, K, $) } })`. `K('clave')`, `$('#x')`, tiempos absolutos. **No redeclames las constantes de `src/world.ts`**: comparten ámbito global.

## Funciones de `library.ts`

- **`retroBackdrop(mode = 'night', seed = 8)`** — fondo con grilla, tramado y estrellas cuadradas. Modos `night` | `purple` | `lab` (lab añade horizonte y piso tramado).
- **`retroDialogBox(id, x, y, w, h, { title?, content?, accent?, tone?: 'dark'|'purple' })`** — caja RPG de doble borde, esquinas escalonadas y sombra dura; `content` relativo a la esquina.
- **`retroStatBar(id, x, y, w, label, value, { state?, segments? })`** — barra segmentada `HP`/`ATP`/`SpO2`/`pH`/`FC`; color automático: verde ≥60, dorado ≥30, rojo <30 (o `state` explícito).
- **`retroSpriteMatrix(id, x, y, rows, { pixel?, palette })`** — **motor de sprites**: cada carácter de cada fila se convierte en un `<rect>` alineado a la grilla; `.` y espacio son transparentes. `pixel` default 6 (usa 12 o 18 para sprites grandes).
- **`retroPixelFlow(id, x0, y0, x1, y1, { count?, seed?, color?, size?, jitter? })`** — iones/electrones cuadrados en pasos discretos; clase `pix-dot`.
- **`retroOscilloscope(id, x, y, w, h, { mode?: 'ecg'|'sine'|'action'|'flat', seed?, color?, label? })`** — monitor con trazo de escalones (`H`/`V`), clase `pix-trace`.
- **`retroCallout(id, x, y, text, { color?, side?: 'left'|'right', size?, width? })`** — etiqueta de consola con puntero pixelado y caja con sombra dura.
- Auxiliares: `pixSvg(body, defs?)`, `pixRand(seed)`, `snap(v)`, `pixPop(tl, sel, t, d?)` (entrada con `ease: 'steps(4)'`), más una escena genérica por tipo.

## Cómo dibujar un sprite en 8-bit

Escribe una matriz de caracteres y un diccionario de colores. Cada carácter es un píxel:

```ts
const VIRUS = [
  '...KKKK...',
  '.KKGGGGKK.',
  'KGGGGGGGGK',
  'KGGCCGGGGK',
  'KGGGGCCGGK',
  '.KKGGGGKK.',
  '...KKKK...',
];
const PAL = { K: PIX.ink, G: PIX.green, C: PIX.cyan };

${retroSpriteMatrix('virus', 420, 900, VIRUS, { pixel: 12, palette: PAL })}
```

## Ejemplo mínimo

```ts
defineVisuals({
  sklearn: {
    html: () => pixSvg(`
      ${retroBackdrop('night', 4)}
      ${retroDialogBox('box', 120, 700, 840, 600, { title: 'ATP', accent: PIX.gold, content: `
        ${retroStatBar('atp', 40, 260, 380, 'ATP', 90)}
        ${retroPixelFlow('e', 460, 300, 760, 300, { count: 10, seed: 9, color: PIX.cyan })}
      ` })}
      ${retroOscilloscope('scope', 170, 1360, 740, 180, { mode: 'ecg', color: PIX.cyan, label: 'FC 72' })}
      ${retroCallout('call', 640, 940, 'ATP ×32', { color: PIX.gold, side: 'right' })}
    `),
    anim(tl, s, K, $) {
      pixPop(tl, $('#box'), s.t0 + 0.05);
      tl.to($('#e .pix-dot'), { x: 48, duration: 0.9, ease: 'steps(4)' }, s.t0 + 0.2);
      tl.fromTo($('#scope .pix-trace'), { strokeDasharray: 2000, strokeDashoffset: 2000 },
        { strokeDashoffset: 0, duration: 1.2, ease: 'steps(24)' }, s.t0 + 0.1);
    },
  },
});
```

Para que el movimiento siga siendo 8-bit, anima con `ease: 'steps(n)'` y desplazamientos múltiplos de 6 (`x: 48`), nunca con interpolación suave ni rotaciones.

## Comandos

```bash
node core/scenes.ts videos/<tema>
npm run typecheck
node core/world.ts videos/<tema>
node core/storyboard.ts videos/<tema>
node core/preview.ts videos/<tema>
node core/render.ts videos/<tema>
```

## Qué NO cambiar sin permiso

La rejilla de 6 px, `crispEdges`/`image-rendering: pixelated`, la sombra dura, los gradientes escalonados, la semántica de color y la zona segura.
