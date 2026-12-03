---
name: shorts-skill
description: >-
  Create original, museum-grade animated YouTube Shorts (1080x1920, 9:16) AND
  long-form YouTube documentaries (1920x1080, 16:9) using a topic-adaptive
  tactile editorial motion-graphics system ("Steal Like an Artist" craft inspired
  by top visual-essay filmmakers, without copying templates or needing a talking
  head). Every video invents its own fresh color palette, tactile surface
  materials, custom physical/data/mechanism animations, bespoke editorial art,
  topic-matched musical mood, foley SFX, and format-appropriate captions.
---

# `shorts-skill` (v2) — Original Tactile Editorial Motion Studio

Build completely original, broadcast-grade **YouTube Shorts (`1080×1920`, 9:16)** and **Long-Form YouTube Documentaries (`1920×1080`, 16:9)** where **every single topic gets its own bespoke visual world** — fresh color palette, subject-matched surface textures, custom physics/data/mechanism animations, selective bespoke AI editorial artwork, topic-matched musical underscore, and crisp narration.

> **Core Philosophy — "Steal Like an Artist, Never Clone":**
> Borrow timeless visual-essay *craft* (tactile materiality, cognitive camera zoom, negative space, one focal idea per beat, physical metaphors before jargon). **NEVER** reuse fixed templates, cartoon stick-figure clones, recurring mascots, or a single locked background across videos.

---

## Step 0: Select Format (`short` vs `long`)

| Setting | `short` (YouTube Short) | `long` (YouTube Documentary) |
|---|---|---|
| **Resolution** | `1080 × 1920` (9:16), `30 fps` | `1920 × 1080` (16:9), `30 fps` |
| **Target Length** | `60–150s` (~180–260 words) | `4–8 min` (~650–1,100 words) |
| **Story Arc** | 4-Beat Curiosity Arc ([storytelling-arc.md](./references/storytelling-arc.md)) | 5-Act Documentary Arc with chapters, evidence & limits |
| **Starter Template** | [resources/scene_template.html](./resources/scene_template.html) | [resources/scene_long_template.html](./resources/scene_long_template.html) |
| **Captions** | **Burned-in captions ON** (`y = 1445`, palette-matched) | **Burned-in narration captions OFF** (clean cinema frame + YouTube `subtitles.srt`) |
| **Voice Pacing** | `essayist` (`en-US-BrianMultilingualNeural`, `+3%`) | `essayist` (`+1%`) or `documentary` (`en-US-AndrewMultilingualNeural`, `+1%`) |

---

## Core 6-Step Creative Production Workflow

### 1. Invent the Topic's Visual World & Write `script.json`
- Read [references/craft-principles.md](./references/craft-principles.md) and [references/storytelling-arc.md](./references/storytelling-arc.md).
- **Before writing a single line of scene code, define a fresh Visual Brief for this specific topic:**
  1. **Color Palette & Surface Materiality:** Pick one of the 6 `VISUAL_WORLDS` in `motion_studio.js` OR invent a custom palette (`bg`, `bgCenter`, `paper`, `ink`, `accent`, `accent2`, `highlight`) and pair 2–3 contrasting tactile surfaces (`obsidian_spotlight`, `brushed_slate`, `engineering_blueprint`, `editorial_newsprint`, `linen_gallery`, `parchment_manuscript`).
  2. **Topic-Native Visual Metaphors:** Match diagram type to what each beat actually explains (scale contrast on shared ground plane, internal cutaway with glowing active flow path, animated line/bar data chart, macro-to-micro cognitive zoom, shattered geometric deconstruction, network flow graph, or tactile archival document).
  3. **Musical Mood:** Choose the best `--mood` for the topic (`curious`, `cinematic`, `tech_pulse`, `noir_investigation`, `uplifting_wonder`).
- Verify all facts, dates, and numbers from primary sources and write `<project>/script.json` with `"format": "short"` or `"format": "long"`, `"mood": "<mood>"`, and per-scene `sfx` cues (`slide`, `marker`, `pop`, `tick`, `whoosh`, `riser`, `chime`, `click`).

