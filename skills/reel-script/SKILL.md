---
name: reel-script
description: Write the script and storyboard for a short upright talking video (reel, TikTok, Short) BEFORE it is filmed. Use when the user gives a video topic or idea, or asks for a script, a hook, a storyboard or "what should I say". Output is a 45-60 s script written out in full as plain text, a storyboard page with one scene per 2-3 seconds where every animated scene plays as the real animation, and a filming sheet.
---

# reel-script

Topic in, three things out: a script the user can film, a storyboard they approve by scene number, and a filming sheet. Paths are relative to the repo root. `work/kun-filmet/` is a filled-in example.

## 1. Pin the video down

One viewer, **one point**, one proof. Write them in a sentence each before any script line. The proof must be real: something the user did, a named tool doing a real thing, a number with a source. If the proof is missing, ask for it; never invent a client, a number or a result.

## 2. Hooks

Three hooks, different in kind (a number, a claim that sounds wrong, a thing they did). Each 12 words or fewer, sayable in one breath; the first two seconds must already say what the viewer gets or loses. Pick one, say why in a line, show the other two.

## 3. Script: exactly what they say, 45-60 seconds

Plain text of exactly what is said, that the user can read through and edit. About 165-215 words at 3.6 words a second. No notes, no instructions, no bold in the script. If the user edits the text, take their version and move the pictures to fit.

- One idea per beat. Each beat must make the next one necessary; cut any beat the video survives without.
- One scene is one sentence or clause, about 2-3 seconds, so the picture can change on it.
- Name the **three words that must be said aloud**. People speak freely on camera; those words are the ones to hit, graphics can carry the rest.
- Close with one action for the viewer (for example a word to write in the comments to get something). The thing promised must be real.
- **Make it sound spoken.** Ask for a recording or transcript of how the user really talks and write to that: their filler words, their sentence openers, their word choices. No slogans, no lists of three for rhythm, no question they answer themselves. Read it aloud at speaking pace; a line that needs a breath in the middle is two lines.

## 4. Camera

Plan every camera scene as one of the user's fixed setups (ask what they are, and for a photo of each). One main setup carries most of the filmed time and is the whole script in one take; its sound runs under every animation. Add at most one or two other setups, a few seconds each.

## 5. Picture: one scene per 2-3 seconds

About 65 % of the video is animation over the voice; the face carries the hook, one or two emphasis lines and the close. Never more than about 5 seconds on one picture.

Per scene: `lay` (full | split | face), `method` (code | hf | cam), `sub` (where the subtitle sits), `move` (the name of the animation), `beats` (what happens, in order), `sound`, `source`, and `frame`: the still drawn as HTML on a 1080x1920 canvas with the classes in `templates/storyboard.html`.

- **Draw the real thing.** Real logos of every product named (official files in `public/logos/`), files as a file window, a chat as a chat box, a search as a typed search, code in an editor.
- **Every scene visibly moves**: something travels, types, drops or draws.
- **Scenes that belong together are joined** on one timeline, not cut.
- **Write the real content**: the prompt actually typed, the real steps, the real file names. Show nothing private; never a made-up customer, number or message from a real person.
- **One highlight per video at most**: a full-screen big-word card, 4 seconds at most, no subtitle under it.
- **Colours**: black, white and one flat colour, with one accent.

## 6. Build it

1. Write `work/<slug>/storyboard.json` (schema in the header of `scripts/storyboard.py`) and `work/<slug>/prefix.txt` (a short prefix for the compositions).
2. `python scripts/storyboard.py work/<slug>/storyboard.json` builds `storyboard.html` and `script.md` and prints checks: 45-60 s, about 65 % animation, one big-word card at most, no picture over 5 s. Fix every `CHECK` line or say why it stands.
3. Build each code scene as a Remotion component in `src/clean/<video>.tsx` with the helpers in `src/clean/kit.tsx`, registered as `<prefix>-NN` (copy `src/clean/kun-filmet.tsx`).
4. `python scripts/board_clips.py <slug> <prefix> 3 4 5` renders the scenes at half size. Look at six frames of every clip before showing them: text cut at an edge, things under the subtitle pill, lines crossing a title. Fix and render again.
5. Run `storyboard.py` again; the page now plays the clips. Give the user the page, the script, the chosen hook and the two alternatives, the three words to say aloud and what to film. Ask for changes by scene number. Say that you checked still frames and have not watched motion or heard sound.

**Gate:** the user films after they accept the script and the animations.
