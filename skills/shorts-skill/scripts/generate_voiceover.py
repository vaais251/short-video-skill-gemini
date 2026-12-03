#!/usr/bin/env python3
"""
shorts-skill — Dual-Format Neural Voiceover, Timing & Subtitle Generator.

Supports BOTH:
  - --format short : 9:16 vertical Short (burned-in yellow-pill captions ON)
  - --format long  : 16:9 widescreen documentary (burned-in captions OFF by default,
                     calmer essay pacing, chapter metadata, and YouTube subtitles.srt export)
"""

import argparse
import asyncio
import json
import os
import re

VOICE_PRESETS = {
    "essayist": {
        "voice": "en-US-BrianMultilingualNeural",
        "rate_short": "+3%",
        "rate_long": "+1%",
        "pitch": "-1Hz",
        "description": "Approachable, casual, sincere young essayist (Default — closest Fineas Jackson vibe)"
    },
    "documentary": {
        "voice": "en-US-AndrewMultilingualNeural",
        "rate_short": "+4%",
        "rate_long": "+1%",
        "pitch": "-2Hz",
        "description": "Warm, confident, authentic documentary narrator (ideal for 4-8 min tech/science docs)"
    },
    "curious_uk": {
        "voice": "en-GB-RyanNeural",
        "rate_short": "+2%",
        "rate_long": "+0%",
        "pitch": "-1Hz",
        "description": "Friendly, crisp British explainer (art, history, museum stories)"
    },
    "warm_female": {
        "voice": "en-US-AvaMultilingualNeural",
        "rate_short": "+2%",
        "rate_long": "+0%",
        "pitch": "+0Hz",
        "description": "Expressive, caring, warm female essayist"
    },
    "authoritative": {
        "voice": "en-US-ChristopherNeural",
        "rate_short": "+2%",
        "rate_long": "+0%",
        "pitch": "-2Hz",
        "description": "Reliable, measured authority (investigative & long-form documentaries)"
    }
}


