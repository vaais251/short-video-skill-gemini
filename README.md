# `shorts-skill` — Tactile Documentary Shorts & Long-Form Video Skill

One unified Antigravity skill and zero-dependency production pipeline for creating **BOTH**:
- **YouTube Shorts (`1080×1920`, 9:16 vertical)** — fast 60–150s curiosity explainers with burned-in yellow-pill captions
- **Long-Form YouTube Documentaries (`1920×1080`, 16:9 widescreen)** — deep 4–8 minute cinematic essays with split-screen comparisons, chronological timeline rails, archival lower-third citations, evolving 3-mood documentary score, clean caption-free visuals, and auto-exported `subtitles.srt` for YouTube CC

Inspired by Fineas Jackson's tactile collage & chalkboard documentary style — **100% animated with no talking-head host required**.

---

## Just Tell Antigravity Which Format You Want

Once installed, you only need to remember one skill name — **`shorts-skill`**:

- **For a Short (9:16):**
  > *"Use `shorts-skill` to create a **short** about why ship hulls were painted with zebra stripes in WWI."*
- **For a Long Documentary (16:9):**
  > *"Use `shorts-skill` to create a **long documentary** about how deep-sea cables connect the internet."*

---

## What's Inside

- **14 Aspect-Adaptive Visual Primitives (`collage_engine.js`):**
  - *Core Collage & Science Primitives:* matte impasto charcoal chalkboard (`chalkBg`), warm dark radial-vignette stage (`radialBg`), aged handwritten parchment (`parchmentBg`), white-bordered stop-motion paper-cutout stick figures & terracotta mascot, framed archival photos & hand-torn paper stickers, editorial cards with animated yellow marker highlights, dark-mode posts with yellow underlines, sliced Cubist shatter planes, glowing terracotta physics cross-sections, 3D clay sphere `1–7` zoom-out grid, dense silver interference waves + terracotta nodal line, rising ivory/ember branching filaments, volumetric sunbeams & year stamps.
  - *Long-Form Widescreen Primitives:* horizontal chronological timeline rail (`drawTimelineRail`), split-screen comparison (`drawSplitComparison`), film-grade chapter reveal (`drawChapterReveal`), and museum-style lower-third citations (`drawLowerThirdCitation`).
- **Audited Voice Presets (`edge-tts` + ElevenLabs profile):**
  - **`essayist` (Default):** `en-US-BrianMultilingualNeural` — approachable, casual, sincere young essayist (`+3%` for shorts, `+1%` for long docs).
  - **`documentary`:** `en-US-AndrewMultilingualNeural` — warm, confident documentary narrator.
  - **`curious_uk`**, **`warm_female`**, **`authoritative`**, plus full ElevenLabs swap-in support.
- **Zero-Dependency Renderer (`render_short.mjs`):**
  - Uses Node 22+ built-in `WebSocket` + headless Chrome CDP + auto-detected FFmpeg (`libx264` or Windows `h264_mf`), auto-configuring `1080×1920` or `1920×1080` from `timing.json`.

---

## Repository Layout

```text
shorts-skill/
├── README.md
├── .gitignore
├── install.ps1
└── skills/
    └── shorts-skill/
        ├── SKILL.md
        ├── references/
        │   ├── visual-language.md
        │   ├── storytelling-arc.md
        │   └── voice-and-audio.md
        ├── scripts/
        │   ├── generate_voiceover.py
        │   ├── generate_soundtrack.py
        │   └── render_short.mjs
        ├── resources/
        │   ├── collage_engine.js
        │   ├── scene_template.html          # 9:16 Short starter
        │   └── scene_long_template.html     # 16:9 Long Documentary starter
        └── examples/
            ├── script_example.json          # Short script schema
            └── long_documentary_example.json # 5-Act Long Documentary schema
```

## Quick Installation

```powershell
.\install.ps1
```

## CLI Quick Reference

```powershell
# Short (1080x1920, burned-in captions ON)
python skills/shorts-skill/scripts/generate_voiceover.py --script my_short/script.json --out my_short --format short --preset essayist
python skills/shorts-skill/scripts/generate_soundtrack.py --project my_short
node   skills/shorts-skill/scripts/render_short.mjs --project my_short --preview
node   skills/shorts-skill/scripts/render_short.mjs --project my_short --out my_short.mp4

# Long Documentary (1920x1080, clean cinema video + YouTube subtitles.srt)
python skills/shorts-skill/scripts/generate_voiceover.py --script my_doc/script.json --out my_doc --format long --preset documentary
python skills/shorts-skill/scripts/generate_soundtrack.py --project my_doc
node   skills/shorts-skill/scripts/render_short.mjs --project my_doc --preview
node   skills/shorts-skill/scripts/render_short.mjs --project my_doc --out my_doc.mp4
```
