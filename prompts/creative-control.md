Lee primero `AGENTS.md`, `prompts/production.md` y `styles/flat2d/USAGE.md` para conocer las reglas técnicas del proyecto, pero **NO ejecutes todo de una sola vez**. 

Vamos a trabajar en **3 Fases con puntos de revisión obligatorios**. Debes detenerte al final de cada fase y esperar mis instrucciones antes de continuar.

### Datos del proyecto
- **Topic:** `cardiac` (el audio ya está en `videos/cardiac/audio.mp3`).
- **Style:** `flat2d`
- **Assets propios (en `videos/cardiac/src/assets/`):** [Indica aquí si dejaste archivos SVG/PNG propios y qué representan, o escribe "Ninguno por ahora"].
- **Dirección creativa inicial:** [Describe el estilo visual, paleta de colores o anatomía específica que buscas].

---

### FASE 1: Transcripción y Catálogo Visual de Objetos (`validation/world.png`) — DETENTE AL TERMINAR
1. Transcribe (`faster-whisper`) y analiza (`node core/analyze.ts videos/cardiac`) el audio.
2. Diseña el reparto de objetos y personajes en `videos/cardiac/src/plan.md` y prográmalos en `videos/cardiac/src/world.ts` y `videos/cardiac/src/world.json`:
   - **Variantes:** Para los objetos principales (ej. corazón, válvulas, trazado ECG, células), crea **al menos 2 o 3 variantes visuales** (ej. vista esquemática vs. vista anatómica detallada, o distintas paletas/grosores de línea) para que yo elija.
   - **Assets externos:** Si puse archivos en `videos/cardiac/src/assets/`, intégralos como funciones reutilizables dentro de `src/world.ts` para que puedan animarse igual que los SVG nativos.
   - **Estados y transiciones:** Programa todos los estados posibles de cada objeto (ej. sístole, diástole, despolarización, resaltado) y asegúrate de incluir tomas de prueba (`test-...`) en `src/world.json` que muestren tanto las **variantes** como las **transiciones** entre estados.
3. Ejecuta `node core/world.ts videos/cardiac` y `npm run typecheck`. Inspecciona tú mismo `videos/cardiac/validation/world.png` para verificar que no haya errores de dibujo.
4. **DETENTE AQUÍ.** Muéstrame el resumen de las variantes y estados creados, indícame que ya puedo abrir `videos/cardiac/validation/world.png`, y **espera a que yo te diga**:
   - Qué variantes elijo o qué modificaciones hacerles en `src/world.ts`.
   - Qué animaciones o estados nuevos agregar antes de pasar a las escenas.

---

### FASE 2: Coreografía y Guion Gráfico (`validation/storyboard.png`) — DETENTE AL TERMINAR
*(Solo ejecuta esta fase cuando yo apruebe el `validation/world.png`)*
1. Corta el audio en escenas en `videos/cardiac/src/scenes.json` usando exclusivamente las piezas, variantes y estados aprobados en `src/world.ts`. Valida con `node core/scenes.ts videos/cardiac`.
2. Programa las animaciones y transiciones en `videos/cardiac/src/visuals.ts` y verifica con `npm run typecheck`.
3. Genera `videos/cardiac/validation/storyboard.png` con `node core/storyboard.ts videos/cardiac` e inspecciónalo tú mismo para corregir desbordes de zona segura (x 80–1000, y 160–1600).
4. **DETENTE AQUÍ.** Entrégame la lista numerada de paneles de `validation/storyboard.png` (indicando qué objeto, estado y animación ocurre en cada panel) y **espera mis correcciones por número de panel** (ej. "en el panel 3 usa la variante B y haz zoom al nodo sinusal").

---

### FASE 3: Renderizado Final y Vista Previa (`final.mp4`)
*(Solo ejecuta esta fase cuando yo apruebe el `validation/storyboard.png`)*
1. Ejecuta `node core/render.ts videos/cardiac`, revisa `report.md` para corregir cualquier `FAIL` y abre la vista previa en vivo con `node core/preview.ts videos/cardiac`.
2. Entrégame la ruta de `final.mp4`, el enlace local de vista previa y el resumen musical/técnico.