# BioSci 2D: manual técnico

![demo](../../videos/test-biosci/validation/storyboard.png)

Ilustración científica redondeada, con contornos oscuros gruesos, rellenos radiales que dan volumen 2.5D y paneles de datos tipo HUD. Todo se dibuja con SVG generado por código: **no se usan las capturas de `references/` ni ninguna imagen externa**, así que el video pesa poco y funciona sin conexión.

**Ideal para:** células, tejidos, órganos, membranas, señales fisiológicas, hemogramas y tubos de laboratorio. **No para:** escenas con volumen 3D real (usa `3d`) ni dibujo plano saturado sin contorno (usa `flat2d`).

## ADN visual extraído de `references/`

| Uso | HEX | Semántica |
|---|---|---|
| Fondo peach (`cells`, `epitelio`, `diana`) | `#F4A07F`, claro `#FBD2BB`, profundo `#E98263` | tejidos, células, escenas cálidas |
| Fondo mint laboratorio (`fondo_lab`, `tubo`) | `#BFE3DC`, claro `#E6F4F0`, profundo `#8FC9C0` | laboratorio, tejido normal |
| Azul clínico (`rinon`, `meds`) | `#2E8FD3`, oscuro `#1D5EA6`, noche `#1E3A6D` | señal, precisión, fondos técnicos |
| HUD casi negro (`tubo-2`) | `#0D0F13`, panel `#171B23` | pantallas de datos, fichas clínicas |
| Papel crema / etiquetas | `#FFF7E9`, blanco `#FFFFFF` | pastillas de texto, tarjetas claras |
| Tinta de contorno | `#211D2E`, secundaria `#5B5568` | trazo grueso (7–9 px) y texto |
| **Normal / homeostasis** | `#159A55` (oscuro `#0F7A42`) | célula sana, valor correcto, "normal" |
| **Alerta / patología** | `#FF6B3D` (oscuro `#D84622`), sangre `#D64038` | arritmia, célula alterada, dato crítico |
| **Señal / precisión** | `#2F6BDD`, claro `#63A6FF` | iones, flujo eléctrico, flechas |
| **Molecular** | `#7C6BD6`, claro `#C9BEF6` | núcleo, proteínas, fármacos |
| **Dato / medición** | `#F2B62E` | escalas, marcas, gráficas |
| Sombra lavanda | `#6E5FA8` al 38 % | sombra suave debajo de cada objeto |

**Luz y textura:** degradados lineales de fondo + patrón `bio-grid` (60 px) y `bio-dots`, viñeta radial, bokeh tenue; `bio-glow` (feGaussianBlur 7 + 16) para puntos y trazos; `bio-shadow` (feDropShadow dy 16, blur 12) para volumen. Las tarjetas claras llevan borde de tinta de 4 px; las oscuras, borde fino semitransparente y blur CSS.

**Tipografía y jerarquía:** títulos en `Space Grotesk` (alternativa redondeada del sistema) con relleno blanco y contorno oscuro de 7 px (`paint-order: stroke fill`); texto y etiquetas en `Inter`; números y fórmulas en `JetBrains Mono`. Las etiquetas científicas son pastillas cremas con borde oscuro, un punto luminoso y una línea guía (`bioCallout`).

**Regla de oro de color:** verde = sano/normal; naranja o rojo = problema/alerta; azul = señal o flujo; violeta = molecular; dorado = medición. No las cambies entre escenas.

## Instalación

```bash
npm install                         # raíz: TypeScript para npm run typecheck
cd styles/biosci-2d && npm install   # HyperFrames 0.8.166 + GSAP 3.15.0 + esbuild 0.25.12
```

## Zona segura y determinismo

- 1080×1920. Zona segura: **x 80–1000, y 160–1600**. Los títulos ocupan y 202–450; el arte va en y 600–1400 (hasta 1600 sin tarjeta de dato). Solo el fondo puede salirse.
- Prohibido `Math.random()` y relojes: usa `bioRand(seed)` o parámetros derivados de `t`. La misma semilla siempre dibuja lo mismo.

## Archivos de un video

