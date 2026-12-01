"""Cut a clip from an EDL of kept word ranges. Usage: python scripts/cut.py work/<name>
Reads words.json + edl.json, writes cut.mp4, segments.json and words_cut.json (word times on the new timeline)."""
import json, subprocess, sys, pathlib

GAP = 0.35      # a pause this long between kept words becomes a cut
PAD_IN = 0.06   # lead-in kept before a word
PAD_OUT = 0.12  # tail kept after a word
FADE = 0.02

work = pathlib.Path(sys.argv[1])
words = json.load(open(work / "words.json", encoding="utf-8"))
edl = json.load(open(work / "edl.json", encoding="utf-8"))
keep = [i for a, b in edl["keep"] for i in range(a, b + 1)]

groups, cur = [], [keep[0]]
for prev, i in zip(keep, keep[1:]):
    if i == prev + 1 and words[i]["s"] - words[prev]["e"] < GAP:
        cur.append(i)
    else:
        groups.append(cur); cur = [i]
groups.append(cur)

segs, out_words, t = [], [], 0.0
for g in groups:
    first, last = words[g[0]], words[g[-1]]
    lo = words[g[0] - 1]["e"] if g[0] > 0 else 0.0
    hi = words[g[-1] + 1]["s"] if g[-1] + 1 < len(words) else last["e"] + PAD_OUT
    start = max(first["s"] - PAD_IN, (lo + first["s"]) / 2 if first["s"] - lo < 2 * PAD_IN else first["s"] - PAD_IN)
    end = min(last["e"] + PAD_OUT, (last["e"] + hi) / 2 if hi - last["e"] < 2 * PAD_OUT else last["e"] + PAD_OUT)
    start, end = round(start * 30) / 30, round(end * 30) / 30   # snap to 30 fps frames
    segs.append({"start": start, "end": end, "out": round(t, 4), "text": " ".join(words[i]["t"] for i in g)})
    for i in g:
        w = words[i]
        out_words.append({"t": w["t"], "s": round(t + w["s"] - start, 3), "e": round(t + w["e"] - start, 3), "seg": len(segs) - 1})
    t += end - start

parts, labels = [], ""
for n, s in enumerate(segs):
    d = s["end"] - s["start"]
    parts.append(f"[0:v]trim=start={s['start']}:end={s['end']},setpts=PTS-STARTPTS[v{n}]")
    parts.append(f"[0:a]atrim=start={s['start']}:end={s['end']},asetpts=PTS-STARTPTS,afade=t=in:d={FADE},afade=t=out:st={max(d - FADE, 0):.4f}:d={FADE}[a{n}]")
    labels += f"[v{n}][a{n}]"
parts.append(f"{labels}concat=n={len(segs)}:v=1:a=1[v][a]")
(work / "filter.txt").write_text(";\n".join(parts), encoding="utf-8")
json.dump(segs, open(work / "segments.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(out_words, open(work / "words_cut.json", "w", encoding="utf-8"), ensure_ascii=False)

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", edl["source"], "-filter_complex_script", str(work / "filter.txt"),
                "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", str(work / "cut.mp4")], check=True)
print(f"{len(segs)} segments, {t:.1f}s (source {words[-1]['e']:.1f}s)")