def normalize_word(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def tokenize(text: str):
    return re.findall(r"[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?", text.lower())


def fmt_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1000
    r = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{r:03d}"


def write_srt(captions, srt_path: str):
    lines = []
    for idx, c in enumerate(captions, 1):
        lines.append(str(idx))
        lines.append(f"{fmt_srt_time(c['start'])} --> {fmt_srt_time(c['end'])}")
        lines.append(c["text"])
        lines.append("")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


async def synthesize(script_path: str, out_dir: str, fmt: str, preset_name: str, voice_override: str, rate_override: str, pitch_override: str, tail_pad: float, show_captions_override):
    import edge_tts

    with open(script_path, "r", encoding="utf-8") as f:
        script_data = json.load(f)

    resolved_fmt = fmt or script_data.get("format", "short")
    segments = script_data.get("segments") or script_data.get("scenes")
    if not segments:
        raise ValueError("script.json must contain a non-empty 'segments' array.")

    preset = VOICE_PRESETS[preset_name]
    voice = voice_override or preset["voice"]
    rate = rate_override or (preset["rate_long"] if resolved_fmt == "long" else preset["rate_short"])
    pitch = pitch_override or preset["pitch"]
    pad = tail_pad if tail_pad is not None else (2.2 if resolved_fmt == "long" else 1.4)
    show_captions = (resolved_fmt == "short") if show_captions_override is None else show_captions_override

    os.makedirs(out_dir, exist_ok=True)
    mp3_path = os.path.join(out_dir, "narration.mp3")
    timing_path = os.path.join(out_dir, "timing.json")
    srt_path = os.path.join(out_dir, "subtitles.srt")

    full_text = " ".join(seg["text"].strip() for seg in segments)
    communicate = edge_tts.Communicate(
        full_text,
        voice,
        rate=rate,
        pitch=pitch,
        boundary="WordBoundary"
    )

    raw_words = []
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000_000.0
                dur = chunk["duration"] / 10_000_000.0
                raw_words.append({
                    "word": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + dur, 3)
                })

    if not raw_words:
        raise RuntimeError("No WordBoundary events returned by edge-tts.")

    orig_tokens = []
    for seg in segments:
        orig_tokens.extend(seg["text"].strip().split())

    punctuated_words = []
    oi = 0
    for w in raw_words:
        wt = normalize_word(w["word"])
        disp = w["word"]
        for look in range(oi, min(len(orig_tokens), oi + 5)):
            ot = normalize_word(orig_tokens[look])
            if ot == wt or (wt and ot.startswith(wt)):
                disp = orig_tokens[look]
                oi = look + 1
                break
        punctuated_words.append({"word": disp, "start": w["start"], "end": w["end"]})

    seg_timings = []
    w_idx = 0
    for seg in segments:
        n_toks = len(tokenize(seg["text"]))
        seg_start = punctuated_words[w_idx]["start"] if w_idx < len(punctuated_words) else 0.0
        matched = 0
        last_end = seg_start
        while w_idx < len(punctuated_words) and matched < n_toks:
            matched += max(1, len(tokenize(punctuated_words[w_idx]["word"])))
            last_end = punctuated_words[w_idx]["end"]
            w_idx += 1
        entry = {
            "id": seg["id"],
            "text": seg["text"].strip(),
            "start": round(seg_start, 3),
            "end": round(last_end, 3)
        }
        for opt_key in ("chapter", "act", "sfx"):
            if opt_key in seg:
                entry[opt_key] = seg[opt_key]
        seg_timings.append(entry)

    total_dur = round(punctuated_words[-1]["end"] + pad, 3)
    for i in range(len(seg_timings)):
        seg_timings[i]["sceneStart"] = 0.0 if i == 0 else round((seg_timings[i - 1]["end"] + seg_timings[i]["start"]) / 2.0, 3)
    for i in range(len(seg_timings)):
        seg_timings[i]["sceneEnd"] = seg_timings[i + 1]["sceneStart"] if i < len(seg_timings) - 1 else total_dur

    # Short captions: 2-4 words; Long YouTube .srt captions: 6-10 words per subtitle block
    max_words = 8 if resolved_fmt == "long" else 3
    max_chars = 46 if resolved_fmt == "long" else 21
    captions = []
    cur = []
    for w in punctuated_words:
        cur.append(w)
        txt = " ".join(x["word"] for x in cur)
        ends_clause = bool(re.search(r"[.,?!—:;]$", w["word"]))
        if ends_clause or len(cur) >= max_words or len(txt) >= max_chars:
            captions.append({"text": txt, "start": cur[0]["start"], "end": cur[-1]["end"]})
            cur = []
    if cur:
        captions.append({"text": " ".join(x["word"] for x in cur), "start": cur[0]["start"], "end": cur[-1]["end"]})

    for i in range(len(captions) - 1):
        gap = captions[i + 1]["start"] - captions[i]["end"]
        if 0 < gap < 0.22 and not captions[i]["text"].endswith((".", "?", "!")):
            captions[i]["end"] = captions[i + 1]["start"]

    write_srt(captions, srt_path)

    payload = {
        "title": script_data.get("title", "Untitled Video"),
        "format": resolved_fmt,
        "width": 1920 if resolved_fmt == "long" else 1080,
        "height": 1080 if resolved_fmt == "long" else 1920,
        "showCaptions": show_captions,
        "preset": preset_name,
        "voice": voice,
        "rate": rate,
        "pitch": pitch,
        "duration": total_dur,
        "segments": seg_timings,
        "captions": captions,
        "words": punctuated_words
    }
    with open(timing_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    print(f"VOICEOVER_OK: {mp3_path}")
    print(f"TIMING_OK:    {timing_path} (format={resolved_fmt}, duration={total_dur:.2f}s, showCaptions={show_captions}, voice={voice})")
    print(f"SRT_OK:       {srt_path} ({len(captions)} subtitle cues)")
    for s in seg_timings:
        chap = f" [{s['chapter']}]" if "chapter" in s else ""
        print(f"  {s['id']:18s}: {s['sceneStart']:6.2f}s -> {s['sceneEnd']:6.2f}s{chap}")


def main():
    parser = argparse.ArgumentParser(description="Generate neural voiceover, timing.json, and YouTube subtitles.srt for short or long videos.")
    parser.add_argument("--list-presets", action="store_true", help="List available audited voice presets and exit")
    parser.add_argument("--script", help="Path to script.json")
    parser.add_argument("--out", help="Output project directory")
    parser.add_argument("--format", choices=["short", "long"], default=None, help="Video format: 'short' (9:16, burned captions) or 'long' (16:9, clean video + .srt)")
    parser.add_argument("--preset", default="essayist", choices=list(VOICE_PRESETS.keys()), help="Audited voice preset (default: essayist)")
    parser.add_argument("--voice", default=None, help="Optional explicit edge-tts voice ID override")
    parser.add_argument("--rate", default=None, help="Optional speech rate override")
    parser.add_argument("--pitch", default=None, help="Optional pitch override")
    parser.add_argument("--tail-pad", type=float, default=None, help="Seconds of breathing room after final word")
    parser.add_argument("--burn-captions", action="store_true", help="Force burned-in captions ON even in long format")
    parser.add_argument("--no-burn-captions", action="store_true", help="Force burned-in captions OFF even in short format")
    args = parser.parse_args()

    if args.list_presets:
        print("Available audited voice presets:")
        for name, cfg in VOICE_PRESETS.items():
            print(f"  {name:14s} | {cfg['voice']:32s} | short={cfg['rate_short']:4s} long={cfg['rate_long']:4s} | {cfg['description']}")
        return

    if not args.script or not args.out:
        parser.error("--script and --out are required unless --list-presets is set.")

    cap_override = True if args.burn_captions else (False if args.no_burn_captions else None)
    asyncio.run(synthesize(args.script, args.out, args.format, args.preset, args.voice, args.rate, args.pitch, args.tail_pad, cap_override))


if __name__ == "__main__":
    main()