### 2. Generate 3–6 Bespoke Editorial Artworks
- Use `image-generator` to create custom, text-free editorial illustrations/plates tailored strictly to this topic (e.g., vintage patent lithograph, isolated macro specimen photo, archival engraving, cutaway object photograph, museum-grade painterly illustration) saved into `<project>/assets/`.

### 3. Generate Voiceover, Word Timings & `.srt` Subtitles
- Read [references/voice-and-audio.md](./references/voice-and-audio.md) for audited voice presets and ElevenLabs profiles.
- Run:
  ```powershell
  python "<skill_dir>/scripts/generate_voiceover.py" `
    --script "<project>/script.json" `
    --out "<project>" `
    --format short `
    --preset essayist
  ```
  *(Pass `--format long` for 16:9 documentaries. Exports `narration.mp3`, `timing.json`, and `subtitles.srt`.)*

### 4. Synthesize Topic-Matched Underscore & Foley SFX
- Run:
  ```powershell
  python "<skill_dir>/scripts/generate_soundtrack.py" `
    --project "<project>" `
    --mood tech_pulse
  ```
  *(Run `--list-moods` to see all 5 musical moods. Mixes cleanly underneath `narration.mp3` into `mixed_audio.wav`.)*

### 5. Build Bespoke Animated Scenes with `motion_studio.js`
- Copy [resources/motion_studio.js](./resources/motion_studio.js) and the appropriate starter (`scene_template.html` or `scene_long_template.html`) into `<project>/scene.html`.
- Combine `MotionStudio`'s composable building blocks with **custom Canvas 2D drawings written specifically for this video's topic**:
  - **Surfaces & Lighting:** `drawSurface()`, `drawVolumetricRay()`, `drawSpotlight()`
  - **Camera 2D Rig:** `withCamera({ x, y, zoom, rot, driftT, shake })` for cognitive zooms, tabletop pans & subtle organic motion
  - **Custom Vector & Physics Animations:** `drawStrokePath()`, `drawFlowParticles()`, `drawFieldLines()`, `StudioMath.spring()`
  - **Data & Mechanisms:** `drawLineChart()`, `drawBarChart()`, `drawGaugeMeter()`, `drawCalloutPointer()`, `drawForceArrow()`, `drawSplitView()`, `drawTimeline()`
  - **Tactile Paper & Archival Craft:** `drawFramedPrint()`, `drawTornCutout()`, `drawDieCutSticker()` (die-cut paper border around *any* custom drawing), `drawShatteredSlices()`, `drawEditorialCard()`, `drawHighlighter()`, `drawUnderline()`
  - **Editorial Typography:** `drawHeadline()`, `drawStatCounter()`, `drawChapterCard()`, `drawCitation()`, `renderCaptions()`

### 6. Preview Every Scene, Polish, Then Render Final MP4
- **Always preview first** (renders 1 PNG keyframe per scene in ~8–15s):
  ```powershell
  node "<skill_dir>/scripts/render_short.mjs" `
    --project "<project>" `
    --preview
  ```
- Inspect EVERY preview PNG in `<project>/preview_frames/` using `read_file`. Fix any text clipping, overlap, low contrast, or awkward framing BEFORE full encoding.
- Render final `30 fps` H.264 + AAC `.mp4` (auto-detects `1080×1920` or `1920×1080` from `timing.json`):
  ```powershell
  node "<skill_dir>/scripts/render_short.mjs" `
    --project "<project>" `
    --out "<workspace>/<Final_Video>.mp4"
  ```
- Verify the final `.mp4` streams and duration with `ffmpeg -i`.

---

## References & Resources
- **Craft Principles & Visual Worlds:** [references/craft-principles.md](./references/craft-principles.md)
- **Short (4-Beat) & Long (5-Act) Blueprints:** [references/storytelling-arc.md](./references/storytelling-arc.md)
- **Voices, Moods & Foley Guide:** [references/voice-and-audio.md](./references/voice-and-audio.md)
- **Modular Motion SDK:** [resources/motion_studio.js](./resources/motion_studio.js)
- **Starter Templates:** [scene_template.html](./resources/scene_template.html) (9:16) | [scene_long_template.html](./resources/scene_long_template.html) (16:9)
- **Script Schemas:** [script_example.json](./examples/script_example.json) | [long_documentary_example.json](./examples/long_documentary_example.json)
