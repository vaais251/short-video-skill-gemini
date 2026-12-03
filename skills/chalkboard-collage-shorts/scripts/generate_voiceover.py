#!/usr/bin/env python3
"""
Chalkboard Collage Shorts — Neural Voiceover & Punctuation-Clean Timing Generator.

Generates narration.mp3 and timing.json from a structured script.json using
audited Microsoft Neural TTS presets tuned for warm, intimate documentary-essay Shorts.
"""

import argparse
import asyncio
import json
import os
import re
import sys

VOICE_PRESETS = {
    "essayist": {
        "voice": "en-US-BrianMultilingualNeural",
        "rate": "+3%",
        "pitch": "-1Hz",
        "description": "Approachable, casual, sincere young essayist (Default — closest Fineas Jackson vibe)"
    },
    "documentary": {
        "voice": "en-US-AndrewMultilingualNeural",
        "rate": "+4%",
        "pitch": "-2Hz",
        "description": "Warm, confident, authentic documentary narrator (AI, physics, math)"
    },
    "curious_uk": {
        "voice": "en-GB-RyanNeural",
        "rate": "+2%",
        "pitch": "-1Hz",
        "description": "Friendly, crisp British explainer (art, history, museum stories)"
    },
    "warm_female": {
        "voice": "en-US-AvaMultilingualNeural",
        "rate": "+2%",
        "pitch": "+0Hz",
        "description": "Expressive, caring, warm female essayist"
    },
    "authoritative": {
        "voice": "en-US-ChristopherNeural",
        "rate": "+2%",
        "pitch": "-2Hz",
        "description": "Reliable, measured authority (investigative & historical stories)"
    }
}


def normalize_word(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def tokenize(text: str):
    return re.findall(r"[A-Za-z0-9]+(?:'[A-Za-z0-9]+)?", text.lower())


async def synthesize(script_path: str, out_dir: str, preset_name: str, voice_override: str, rate_override: str, pitch_override: str, tail_pad: float):
    import edge_tts

    with open(script_path, "r", encoding="utf-8") as f:
        script_data = json.load(f)

    segments = script_data.get("segments") or script_data.get("scenes")
    if not segments:
        raise ValueError("script.json must contain a non-empty 'segments' array.")

    preset = VOICE_PRESETS[preset_name]
    voice = voice_override or preset["voice"]
    rate = rate_override or preset["rate"]
    pitch = pitch_override or preset["pitch"]

    os.makedirs(out_dir, exist_ok=True)
    mp3_path = os.path.join(out_dir, "narration.mp3")
    timing_path = os.path.join(out_dir, "timing.json")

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

    # Re-attach exact punctuation from original script tokens so captions never lose commas/periods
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
        punctuated_words.append({
            "word": disp,
            "start": w["start"],
            "end": w["end"]
        })

    # Map spoken boundaries back onto scene segments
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
        if "sfx" in seg:
            entry["sfx"] = seg["sfx"]
        seg_timings.append(entry)

    total_dur = round(punctuated_words[-1]["end"] + tail_pad, 3)
    for i in range(len(seg_timings)):
        seg_timings[i]["sceneStart"] = 0.0 if i == 0 else round((seg_timings[i - 1]["end"] + seg_timings[i]["start"]) / 2.0, 3)
    for i in range(len(seg_timings)):
        seg_timings[i]["sceneEnd"] = seg_timings[i + 1]["sceneStart"] if i < len(seg_timings) - 1 else total_dur

    # Build clause-clean 2-4 word yellow-pill captions (never crossing sentence/comma boundaries)
    captions = []
    cur = []
    for w in punctuated_words:
        cur.append(w)
        txt = " ".join(x["word"] for x in cur)
        ends_clause = bool(re.search(r"[.,?!—:;]$", w["word"]))
        if ends_clause or len(cur) >= 3 or len(txt) >= 21:
            captions.append({
                "text": txt,
                "start": cur[0]["start"],
                "end": cur[-1]["end"]
            })
            cur = []
    if cur:
        captions.append({
            "text": " ".join(x["word"] for x in cur),
            "start": cur[0]["start"],
            "end": cur[-1]["end"]
        })

    # Smooth micro-gaps inside the same sentence without bridging across sentence stops
    for i in range(len(captions) - 1):
        gap = captions[i + 1]["start"] - captions[i]["end"]
        if 0 < gap < 0.22 and not captions[i]["text"].endswith((".", "?", "!")):
            captions[i]["end"] = captions[i + 1]["start"]

    payload = {
        "title": script_data.get("title", "Untitled Short"),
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
    print(f"TIMING_OK:    {timing_path} (duration={total_dur:.2f}s, words={len(punctuated_words)}, captions={len(captions)}, voice={voice})")
    for s in seg_timings:
        print(f"  {s['id']:18s}: {s['sceneStart']:6.2f}s -> {s['sceneEnd']:6.2f}s")


def main():
    parser = argparse.ArgumentParser(description="Generate neural voiceover and clause-clean timing.json for Chalkboard Collage Shorts.")
    parser.add_argument("--list-presets", action="store_true", help="List available audited voice presets and exit")
    parser.add_argument("--script", help="Path to script.json")
    parser.add_argument("--out", help="Output project directory (writes narration.mp3 and timing.json)")
    parser.add_argument("--preset", default="essayist", choices=list(VOICE_PRESETS.keys()), help="Audited voice preset (default: essayist)")
    parser.add_argument("--voice", default=None, help="Optional explicit edge-tts voice ID override")
    parser.add_argument("--rate", default=None, help="Optional speech rate override (e.g. +3%%)")
    parser.add_argument("--pitch", default=None, help="Optional pitch override (e.g. -1Hz)")
    parser.add_argument("--tail-pad", type=float, default=1.4, help="Seconds of breathing room after final word (default: 1.4)")
    args = parser.parse_args()

    if args.list_presets:
        print("Available audited voice presets:")
        for name, cfg in VOICE_PRESETS.items():
            print(f"  {name:14s} | {cfg['voice']:32s} | rate={cfg['rate']:4s} pitch={cfg['pitch']:4s} | {cfg['description']}")
        return

    if not args.script or not args.out:
        parser.error("--script and --out are required unless --list-presets is set.")

    asyncio.run(synthesize(args.script, args.out, args.preset, args.voice, args.rate, args.pitch, args.tail_pad))


if __name__ == "__main__":
    main()
