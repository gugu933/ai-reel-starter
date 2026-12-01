#!/usr/bin/env python3
"""Storyboard: one page with the script, every scene and the filming sheet.

    python scripts/storyboard.py work/<slug>/storyboard.json

One page with: an animatic (the frames played at the script's pace with hard-swap subtitles), an overview strip of every
scene, a filming sheet (one picture per camera setup), and one detailed panel per scene with the designed frame,
what happens beat by beat, the named move, and how it is made (camera / code / generated video).

Writes storyboard.html (open it in a browser) and script.md (only what you say). Pictures come from work/<slug>/board/*.jpg
and are available in a frame as var(--img-NAME); logos listed under "logos" are var(--logo-NAME).

storyboard.json: title, slug, status, date, lede, must_say[], logos{name: path from the repo root}, need[], budget, sound,
  setups[{id, name, img, framing, camera, place, say, scenes[]}],
  sections[{name, scenes[{
     lay: full | split | face        method: code | hf | cam        setup: "A" (when method is cam)
     say: the spoken line            sub: full | split | face | none (where the subtitle sits)
     move: the name of the animation     beats[]: what happens, in order     sound, source
     secs: optional planned length (default words / 3.6 + 0.1)
     frame: HTML drawn on a 1080x1920 canvas, using the classes in templates/storyboard.html
  }]}]
"""
import base64
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WPS = 3.6

src = os.path.abspath(sys.argv[1])
D = json.load(open(src, encoding='utf-8'))
out_dir = os.path.dirname(src)
problems, t, words, n = [], 0.0, 0, 0
secs_by = {'code': 0.0, 'hf': 0.0, 'cam': 0.0}
face = 0.0
for S in D['sections']:
    for p in S['scenes']:
        n += 1
        p['n'] = n
        w = len(re.sub(r'["“”]', '', p['say']).split())
        words += w
        secs = p.get('secs') or round(w / WPS + 0.1, 1)
        p['t0'], p['t1'] = round(t, 1), round(t + secs, 1)
        t += secs
        if p['method'] not in secs_by:
            problems.append('scene %d: unknown method %s' % (n, p['method']))
            continue
        secs_by[p['method']] += secs
        if os.path.exists(os.path.join(out_dir, 'board', 'clips', '%02d.mp4' % n)):
            p['clip'] = 'board/clips/%02d.mp4' % n          # rendered by scripts/board_clips.py; publish these as files
            poster = os.path.join(out_dir, 'board', 'clips', '%02dp.jpg' % n)
            if os.path.exists(poster):
                p['poster'] = 'data:image/jpeg;base64,' + base64.b64encode(open(poster, 'rb').read()).decode()
        face += secs * (0.5 if p['lay'] == 'split' else 1.0) if p['method'] == 'cam' else 0
        if p['method'] == 'cam' and not p.get('setup'):
            problems.append('scene %d: camera scene without a setup' % n)
        if secs > 5.0 and p['method'] != 'cam':
            problems.append('scene %d: %.1f s on one picture (aim for 2-4)' % (n, secs))
        if p.get('move') == 'Big-word card' and secs > 4.0:
            problems.append('scene %d: big-word card runs %.1f s (max 4)' % (n, secs))
D['total'] = round(t, 1)
D['face_pct'] = round(100 * face / t)
D['secs_by'] = {k: round(v, 1) for k, v in secs_by.items()}
D['meta'] = ['%d:%02d planned · 9:16' % (int(t) // 60, int(t) % 60), '%d scenes' % n, '%d words' % words,
             '%d %% animation' % (100 - D['face_pct']), D.get('date', '')]
if not 45 <= t <= 62:
    problems.append('planned length %.0f s is outside 45-60 s' % t)
if not 55 <= 100 - D['face_pct'] <= 75:
    problems.append('animation share %d %% (target about 65)' % (100 - D['face_pct']))
if sum(1 for S in D['sections'] for p in S['scenes'] if p.get('move') == 'Big-word card') > 1:
    problems.append('more than one big-word card')

css = []
for f in sorted(glob.glob(os.path.join(out_dir, 'board', '*.jpg'))):
    name = os.path.splitext(os.path.basename(f))[0]
    css.append('--img-%s:url("data:image/jpeg;base64,%s");' % (name, base64.b64encode(open(f, 'rb').read()).decode()))
for name, path in (D.get('logos') or {}).items():
    css.append('--logo-%s:url("data:image/svg+xml;base64,%s");' % (name, base64.b64encode(open(os.path.join(ROOT, path), 'rb').read()).decode()))

tpl = open(os.path.join(ROOT, 'templates', 'storyboard.html'), encoding='utf-8').read()
html = (tpl.replace('__TITLE__', D['title']).replace('/*__ASSETS__*/', ':root{%s}' % ''.join(css))
        .replace('__DATA__', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')))
open(os.path.join(out_dir, 'storyboard.html'), 'w', encoding='utf-8').write(html)

md = [D['title'], '']
for S in D['sections']:
    md += [' '.join(p['say'] for p in S['scenes']), '']
open(os.path.join(out_dir, 'script.md'), 'w', encoding='utf-8').write('\n'.join(md))

print('%s: %d scenes, %d words, %.0f s planned, face %d %%, code %.0f s, generated %.0f s, page %d KB'
      % (D['title'], n, words, t, D['face_pct'], secs_by['code'], secs_by['hf'], len(html.encode('utf-8')) // 1024))
for x in problems:
    print('  CHECK', x)
print('->', os.path.join(out_dir, 'storyboard.html'))
print('->', os.path.join(out_dir, 'script.md'))
