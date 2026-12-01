# AI reel starter

A pipeline for short upright talking videos (45-60 s): the user gives a topic and films themselves; Claude writes the script, builds the storyboard with the real animations, cuts the footage, adds subtitles and joins it all. Everything the user reads is in their language; code and notes are in English.

When the user corrects something about the look, the wording or the process, write the rule into this file under "House rules" so the next video starts from it.

## How the pieces fit

- `skills/reel-script/SKILL.md`: how to write the script and the storyboard. Follow it for step 1.
- `scripts/storyboard.py work/<slug>/storyboard.json`: builds `storyboard.html` (animatic, every scene, filming sheet) and `script.md`, and prints checks. The schema is in the script's header.
- `src/clean/kit.tsx`: shared animation helpers (springs, blur-in landing, titles, logos, the subtitle pill).
- `src/clean/<video>.tsx`: one component per animated scene, registered as composition `<prefix>-NN`, plus `<prefix>-full`, the whole video. `src/clean/kun-filmet.tsx` is the working example: copy it for a new video and add its block to `src/Root.tsx`.
- `scripts/board_clips.py <slug> <prefix> 3 4 5`: renders those scenes at half size to `work/<slug>/board/clips/NN.mp4`; the storyboard page then plays them.
- `scripts/transcribe.py footage/CLIP.mp4 --name <slug>`: ElevenLabs Scribe, word timings to `work/<slug>/words.json` and `transcript.txt`. Needs `ELEVENLABS_API_KEY` in `.env`.
- `scripts/cut.py work/<slug>`: cuts from `work/<slug>/edl.json` (`{"source": "footage/<slug>_cfr30.mp4", "raw": "footage/CAMERA_FILE", "keep": [[first, last], ...]}`, word indexes from the transcript). Pauses over 0.35 s between kept words become cuts.
- `scripts/assemble.py <slug> --media`: maps the real word timings onto the storyboard's scenes and makes the cut picture and the voice track for `<prefix>-full`. Needs `work/<slug>/scene_words.json` (kept words per scene) and `prefix.txt`.

## Making a video

1. Topic -> script + storyboard with every animated scene built and rendered (the skill). The user approves by scene number before filming.
2. The user films and puts the clip in `footage/`. If it is not 1080x1920 at 30 fps, conform it to `footage/<slug>_cfr30.mp4` first.
3. Transcribe. Read `transcript.txt`, keep the last complete take of each line, write `edl.json`, run `cut.py`. Show the user the cut.
4. Write `scene_words.json` from what was actually said, run `assemble.py <slug> --media`.
5. In `src/clean/<video>.tsx`, tie beats to spoken words (`wordAt`), set the punch-ins for the camera scenes (`CAM`), then render: `npx remotion render src/index.ts <prefix>-full out/<slug>_v1.mp4 --crf 17 --color-space=bt709`.
6. Look at frames from the whole video before showing it. Say plainly that you checked stills and did not watch motion or hear sound. Never overwrite a version the user has seen: `_v2`, `_v3`.

## Things that bite

- Phone clips are variable frame rate. Always work from the `_cfr30.mp4` copy.
- The subtitle pill sits at y 1256-1340 on a 1080x1920 frame. Keep animation content clear of it.
- Text in a drawn window must fit the window: check a frame at the end of every typing animation.
- Multi-line shell heredocs break on quotes in some shells. Write helper scripts to a file and run the file.
- Never print or commit the `.env` key.

## House rules

(Add the user's corrections here as they come.)
