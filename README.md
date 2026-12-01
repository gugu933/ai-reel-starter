# AI reel starter

Koden bag videoen "Jeg har kun filmet den": et setup, hvor du kun filmer dig selv, og Claude laver resten. Manuskript, storyboard, klip, undertekster og animationer.

Det er ikke en app. Det er et udgangspunkt, du bygger videre på sammen med Claude Code, indtil videoerne ligner dine.

## Hvad der er i mappen

| Mappe | Hvad |
|---|---|
| `skills/reel-script/` | Instruksen Claude følger, når den skriver manuskript og storyboard |
| `scripts/` | Fem små programmer: skriv ned hvad du siger, klip, byg storyboard, lav animationerne, saml videoen |
| `src/clean/kit.tsx` | Fælles byggeklodser til animationer: titler, undertekster, bevægelser |
| `src/clean/kun-filmet.tsx` | Alle 13 animationer fra videoen, og den samlede video |
| `work/kun-filmet/` | Videoens storyboard og tidspunkter, som eksempel |
| `CLAUDE.md` | Forklarer Claude Code, hvordan det hele hænger sammen |

Der er ingen optagelser, lydeffekter eller overgange med. Dem skal du selv lægge ind.

## Det skal du have

- [Claude Code](https://claude.com/claude-code)
- [Node.js](https://nodejs.org) 20 eller nyere
- [Python](https://www.python.org) 3.10 eller nyere
- [ffmpeg](https://ffmpeg.org)
- En nøgle til [ElevenLabs](https://elevenlabs.io), som skriver ned hvad du siger, ord for ord

Animationerne laves med [Remotion](https://www.remotion.dev). Det er gratis for enkeltpersoner og små virksomheder; tjek selv licensen, hvis I er flere.

## Kom i gang

```
git clone https://github.com/gugu933/ai-reel-starter
cd ai-reel-starter
npm install
```

Kopiér `.env.example` til `.env`, og sæt din ElevenLabs-nøgle ind.

Se eksemplet virke, før du laver noget selv:

```
python scripts/storyboard.py work/kun-filmet/storyboard.json
python scripts/board_clips.py kun-filmet kf 5 14 18
python scripts/storyboard.py work/kun-filmet/storyboard.json
```

Første linje bygger siden `work/kun-filmet/storyboard.html`. Anden linje laver tre af animationerne. Tredje linje bygger siden igen, nu med animationerne i. Åbn siden i en browser.

## Lav din egen video

Åbn Claude Code i mappen, og skriv hvad videoen skal handle om. Bed den følge `skills/reel-script/SKILL.md`. Så går det sådan:

1. **Emne.** Du skriver en sætning.
2. **Manuskript.** Claude skriver 45-60 sekunder. Ret i det, til det lyder som dig.
3. **Storyboard.** Claude bygger en side med alle scener, hvor animationerne kan afspilles. Sig hvad der skal laves om, scene for scene.
4. **Film.** Læg optagelsen i `footage/`.
5. **Redigering.** Claude skriver ned hvad du sagde, fjerner fejl og pauser, og samler videoen i `out/`.

## Godt at vide

- **Det virker ikke fra dag ét.** Regn med et par uger, før den rammer din stil. Få Claude til at skrive hver rettelse ned i `CLAUDE.md`, så den husker det til næste video.
- **Claude kan ikke se video.** Den kigger på stillbilleder. Det er dig, der skal se videoen igennem og høre lyden.
- **Scriptet til at skrive ned er sat til dansk.** Skift sprog med `--lang en`.
- **Lydeffekter og overgange er slået fra.** Læg dine egne i `public/sfx/` og `public/leaks/`, og slå dem til i `src/clean/kun-filmet.tsx`.
- **Eksemplet kan ikke samles til den færdige video**, fordi optagelsen ikke er med. De enkelte animationer kan.

## Licens

MIT. Brug det, som du vil. Claude-logoet tilhører Anthropic og er kun med som eksempel.
