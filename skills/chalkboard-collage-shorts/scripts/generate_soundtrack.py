#!/usr/bin/env python3
"""
Chalkboard Collage Shorts — Minimalist Ambient Score & Tactile Foley Mixer.

Synthesizes a warm felt-piano + low cello drone underscore paired with subtle
cardstock paper slides, highlighter marker swishes, sticker pops, and closing
harmonic string swells, then mixes cleanly underneath narration.mp3 -> mixed_audio.wav.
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


def find_ffmpeg(explicit_path: str = None) -> str:
    if explicit_path and os.path.isfile(explicit_path):
        return explicit_path
    found = shutil.which("ffmpeg")
    if found:
        return found
    # Common Windows install locations (including CapCut bundled ffmpeg)
    candidates = [
        r"C:\ffmpeg\bin\ffmpeg.exe",
        r"C:\Program Files\ffmpeg\bin\ffmpeg.exe",
    ]
    local_app = os.environ.get("LOCALAPPDATA", "")
    if local_app:
        candidates.extend(glob.glob(os.path.join(local_app, "CapCut", "Apps", "*", "ffmpeg.exe")))
    for c in candidates:
        if os.path.isfile(c):
            return c
    raise FileNotFoundError("Could not locate ffmpeg. Install ffmpeg or pass --ffmpeg <path>.")


def build_soundtrack(project_dir: str, narration_path: str = None, ffmpeg_path: str = None, music_gain: float = 0.115):
    timing_path = os.path.join(project_dir, "timing.json")
    with open(timing_path, "r", encoding="utf-8") as f:
        timing = json.load(f)

    dur = float(timing["duration"])
    n_samples = int(np.ceil(dur * SR))
    t = np.arange(n_samples, dtype=np.float64) / SR
    rng = np.random.default_rng(42)

    # 1. Warm minimalist documentary underscore (Dm7 -> Bbmaj7 -> C -> Am)
    chords = [
        [146.83, 220.00, 293.66, 349.23],
        [116.54, 174.61, 293.66, 349.23],
        [130.81, 196.00, 261.63, 329.63],
        [110.00, 164.81, 261.63, 329.63],
    ]

    pad = np.zeros(n_samples, dtype=np.float64)
    chord_len = 8.0
    for idx in range(int(np.ceil(dur / chord_len))):
        c_start = idx * chord_len
        c_end = min(dur, (idx + 1) * chord_len)
        i0, i1 = int(c_start * SR), int(c_end * SR)
        if i1 <= i0:
            continue
        seg_t = np.arange(i1 - i0) / SR
        env = np.ones_like(seg_t)
        fn = int(min(1.5, (c_end - c_start) * 0.35) * SR)
        if 0 < fn < len(env):
            env[:fn] = 0.5 - 0.5 * np.cos(np.pi * np.linspace(0, 1, fn))
            env[-fn:] = 0.5 - 0.5 * np.cos(np.pi * np.linspace(1, 0, fn))

        freqs = chords[idx % len(chords)]
        sig = np.zeros_like(seg_t)
        for k, freq in enumerate(freqs):
            detune = 1.0 + 0.0018 * (k - 1.5)
            amp = 0.28 if k == 0 else (0.18 if k == 1 else 0.11)
            sig += amp * np.sin(2 * np.pi * freq * seg_t)
            sig += (amp * 0.35) * np.sin(2 * np.pi * freq * 2.0 * detune * seg_t)
            if k == 0:
                sig += 0.22 * np.sin(2 * np.pi * (freq * 0.5) * seg_t)

        # Gentle felt-piano arpeggio notes
        for n_i, freq in enumerate([freqs[2], freqs[3], freqs[1], freqs[2] * 2.0]):
            nt0 = n_i * 2.0
            if nt0 < (c_end - c_start):
                ni0 = int(nt0 * SR)
                nt = seg_t[ni0:] - nt0
                p_env = np.exp(-nt * 1.45) * (1.0 - np.exp(-nt * 45.0))
                sig[ni0:] += 0.13 * p_env * (
                    np.sin(2 * np.pi * freq * nt) +
                    0.28 * np.sin(2 * np.pi * freq * 2.0 * nt) * np.exp(-nt * 2.5)
                )
        pad[i0:i1] += sig * env

    # Gentle narrative lift in the final third + clean fade-out
    swell = np.ones(n_samples, dtype=np.float64) * 0.85
    swell += 0.20 * np.clip((t - dur * 0.55) / 4.0, 0.0, 1.0)
    swell += 0.16 * np.clip((t - dur * 0.78) / 3.5, 0.0, 1.0)
    end_fade = int(1.6 * SR)
    if end_fade < n_samples:
        swell[-end_fade:] *= np.linspace(1.0, 0.0, end_fade)
    music = pad * swell * music_gain

    # 2. Tactile foley SFX helpers
    sfx = np.zeros(n_samples, dtype=np.float64)

    def add_paper_slide(t0, duration=0.28, amp=0.115):
        i0, n = int(t0 * SR), int(duration * SR)
        if i0 < 0 or i0 + n >= n_samples:
            return
        noise = rng.normal(0, 1, n)
        bp = np.convolve(noise, np.ones(18) / 18.0, mode="same") - np.convolve(noise, np.ones(64) / 64.0, mode="same")
        sfx[i0:i0 + n] += bp * (np.sin(np.pi * np.linspace(0, 1, n)) ** 1.4) * amp

    def add_marker_swish(t0, duration=0.45, amp=0.085):
        i0, n = int(t0 * SR), int(duration * SR)
        if i0 < 0 or i0 + n >= n_samples:
            return
        noise = rng.normal(0, 1, n)
        hp = np.convolve(noise, np.ones(8) / 8.0, mode="same") - np.convolve(noise, np.ones(24) / 24.0, mode="same")
        sfx[i0:i0 + n] += hp * (np.sin(np.pi * np.linspace(0, 1, n)) ** 0.9) * amp

    def add_soft_pop(t0, freq=220.0, amp=0.12):
        i0, n = int(t0 * SR), int(0.12 * SR)
        if i0 < 0 or i0 + n >= n_samples:
            return
        lt = np.arange(n) / SR
        sig = np.sin(2 * np.pi * np.cumsum(freq * np.exp(-lt * 14.0)) / SR) * np.exp(-lt * 28.0)
        sfx[i0:i0 + n] += sig * amp

    def add_harmonic_string(t0, freq=587.33, duration=4.2, amp=0.10):
        i0, n = int(t0 * SR), int(duration * SR)
        if i0 < 0 or i0 + n >= n_samples:
            return
        lt = np.arange(n) / SR
        env = (1.0 - np.exp(-lt * 6.0)) * np.exp(-lt * 0.72)
        sig = np.sin(2 * np.pi * freq * lt) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * lt) + 0.20 * np.sin(2 * np.pi * freq * 2.0 * lt)
        sfx[i0:i0 + n] += sig * env * amp

    segs = timing["segments"]
    for idx, s in enumerate(segs):
        st = float(s["sceneStart"])
        if st > 0.2:
            add_paper_slide(st)
            add_soft_pop(st + 0.12, 240.0, 0.08)
        # Optional explicit per-scene sfx cues from script.json:
        # e.g. "sfx": [{"type": "marker", "offset": 2.4}, {"type": "string", "offset": 1.0}]
        for cue in s.get("sfx", []):
            ct = st + float(cue.get("offset", 0.5))
            ctype = cue.get("type", "pop")
            if ctype == "marker":
                add_marker_swish(ct)
            elif ctype == "slide":
                add_paper_slide(ct)
            elif ctype == "string":
                add_harmonic_string(ct, float(cue.get("freq", 587.33)))
            else:
                add_soft_pop(ct)

    # Automatic harmonic swell on final scene if none specified
    if segs:
        last_start = float(segs[-1]["sceneStart"])
        add_harmonic_string(last_start + 1.0, 587.33, 5.0, 0.10)

    bed = np.clip(music + sfx, -0.95, 0.95)
    bed_wav = os.path.join(project_dir, "music_bed.wav")
    with wave.open(bed_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((bed * 32767.0).astype(np.int16).tobytes())

    narration = narration_path or os.path.join(project_dir, "narration.mp3")
    mixed_wav = os.path.join(project_dir, "mixed_audio.wav")
    ff = find_ffmpeg(ffmpeg_path)

    cmd = [
        ff, "-y",
        "-i", narration,
        "-i", bed_wav,
        "-filter_complex",
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.18[vo];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.85[bg];"
        "[vo][bg]amix=inputs=2:duration=longest:dropout_transition=2:normalize=0,alimiter=limit=0.95[out]",
        "-map", "[out]",
        "-c:a", "pcm_s16le",
        mixed_wav
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError("FFmpeg mix failed:\n" + res.stderr[-1500:])

    print(f"AUDIO_MIX_OK: {mixed_wav} ({os.path.getsize(mixed_wav) / 1024 / 1024:.2f} MB)")


def main():
    parser = argparse.ArgumentParser(description="Synthesize ambient score + tactile foley and mix with narration.")
    parser.add_argument("--project", required=True, help="Project folder containing timing.json and narration.mp3")
    parser.add_argument("--narration", default=None, help="Optional custom narration audio path (e.g. ElevenLabs WAV/MP3)")
    parser.add_argument("--ffmpeg", default=None, help="Optional explicit path to ffmpeg binary")
    parser.add_argument("--music-gain", type=float, default=0.115, help="Underscore volume level (default: 0.115)")
    args = parser.parse_args()
    build_soundtrack(args.project, args.narration, args.ffmpeg, args.music_gain)


if __name__ == "__main__":
    main()
