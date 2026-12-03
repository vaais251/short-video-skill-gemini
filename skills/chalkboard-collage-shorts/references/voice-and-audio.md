# Voice Selection & Audio Design Guide

The voice is half the magic of a Fineas Jackson–style Short: it should feel like a **smart, curious friend leaning across a wooden desk telling you an unbelievable true story** — never a booming movie-trailer announcer or hyperactive TikTok shouter.

---

## 1. Audited Built-In Neural Voice Presets (`edge-tts`)

All presets below were audited directly against Microsoft Neural TTS (`edge-tts`) and tested for natural documentary cadence, conversational warmth, and accurate word-boundary timestamps:

| Preset Name | `edge-tts` Voice ID | Rate / Pitch | Character & Best Use |
|---|---|---|---|
| **`essayist` (Recommended Default)** | `en-US-BrianMultilingualNeural` | `+3%` / `-1Hz` | **Approachable, Casual, Sincere.** Closest match to Fineas Jackson's intimate, thoughtful young-essayist tone — warm, unforced, reflective. |
| **`documentary`** | `en-US-AndrewMultilingualNeural` | `+4%` / `-2Hz` | **Warm, Confident, Authentic, Honest.** Slightly deeper authority; ideal for AI, math, physics, and deep-tech breakthroughs. |
| **`curious_uk`** | `en-GB-RyanNeural` | `+2%` / `-1Hz` | **Friendly, Crisp British.** Great for history-of-science, art, and museum-archive essays. |
| **`warm_female`** | `en-US-AvaMultilingualNeural` | `+2%` / `+0Hz` | **Expressive, Caring, Pleasant.** Clean, warm female essayist narration. |
| **`authoritative`** | `en-US-ChristopherNeural` | `+2%` / `-2Hz` | **Reliable, Measured Authority.** Best for investigative or serious historical narratives. |

Pass `--preset <name>` to `scripts/generate_voiceover.py` (defaults to `essayist`).

---

## 2. ElevenLabs Production Profile (Optional Upgrade)

When producing flagship episodes with **ElevenLabs** (matching Vaais Unfold's master workflow):
- **Voice Archetype:** Young-adult conversational male storyteller with slight warmth and natural breathiness (e.g., *Brian*, *Liam*, *Chris*, or a custom calm documentary narrator voice).
- **Recommended Starting Settings** *(confirm against your active ElevenLabs model UI)*:
  - **Stability:** `0.42 – 0.52` (expressive without sounding erratic)
  - **Similarity Boost:** `0.75`
  - **Style Exaggeration:** `0.00 – 0.15` (keep restrained so it stays authentic)
  - **Speed / Pitch:** Always keep final playback at **original `1.00×` speed and pitch** (never artificially speed up to `1.15×`).
- **Pacing Target:** ~140–155 spoken words per minute with natural micro-pauses after twists, dates, and the closing question.

---

## 3. Minimalist Underscore & Tactile Foley Design

Handled automatically by `scripts/generate_soundtrack.py`:
1. **Ambient Underscore (`-18` to `-22 LUFS` under voice):**
   - Slow contemplative minor-to-major progression (`Dm7 → Bbmaj7 → C → Am`) using a warm sub-cello pad + delicate felt-piano arpeggios.
   - Gently lifts in energy during the breakthrough / twist beat and swells softly during the philosophical finale, fading cleanly out over the final `1.6s`.
2. **Tactile Paper-Craft Foley SFX:**
   - **Cardstock Paper Slide:** Soft band-passed rustle on scene cuts and card entrances.
   - **Felt-Tip Marker Swish:** Crisp high-mid brush noise synced to every animated yellow highlighter sweep.
   - **Soft Cork/Sticker Pop:** Subtle downward-pitched thump when paper cutouts pop or peek onto the chalkboard.
   - **Bowed Harmonic String Swell:** Warm harmonic chime (`D5`/`A4`/`C5`) on the discovery peak and bowed-line finale.
3. **Final Audio Mix:**
   - Narration gently normalized and centered; underscore + foley blended underneath with soft peak limiting (`alimiter=limit=0.95`) at `44.1 kHz` stereo, encoded to `192 kbps` AAC in the final MP4.
