#!/usr/bin/env python3
"""After you have filmed: put your real word timings on the storyboard's scenes and prepare the media
for the one joined composition <prefix>-full (src/clean/<video>.tsx).

    python scripts/assemble.py <slug> [--media]

Needs work/<slug>/storyboard.json, words_cut.json + filter.txt (from scripts/cut.py, the approved cut) and
work/<slug>/scene_words.json: a list with the number of kept words in each scene, in order (it must add up to the
number of words in words_cut.json). Scenes follow what you SAID, so write that list from the cut transcript.

Writes work/<slug>/timings.json and src/clean/data/<slug>.json: per scene n, start, dur, say (your real words), sub,
method and words [{t, s, e}] with times relative to the scene. scripts/board_clips.py uses timings.json when it exists.

--media also makes: public/<prefix>/cut.mp4 (the cut picture at 1296x2304, no sound, room for punch-ins),
public/<prefix>/voice.m4a (the cut sound, loudness-normalised) and copies assets/sfx/*.wav to public/sfx/.
The prefix is read from work/<slug>/prefix.txt (e.g. "kf").
"""
import glob
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug = sys.argv[1]
W = os.path.join(ROOT, 'work', slug)
prefix = open(os.path.join(W, 'prefix.txt'), encoding='utf-8').read().strip()
D = json.load(open(os.path.join(W, 'storyboard.json'), encoding='utf-8'))
words = json.load(open(os.path.join(W, 'words_cut.json'), encoding='utf-8'))
counts = json.load(open(os.path.join(W, 'scene_words.json'), encoding='utf-8'))
fixes = os.path.join(W, 'word_fixes.json')   # optional {"index in words_cut.json": "right spelling"} for words the transcript got wrong
if os.path.exists(fixes):
    for k, v in json.load(open(fixes, encoding='utf-8')).items():
        words[int(k)]['t'] = v
scenes = [p for S in D['sections'] for p in S['scenes']]
if len(counts) != len(scenes) or sum(counts) != len(words):
    sys.exit('scene_words.json: %d scenes / %d words, storyboard has %d scenes, the cut has %d words' % (len(counts), sum(counts), len(scenes), len(words)))
total = round(words[-1]['e'] + 0.1, 3)
firsts, k = [], 0
for c in counts:
    firsts.append(k)
    k += c
# A scene starts just before its first word: on the cut if there is one there, else 0.06 s before the word.
starts = []
for i, f in enumerate(firsts):
    if i == 0:
        starts.append(0.0)
        continue
    prev_end, s = words[f - 1]['e'], words[f]['s']
    starts.append(round(round(max(prev_end, s - 0.06) * 30) / 30, 4))
table = []
for i, p in enumerate(scenes):
    start = starts[i]
    end = starts[i + 1] if i + 1 < len(scenes) else total
    ws = words[firsts[i]:firsts[i] + counts[i]]
    table.append({'n': '%02d' % (i + 1), 'start': start, 'dur': round(end - start, 4), 'say': ' '.join(w['t'] for w in ws), 'sub': p.get('sub', 'none'),
                  'method': p['method'], 'words': [{'t': w['t'], 's': round(w['s'] - start, 3), 'e': round(w['e'] - start, 3)} for w in ws]})
for path in (os.path.join(W, 'timings.json'), os.path.join(ROOT, 'src', 'clean', 'data', slug + '.json')):
    json.dump(table, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for r in table:
    print('%s %6.2f %5.2f  %-4s %s' % (r['n'], r['start'], r['dur'], r['method'], r['say']))
print('total %.2f s' % total)

if '--media' in sys.argv:
    pub = os.path.join(ROOT, 'public', prefix)
    os.makedirs(pub, exist_ok=True)
    edl = json.load(open(os.path.join(W, 'edl.json'), encoding='utf-8'))
    raw = edl.get('raw')  # the camera file; edl['source'] is the 1080x1920 conform the transcript was made from
    hi = os.path.join(ROOT, 'footage', slug + '_hi_cfr30.mp4')
    if raw and not os.path.exists(hi):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ROOT, raw), '-map', '0:v:0', '-map', '0:a:0', '-vf', 'fps=30,scale=1296:2304:flags=lanczos',
                        '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', hi], check=True)
    src = hi if os.path.exists(hi) else os.path.join(ROOT, edl['source'])
    segs = json.load(open(os.path.join(W, 'segments.json'), encoding='utf-8'))
    vf = ['[0:v]trim=start=%s:end=%s,setpts=PTS-STARTPTS[v%d]' % (s['start'], s['end'], n) for n, s in enumerate(segs)]
    vf.append(''.join('[v%d]' % n for n in range(len(segs))) + 'concat=n=%d:v=1:a=0[v]' % len(segs))
    open(os.path.join(W, 'filter_v.txt'), 'w', encoding='utf-8').write(';\n'.join(vf))   # picture only: filter.txt has a sound output too
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex_script', os.path.join(W, 'filter_v.txt'), '-map', '[v]', '-an', '-r', '30',
                    '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-g', '15', '-pix_fmt', 'yuv420p', os.path.join(pub, 'cut.mp4')], check=True, cwd=ROOT)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(W, 'cut.mp4'), '-vn', '-af', 'highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
                    '-c:a', 'aac', '-b:a', '256k', os.path.join(pub, 'voice.m4a')], check=True)
    os.makedirs(os.path.join(ROOT, 'public', 'sfx'), exist_ok=True)
    for f in glob.glob(os.path.join(ROOT, 'assets', 'sfx', '*.wav')):
        shutil.copy(f, os.path.join(ROOT, 'public', 'sfx', os.path.basename(f)))
    print('media ->', pub)
