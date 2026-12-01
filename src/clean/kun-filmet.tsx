// "Jeg har kun filmet den": the code scenes of the video, one component per storyboard scene (work/kun-filmet/storyboard.json).
// Registered as composition kf-NN so scripts/board_clips.py can render each alone for the storyboard page.
// Lengths, lines and subtitle positions come from data/kun-filmet.json, written by that script from the storyboard.
// Scenes that belong together are one component on one timeline, seen through two windows: 03+04, 07+08, 12+13.
import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import data from './data/kun-filmet.json';
import {Drift, FPS, INK, Logo, ORANGE, SceneProps, Specks, Subs, big, inter, land, lerp, mono, out, pop, rnd, serif, sp, useLT} from './kit';

type W = {t: string; s: number; e: number};
type Row = {n: string; dur: number; say: string; sub: SceneProps['sub']; start?: number; method?: string; words?: W[]};
const ROWS = data as Row[];
const DUR = Object.fromEntries(ROWS.map((s) => [s.n, s.dur])) as Record<string, number>;
const SAY = Object.fromEntries(ROWS.map((s) => [s.n, s.say])) as Record<string, string>;
const WORDS = Object.fromEntries(ROWS.map((s) => [s.n, s.words])) as Record<string, W[] | undefined>;
// After filming, a beat lands on the spoken word: the start of the first word in scene n that begins with `prefix`.
const wordAt = (n: string, prefix: string, fallback: number) => {
  const w = (WORDS[n] || []).find((x) => x.t.toLowerCase().startsWith(prefix));
  return w ? w.s : fallback;
};
const GREY = '#ececea';
const PASTEL = 'linear-gradient(160deg, #f3e9e2 0%, #e9e6f1 55%, #dfe9ee 100%)';
const UI = '"Segoe UI", ' + inter;
const CLAUDE = '#D97757';
const typed = (text: string, t: number, at: number, cps = 55) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((t - at) * cps))));
const Caret = () => <span style={{color: ORANGE}}>|</span>;

// ---------- 03 + 04. Four things done by Claude, pulled together into the Claude mark ----------
const HOOK_LINE = 'Den her video har jeg ikke selv redigeret. Det har Claude. Jeg har faktisk kun filmet den.';
const TileScript = ({t}: {t: number}) => (
  <div style={{padding: '34px 36px', fontFamily: inter, fontWeight: 500, fontSize: 30, lineHeight: 1.4, color: '#33373f'}}>
    <div style={{fontFamily: mono, fontSize: 24, color: '#9aa0a8', marginBottom: 14}}>manuskript</div>
    {typed(HOOK_LINE, t, 0.15, 40)}<Caret />
  </div>
);
const TileCut = ({t}: {t: number}) => {
  const x = (t * 90) % 150;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 40}}>
      <div style={{position: 'absolute', left: 36, top: 34, fontFamily: mono, fontSize: 24, color: '#9aa0a8'}}>redigering</div>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: i * 150 - x - 20, top: 130, width: 136, height: 170, borderRadius: 16, background: i % 2 ? '#d9dbde' : '#c3c6cb'}} />)}
      <div style={{position: 'absolute', left: 213, top: 100, width: 5, height: 230, background: ORANGE, borderRadius: 3}} />
    </div>
  );
};
const TileSubs = ({t}: {t: number}) => {
  const c = ['Den her', 'video har', 'jeg ikke', 'redigeret'];
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', left: 36, top: 34, fontFamily: mono, fontSize: 24, color: '#9aa0a8'}}>undertekster</div>
      <div style={{background: 'rgba(76,76,74,.86)', borderRadius: 14, padding: '8px 16px 11px', fontFamily: inter, fontWeight: 700, fontSize: 50, letterSpacing: -2.4, color: '#fff', whiteSpace: 'nowrap'}}>{c[Math.floor(Math.max(0, t) / 0.42) % c.length]}</div>
    </div>
  );
};
const TileAnim = ({t}: {t: number}) => {
  const a = t * 2.4;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 36, top: 34, fontFamily: mono, fontSize: 24, color: '#9aa0a8'}}>animationer</div>
      <div style={{position: 'absolute', left: 125, top: 110, width: 180, height: 180, borderRadius: '50%', border: '4px dashed #5d626b', transform: 'rotate(' + t * 40 + 'deg)'}} />
      <div style={{position: 'absolute', left: 215 + Math.cos(a) * 90 - 20, top: 200 + Math.sin(a) * 90 - 20, width: 40, height: 40, borderRadius: 20, background: ORANGE, boxShadow: '0 0 30px ' + ORANGE}} />
      <div style={{position: 'absolute', left: 185, top: 170, width: 60, height: 60, borderRadius: 16, background: '#fff', transform: 'scale(' + (0.85 + 0.15 * Math.sin(t * 5)) + ')'}} />
    </div>
  );
};
const TILES: {big: [number, number]; small: [number, number]; dark?: boolean; C: React.FC<{t: number}>}[] = [
  {big: [90, 330], small: [70, 250], C: TileScript},
  {big: [560, 330], small: [795, 250], C: TileCut},
  {big: [90, 750], small: [70, 1010], C: TileSubs},
  {big: [560, 750], small: [795, 1010], dark: true, C: TileAnim},
];
const Hook = ({offset}: {offset: number}) => {
  const t = useLT() + offset;
  const d3 = DUR['03'], total = d3 + DUR['04'];
  const m = lerp(t, d3 - 0.15, d3 + 0.4, 0, 1); // 0 = the four big tiles on grey, 1 = small in the corners on black
  const mark = pop(t, d3 + 0.62);
  const s = 1 - 0.5 * m;
  return (
    <AbsoluteFill style={{background: GREY}}>
      <AbsoluteFill style={{background: '#000', opacity: m}}><Specks seed={4} /></AbsoluteFill>
      <Drift dur={total} amount={0.04}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          {TILES.map((tile, i) => {
            const x0 = tile.small[0] + 107, y0 = tile.small[1] + 95;
            const p = lerp(t, d3 + 0.3 + i * 0.05, d3 + 0.62, 0, 1, out);
            return <line key={i} x1={x0} y1={y0} x2={x0 + (540 - x0) * p} y2={y0 + (700 - y0) * p} stroke="#5d626b" strokeWidth={5} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />;
          })}
        </svg>
        {TILES.map((tile, i) => {
          const at = WORDS['03'] && WORDS['03'].length >= 4 ? Math.max(0.03, WORDS['03'][i].s - 0.05) : 0.05 + (i * (d3 - 0.35)) / 4;
          const q = pop(t, at);
          const x = tile.big[0] + (tile.small[0] - tile.big[0]) * m, y = tile.big[1] + (tile.small[1] - tile.big[1]) * m;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, width: 430, height: 380, borderRadius: 40, background: tile.dark ? INK : '#fff', boxShadow: '0 14px 40px rgba(0,0,0,.10)', overflow: 'hidden',
              opacity: Math.min(1, q * 2.5), transform: 'scale(' + (0.6 + 0.4 * q) * s + ')', transformOrigin: '0 0'}}>
              <tile.C t={t - at} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 540 - 190 - (1 - Math.min(1, mark)) * 0, top: 510, width: 380, height: 380, opacity: Math.min(1, mark * 2.5), transform: 'scale(' + (0.5 + 0.5 * mark) + ')'}}>
          <Logo name="claude" x={40} y={40} size={300} tint={null} />
        </div>
        <div style={{position: 'absolute', left: 0, width: 1080, top: 915, textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontSize: 130, lineHeight: 1, letterSpacing: -2, color: '#fff', textShadow: '0 0 24px #000, 0 0 24px #000, 0 0 40px #000, 0 0 60px #000', ...land(sp(t, d3 + 0.82), 26)}}>Claude</div>
      </Drift>
    </AbsoluteFill>
  );
};
const S03 = () => <Hook offset={0} />;
const S04 = () => <Hook offset={DUR['03']} />;

