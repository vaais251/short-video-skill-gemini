---
name: shorts-skill
description: >-
  Create tactile, museum-grade animated YouTube Shorts (1080x1920, 9:16) AND
  long-form YouTube documentaries (1920x1080, 16:9) in the dark chalkboard,
  radial-vignette collage, paper-cutout sticker, archival document, and
  procedural science-animation style inspired by Fineas Jackson (without needing
  a talking-head host). Use this skill whenever the user asks to create a Short
  or a long YouTube documentary/explainer in this tactile animated style, with
  synchronized voiceover, ambient score, foley SFX, and captions/subtitles.
---

# `shorts-skill` — Tactile Collage Shorts & Long-Form Documentary Skill

Produce complete, ready-to-upload **YouTube Shorts (`1080×1920`, 9:16)** OR **Long-Form YouTube Documentaries (`1920×1080`, 16:9)** in one unified tactile motion-graphics style: matte charcoal chalkboard & warm radial-vignette stages, stop-motion paper-cutout characters, hand-torn archival stickers, animated yellow marker highlights, glowing vector physics diagrams, procedural science animations, synchronized narration, evolving ambient score + foley SFX, and format-appropriate captions.

> **100% Animated by Default:** Replicates the full tactile editorial-essay visual language with **no talking-head footage required**.

---

## Step 0: Choose Format (`short` vs `long`)

Determine whether the user wants a **Short** or a **Long Documentary** (if unspecified, ask or infer from context):

| Setting | `short` (YouTube Short) | `long` (YouTube Documentary) |
|---|---|---|
| **Resolution** | `1080 × 1920` (9:16 portrait), `30 fps` | `1920 × 1080` (16:9 widescreen), `30 fps` |
| **Target Duration** | `60–150s` (sweet spot `90–120s`, ~190–260 words) | `4–8 min` (sweet spot `~5 min`, ~650–1,100 words) |
| **Story Arc** | 4-Beat Curiosity Arc (see [storytelling-arc.md](./references/storytelling-arc.md)) | 5-Act Documentary Arc with chapters, evidence & limitations |
| **Starter Template** | [resources/scene_template.html](./resources/scene_template.html) | [resources/scene_long_template.html](./resources/scene_long_template.html) |
| **Captions Rule** | **Burned-in yellow-pill captions ON** (`y = 1445`) | **Burned-in narration captions OFF** (clean cinema frame + exported `subtitles.srt` for YouTube CC) |
| **Audio Score** | Contemplative felt-piano/cello bed + tactile foley | Multi-act evolving score (Mystery → Tension → Wonder) + chapter swells |
| **Default Voice** | `essayist` (`en-US-BrianMultilingualNeural`, `+3%`) | `essayist` (`+1%`) or `documentary` (`en-US-AndrewMultilingualNeural`, `+1%`) |

---

## Core 6-Step Production Workflow

### 1. Research & Write `script.json`
- Read [references/storytelling-arc.md](./references/storytelling-arc.md) for the **Short (4-Beat)** or **Long Documentary (5-Act)** narrative structure.
- Verify surprising numbers, dates, and primary sources before drafting.
- Create `<project>/script.json` with `"format": "short"` or `"format": "long"`, modeled on:
  - Short example: [examples/script_example.json](./examples/script_example.json)
  - Long documentary example: [examples/long_documentary_example.json](./examples/long_documentary_example.json)

### 2. Generate Archival & Painterly Visual Assets
- Use `image-generator` to create custom editorial images (no text inside images) saved into `<project>/assets/`:
  - **Short:** 2–4 images (archival engraving/portrait, historical artifact/lab plate, painterly closing artwork).
  - **Long Documentary:** 4–8 images (key figures, archival schematics/photos, comparison plates, museum artwork).

### 3. Generate Voiceover, Word Timings & `.srt` Subtitles
- Read [references/voice-and-audio.md](./references/voice-and-audio.md) for audited voice presets and ElevenLabs settings.
- Run with `--format short` or `--format long`:
  ```powershell
  python "<skill_dir>/scripts/generate_voiceover.py" `
    --script "<project>/script.json" `
    --out "<project>" `
    --format short `
    --preset essayist
  ```
  *(For long documentaries, pass `--format long` and optionally `--preset documentary`.)*
- Outputs `narration.mp3`, `timing.json` (with exact scene boundaries + `"showCaptions": true/false`), and `subtitles.srt` (ready for YouTube CC upload!).

### 4. Synthesize Underscore & Tactile Foley SFX
- Run:
  ```powershell
  python "<skill_dir>/scripts/generate_soundtrack.py" `
    --project "<project>"
  ```
- Automatically detects `short` vs `long` from `timing.json`: builds a tight underscore for Shorts or a 3-mood multi-act evolving documentary score with chapter swells for Long videos, mixed cleanly into `mixed_audio.wav`.

### 5. Build Animated Scenes (`scene.html`)
- Read [references/visual-language.md](./references/visual-language.md) for palette, typography, and layout safe zones.
- Copy [resources/collage_engine.js](./resources/collage_engine.js) and the right starter template (`scene_template.html` for Shorts or `scene_long_template.html` for Long documentaries) into `<project>/scene.html`.
- Compose scenes using `CollageEngine`'s aspect-adaptive primitives:
  - **Shared primitives:** `chalkBg`, `radialBg`, `parchmentBg`, `drawScientistCutout`, `drawOrangeMascot`, `drawFramedImage`, `drawTornSticker`, `drawArchivalCard`, `drawYellowHighlight`, `drawSlicedObject`, `drawThermalCrossSection`, `drawClaySphereGrid`, `drawContourWaveField`, `drawBranchingFilaments`, `drawVolumetricBeam`.
  - **Widescreen Long-Form primitives:** `drawSplitComparison` (side-by-side comparison with terracotta divider), `drawTimelineRail` (chronological horizontal timeline), `drawChapterReveal` (quiet film-grade chapter beat), `drawLowerThirdCitation` (archival source credit).

### 6. Preview Keyframes, Fix Overlaps, Then Render Final MP4
- **Always inspect previews first** (1 PNG per scene in ~8–15s):
  ```powershell
  node "<skill_dir>/scripts/render_short.mjs" `
    --project "<project>" `
    --preview
  ```
- Inspect the generated PNGs in `<project>/preview_frames/` using `read_file` to verify zero text overlap, clean margins, and crisp legibility.
- Render the final H.264 + AAC `.mp4` (auto-detects `1080×1920` for `short` or `1920×1080` for `long` from `timing.json`):
  ```powershell
  node "<skill_dir>/scripts/render_short.mjs" `
    --project "<project>" `
    --out "<workspace>/<Final_Video>.mp4"
  ```
- Verify the exported `.mp4` with `ffmpeg -i` to confirm resolution, `30 fps`, H.264 `yuv420p`, stereo AAC audio, and exact duration.

---

## References & Resources
- **Visual Grammar & Tokens:** [references/visual-language.md](./references/visual-language.md)
- **Short & Long Storytelling Blueprints:** [references/storytelling-arc.md](./references/storytelling-arc.md)
- **Voice Presets & Audio Mixing:** [references/voice-and-audio.md](./references/voice-and-audio.md)
- **Dual-Format Canvas Engine:** [resources/collage_engine.js](./resources/collage_engine.js)
- **Templates:** [scene_template.html](./resources/scene_template.html) (9:16 Short) | [scene_long_template.html](./resources/scene_long_template.html) (16:9 Long)
- **Example Scripts:** [script_example.json](./examples/script_example.json) (Short) | [long_documentary_example.json](./examples/long_documentary_example.json) (Long)
