#!/usr/bin/env python3
"""Step 1 for a new recording: conform to 30 fps, extract audio, transcribe with ElevenLabs Scribe v2 (Danish).

    python scripts/transcribe.py footage/CLIP.MOV [--name CLIP] [--lang da]

Writes:
  footage/<name>_cfr30.mp4       constant 30 fps copy (iPhone clips are variable frame rate; the renderer needs constant)
  work/<name>/audio.m4a
  work/<name>/transcript.json    raw Scribe response
  work/<name>/words.json         [{i, t, s, e, k}] words and audio events with source times; cut.py and the keep list index into this
  work/<name>/transcript.txt     numbered words, 12 per line, for choosing the keep ranges

The API key is read from .env (ELEVENLABS_API_KEY). Stock Whisper is poor on Danish; do not swap it in.
"""
import argparse
import json
import os
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument('clip')
ap.add_argument('--name')
ap.add_argument('--lang', default='da')
a = ap.parse_args()
src = pathlib.Path(a.clip)
name = a.name or src.stem
work = ROOT / 'work' / name
work.mkdir(parents=True, exist_ok=True)
key = next(l.split('=', 1)[1].strip() for l in open(ROOT / '.env') if l.startswith('ELEVENLABS_API_KEY='))

cfr = ROOT / 'footage' / (name + '_cfr30.mp4')
if not cfr.exists():
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '14',
                           '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', str(cfr)])
audio = work / 'audio.m4a'
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(cfr), '-vn', '-c:a', 'aac', '-b:a', '128k', str(audio)])

raw = work / 'transcript.json'
# The service sometimes answers 429 "system_busy"; wait and try again. Never let the command (it holds the key) reach a traceback.
import time
for attempt in range(6):
    rc = subprocess.call(['curl', '-sS', '--fail-with-body', '-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text',
                          '-H', 'xi-api-key: ' + key, '-F', 'model_id=scribe_v2', '-F', 'language_code=' + a.lang,
                          '-F', 'timestamps_granularity=word', '-F', 'tag_audio_events=true',
                          '-F', 'file=@' + str(audio), '-o', str(raw)], stderr=subprocess.DEVNULL)
    if rc == 0:
        break
    body = open(raw, encoding='utf-8', errors='replace').read()[:300] if raw.exists() else ''
    print('transcription attempt %d failed: %s' % (attempt + 1, body))
    if 'system_busy' not in body and 'rate_limit' not in body:
        raise SystemExit('transcription failed (not a busy error); see %s' % raw)
    time.sleep(20 + 20 * attempt)
else:
    raise SystemExit('transcription service still busy after 6 tries; run the same command again later')
t = json.load(open(raw, encoding='utf-8'))
words = [dict(i=i, t=w['text'], s=round(w['start'], 2), e=round(w['end'], 2), k=w['type'])
         for i, w in enumerate(x for x in t['words'] if x['type'] != 'spacing')]
json.dump(words, open(work / 'words.json', 'w', encoding='utf-8'), ensure_ascii=False)
with open(work / 'transcript.txt', 'w', encoding='utf-8') as f:
    for n in range(0, len(words), 12):
        row = words[n:n + 12]
        f.write('%4d  %6.2f  %s\n' % (n, row[0]['s'], ' '.join(w['t'] for w in row)))
print('%d words, %.1f s -> %s' % (len(words), t.get('audio_duration_secs', 0), work))
print('next: read transcript.txt, write %s with {"keep": [[first, last], ...]}, then python scripts/cut.py %s'
      % (work / 'edl.json', os.path.relpath(work, ROOT)))