// ---------- 05. The real first message, typed into a terminal window ----------
const PROMPT = 'The first topic should be the making of the reel using AI';
const S05 = ({dur}: SceneProps) => {
  const t = useLT();
  const q = pop(t, 0.05);
  const cps = PROMPT.length / Math.max(0.6, dur - 1.15);
  const txt = typed(PROMPT, t, 0.4, cps);
  const sent = t > dur - 0.5;
  const flash = lerp(t, dur - 0.5, dur - 0.25, 1, 0);
  const g = txt.length / PROMPT.length;
  return (
    <AbsoluteFill style={{background: GREY}}>
      <Drift dur={dur} amount={0.05}>
        <div style={{position: 'absolute', left: 80, top: 430, width: 920, height: 600, borderRadius: 26, background: '#0f1115', overflow: 'hidden', opacity: Math.min(1, q * 2.5), transform: 'scale(' + (0.7 + 0.3 * q) + ')',
          boxShadow: '0 0 0 ' + (2 + 3 * g) + 'px ' + (g > 0 ? ORANGE : '#2b2f36') + ', 0 0 ' + 80 * g + 'px rgba(230,84,22,' + 0.45 * g + '), 0 30px 80px rgba(0,0,0,.25)'}}>
          <div style={{height: 78, background: '#1d2026', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 16}}>
            <div style={{background: '#0f1115', borderRadius: '12px 12px 0 0', padding: '14px 26px', marginTop: 16, display: 'flex', alignItems: 'center', gap: 14, fontFamily: UI, fontSize: 28, color: '#e9ecf1'}}>
              <Img src={staticFile('logos/claude.svg')} style={{width: 28, height: 28}} />Claude Code
            </div>
            <div style={{flex: 1}} />
            <span style={{fontFamily: UI, fontSize: 30, color: '#8b929e', letterSpacing: 26}}>─ ☐ ✕</span>
          </div>
          <div style={{padding: '44px 44px', fontFamily: mono, fontSize: 46, lineHeight: 1.4, color: '#fff'}}>
            <span style={{color: CLAUDE}}>&gt; </span>{txt}{sent ? null : <Caret />}
            {sent ? <div style={{marginTop: 34, fontSize: 36, color: '#9aa0a8'}}><span style={{color: CLAUDE}}>✻</span> Skriver manuskript…</div> : null}
          </div>
          <AbsoluteFill style={{background: '#fff', opacity: sent ? flash * 0.35 : 0}} />
        </div>
      </Drift>
    </AbsoluteFill>
  );
};

