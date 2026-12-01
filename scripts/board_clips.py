#!/usr/bin/env python3
"""Render storyboard scenes as short clips for the storyboard page (you see the real animations before you film).

    python scripts/board_clips.py <slug> <prefix> [scene numbers...]      e.g.  board_clips.py kun-filmet kf 3 4 5

Reads work/<slug>/storyboard.json, writes the scene table to src/clean/data/<slug>.json (number, length, line, subtitle
position), then renders composition <prefix>-NN for each scene at half size to work/<slug>/board/clips/NN.mp4 and a frame
sheet per clip to work/<slug>/board/clips/NN.jpg. With no scene numbers it only writes the table.
scripts/storyboard.py shows a clip in place of the drawn frame when the file exists.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
slug, prefix, wanted = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
D = json.load(open(os.path.join(ROOT, 'work', slug, 'storyboard.json'), encoding='utf-8'))
table, n = [], 0
for S in D['sections']:
    for p in S['scenes']:
        n += 1
        w = len(re.sub(r'["“”]', '', p['say']).split())
        table.append({'n': '%02d' % n, 'dur': p.get('secs') or round(w / 3.6 + 0.1, 1), 'say': p['say'], 'sub': p.get('sub', 'none')})
real = os.path.join(ROOT, 'work', slug, 'timings.json')
if os.path.exists(real):   # filmed already: scripts/assemble.py put the real word timings on the scenes
    table = json.load(open(real, encoding='utf-8'))
os.makedirs(os.path.join(ROOT, 'src', 'clean', 'data'), exist_ok=True)
json.dump(table, open(os.path.join(ROOT, 'src', 'clean', 'data', slug + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
out_dir = os.path.join(ROOT, 'work', slug, 'board', 'clips')
os.makedirs(out_dir, exist_ok=True)
for k in wanted:
    out = os.path.join(out_dir, '%02d.mp4' % k)
    cmd = 'npx remotion render src/index.ts %s-%02d "%s" --scale 0.5 --crf 23 --color-space=bt709 --log error' % (prefix, k, out)
    r = subprocess.run(cmd, cwd=ROOT, shell=True)
    if r.returncode:
        sys.exit('render failed for scene %d' % k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-vf', 'fps=6,scale=180:320,tile=12x2', '-frames:v', '1', out[:-4] + '.jpg'], cwd=ROOT)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-sseof', '-0.4', '-i', out, '-frames:v', '1', '-vf', 'scale=270:480', '-q:v', '5', out[:-4] + 'p.jpg'], cwd=ROOT)   # poster for the overview strip
    print('scene %02d -> %s (%d KB)' % (k, out, os.path.getsize(out) // 1024))
