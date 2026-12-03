# `shorts-skill` (v2) — Topic-Adaptive Tactile Editorial Motion Studio

An original Antigravity skill and zero-dependency motion-graphics studio for creating **BOTH**:
- **YouTube Shorts (`1080×1920`, 9:16 vertical)** — tight 60–150s visual explainers with palette-matched burned-in captions
- **Long-Form YouTube Documentaries (`1920×1080`, 16:9 widescreen)** — deep 4–8 minute cinematic visual essays with clean caption-free visuals and auto-exported YouTube `subtitles.srt`

### Built on "Steal Like an Artist" — Not Fixed Templates
Inspired by the *craft* of top tactile visual-essay channels (Fineas Jackson, Vox, 3Blue1Brown) without cloning anyone's stick figures, mascots, or locked backgrounds. Every video created with `shorts-skill` invents its **own fresh Visual World**:
- **6 Tactile Procedural Surfaces + Unlimited Custom Palettes:** `obsidian_spotlight`, `brushed_slate`, `engineering_blueprint`, `editorial_newsprint`, `linen_gallery`, `parchment_manuscript` — or any custom hex palette derived from your topic.
- **Modular Filmmaking SDK (`motion_studio.js`):**
  - `Camera2D` rig (pan, zoom, handheld drift, impact shake, multi-plane parallax)
  - Physics & procedural motion (`spring()`, stroke-by-stroke `drawStrokePath()`, `drawFlowParticles()`, `drawFieldLines()`, volumetric lighting)
  - Data & mechanism visuals (`drawLineChart()`, `drawBarChart()`, `drawGaugeMeter()`, `drawCalloutPointer()`, `drawForceArrow()`, `drawSplitView()`, `drawTimeline()`)
  - Tactile archival compositor (`drawFramedPrint()`, `drawTornCutout()`, `drawDieCutSticker()`, `drawShatteredSlices()`, `drawEditorialCard()`, `drawHighlighter()`, `drawUnderline()`)
  - Editorial typography (`drawHeadline()`, `drawStatCounter()`, `drawChapterCard()`, `drawCitation()`, smart `renderCaptions()`)
- **5 Topic-Adaptive Musical Moods + 8 Foley SFX:** `curious`, `cinematic`, `tech_pulse`, `noir_investigation`, `uplifting_wonder` + cardstock slides, marker swishes, mechanical ticks, camera whooshes, tension risers, and discovery chimes.
- **Audited Neural Voices (`edge-tts` + ElevenLabs support):** `essayist` (`en-US-BrianMultilingualNeural`), `documentary` (`en-US-AndrewMultilingualNeural`), `curious_uk`, `warm_female`, `authoritative`.

---

## Just Tell Antigravity What You Want

- **For a Short (9:16):**
  > *"Use `shorts-skill` to create a **short** explaining how subsea fiber-optic cables carry 99% of global internet traffic."*
- **For a Long Documentary (16:9):**
  > *"Use `shorts-skill` to create a **long documentary** on the history and physics of jet engines."*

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
        │   ├── craft-principles.md          # "Steal Like an Artist" playbook & 6 Visual Worlds
        │   ├── storytelling-arc.md          # 4-Beat Short & 5-Act Long Documentary arcs
        │   └── voice-and-audio.md           # Audited voices, 5 musical moods & 8 foley cues
        ├── scripts/
        │   ├── generate_voiceover.py        # Neural TTS + word timings + YouTube .srt export
        │   ├── generate_soundtrack.py       # 5-mood score + 8 foley synthesizers + FFmpeg mix
        │   └── render_short.mjs             # Zero-dependency Chrome CDP + FFmpeg renderer (9:16 & 16:9)
        ├── resources/
        │   ├── motion_studio.js             # Modular topic-adaptive HTML5 Canvas filmmaking SDK
        │   ├── scene_template.html          # 9:16 Short starter
        │   └── scene_long_template.html     # 16:9 Long Documentary starter
        └── examples/
            ├── script_example.json
            └── long_documentary_example.json
```

## Quick Installation

```powershell
.\install.ps1
```

## CLI Quick Reference

```powershell
# List voices & musical moods
python skills/shorts-skill/scripts/generate_voiceover.py --list-presets
python skills/shorts-skill/scripts/generate_soundtrack.py --list-moods

# Build a Short (9:16) or Long Documentary (16:9)
python skills/shorts-skill/scripts/generate_voiceover.py --script my_vid/script.json --out my_vid --format long --preset essayist
python skills/shorts-skill/scripts/generate_soundtrack.py --project my_vid --mood tech_pulse
node   skills/shorts-skill/scripts/render_short.mjs --project my_vid --preview
node   skills/shorts-skill/scripts/render_short.mjs --project my_vid --out my_vid.mp4
```