// ---------- 06. The script types itself into a document; the spoken filler words light up ----------
const DOC = 'Den her video har jeg ikke selv redigeret. Det har Claude. Jeg har faktisk kun filmet den. Manuskriptet, redigeringen, underteksterne og alle animationerne, det har Claude lavet for mig. Men det virkede sgu ikke fra dag ét.';
const S06 = ({dur}: SceneProps) => {
  const t = useLT();
  const q = sp(t, 0.03);
  const txt = typed(DOC, t, 0.3, DOC.length / Math.max(0.6, wordAt('06', 'plejer', dur * 0.64) - 0.4));
  const hlAt = wordAt('06', 'plejer', dur * 0.64);
  const hl = lerp(t, hlAt, hlAt + 0.2, 0, 1);
  return (
    <AbsoluteFill style={{background: PASTEL}}>
      <Drift dur={dur} amount={0.05}>
        <div style={{position: 'absolute', left: 90, top: 280 + (1 - q) * 90, width: 900, height: 940, borderRadius: 28, background: '#fff', boxShadow: '0 30px 120px rgba(40,30,80,.28)', overflow: 'hidden', opacity: Math.min(1, q * 1.8)}}>
          <div style={{height: 96, display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px', borderBottom: '2px solid #e8eaed'}}>
            <div style={{width: 40, height: 52, borderRadius: 6, background: '#4285F4', position: 'relative'}}>
              {[18, 28, 38].map((y) => <div key={y} style={{position: 'absolute', left: 8, top: y, width: 24, height: 4, background: '#fff', borderRadius: 2}} />)}
            </div>
            <span style={{fontFamily: UI, fontSize: 30, color: '#3c4043', whiteSpace: 'nowrap'}}>2026-11-30 Jeg har kun filmet den (manuskript)</span>
          </div>
          <div style={{padding: '50px 60px'}}>
            <div style={{fontFamily: inter, fontWeight: 700, fontSize: 54, color: INK, marginBottom: 30, ...land(sp(t, 0.15))}}>Jeg har kun filmet den</div>
            <div style={{fontFamily: inter, fontWeight: 500, fontSize: 41, lineHeight: 1.5, color: '#33373f'}}>
              {txt.split(/(faktisk|sgu)/).map((part, i) => (i % 2 ? <span key={i} style={{color: hl > 0 ? ORANGE : '#33373f', fontWeight: 700, background: 'rgba(230,84,22,' + 0.14 * hl + ')', borderRadius: 8, padding: '0 6px', margin: '0 -6px'}}>{part}</span> : part))}
              {txt.length < DOC.length ? <Caret /> : null}
            </div>
          </div>
        </div>
      </Drift>
    </AbsoluteFill>
  );
};

// ---------- 07 + 08. The storyboard grid, then the camera pushes into one frame, which plays ----------
const MW = 200, MH = 356;
const Mini = ({n, t}: {n: number; t: number}) => {
  const inner = (() => {
    if (n === 1 || n === 2) // the two camera scenes: a stand-in figure (put a still of yourself in public/ and use <Img> here)
      return (
        <AbsoluteFill style={{background: 'linear-gradient(160deg, #b04fd0, #7a3fb8)', transform: n === 2 ? 'scale(1.5)' : undefined, transformOrigin: '50% 38%'}}>
          <div style={{position: 'absolute', left: 62, top: 96, width: 76, height: 92, borderRadius: 38, background: '#f0d9cf'}} />
          <div style={{position: 'absolute', left: 14, top: 204, width: 172, height: 190, borderRadius: '70px 70px 0 0', background: '#fff'}} />
        </AbsoluteFill>
      );
    if (n === 3) return <AbsoluteFill style={{background: GREY}}>{[[18, 70], [106, 70], [18, 150], [106, 150]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 76, height: 68, borderRadius: 10, background: i === 3 ? INK : '#fff'}} />)}</AbsoluteFill>;
    if (n === 4) {
      const lt = ((t % 1.6) + 1.6) % 1.6, m = pop(lt, 0.45);
      return (
        <AbsoluteFill style={{background: '#000'}}>
          <svg width={MW} height={MH} style={{position: 'absolute'}}>
            {[[24, 60], [176, 60], [24, 200], [176, 200]].map(([x, y], i) => {
              const p = lerp(lt, 0.1 + i * 0.04, 0.45, 0, 1, out);
              return <line key={i} x1={x} y1={y} x2={x + (100 - x) * p} y2={y + (130 - y) * p} stroke="#5d626b" strokeWidth={1.5} />;
            })}
          </svg>
          {[[8, 46], [160, 46], [8, 186], [160, 186]].map(([x, y], i) => <div key={i} style={{position: 'absolute', left: x, top: y, width: 32, height: 28, borderRadius: 5, background: i === 3 ? '#2b2f36' : '#fff'}} />)}
          <Img src={staticFile('logos/claude.svg')} style={{position: 'absolute', left: 70, top: 100, width: 60, height: 60, opacity: Math.min(1, m * 2.5), transform: 'scale(' + (0.5 + 0.5 * m) + ')'}} />
        </AbsoluteFill>
      );
    }
    if (n === 5) return <AbsoluteFill style={{background: GREY}}><div style={{position: 'absolute', left: 16, top: 90, width: 168, height: 100, borderRadius: 8, background: '#0f1115', boxShadow: '0 0 0 1.5px ' + ORANGE}} /></AbsoluteFill>;
    if (n === 6) return <AbsoluteFill style={{background: PASTEL}}><div style={{position: 'absolute', left: 18, top: 56, width: 164, height: 170, borderRadius: 8, background: '#fff'}}>{[20, 40, 54, 68, 82].map((y, i) => <div key={y} style={{position: 'absolute', left: 14, top: y, width: i === 0 ? 90 : 136 - i * 8, height: i === 0 ? 8 : 5, borderRadius: 3, background: i === 0 ? INK : '#c3c6cb'}} />)}</div></AbsoluteFill>;
    if (n === 7) return <AbsoluteFill style={{background: '#000'}}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} style={{position: 'absolute', left: 16 + (i % 4) * 44, top: 62 + Math.floor(i / 4) * 76, width: 36, height: 64, borderRadius: 4, background: ['#7d4a8e', GREY, '#222', GREY, '#e9e6f1', '#222', '#fff', ORANGE][i]}} />)}</AbsoluteFill>;
    return <AbsoluteFill style={{background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', fontFamily: big, fontSize: 56, lineHeight: 0.9, color: INK, paddingBottom: 60}}>BARE<span style={{color: ORANGE}}>FILME</span></AbsoluteFill>;
  })();
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 0 2px #2b2f36'}}>
      {inner}
      <div style={{position: 'absolute', left: 10, top: 8, fontFamily: mono, fontWeight: 600, fontSize: 17, color: ORANGE, textShadow: '0 1px 4px rgba(0,0,0,.5)'}}>{String(n).padStart(2, '0')}</div>
    </div>
  );
};
const Board = ({offset}: {offset: number}) => {
  const t = useLT() + offset;
  const d7 = DUR['07'], total = d7 + DUR['08'];
  const push = lerp(t, d7 - 0.25, d7 + 0.55, 0, 1);
  const s = 1 + 1.6 * push;
  const cx = 889, cy = 508; // centre of frame 04 in the grid
  const tx = cx + (540 - cx) * push - cx * s, ty = cy + (690 - cy) * push - cy * s;
  const drift = 1 + 0.04 * Math.min(1, t / total);
  const bar = lerp(t, d7 + 0.55, total, 0, 1, (x) => x);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Specks seed={7} />
      <AbsoluteFill style={{transform: 'scale(' + drift + ')', transformOrigin: '50% 40%'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')', transformOrigin: '0 0'}}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => {
            const q = pop(t, 0.1 + (i * Math.min(1.5, d7 - 0.7)) / 8);
            const hot = n === 4 ? push : 0;
            return (
              <div key={n} style={{position: 'absolute', left: 90 + (i % 4) * 233, top: 330 + Math.floor(i / 4) * 400, width: MW, height: MH, opacity: Math.min(1, q * 2.5) * (n === 4 ? 1 : i >= 4 ? 1 - Math.min(1, push * 1.6) : 1 - 0.85 * push), transform: 'scale(' + (0.6 + 0.4 * q) + ')',
                borderRadius: 18, boxShadow: hot ? '0 0 0 ' + 2 * hot + 'px ' + ORANGE + ', 0 0 ' + 28 * hot + 'px rgba(230,84,22,.5)' : undefined}}>
                <Mini n={n} t={t - d7 - 0.3} />
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 280, top: 1190, width: 520, height: 10, borderRadius: 5, background: '#33373f', opacity: lerp(t, d7 + 0.45, d7 + 0.7, 0, 1)}}>
          <div style={{width: bar * 520, height: 10, borderRadius: 5, background: ORANGE}} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const S07 = () => <Board offset={0} />;
const S08 = () => <Board offset={DUR['07']} />;

// ---------- 09. A note is typed and frame 07 flips to a version that moves; then one frame is removed and one is added ----------
const NOTE = 'Scene 7 is not animated?';
const S09 = ({dur}: SceneProps) => {
  const t = useLT();
  const q = pop(t, 0.05);
  const flipAt = wordAt('09', 'laves', dur * 0.36);
  const txt = typed(NOTE, t, 0.25, NOTE.length / Math.max(0.35, flipAt - 0.4));
  const a = lerp(t, flipAt, flipAt + 0.4, 0, Math.PI);
  const back = a > Math.PI / 2;
  const lt = t - flipAt - 0.2;
  const cutAt = wordAt('09', 'fjernes', dur * 0.62) - 0.1, addAt = wordAt('09', 'med', dur * 0.82) - 0.05; // "fjernes" and "skal med"
  const strike = lerp(t, cutAt, cutAt + 0.18, 0, 1, out);
  const fall = lerp(t, cutAt + 0.22, cutAt + 0.6, 0, 1);
  const add = pop(t, addAt);
  const side = (x: number, label: string, hot: boolean) => (
    <div style={{position: 'absolute', left: x, top: 330, width: 230, height: 400, borderRadius: 22, background: hot ? ORANGE : INK, overflow: 'hidden', boxShadow: hot ? '0 0 60px rgba(230,84,22,.45)' : '0 16px 40px rgba(0,0,0,.14)'}}>
      {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 30, top: 130 + i * 90, width: 170 - i * 50, height: 58, borderRadius: 12, background: '#fff', opacity: hot ? 1 : 0.9, transform: hot ? 'translateY(' + Math.sin(t * 6 + i) * 6 + 'px)' : undefined}} />)}
      <div style={{position: 'absolute', left: 20, top: 14, fontFamily: mono, fontWeight: 600, fontSize: 28, color: hot ? '#fff' : ORANGE}}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: GREY}}>
      <Drift dur={dur} amount={0.05}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: Math.min(1, pop(t, 0.12) * 2.5) * (1 - fall), transform: 'translateY(' + fall * fall * 420 + 'px) rotate(' + fall * -14 + 'deg)', transformOrigin: '200px 530px'}}>
          {side(85, '06', false)}
          <svg width={230} height={400} style={{position: 'absolute', left: 85, top: 330}}>
            <line x1={20} y1={30} x2={20 + 190 * strike} y2={30 + 340 * strike} stroke={ORANGE} strokeWidth={12} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
          </svg>
        </div>
        <div style={{position: 'absolute', left: 765, top: 330, width: 230, height: 400, boxSizing: 'border-box', borderRadius: 22, border: '4px dashed #b9bcc2', opacity: lerp(t, 0.2, 0.5, 0, 1) * (1 - Math.min(1, add * 3))}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: Math.min(1, add * 2.5), transform: 'scale(' + (0.6 + 0.4 * add) + ')', transformOrigin: '880px 530px'}}>{side(765, '08', true)}</div>
        <div style={{position: 'absolute', left: 365, top: 230, width: 350, height: 600, opacity: Math.min(1, q * 2.5), transform: 'scale(' + (0.7 + 0.3 * q) + ') scaleX(' + Math.abs(Math.cos(a)) + ')'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: INK, overflow: 'hidden', boxShadow: back ? '0 0 0 5px ' + ORANGE + ', 0 0 60px rgba(230,84,22,.45)' : '0 20px 60px rgba(0,0,0,.18)'}}>
            {[0, 1, 2].map((i) => {
              const b = back ? pop(lt, i * 0.12) : 1;
              const bob = back ? Math.sin(lt * 6 + i) * 8 : 0;
              return <div key={i} style={{position: 'absolute', left: 50, top: 150 + i * 120 + (1 - b) * -160 + bob, width: 250 - i * 40, height: 84, borderRadius: 18, background: back && i === 1 ? ORANGE : '#fff', opacity: Math.min(1, b * 2)}} />;
            })}
            <div style={{position: 'absolute', left: 28, top: 22, fontFamily: mono, fontWeight: 600, fontSize: 36, color: ORANGE}}>07</div>
            {back ? <div style={{position: 'absolute', right: 28, top: 22, fontFamily: mono, fontWeight: 600, fontSize: 36, color: '#fff'}}>v2</div> : null}
          </div>
        </div>
        <div style={{position: 'absolute', left: 100, top: 920, width: 880, height: 190, boxSizing: 'border-box', borderRadius: 36, background: '#fff', padding: '0 48px', display: 'flex', alignItems: 'center',
          boxShadow: '0 0 0 5px ' + ORANGE + ', 0 0 70px rgba(230,84,22,.35)', opacity: lerp(t, 0.1, 0.3, 0, 1), transform: 'translateY(' + (1 - lerp(t, 0.1, 0.35, 0, 1, out)) * 40 + 'px)'}}>
          <span style={{fontFamily: inter, fontWeight: 500, fontSize: 52, color: INK}}>{txt}{back ? null : <Caret />}</span>
        </div>
      </Drift>
    </AbsoluteFill>
  );
};

