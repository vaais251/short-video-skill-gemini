#!/usr/bin/env python3
"""
shorts-skill v2 — Topic-Adaptive Documentary Score & Tactile Foley Mixer.

Supports 5 distinct musical moods so every video sounds tailored to its topic:
  - curious            : Warm felt-piano & gentle plucked harmonics (design, everyday mysteries, history)
  - cinematic          : Deep resonant cello & wide evolving 3-act chords (major documentaries, economics)
  - tech_pulse         : Subtle muted analog pulse & glassy arpeggios (AI, chips, computing, physics)
  - noir_investigation : Sparse moody bass & dark Rhodes chords (scandals, hidden systems, finance)
  - uplifting_wonder   : Luminous open fifths, warm strings & soft chimes (space, breakthroughs, nature)

Plus 8 foley SFX cue types in script.json:
  slide, marker, pop, tick, whoosh, riser, chime, click
"""

import argparse
import glob
import json
import os
import shutil
import subprocess
import wave
import numpy as np

SR = 44100

MOODS = {
    "curious": {
        "chords": [
            [146.83, 220.00, 293.66, 349.23],  # Dm7
            [116.54, 174.61, 293.66, 349.23],  # Bbmaj7
            [130.81, 196.00, 261.63, 329.63],  # C
            [110.00, 164.81, 261.63, 329.63],  # Am
        ],
        "style": "felt_piano",
        "chord_sec": 8.0,
        "description": "Warm felt-piano & gentle plucked harmonics (design, everyday objects, history)"
    },
    "cinematic": {
        "chords": [
            [130.81, 196.00, 246.94, 329.63],  # Cmaj7
            [110.00, 164.81, 220.00, 261.63],  # Am
            [174.61, 220.00, 261.63, 329.63],  # Fmaj7
            [146.83, 220.00, 261.63, 329.63],  # Dm9
        ],
        "style": "cello_strings",
        "chord_sec": 10.0,
        "description": "Deep resonant cello & wide 3-act documentary strings (biographies, economics)"
    },
    "tech_pulse": {
        "chords": [
            [164.81, 246.94, 293.66, 392.00],  # Em7
            [130.81, 196.00, 246.94, 329.63],  # Cmaj7
            [110.00, 164.81, 196.00, 293.66],  # Am11
            [123.47, 185.00, 246.94, 293.66],  # Bm7
        ],
        "style": "analog_pulse",
        "chord_sec": 8.0,
        "description": "Subtle muted analog pulse & glassy arpeggios (AI, semiconductors, physics, engineering)"
    },
    "noir_investigation": {
        "chords": [
            [110.00, 164.81, 196.00, 261.63],  # Am7
            [116.54, 174.61, 207.65, 293.66],  # Bbm/maj
            [146.83, 220.00, 261.63, 349.23],  # Dm7
            [123.47, 164.81, 196.00, 246.94],  # Em/B
        ],
        "style": "sparse_noir",
        "chord_sec": 9.0,
        "description": "Sparse moody bass & dark Rhodes intervals (hidden systems, scandals, investigations)"
    },
    "uplifting_wonder": {
        "chords": [
            [174.61, 261.63, 329.63, 392.00],  # Fmaj9
            [196.00, 293.66, 329.63, 440.00],  # G6
            [130.81, 196.00, 293.66, 329.63],  # Cadd9
            [110.00, 196.00, 261.63, 329.63],  # Am7
        ],
        "style": "luminous_chimes",
        "chord_sec": 9.0,
        "description": "Luminous open fifths, warm strings & gentle chimes (space, science breakthroughs, art)"
    }
}


def find_ffmpeg(explicit_path: str = None) -> str:
    if explicit_path and os.path.isfile(explicit_path):
        return explicit_path
    found = shutil.which("ffmpeg")
    if found:
        return found
    candidates = [r"C:\ffmpeg\bin\ffmpeg.exe", r"C:\Program Files\ffmpeg\bin\ffmpeg.exe"]
    local_app = os.environ.get("LOCALAPPDATA", "")
    if local_app:
        candidates.extend(glob.glob(os.path.join(local_app, "CapCut", "Apps", "*", "ffmpeg.exe")))
    for c in candidates:
        if os.path.isfile(c):
            return c
    raise FileNotFoundError("Could not locate ffmpeg. Install ffmpeg or pass --ffmpeg <path>.")


