# Voice Selection, Musical Moods & Foley Guide

The voice and soundscape should feel like a **smart, curious storyteller leaning across a quiet studio desk** — intimate, measured, tactile, and matched to the subject matter.

---

## 1. Audited Built-In Neural Voice Presets (`edge-tts`)

Passed via `--preset <name>` in `scripts/generate_voiceover.py` (automatically slows slightly in `--format long` for calmer documentary breathing room):

| Preset | `edge-tts` Voice ID | Short / Long Rate | Tone & Ideal Use |
|---|---|---|---|
| **`essayist` (Default)** | `en-US-BrianMultilingualNeural` | `+3%` / `+1%` | **Approachable, Casual, Sincere.** Intimate young essayist — ideal default for both Shorts and narrative documentaries. |
| **`documentary`** | `en-US-AndrewMultilingualNeural` | `+4%` / `+1%` | **Warm, Confident, Authentic.** Slightly deeper gravitas for deep-tech, economics, physics, and flagship 5–8 min docs. |
| **`curious_uk`** | `en-GB-RyanNeural` | `+2%` / `+0%` | **Friendly, Crisp British.** Museum history, art, inventions, science mysteries. |
| **`warm_female`** | `en-US-AvaMultilingualNeural` | `+2%` / `+0%` | **Expressive, Caring, Warm.** Clean female documentary storyteller. |
| **`authoritative`** | `en-US-ChristopherNeural` | `+2%` / `+0%` | **Reliable, Measured Authority.** Serious investigative or historical documentaries. |

### Optional ElevenLabs Profile
When using custom ElevenLabs recordings (`--narration path/to/recording.mp3` in `generate_soundtrack.py`):
- Keep playback at **original `1.00×` speed & pitch** (never artificially speed up).
- Warm conversational narrator archetype (stability `0.42–0.52`, similarity boost `0.75`, restrained style `0.00–0.15`, ~140–155 WPM).

---

## 2. Topic-Adaptive Musical Moods (`--mood`)

Never reuse one identical soundtrack for every topic! Pass `--mood <name>` to `scripts/generate_soundtrack.py` (or set `"mood"` in `script.json`):

| Mood ID | Sonic Character | Best Topics |
|---|---|---|
| **`curious`** | Warm felt-piano arpeggios & soft cello pad | Everyday mysteries, design, inventions, material history |
| **`cinematic`** | Deep resonant cello & wide evolving chords | Biographies, macroeconomics, major 5–8 min documentaries |
| **`tech_pulse`** | Subtle muted analog pulse & glassy pings | AI, semiconductors, computing, physics, engineering |
| **`noir_investigation`** | Sparse moody bass & dark Rhodes bell intervals | Hidden systems, financial paradoxes, scandals, puzzles |
| **`uplifting_wonder`** | Luminous open fifths, warm strings & chimes | Breakthroughs, space, biology, art, closing wonder |

---

## 3. Tactile Foley Cue Library (`sfx` in `script.json`)

Add targeted foley cues per segment using `"sfx": [{"type": "<type>", "offset": 2.4}]`:
- `slide` — tactile cardstock/paper sheet slide
- `marker` — felt-tip yellow highlighter brush swish
- `pop` — subtle cork/element pop-in thump
- `tick` / `click` — crisp mechanical counter tick or shutter click
- `whoosh` — soft cinematic camera whip-pan air movement
- `riser` — 1.8s tension build before a major reveal or twist
- `chime` — warm harmonic discovery chime (optional `"freq"`, e.g. `523.25` or `587.33`)