// ---------- 12 + 13. The cut by words: mistakes drop out; then the subtitle pill follows the words ----------
const RAW: {w: string; bad?: boolean}[] = [{w: 'Den'}, {w: 'her'}, {w: 'video'}, {w: 'øh', bad: true}, {w: 'har'}, {w: 'jeg'}, {w: 'nej, vent', bad: true}, {w: 'ikke'}, {w: 'selv'}, {w: 'redigeret'}];
const flow = (words: string[], size: number, x0: number, y0: number, maxW: number, lh: number) => {
  const res: {x: number; y: number; w: number}[] = [];
  let x = x0, y = y0;
  for (const w of words) {
    const width = w.split('').reduce((n, ch) => n + ('ijlrt,. f'.includes(ch) ? 0.36 : 'mw'.includes(ch) ? 0.92 : ch !== ch.toLowerCase() ? 0.72 : 0.61), 0) * size + size * 1.65;
    if (x + width > x0 + maxW) {
      x = x0;
      y += lh;
    }
    res.push({x, y, w: width});
    x += width + size * 0.3;
  }
  return res;
};
const RAWPOS = flow(RAW.map((r) => r.w), 46, 90, 420, 900, 150);
const CLEANPOS = (() => {
  const good = flow(RAW.filter((r) => !r.bad).map((r) => r.w), 46, 90, 500, 900, 150);
  let k = 0;
  return RAW.map((r, i) => (r.bad ? RAWPOS[i] : good[k++]));
})();
const Wave = ({t, y, h, color, grow}: {t: number; y: number; h: number; color: string; grow: number}) => (
  <div style={{position: 'absolute', left: 90, top: y, width: 900, height: h}}>
    {Array.from({length: 60}, (_, i) => {
      const edge = Math.sin((i / 59) * Math.PI);
      const a = (0.25 + 0.75 * rnd(i * 3.3)) * (0.35 + 0.65 * edge) * (0.8 + 0.2 * Math.sin(t * 7 + i));
      const on = i / 60 < grow ? 1 : 0;
      return <div key={i} style={{position: 'absolute', left: i * 15, top: (h * (1 - a)) / 2, width: 7, height: h * a * on, borderRadius: 4, background: color}} />;
    })}
  </div>
);
const Words = ({offset}: {offset: number}) => {
  const t = useLT() + offset;
  const d12 = DUR['12'], d13 = DUR['13'], total = d12 + d13;
  const gAt = wordAt('12', 'klipper', d12 * 0.5) - 0.25, dAt = wordAt('12', 'fejl', d12 * 0.7) - 0.1;
  const ghost = lerp(t, gAt, gAt + 0.15, 0, 1);
  const drop = lerp(t, dAt, dAt + 0.35, 0, 1);
  const close = sp(t, dAt + 0.12);
  const leave = lerp(t, d12 - 0.12, d12 + 0.18, 0, 1); // the hook words slide away for scene 13
  const lt = t - d12;
  const words13 = SAY['13'].split(/\s+/);
  const pos13 = flow(words13, 34, 90, 330, 900, 96);
  const cuts13 = [0, 2, 3, 4]; // word index where each subtitle group starts: Den sætter | undertekster | på | ord for ord
  const groups = cuts13.map((c, i) => words13.slice(c, cuts13[i + 1]).join(' '));
  const w13 = WORDS['13'];
  const gi = w13 && w13.length >= 5 ? Math.max(0, cuts13.filter((c) => w13[c].s <= lt + 0.03).length - 1) : Math.min(groups.length - 1, Math.max(0, Math.floor((lt / d13) * groups.length)));
  let seen = 0;
  const groupOf = words13.map((_, i) => {
    let g = 0, n = 0;
    for (; g < groups.length; g++) {
      n += groups[g].split(/\s+/).length;
      if (i < n) break;
    }
    return g;
  });
  void seen;
  const waveY = 920 + 170 * lerp(t, d12 - 0.1, d12 + 0.3, 0, 1);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Specks seed={12} />
      <Drift dur={total} amount={0.04}>
        <Wave t={t} y={waveY} h={200} color={lt > 0 ? '#5d626b' : ORANGE} grow={lerp(t, 0.05, 0.9, 0, 1, (x) => x)} />
        {lt > 0 ? <div style={{position: 'absolute', left: 90 + 900 * Math.min(1, lt / d13), top: waveY - 20, width: 5, height: 240, borderRadius: 3, background: ORANGE}} /> : null}
        <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - leave, transform: 'translateX(' + -leave * 300 + 'px)'}}>
          {RAW.map((r, i) => {
            const q = pop(t, 0.15 + i * 0.09);
            const p = r.bad ? RAWPOS[i] : {x: RAWPOS[i].x + (CLEANPOS[i].x - RAWPOS[i].x) * close, y: RAWPOS[i].y + (CLEANPOS[i].y - RAWPOS[i].y) * close};
            const g = r.bad ? ghost : 0, dr = r.bad ? drop : 0;
            return (
              <div key={i} style={{position: 'absolute', left: p.x, top: p.y + dr * dr * 320, fontFamily: inter, fontWeight: 700, fontSize: 46, padding: '26px 34px', borderRadius: 26, whiteSpace: 'nowrap',
                background: g > 0.5 ? 'transparent' : '#fff', color: g > 0.5 ? '#b9bcc2' : INK, border: '4px dashed ' + (g > 0.5 ? '#b9bcc2' : 'transparent'), textDecoration: g > 0.5 ? 'line-through' : undefined,
                opacity: Math.min(1, q * 2.5) * (1 - dr), transform: 'scale(' + (0.6 + 0.4 * q) + ') rotate(' + dr * (i % 2 ? 14 : -12) + 'deg)'}}>{r.w}</div>
            );
          })}
        </div>
        {lt > -0.1 ? words13.map((w, i) => {
          const q = pop(lt, 0.02 + i * 0.05);
          const on = groupOf[i] === gi && lt > 0;
          return (
            <div key={i} style={{position: 'absolute', left: pos13[i].x, top: pos13[i].y, fontFamily: inter, fontWeight: 700, fontSize: 34, padding: '18px 24px', borderRadius: 20, whiteSpace: 'nowrap',
              background: on ? INK : '#fff', color: on ? '#fff' : INK, boxShadow: on ? '0 0 0 4px ' + ORANGE : undefined, opacity: Math.min(1, q * 2.5), transform: 'scale(' + (0.6 + 0.4 * q) + ')'}}>{w}</div>
          );
        }) : null}
        {lt > 0 ? (
          <div style={{position: 'absolute', left: 0, width: 1080, top: 690, display: 'flex', justifyContent: 'center'}}>
            <div style={{background: 'rgba(76,76,74,.86)', borderRadius: 26, padding: '16px 30px 22px', fontFamily: inter, fontWeight: 700, fontSize: 112, lineHeight: 1.16, letterSpacing: -5.5, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>{groups[gi]}</div>
          </div>
        ) : null}
      </Drift>
    </AbsoluteFill>
  );
};
const S12 = () => <Words offset={0} />;
const S13 = () => <Words offset={DUR['12']} />;