def build_soundtrack(project_dir: str, mood_name: str = None, narration_path: str = None, ffmpeg_path: str = None, music_gain: float = None):
    timing_path = os.path.join(project_dir, "timing.json")
    with open(timing_path, "r", encoding="utf-8") as f:
        timing = json.load(f)

    dur = float(timing["duration"])
    is_long = timing.get("format") == "long" or dur > 180.0
    chosen_mood = mood_name or timing.get("mood") or ("cinematic" if is_long else "curious")
    if chosen_mood not in MOODS:
        chosen_mood = "curious"
    cfg = MOODS[chosen_mood]
    gain = music_gain if music_gain is not None else (0.095 if is_long else 0.11)

    n_samples = int(np.ceil(dur * SR))
    t = np.arange(n_samples, dtype=np.float64) / SR
    rng = np.random.default_rng(108)

    pad = np.zeros(n_samples, dtype=np.float64)
    chord_len = cfg["chord_sec"] * (1.15 if is_long else 1.0)
    chords = cfg["chords"]
    style = cfg["style"]

    for idx in range(int(np.ceil(dur / chord_len))):
        c_start = idx * chord_len
        c_end = min(dur, (idx + 1) * chord_len)
        i0, i1 = int(c_start * SR), int(c_end * SR)
        if i1 <= i0:
            continue
        seg_t = np.arange(i1 - i0) / SR
        env = np.ones_like(seg_t)
        fn = int(min(1.6, (c_end - c_start) * 0.35) * SR)
        if 0 < fn < len(env):
            env[:fn] = 0.5 - 0.5 * np.cos(np.pi * np.linspace(0, 1, fn))
            env[-fn:] = 0.5 - 0.5 * np.cos(np.pi * np.linspace(1, 0, fn))

        freqs = chords[idx % len(chords)]
        sig = np.zeros_like(seg_t)

        # Warm harmonic pad base
        for k, freq in enumerate(freqs):
            detune = 1.0 + 0.0018 * (k - 1.5)
            amp = 0.26 if k == 0 else (0.17 if k == 1 else 0.10)
            sig += amp * np.sin(2 * np.pi * freq * seg_t)
            if style in ("cello_strings", "luminous_chimes"):
                sig += (amp * 0.32) * np.sin(2 * np.pi * freq * 2.0 * detune * seg_t)
            if k == 0:
                sig += 0.22 * np.sin(2 * np.pi * (freq * 0.5) * seg_t)

        # Style-specific rhythmic/melodic texture
        if style == "analog_pulse":
            # Subtle muted 8th-note synth pulse on bass root + soft glassy pings
            pulse_env = 0.65 + 0.35 * np.sin(2 * np.pi * 2.0 * seg_t) ** 4
            sig *= pulse_env
            for step in range(int((c_end - c_start) / 1.0)):
                nt0 = step * 1.0
                ni0 = int(nt0 * SR)
                nt = seg_t[ni0:] - nt0
                p_env = np.exp(-nt * 4.2) * (1.0 - np.exp(-nt * 80.0))
                f_note = freqs[step % len(freqs)] * 2.0
                sig[ni0:] += 0.09 * p_env * np.sin(2 * np.pi * f_note * nt)
        elif style == "sparse_noir":
            # Slow moody Rhodes-like bell interval once per bar
            for n_i, freq in enumerate([freqs[3], freqs[2]]):
                nt0 = n_i * (chord_len * 0.48)
                if nt0 < (c_end - c_start):
                    ni0 = int(nt0 * SR)
                    nt = seg_t[ni0:] - nt0
                    p_env = np.exp(-nt * 0.9) * (1.0 - np.exp(-nt * 35.0))
                    sig[ni0:] += 0.11 * p_env * (np.sin(2 * np.pi * freq * nt) + 0.25 * np.sin(2 * np.pi * freq * 3.0 * nt) * np.exp(-nt * 3.5))
        elif style == "luminous_chimes":
            for n_i, freq in enumerate([freqs[2] * 2.0, freqs[3] * 2.0, freqs[1] * 2.0]):
                nt0 = n_i * 2.6
                if nt0 < (c_end - c_start):
                    ni0 = int(nt0 * SR)
                    nt = seg_t[ni0:] - nt0
                    p_env = np.exp(-nt * 1.1) * (1.0 - np.exp(-nt * 50.0))
                    sig[ni0:] += 0.09 * p_env * np.sin(2 * np.pi * freq * nt)
        else:
            # felt_piano & cello_strings gentle arpeggio
            step_sec = 2.4 if is_long else 2.0
            for n_i, freq in enumerate([freqs[2], freqs[3], freqs[1], freqs[2] * 2.0]):
                nt0 = n_i * step_sec
                if nt0 < (c_end - c_start):
                    ni0 = int(nt0 * SR)
                    nt = seg_t[ni0:] - nt0
                    p_env = np.exp(-nt * 1.45) * (1.0 - np.exp(-nt * 45.0))
                    sig[ni0:] += 0.12 * p_env * (np.sin(2 * np.pi * freq * nt) + 0.25 * np.sin(2 * np.pi * freq * 2.0 * nt) * np.exp(-nt * 2.5))

        pad[i0:i1] += sig * env

    swell = np.ones(n_samples, dtype=np.float64) * 0.86
    swell += 0.16 * np.clip((t - dur * 0.55) / 5.0, 0.0, 1.0)
    swell += 0.14 * np.clip((t - dur * 0.80) / 4.0, 0.0, 1.0)
    end_fade = int((2.2 if is_long else 1.5) * SR)
    if end_fade < n_samples:
        swell[-end_fade:] *= np.linspace(1.0, 0.0, end_fade)
    music = pad * swell * gain

    # 8 tactile foley synthesizers
    sfx = np.zeros(n_samples, dtype=np.float64)

    def add_slide(t0, d=0.28, amp=0.10):
        i0, n = int(t0 * SR), int(d * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        ns = rng.normal(0, 1, n)
        bp = np.convolve(ns, np.ones(18) / 18.0, mode="same") - np.convolve(ns, np.ones(64) / 64.0, mode="same")
        sfx[i0:i0 + n] += bp * (np.sin(np.pi * np.linspace(0, 1, n)) ** 1.4) * amp

    def add_marker(t0, d=0.44, amp=0.08):
        i0, n = int(t0 * SR), int(d * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        ns = rng.normal(0, 1, n)
        hp = np.convolve(ns, np.ones(8) / 8.0, mode="same") - np.convolve(ns, np.ones(24) / 24.0, mode="same")
        sfx[i0:i0 + n] += hp * (np.sin(np.pi * np.linspace(0, 1, n)) ** 0.9) * amp

    def add_pop(t0, freq=220.0, amp=0.11):
        i0, n = int(t0 * SR), int(0.12 * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        lt = np.arange(n) / SR
        sfx[i0:i0 + n] += np.sin(2 * np.pi * np.cumsum(freq * np.exp(-lt * 14.0)) / SR) * np.exp(-lt * 28.0) * amp

    def add_tick(t0, amp=0.09):
        i0, n = int(t0 * SR), int(0.035 * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        lt = np.arange(n) / SR
        sfx[i0:i0 + n] += np.sin(2 * np.pi * 1650.0 * lt) * np.exp(-lt * 120.0) * amp

    def add_whoosh(t0, d=0.38, amp=0.12):
        i0, n = int(t0 * SR), int(d * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        ns = rng.normal(0, 1, n)
        lp = np.convolve(ns, np.ones(40) / 40.0, mode="same")
        sfx[i0:i0 + n] += lp * (np.sin(np.pi * np.linspace(0, 1, n)) ** 1.8) * amp

    def add_riser(t0, d=1.8, amp=0.09):
        i0, n = int(t0 * SR), int(d * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        lt = np.arange(n) / SR
        f_sw = np.linspace(110.0, 440.0, n)
        env = (lt / d) ** 2 * np.exp(-np.maximum(0, lt - d * 0.92) * 20.0)
        sfx[i0:i0 + n] += np.sin(2 * np.pi * np.cumsum(f_sw) / SR) * env * amp

    def add_chime(t0, freq=587.33, d=3.8, amp=0.09):
        i0, n = int(t0 * SR), int(d * SR)
        if i0 < 0 or i0 + n >= n_samples: return
        lt = np.arange(n) / SR
        env = (1.0 - np.exp(-lt * 8.0)) * np.exp(-lt * 0.85)
        sfx[i0:i0 + n] += (np.sin(2 * np.pi * freq * lt) + 0.3 * np.sin(2 * np.pi * freq * 1.5 * lt)) * env * amp

    segs = timing["segments"]
    for s in segs:
        st = float(s["sceneStart"])
        if st > 0.2:
            add_whoosh(st - 0.08, 0.30, 0.09) if is_long else add_slide(st)
            if "chapter" in s:
                add_chime(st, 440.0, 3.2, 0.08)
        for cue in s.get("sfx", []):
            ct = st + float(cue.get("offset", 0.5))
            tp = cue.get("type", "pop")
            if tp == "marker": add_marker(ct)
            elif tp == "slide": add_slide(ct)
            elif tp == "tick" or tp == "click": add_tick(ct)
            elif tp == "whoosh": add_whoosh(ct)
            elif tp == "riser": add_riser(ct)
            elif tp in ("chime", "string"): add_chime(ct, float(cue.get("freq", 587.33)))
            else: add_pop(ct)

    if segs:
        add_chime(float(segs[-1]["sceneStart"]) + 0.8, 523.25, 4.5, 0.09)

    bed = np.clip(music + sfx, -0.95, 0.95)
    bed_wav = os.path.join(project_dir, "music_bed.wav")
    with wave.open(bed_wav, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((bed * 32767.0).astype(np.int16).tobytes())

    narration = narration_path or os.path.join(project_dir, "narration.mp3")
    mixed_wav = os.path.join(project_dir, "mixed_audio.wav")
    ff = find_ffmpeg(ffmpeg_path)
    cmd = [
        ff, "-y", "-i", narration, "-i", bed_wav,
        "-filter_complex",
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.18[vo];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.85[bg];"
        "[vo][bg]amix=inputs=2:duration=longest:dropout_transition=2:normalize=0,alimiter=limit=0.95[out]",
        "-map", "[out]", "-c:a", "pcm_s16le", mixed_wav
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError("FFmpeg mix failed:\n" + res.stderr[-1500:])
    print(f"AUDIO_MIX_OK (mood={chosen_mood}, format={'long' if is_long else 'short'}): {mixed_wav} ({os.path.getsize(mixed_wav) / 1024 / 1024:.2f} MB)")


def main():
    parser = argparse.ArgumentParser(description="Synthesize topic-adaptive documentary score & foley SFX.")
    parser.add_argument("--list-moods", action="store_true", help="List available musical moods and exit")
    parser.add_argument("--project", help="Project folder containing timing.json and narration.mp3")
    parser.add_argument("--mood", choices=list(MOODS.keys()), default=None, help="Musical mood matched to topic")
    parser.add_argument("--narration", default=None, help="Optional custom narration path (e.g. ElevenLabs)")
    parser.add_argument("--ffmpeg", default=None, help="Optional explicit ffmpeg path")
    parser.add_argument("--music-gain", type=float, default=None, help="Optional underscore volume override")
    args = parser.parse_args()

    if args.list_moods:
        print("Available topic-adaptive musical moods:")
        for k, v in MOODS.items():
            print(f"  {k:20s} | {v['description']}")
        return
    if not args.project:
        parser.error("--project is required unless --list-moods is set.")
    build_soundtrack(args.project, args.mood, args.narration, args.ffmpeg, args.music_gain)


if __name__ == "__main__":
    main()
