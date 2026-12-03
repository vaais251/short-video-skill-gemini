# Chalkboard Collage Shorts — Antigravity Skill

An Antigravity agent skill and zero-bloat production pipeline for creating **tactile, museum-grade `1080×1920` (9:16) vertical explainer Shorts** inspired by Fineas Jackson's documentary Shorts (*Riemann Hypothesis & AI*, *Tyrian Purple*, *Cubist Camouflage*, and *Pyrex Glass*) — **100% animated with no talking-head host required**.

## What This Skill Teaches Your Agent

- **10 Reusable Visual Primitives (`collage_engine.js`):**
  1. Matte impasto charcoal chalkboard canvas (`chalkBg`)
  2. Warm dark radial-vignette museum stage (`radialBg`)
  3. Aged handwritten scientific parchment (`parchmentBg`)
  4. White-bordered stop-motion paper-cutout stick figures & terracotta mascot with 9fps micro-wiggle and cardboard stand bases
  5. Crisp cream-bordered archival frames & hand-torn paper sticker cutouts
  6. Editorial paper cards, animated yellow marker highlighter sweeps & dark-mode posts with animated yellow underlines
  7. Sliced-object Cubist diagonal shatter planes
  8. Glowing terracotta physics/thermal cross-section diagrams with dashed state outlines & force arrows
  9. 3D clay sphere `1–7` zoom-out matrix & dense silver interference waves bisected by a vibrating terracotta nodal line
  10. Rising ivory-silver branching filaments with ember tracers, volumetric sunbeams & clause-clean yellow-pill captions
- **4-Beat Curiosity Arc:** *Concrete Paradox Hook → Unexpected Origin Detour → Visual Mechanism & Twist → Philosophical/Practical Payoff*.
- **Audited Voice Presets (`edge-tts` + ElevenLabs profile):**
  - Default built-in neural voice: **`essayist` (`en-US-BrianMultilingualNeural`, `+3%` rate, `-1Hz` pitch)** — approachable, casual, sincere young essayist.
  - Secondary options: `documentary` (`en-US-AndrewMultilingualNeural`), `curious_uk` (`en-GB-RyanNeural`), `warm_female` (`en-US-AvaMultilingualNeural`), `authoritative` (`en-US-ChristopherNeural`), plus ElevenLabs swap-in support.
- **Zero-Dependency Rendering:** Deterministic headless Chrome CDP + FFmpeg (`libx264` or Windows `h264_mf` auto-detected) with fast `--preview` keyframe inspection before full 30fps MP4 encoding.

## Repository Layout

```text
chalkboard-collage-shorts-skill/
├── README.md
├── .gitignore
├── install.ps1
└── skills/
    └── chalkboard-collage-shorts/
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
        │   └── scene_template.html
        └── examples/
            └── script_example.json
```

## Quick Installation

Run the installer script to register the skill for both your current workspace (`.agents/skills/`) and global Antigravity discovery (`~/.gemini/config/skills/`):

```powershell
.\install.ps1
```

## Requirements

- **Python 3.10+** with `edge-tts` and `numpy` (`pip install edge-tts numpy`)
- **Node.js 22+** (uses built-in `WebSocket` — zero npm packages needed!)
- **Google Chrome** or **Microsoft Edge**
- **FFmpeg** (in `PATH` or auto-detected on Windows)

## Usage in Antigravity

Once installed, simply ask Antigravity in any new chat:

> *"Use the `chalkboard-collage-shorts` skill to create a 90-second Short explaining why ship hulls were painted with zebra stripes in WWI."*

Or run the CLI tools directly:

```powershell
# 1. List audited voice presets
python skills/chalkboard-collage-shorts/scripts/generate_voiceover.py --list-presets

# 2. Generate voiceover + exact clause-clean captions
python skills/chalkboard-collage-shorts/scripts/generate_voiceover.py --script my_short/script.json --out my_short --preset essayist

# 3. Synthesize felt-piano/cello score + tactile foley & mix
python skills/chalkboard-collage-shorts/scripts/generate_soundtrack.py --project my_short

# 4. Preview 1 keyframe PNG per scene
node skills/chalkboard-collage-shorts/scripts/render_short.mjs --project my_short --preview

# 5. Render final 1080x1920 30fps MP4
node skills/chalkboard-collage-shorts/scripts/render_short.mjs --project my_short --out my_short_final.mp4
```