// ---------- 14. The animation is code: three lines typed in an editor, and the mark pops as they describe ----------
const CODE: [string, string][] = [
  ['const', '#c792ea'], [' s = ', '#e9ecf1'], ['spring', '#82aaff'], ['({frame, fps,\n', '#e9ecf1'],
  ['  config: {damping: ', '#e9ecf1'], ['12', ORANGE], [', stiffness: ', '#e9ecf1'], ['220', ORANGE], ['}});\n', '#e9ecf1'],
  ['<', '#89ddff'], ['Logo', '#ffcb6b'], [' src=', '#e9ecf1'], ['"claude.svg"', '#9ece6a'], [' scale=', '#e9ecf1'], ['{s}', '#e9ecf1'], [' />', '#89ddff'],
];
const CODELEN = CODE.reduce((n, c) => n + c[0].length, 0);
const S14 = ({dur}: SceneProps) => {
  const t = useLT();
  const q = pop(t, 0.05);
  const done = Math.max(0.9, wordAt('14', 'kode', dur * 0.66 + 0.2) - 0.2);
  let left = Math.max(0, Math.floor(((t - 0.3) / (done - 0.3)) * CODELEN));
  const m = pop(t, done + 0.05);
  const ring = lerp(t, done + 0.05, done + 0.55, 0, 1, out);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Specks seed={14} />
      <Drift dur={dur} amount={0.05}>
        <div style={{position: 'absolute', left: 60, top: 280, width: 960, height: 480, borderRadius: 24, background: '#1e1e1e', overflow: 'hidden', boxShadow: '0 0 0 2px #2b2f36, 0 30px 90px rgba(0,0,0,.6)', opacity: Math.min(1, q * 2.5), transform: 'scale(' + (0.7 + 0.3 * q) + ')'}}>
          <div style={{height: 76, background: '#252526', display: 'flex', alignItems: 'flex-end'}}>
            <div style={{background: '#1e1e1e', padding: '16px 30px', fontFamily: UI, fontSize: 28, color: '#e9ecf1', borderTop: '3px solid ' + ORANGE, display: 'flex', gap: 14, alignItems: 'center'}}>
              <span style={{color: '#519aba', fontFamily: mono, fontWeight: 600, fontSize: 22}}>TSX</span>kun-filmet.tsx
            </div>
          </div>
          <div style={{display: 'flex', padding: '40px 0', fontFamily: mono, fontSize: 32, lineHeight: 1.7}}>
            <div style={{width: 84, textAlign: 'right', paddingRight: 26, color: '#5a5f69'}}>1<br />2<br />3</div>
            <div style={{whiteSpace: 'pre', color: '#e9ecf1'}}>
              {CODE.map(([s, c], i) => {
                const n = Math.min(s.length, left);
                left -= n;
                return <span key={i} style={{color: c}}>{s.slice(0, n)}</span>;
              })}
              {t < done ? <Caret /> : null}
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 540 - 130, top: 900, width: 260, height: 260, borderRadius: '50%', border: '4px dashed #3a3d44', opacity: 1 - Math.min(1, m * 3)}} />
        <div style={{position: 'absolute', left: 540 - 130 - ring * 80, top: 900 - ring * 80, width: 260 + ring * 160, height: 260 + ring * 160, borderRadius: '50%', border: '5px solid ' + ORANGE, opacity: t >= done + 0.05 ? (1 - ring) * 0.9 : 0}} />
        <div style={{position: 'absolute', left: 540 - 130, top: 900, width: 260, height: 260, opacity: Math.min(1, m * 2.5), transform: 'scale(' + (0.4 + 0.6 * m) + ')'}}>
          <Logo name="claude" x={10} y={10} size={240} tint={null} />
        </div>
      </Drift>
    </AbsoluteFill>
  );
};

