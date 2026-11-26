Make an animated video with this repo's pipeline, working in **INTERACTIVE STAGES** so I can review and direct the visual design before rendering.

- ✏️ **Audio:** `videos/<my-topic>/audio.mp3` (already in place; do not overwrite it).
- ✏️ **Style:** `flat2d`
- ✏️ **Assets (optional):** `<list any SVG/PNG files placed in videos/<my-topic>/src/assets/ and what each one represents>`
- ✏️ **What I want to get across:** `<the idea in one sentence>`
- ✏️ **Notes (optional):** `<colors, tone, specific scenes, anatomical details, things to avoid>`

**IMPORTANT EXECUTION RULE:** Do NOT make the video in one go. Follow the exact technical rules of the pipeline, but **STOP at the end of Stage 1 (`validation/world.png`) and Stage 2 (`validation/storyboard.png`)** to show me the visual panels and wait for my feedback or approval before moving to the next stage.

---

### STAGE 1: Transcribe, Design Variants & Build the World (`validation/world.png`)

1. **Read** `styles/<style>/USAGE.md` and look at that style's example videos (`flat2d`: `videos/blue-sky/`; `3d`: `videos/aviones/` and `videos/detail-demo/`).
2. **Transcribe and analyze:**
   - `.venv/bin/python core/transcribe.py videos/<topic>` (it assumes Spanish; for another language add `--language <code>`)
   - `node core/analyze.ts videos/<topic>`
   Read the whole transcription and the idea before anything else.
3. **Design the world with visual options** in `videos/<topic>/src/plan.md`:
   - **Cast & Variants:** For each main character or object the narration needs, design **2 or 3 distinct visual variants** (e.g., different visual styles, proportions, color palettes, or level of anatomical detail) so I can choose or combine them.
   - **Custom Assets:** If I provided files in `videos/<topic>/src/assets/`, plan how they will be wrapped as reusable functions in the world so they can be posed and animated alongside native shapes.
   - **States & Transitions:** Define every pose, movement, expression, or state change each object needs, and how it transitions between states (duration and easing).
   - **Characters from existing works:** Never draw copyrighted characters; design original ones of the same genre.
   - **Sets, Camera, Visual Language & Sound:** Define the background sets, camera shots, recurring visual indicators (arrows, highlights, labels), and the emotional curve of the soundtrack (`core/score.ts`).
4. **Build and test the world** in `videos/<topic>/src/world.ts` (or `src/world3d.ts`) and `videos/<topic>/src/world.json`:
   - Program all object variants, states, sets, camera shots, and effects as pure deterministic functions of time `t` inside the safe zone (x 80–1000, y 160–1600), using a short topic prefix for all names.
   - Add `test-` shots in `src/world.json` that clearly display **all visual variants**, **all states** (with `snap` markers), and **all transitions** between states.
   - Run `node core/world.ts videos/<topic>` and `npm run typecheck`. Open and inspect `videos/<topic>/validation/world.png` yourself to fix any drawing or layout bugs.

🛑 **CHECKPOINT 1 — STOP HERE AND WAIT FOR ME:**
Show me:
1. A summary list of the **object variants**, **states**, and **transitions** you built (mapped to the panels in `validation/world.png`).
2. Confirm that `videos/<topic>/validation/world.png` is ready for me to open and inspect.
Wait for my reply. I will tell you which variants to keep, what modifications to make to `src/world.ts`, or what new animations/assets to add before you touch `src/scenes.json`.

---

### STAGE 2: Cut Scenes & Storyboard (`validation/storyboard.png`)
*(Start this stage ONLY after I approve `validation/world.png`)*

5. **Cut the audio into scenes** in `videos/<topic>/src/scenes.json`:
   - One scene per idea (2–7 s), cuts landing in pauses, no key closer than 0.7 s to the end of a scene, max 0.5 s per key transition.
   - Set `type`, `title` (max 40 chars, `highlight` word spoken in that scene), `stat` (only real numbers), `keys`, `visual` (using ONLY the approved variants and states from `src/world.ts`), `mood`, `ambience`, and `sfx` (1–2 per scene max).
   - Validate with `node core/scenes.ts videos/<topic>` until there are 0 errors.
6. **Animate the scenes** in `videos/<topic>/src/visuals.ts` (or `src/visuals3d.ts`):
   - Assemble the approved world pieces, trigger state transitions at `K('key')`, and apply camera shots strictly within the safe zone (x 80–1000, y 160–1600).
   - Verify with `npm run typecheck` until there are 0 errors.
7. **Build and check the Storyboard:**
   - Run `node core/storyboard.ts videos/<topic>`. Open and inspect `videos/<topic>/validation/storyboard.png` yourself and fix any cuts, out-of-frame objects, or unreadable text.

🛑 **CHECKPOINT 2 — STOP HERE AND WAIT FOR ME:**
Show me:
1. A numbered panel-by-panel breakdown of `videos/<topic>/validation/storyboard.png` (explaining what objects, states, and transitions happen in each panel).
2. Confirm that `validation/storyboard.png` is ready for me to review (and optionally run `node core/preview.ts videos/<topic>` if I ask to preview the motion live).
Wait for my reply. I will ask for changes by **panel number** (e.g., changing a variant, adjusting timing, or modifying a transition) until I approve the storyboard.

---

### STAGE 3: Final Render & Delivery (`final.mp4`)
*(Start this stage ONLY after I approve `validation/storyboard.png`)*

8. **Render:** Run `node core/render.ts videos/<topic>`. Check the synthesized music score and `report.md`; fix any `FAIL` and re-render if needed. Run `node core/preview.ts videos/<topic>` to load it in the browser preview.
9. **Delivery:** Give me the path to `final.mp4`, the preview link, the final `validation/storyboard.png` panel list, the emotional curve summary, the report metrics, and what you could not verify (e.g., listening to the audio).