- `videos/<tema>/src/world.ts`: piezas reutilizables (por ejemplo `cellFamily`, `sampleTube`) **y** `defineVisuals({ id: {...} })` para los planos de prueba.
- `videos/<tema>/src/world.json`: `{ "style": "biosci-2d", "shots": [ { "id", "title", "duration", "snap": [...], "keys": [...] } ] }`. Los tiempos son segundos desde el inicio del plano.
- `videos/<tema>/src/scenes.json`: `"style": "biosci-2d"`, `"fps": 30`, `"format": "9:16"`; con voz, `from` índices de palabra; sin voz, `"duration"` y `t0`/`t` en segundos.
- `videos/<tema>/src/visuals.ts`: `defineVisuals({ id: { html(s), anim(tl, s, K, $) } })`; `K('clave')` = momento de la clave, `$('#x')` = selector dentro de la escena, tiempos absolutos.

## Funciones de `library.ts`

Todas devuelven una cadena SVG y se ensamblan dentro de `bioSvg(...)` (que ya incluye `<defs>`). `engine.ts` además inyecta `BIO_DEFS` automáticamente en cualquier SVG de escena.

- **`bioBackdrop(mode = 'peach', seed = 4)`** — fondo atmosférico: `peach` | `mint` | `blue` | `hud`; grilla, puntos, bokeh y viñeta.
- **`bioCard(id, x, y, w, h, { title?, accent?, tone?: 'paper'|'dark', content?, spark? })`** — tarjeta de ficha clínica; `content` se mide desde la esquina superior izquierda.
- **`bioCallout(id, x, y, text, { color?, side?: 'left'|'right', size?, width?, tone? })`** — pastilla etiqueta con punto luminoso y línea guía hacia la estructura.
- **`bioParticleFlow(id, x0, y0, x1, y1, { count?, seed?, color?, bow?, radius?, stroke? })`** — iones/células/sangre sobre una curva cuadrática; puntos con `class="bio-particle"`.
- **`bioMembrane({ id, x, y, w, h, cols?, seed?, channels?: [{ at: 0..1, type: 'channel'|'pump'|'carrier', label? }], gradient? })`** — bicapa lipídica con canales y gradiente de concentración; clases `bio-lipid`, `bio-channel`, `bio-ion`.
- **`bioSignalWave({ id, x, y, w, h, mode?: 'sinus'|'arrhythmia'|'action'|'hemo', bpm?, seed?, color?, grid?, label? })`** — ECG normal/arritmia (ondas f y R-R irregular por semilla), potencial de acción o curva hemodinámica; trazo con `class="bio-trace"`.
- **`bioOrganChamber({ id, x, y, scale?, phase?: 'systole'|'diastole', label? })`** — esquema de 4 cámaras con degradados, glow, válvulas y vectores de flujo; grupos `<id>-valves`, `<id>-flow`.
- **`bioPop(tl, selector, t, duration?)`** — entrada con rebote; **`bioSvg(body, defs?)`**, **`bioRand(seed)`** y **`bioArrow(...)`** son auxiliares.
- Hay además una escena genérica por tipo (`question`, `object`, `process`, `comparison`, `stat`, `map`, `asset`, `closing`).

## Ejemplo mínimo

```ts
defineVisuals({
  ejemplo: {
    html: () => bioSvg(`
      ${bioBackdrop('mint')}
      ${bioCard('card', 120, 700, 840, 560, { title: 'CÉLULAS', accent: BIO.normal, content: `
        ${bioParticleFlow('iones', 60, 300, 760, 240, { count: 12, seed: 9, color: BIO.signal })}
      ` })}
      ${bioCallout('etq', 600, 520, 'célula normal', { color: BIO.normal, side: 'left' })}
    `),
    anim(tl, s, K, $) {
      bioPop(tl, $('#card'), s.t0 + 0.05);
      tl.fromTo($('#iones .bio-particle'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.05 }, s.t0 + 0.2);
    },
  },
});
```

## Comandos

```bash
node core/scenes.ts videos/<tema>
npm run typecheck
node core/world.ts videos/<tema>        # validation/world.png: prueba de las piezas antes de las escenas
node core/storyboard.ts videos/<tema>   # validation/storyboard.png: un panel por escena
node core/preview.ts videos/<tema>      # vista previa en vivo
node core/render.ts videos/<tema>       # final.mp4
```

## Qué NO cambiar sin permiso

La técnica (SVG + GSAP), el determinismo, la paleta semántica, los contornos oscuros gruesos, el volumen con degradados y la zona segura.