// ---------- 17. A Windows file window: earlier versions drop in, one by one ----------
const FILES: [string, string, string][] = [
  ['short_v2.mp4', '11-11-2026 14:17', '66.588 KB'], ['short_v4.mp4', '11-11-2026 23:03', '73.399 KB'], ['mit-setup_v1.mp4', '19-11-2026 14:57', '53.748 KB'],
  ['mit-setup_v2.mp4', '19-11-2026 15:27', '53.410 KB'], ['mit-setup_v3.mp4', '19-11-2026 17:14', '52.548 KB'], ['kun-filmet_v1.mp4', 'i dag', ''],
];
const S17 = ({dur}: SceneProps) => {
  const t = useLT();
  const q = pop(t, 0.05);
  const step = (dur - 0.9) / FILES.length;
  return (
    <AbsoluteFill style={{background: GREY}}>
      <Drift dur={dur} amount={0.05}>
        <div style={{position: 'absolute', left: 70, top: 300, width: 940, height: 850, borderRadius: 18, background: '#fff', overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.2), 0 0 0 1.5px #d0d3d8', fontFamily: UI, opacity: Math.min(1, q * 2.5), transform: 'scale(' + (0.7 + 0.3 * q) + ')'}}>
          <div style={{height: 78, background: '#f3f3f3', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 16, fontSize: 28, color: '#1b1b1b'}}>
            <div style={{width: 36, height: 28, borderRadius: 4, background: '#f5c542', boxShadow: 'inset 0 8px 0 #e3a81f'}} />out
            <div style={{flex: 1}} /><span style={{fontSize: 30, color: '#444', letterSpacing: 30}}>─ ☐ ✕</span>
          </div>
          <div style={{height: 70, display: 'flex', alignItems: 'center', padding: '0 28px', fontSize: 27, color: '#444', borderBottom: '1.5px solid #e5e5e5', gap: 12}}>
            <span style={{color: '#888'}}>←  →  ↑</span>
            <div style={{flex: 1, background: '#f7f7f7', border: '1.5px solid #e2e2e2', borderRadius: 8, padding: '9px 18px'}}>social-media-automation  ›  video-machine  ›  out</div>
          </div>
          <div style={{display: 'flex', padding: '14px 34px', fontSize: 25, color: '#5f6368', borderBottom: '1.5px solid #eee'}}>
            <span style={{flex: 1}}>Navn</span><span style={{width: 280}}>Ændringsdato</span><span style={{width: 150, textAlign: 'right'}}>Størrelse</span>
          </div>
          {FILES.map(([name, date, size], i) => {
            const at = 0.4 + i * step;
            const p = sp(t, at, {damping: 13, stiffness: 240});
            const last = i === FILES.length - 1;
            const sel = last ? lerp(t, at + 0.2, at + 0.3, 0, 1) : 0;
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', height: 92, padding: '0 34px', fontSize: 33, color: '#1b1b1b', background: 'rgba(204,228,247,' + sel + ')', boxShadow: sel ? 'inset 0 0 0 1.5px rgba(0,120,212,' + 0.5 * sel + ')' : undefined,
                opacity: Math.min(1, p * 2), transform: 'translateY(' + (1 - p) * -70 + 'px)'}}>
                <div style={{width: 46, height: 46, borderRadius: 7, background: last ? ORANGE : '#3a6ea5', marginRight: 22, position: 'relative', flex: 'none'}}>
                  <div style={{position: 'absolute', left: 17, top: 12, borderLeft: '15px solid #fff', borderTop: '11px solid transparent', borderBottom: '11px solid transparent'}} />
                </div>
                <span style={{flex: 1, fontWeight: last ? 600 : 400}}>{name}</span><span style={{width: 280, color: '#5f6368', fontSize: 28}}>{date}</span><span style={{width: 150, textAlign: 'right', color: '#5f6368', fontSize: 28}}>{size}</span>
              </div>
            );
          })}
        </div>
      </Drift>
    </AbsoluteFill>
  );
};

