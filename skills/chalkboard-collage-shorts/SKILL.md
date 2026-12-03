---
name: chalkboard-collage-shorts
description: >-
  Create tactile, museum-grade vertical YouTube Shorts (1080x1920, 30fps) in the
  dark chalkboard, radial-vignette collage, paper-cutout sticker, archival
  document, and procedural science-animation style inspired by Fineas Jackson
  (without needing a talking-head host). Use this skill whenever the user asks
  to create a documentary/explainer Short, animated paper-cutout Short,
  Fineas-style video, or chalkboard collage explainer with synchronized
  voiceover, ambient score, foley SFX, and burned-in captions.
---

# Chalkboard Collage Shorts Production Skill

Produce complete, ready-to-upload `1080×1920` (9:16) vertical documentary explainer Shorts combining matte charcoal chalkboard & warm radial-vignette stages, stop-motion paper-cutout characters, hand-torn archival stickers, animated yellow marker highlights, glowing vector physics diagrams, procedural math/science animations, synchronized narration, ambient score + foley SFX, and clause-clean burned-in yellow-pill captions.

> **100% Animated by Default:** Replicates the full tactile editorial-essay visual language with **no talking-head footage required**.

---

## Core Production Workflow

Follow these 6 steps in order whenever creating a new Short with this skill:

### 1. Plan the 4-Beat Script & Storyboard
- Read [references/storytelling-arc.md](./references/storytelling-arc.md) for the exact 4-beat curiosity structure (*Concrete Paradox Hook → Origin Detour → Mechanism/Twist → Human Payoff*).
- Target **60–150 seconds** (aim around **90–120s** / 190–260 words unless the user specifies a shorter runtime).
- Create a project folder (e.g., `<workspace>/<Topic_Short>/`) and write `script.json` following [examples/script_example.json](./examples/script_example.json).
- Verify all factual claims, dates, and numbers before writing narration.

### 2. Generate Archival & Painterly Visual Assets (2–4 Images)
- Use `image-generator` to create 2–4 bespoke editorial assets saved in `<project>/assets/` (no text inside generated images):
  - **Archival Portrait / Engraving** (3:4 sepia/charcoal on warm cream paper)
  - **Historical Artifact / Lab Plate / Blueprint** (1:1 or 4:3 museum archive aesthetic)
  - **Hero Painterly / Cultural Artwork** (4:3 impasto oil painting or evocative historical diorama art for the closing philosophical turn)

### 3. Generate Voiceover & Exact Word-Level Timing
- Read [references/voice-and-audio.md](./references/voice-and-audio.md) to pick the right voice preset.
- **Default Voice:** `essayist` (`en-US-BrianMultilingualNeural`, *Approachable, Casual, Sincere* — closest match to warm, intimate young-essayist narration).
- Run:
  ```powershell
  python "<skill_dir>/scripts/generate_voiceover.py" `
    --script "<project>/script.json" `
    --out "<project>" `
    --preset essayist
  ```
- This generates `narration.mp3` and `timing.json` with exact scene boundaries (`sceneStart`/`sceneEnd`) and **punctuation-aware 2–4 word captions** that never bleed across sentences.
- *Optional ElevenLabs workflow:* If the user provides their own ElevenLabs audio file, preserve `1.00×` original speed/pitch and update `timing.json` to match the measured recording.

### 4. Synthesize Ambient Underscore & Tactile Foley SFX
- Run:
  ```powershell
  python "<skill_dir>/scripts/generate_soundtrack.py" `
    --project "<project>"
  ```
- Generates a subtle minimalist felt-piano & warm low-cello chord bed plus tactile paper-slide whooshes, marker highlight swishes, cutout pops, and a closing bowed-string harmonic swell, mixed cleanly underneath `narration.mp3` into `mixed_audio.wav`.

### 5. Build the Animated Scenes (`scene.html`)
- Read [references/visual-language.md](./references/visual-language.md) for exact colors, typography, layout safe zones, and the 10 visual primitives.
- Copy [resources/collage_engine.js](./resources/collage_engine.js) and [resources/scene_template.html](./resources/scene_template.html) into `<project>/` (rename template to `scene.html`).
- Implement each scene's choreography using `CollageEngine` primitives:
  - `chalkBg` / `radialBg` / `parchmentBg`
  - `drawScientistCutout()` & `drawOrangeMascot()` (thick white paper border + drop shadow + 9fps stop-motion wiggle)
  - `drawFramedImage()` & `drawTornSticker()` (cream borders or hand-torn paper edges)
  - `drawArchivalCard()`, `drawYellowHighlight()`, `drawDarkPostCard()`
  - `drawSlicedObject()` (Cubist geometric shatter planes)
  - `drawThermalCrossSection()` (glowing terracotta-orange physics/mechanism vector diagram)
  - `drawClaySphereGrid()` (numbered `1..7` close-up zoom-out into dense 3D matte bead matrix)
  - `drawContourWaveField()` (dense silver interference waves + central terracotta nodal line + dislodged/snapping node)
  - `drawBranchingFilaments()` (rising organic ivory-silver vines + glowing orange tracers)
  - `drawVolumetricBeam()` & `drawBowedLineFinale()`

### 6. Preview Keyframes, Fix Overlaps, Then Render Final MP4
- **ALWAYS preview first** (renders 1 hero PNG per scene in ~8 seconds):
  ```powershell
  node "<skill_dir>/scripts/render_short.mjs" `
    --project "<project>" `
    --preview
  ```
- Inspect every PNG in `<project>/preview_frames/` using `read_file`. Check for:
  - Zero text clipping or card/character overlap
  - Clean caption readability at `y = 1445` (above YouTube Shorts bottom UI chrome)
  - Crisp punctuation & natural clause breaks in yellow-pill captions
- Once verified, render the full `1080×1920` 30fps H.264 + AAC `.mp4`:
  ```powershell
  node "<skill_dir>/scripts/render_short.mjs" `
    --project "<project>" `
    --out "<workspace>/<Final_Name>.mp4"
  ```
- Verify the final `.mp4` with `ffmpeg -i` to confirm `1080x1920`, `30 fps`, H.264 `yuv420p`, stereo AAC audio, and exact duration.

---

## References & Resources
- **Visual Grammar & Design Tokens:** [references/visual-language.md](./references/visual-language.md)
- **4-Beat Storytelling Structure:** [references/storytelling-arc.md](./references/storytelling-arc.md)
- **Voice Selection & Audio Mixing:** [references/voice-and-audio.md](./references/voice-and-audio.md)
- **Reusable Canvas Engine:** [resources/collage_engine.js](./resources/collage_engine.js)
- **Starter Scene Harness:** [resources/scene_template.html](./resources/scene_template.html)
- **Example Script Schema:** [examples/script_example.json](./examples/script_example.json)
