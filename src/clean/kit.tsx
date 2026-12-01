// Shared pieces of the animation style: easing, springs, titles, logos and the subtitle pill. Every video uses these.
// One scene = one component that gets {dur, say, sub}; local time in seconds comes from useLT().
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadSerif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {loadFont as loadBig} from '@remotion/google-fonts/BigShoulders';

export const inter = loadInter('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;
export const serif = loadSerif('italic', {weights: ['400'], subsets: ['latin']}).fontFamily; // titles: DM Serif Display Italic
export const mono = loadMono('normal', {weights: ['400', '600'], subsets: ['latin']}).fontFamily;
export const big = loadBig('normal', {weights: ['900'], subsets: ['latin']}).fontFamily; // the big word card

export const FPS = 30;
export const ORANGE = '#E65416';
export const INK = '#111111';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out = Easing.out(Easing.cubic);
export const lerp = (t: number, a: number, b: number, from: number, to: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: ease});
export const sp = (t: number, at: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  spring({frame: (t - at) * FPS, fps: FPS, config: {damping: 16, stiffness: 160, mass: 0.7, ...cfg}});
// The bouncy spring used for things that pop.
export const pop = (t: number, at: number) => sp(t, at, {damping: 12, stiffness: 220});
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const useLT = () => useCurrentFrame() / FPS;

export type SceneProps = {dur: number; say: string; sub: 'full' | 'split' | 'face' | 'none'};

// Blur-in landing: the move for almost everything that arrives.
export const land = (q: number, blur = 22): React.CSSProperties => ({opacity: Math.min(1, q * 1.6), filter: 'blur(' + (1 - Math.min(1, q)) * blur + 'px)'});

// The whole frame drifts slowly closer over the scene (1.00 -> 1 + amount).
export const Drift = ({dur, amount = 0.05, origin = '50% 42%', children}: {dur: number; amount?: number; origin?: string; children: React.ReactNode}) => {
  const t = useLT();
  return <AbsoluteFill style={{transform: 'scale(' + (1 + amount * Math.min(1, t / dur)) + ')', transformOrigin: origin}}>{children}</AbsoluteFill>;
};

export const Specks = ({n = 40, seed = 1}: {n?: number; seed?: number}) => {
  const t = useLT();
  return (
    <AbsoluteFill>
      {Array.from({length: n}, (_, i) => {
        const x = rnd(i + seed) * 1080 + Math.sin(t * 0.6 + i) * 14;
        const y = (rnd(i * 3.1 + seed) * 1920 - t * (10 + rnd(i * 7.7) * 26) + 1920) % 1920;
        const s = 2 + rnd(i * 5.3) * 3;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: 'rgba(255,255,255,' + (0.15 + rnd(i * 9.1) * 0.45) + ')'}} />;
      })}
    </AbsoluteFill>
  );
};

// Serif title, centred. `y` is the top of the text box; q is its landing progress (0..1).
export const Title = ({children, y, size = 128, color = '#fff', q = 1}: {children: React.ReactNode; y: number; size?: number; color?: string; q?: number}) => (
  <div style={{position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontSize: size, lineHeight: 1, letterSpacing: -2, color, whiteSpace: 'nowrap', ...land(q, 26), transform: 'scale(' + (1.06 - 0.06 * Math.min(1, q)) + ')'}}>{children}</div>
);

// A one-colour logo from public/logos, forced to black or white (pass tint={null} to keep the file's own colour).
export const Logo = ({name, x, y, size, tint = 'white', style}: {name: string; x: number; y: number; size: number; tint?: 'white' | 'black' | null; style?: React.CSSProperties}) => (
  <Img src={staticFile('logos/' + name + '.svg')} style={{position: 'absolute', left: x, top: y, width: size, height: size, objectFit: 'contain',
    filter: tint === 'white' ? 'brightness(0) invert(1)' : tint === 'black' ? 'brightness(0)' : undefined, ...style}} />
);

// Subtitle groups of 1-3 words, the same split the storyboard page uses.
export const chunks = (say: string) => {
  const res: string[] = [];
  let cur: string[] = [];
  for (const w of say.split(/\s+/)) {
    if (cur.length && (cur.length >= 3 || (cur.join(' ') + ' ' + w).length > 15)) {
      res.push(cur.join(' '));
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) res.push(cur.join(' '));
  return res;
};

// The grey pill subtitle. A hard swap: the new group is at full size on its first frame (measured from the reference).
// Until there are real word timings the groups are spread evenly over the scene.
export const Subs = ({say, dur, sub}: SceneProps) => {
  const t = useLT();
  if (sub === 'none') return null;
  const c = chunks(say);
  const text = c[Math.min(c.length - 1, Math.floor((t / dur) * c.length))];
  if (sub === 'face')
    return <div style={{position: 'absolute', left: 0, width: 1080, top: 1440, textAlign: 'center', fontFamily: inter, fontWeight: 700, fontSize: 88, letterSpacing: -4, color: '#fff', textShadow: '0 4px 14px rgba(0,0,0,.7), 0 0 3px rgba(0,0,0,.7)'}}>{text}</div>;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: (sub === 'split' ? 961 : 1312) - 56, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(76,76,74,.76)', borderRadius: 16, padding: '10px 18px 13px', fontFamily: inter, fontWeight: 700, fontSize: 71, lineHeight: 1.16, letterSpacing: -3.5, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.35)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};