// ---------- 18. The one highlight: BARE FILME on a white card ----------
const S18 = ({dur}: SceneProps) => {
  const t = useLT();
  const a = 'BARE', b = 'FILME';
  const na = Math.max(0, Math.min(a.length, Math.floor((t - 0.08) / 0.06) + 1));
  const nb = Math.max(0, Math.min(b.length, Math.floor((t - 0.5) / 0.06) + 1));
  const settle = sp(t, 0.5 + b.length * 0.06, {damping: 10, stiffness: 260});
  const line = (text: string, n: number, color: string, top: number) => (
    <div style={{position: 'absolute', left: 0, width: 1080, top, textAlign: 'center', fontFamily: big, fontSize: 340, lineHeight: 0.9, letterSpacing: -4, color, whiteSpace: 'nowrap'}}>
      {text.slice(0, n)}<span style={{opacity: 0}}>{text.slice(n)}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <AbsoluteFill style={{transform: 'scale(' + (0.97 + 0.03 * settle + 0.03 * Math.min(1, t / dur)) + ')', transformOrigin: '50% 47%'}}>
        {line(a, na, INK, 640)}
        {line(b, nb, ORANGE, 950)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 20. The guide: five steps tick in ----------
const STEPS = ['Emne', 'Manuskript', 'Storyboard', 'Film', 'Redigering'];
const S20 = ({dur}: SceneProps) => {
  const t = useLT();
  const q = sp(t, 0.03);
  const step = (dur - 1.0) / STEPS.length;
  return (
    <AbsoluteFill style={{background: PASTEL}}>
      <Drift dur={dur} amount={0.05}>
        <div style={{position: 'absolute', left: 110, top: 270 + (1 - q) * 90, width: 860, height: 940, boxSizing: 'border-box', borderRadius: 36, background: '#fff', padding: '60px 64px', boxShadow: '0 30px 120px rgba(40,30,80,.28)', opacity: Math.min(1, q * 1.8)}}>
          <div style={{fontFamily: mono, fontWeight: 600, fontSize: 30, color: ORANGE, marginBottom: 18}}>GUIDE</div>
          <div style={{fontFamily: inter, fontWeight: 700, fontSize: 60, lineHeight: 1.12, letterSpacing: -1.5, color: INK, marginBottom: 46}}>Sådan laver jeg mine videoer med AI</div>
          {STEPS.map((s, i) => {
            const at = 0.45 + i * step;
            const p = sp(t, at);
            const c = lerp(t, at + 0.12, at + 0.32, 0, 1, out);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 28, height: 104, opacity: Math.min(1, p * 2), transform: 'translateX(' + (1 - p) * 60 + 'px)'}}>
                <svg width={60} height={60} viewBox="0 0 60 60">
                  <circle cx={30} cy={30} r={26} fill={c >= 1 ? ORANGE : 'none'} stroke={ORANGE} strokeWidth={4} />
                  <path d="M17 31 L26 40 L43 21" fill="none" stroke={c >= 1 ? '#fff' : ORANGE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={42} strokeDashoffset={42 * (1 - c)} />
                </svg>
                <span style={{fontFamily: inter, fontWeight: 500, fontSize: 50, color: '#33373f'}}><span style={{color: '#9aa0a8'}}>{i + 1}.</span> {s}</span>
              </div>
            );
          })}
        </div>
      </Drift>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = {'03': S03, '04': S04, '05': S05, '06': S06, '07': S07, '08': S08, '09': S09, '12': S12, '13': S13, '14': S14, '17': S17, '18': S18, '20': S20};

// Subtitles on the real spoken words: groups of 1-3 words, a hard swap on the first syllable of each group. Falls back to the even spread.
const groupWords = (ws: W[]) => {
  const res: {text: string; s: number}[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) res.push({text: cur.map((w) => w.t).join(' '), s: cur[0].s});
    cur = [];
  };
  for (const w of ws) {
    if (cur.length && (cur.length >= 3 || (cur.map((x) => x.t).join(' ') + ' ' + w.t).length > 15 || /[.,?!]$/.test(cur[cur.length - 1].t))) flush();
    cur.push(w);
  }
  flush();
  return res;
};
const RealSubs = ({words, t, sub}: {words: W[]; t: number; sub: SceneProps['sub']}) => {
  if (sub === 'none') return null;
  const g = groupWords(words);
  const cur = g.filter((x) => x.s <= t + 0.04);
  if (!cur.length) return null;
  const text = cur[cur.length - 1].text.replace(/[.,]$/, '');
  if (sub === 'face')
    return <div style={{position: 'absolute', left: 0, width: 1080, top: 1440, textAlign: 'center', fontFamily: inter, fontWeight: 700, fontSize: Math.min(88, 940 / (text.length * 0.5)), letterSpacing: -4, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,.7), 0 0 3px rgba(0,0,0,.7)'}}>{text}</div>;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: (sub === 'split' ? 961 : 1312) - 56, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(76,76,74,.76)', borderRadius: 16, padding: '10px 18px 13px', fontFamily: inter, fontWeight: 700, fontSize: Math.min(71, 900 / (text.length * 0.5)), lineHeight: 1.16, letterSpacing: -3.5, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const Scene = ({n, ...p}: SceneProps & {n: string}) => {
  const C = SCENES[n];
  const t = useLT();
  const ws = WORDS[n];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <C {...p} />
      {ws ? <RealSubs words={ws} t={t} sub={p.sub} /> : <Subs {...p} />}
    </AbsoluteFill>
  );
};

// ---------- The whole video: the cut footage underneath, the code scenes over it on the real word timings ----------
const TOTAL = ROWS.every((r) => r.start !== undefined) ? ROWS[ROWS.length - 1].start! + ROWS[ROWS.length - 1].dur : 0;
// How the camera scenes are framed: scale at the start and end of the scene (a hard punch-in is a jump between two scenes).
const CAM: Record<string, [number, number]> = {'01': [1.0, 1.05], '02': [1.2, 1.23], '10': [1.0, 1.04], '11': [1.18, 1.2], '15': [1.06, 1.1], '16': [1.2, 1.23], '19': [1.0, 1.06], '21': [1.04, 1.07]};
// Light-leak transitions: [scene whose start gets one, file name without .mp4 in public/leaks/]. Empty here because the clips are from a paid pack;
// put your own short clips made for the hard-light blend in public/leaks/ and list them, e.g. [['03', 'leak_a'], ['10', 'leak_b']].
const LEAKS: [string, string][] = [];
// Sound effects are off until you put your own .wav files in public/sfx/ with the names used below (or change the names), then set this to true.
const HAS_SFX = false;
const Sfx = ({at, file, vol, len = 2}: {at: number; file: string; vol: number; len?: number}) =>
  at < 0 || !HAS_SFX ? null : (
    <Sequence from={Math.round(at * FPS)} durationInFrames={Math.max(2, Math.round(len * FPS))} layout="none">
      <Audio src={staticFile('sfx/' + file + '.wav')} volume={vol} />
    </Sequence>
  );
const Full = () => {
  const frame = useCurrentFrame();
  const T = frame / FPS;
  const cur = ROWS.filter((r) => (r.start || 0) <= T + 1e-6).pop() || ROWS[0];
  const z = CAM[cur.n] || [1, 1];
  const scale = z[0] + (z[1] - z[0]) * Math.min(1, (T - (cur.start || 0)) / cur.dur);
  const S = Object.fromEntries(ROWS.map((r) => [r.n, r.start || 0])) as Record<string, number>;
  const w = (n: string, prefix: string, fb: number) => S[n] + wordAt(n, prefix, fb);
  const reel = wordAt('21', 'reel', 0.6);
  const lt21 = T - S['21'];
  const q21 = sp(lt21, reel);
  const typedReel = 'reel'.slice(0, Math.max(0, Math.min(4, Math.floor((lt21 - reel + 0.25) / 0.07) + 1)));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: 'scale(' + scale + ')', transformOrigin: '50% 30%'}}>
        <OffthreadVideo src={staticFile('kf/cut.mp4')} muted style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
      {cur.n === '11' ? (
        <div style={{position: 'absolute', left: 70, top: 110, display: 'flex', alignItems: 'center', gap: 18, fontFamily: mono, fontWeight: 600, fontSize: 44, color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,.6)'}}>
          <i style={{width: 30, height: 30, borderRadius: 15, background: '#e02424', display: 'block', opacity: Math.floor(T * 2) % 2 ? 0.35 : 1}} />REC 00:{String(Math.floor(T)).padStart(2, '0')}
        </div>
      ) : null}
      {cur.n === '21' ? (
        <>
          <div style={{position: 'absolute', left: 140, top: 110, width: 800, height: 130, boxSizing: 'border-box', borderRadius: 36, background: '#fff', padding: '0 48px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 16px 50px rgba(0,0,0,.25)', opacity: lerp(lt21, 0.1, 0.3, 0, 1), transform: 'translateY(' + (1 - lerp(lt21, 0.1, 0.3, 0, 1, out)) * -30 + 'px)'}}>
            <span style={{fontFamily: inter, fontWeight: 500, fontSize: 40, color: '#9aa0a8'}}>Kommentar</span>
            <span style={{fontFamily: inter, fontWeight: 700, fontSize: 48, color: INK}}>{typedReel}<Caret /></span>
          </div>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 1380, textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontSize: 230, lineHeight: 1, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,.6)', ...land(q21, 26), transform: 'scale(' + (1.08 - 0.08 * Math.min(1, q21)) + ')'}}>“reel”</div>
        </>
      ) : null}
      {ROWS.map((r) => {
        const C = SCENES[r.n] as React.FC<SceneProps> | undefined;
        const from = Math.round((r.start || 0) * FPS), len = Math.round(((r.start || 0) + r.dur) * FPS) - from;
        return (
          <Sequence key={r.n} from={from} durationInFrames={len}>
            {C ? <Scene n={r.n} dur={r.dur} say={r.say} sub={r.sub} /> : r.words ? <CamSubs words={r.words} sub={r.sub} /> : null}
          </Sequence>
        );
      })}
      {LEAKS.map(([n, leak]) => (
        <Sequence key={n} from={Math.round((S[n] - 0.2) * FPS)} durationInFrames={10} layout="none">
          <OffthreadVideo src={staticFile('leaks/' + leak + '.mp4')} muted style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, mixBlendMode: 'hard-light'}} />
        </Sequence>
      ))}
      <Audio src={staticFile('kf/voice.m4a')} />
      {/* Sound effects: one per moment, well under the voice. */}
      <Sfx at={S['02']} file="Mouse_Click_01_Crisp" vol={0.22} len={0.5} />
      {(WORDS['03'] || []).slice(0, 4).map((x, i) => <Sfx key={i} at={S['03'] + x.s - 0.05} file="Pop_02_Quick" vol={0.3} len={0.5} />)}
      <Sfx at={S['04'] + 0.62} file="UI_01_Tiny_Bleep" vol={0.3} len={0.6} />
      <Sfx at={S['05'] + 0.4} file="Typing_01_Natural_Keys" vol={0.3} len={Math.max(0.5, ROWS[4].dur - 1.15)} />
      <Sfx at={S['06'] + 0.3} file="Typing_01_Natural_Keys" vol={0.3} len={Math.max(0.5, wordAt('06', 'plejer', 2) - 0.4)} />
      <Sfx at={S['07'] + 0.1} file="Pop_01_Tap" vol={0.3} len={0.5} />
      <Sfx at={S['07'] + 0.55} file="Pop_02_Quick" vol={0.3} len={0.5} />
      <Sfx at={S['08'] - 0.25} file="Whoosh_01_Sway" vol={0.25} len={1.2} />
      <Sfx at={S['09'] + 0.25} file="Typing_01_Natural_Keys" vol={0.3} len={Math.max(0.4, wordAt('09', 'laves', 1.4) - 0.4)} />
      <Sfx at={w('09', 'laves', 1.4)} file="Whoosh_05_Fast_Flick" vol={0.25} len={0.6} />
      <Sfx at={S['10']} file="Camera_02_Shutter_Click" vol={0.22} len={0.5} />
      <Sfx at={S['11']} file="Mouse_Click_03_Soft" vol={0.22} len={0.5} />
      <Sfx at={w('12', 'fejl', 1.6) - 0.1} file="Whoosh_05_Fast_Flick" vol={0.25} len={0.6} />
      <Sfx at={S['14'] + 0.3} file="Typing_01_Natural_Keys" vol={0.3} len={Math.max(0.4, wordAt('14', 'kode', 2) - 0.5)} />
      <Sfx at={w('14', 'kode', 2) - 0.15} file="UI_01_Tiny_Bleep" vol={0.3} len={0.6} />
      <Sfx at={S['15']} file="Camera_02_Shutter_Click" vol={0.22} len={0.5} />
      <Sfx at={S['16']} file="Mouse_Click_01_Crisp" vol={0.22} len={0.5} />
      <Sfx at={S['17'] + 0.4} file="Pop_02_Quick" vol={0.3} len={0.5} />
      <Sfx at={S['18'] - 0.45} file="Whoosh_03_Reverse_Rise" vol={0.25} len={0.6} />
      <Sfx at={S['18'] + 0.08} file="Typing_02_Rapid_Keys" vol={0.3} len={0.75} />
      <Sfx at={S['20'] + ROWS[19].dur - 0.55} file="Chime_03_Bright_Ding" vol={0.22} len={1.2} />
      <Sfx at={S['21'] + reel - 0.25} file="Typing_03_Short_Phrase" vol={0.3} len={0.5} />
    </AbsoluteFill>
  );
};
const CamSubs = ({words, sub}: {words: W[]; sub: SceneProps['sub']}) => <RealSubs words={words} t={useLT()} sub={sub} />;


export const KunFilmetCompositions = () => (
  <>
    {TOTAL ? <Composition id="kf-full" component={Full} fps={FPS} width={1080} height={1920} durationInFrames={Math.round(TOTAL * FPS)} /> : null}
    {ROWS.filter((s) => SCENES[s.n]).map((s) => (
      <Composition key={s.n} id={'kf-' + s.n} component={Scene} defaultProps={s} fps={FPS} width={1080} height={1920} durationInFrames={Math.round(s.dur * FPS)} />
    ))}
  </>
);
