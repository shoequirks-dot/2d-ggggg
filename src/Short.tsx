import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from 'remotion';
import timeline from './timeline.json';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smootherstep = (value: number) => {
  const t = clamp(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const easeOut = (value: number) => 1 - Math.pow(1 - clamp(value), 3);
const easeInOut = (value: number) => {
  const t = clamp(value);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

const easingFor = (name: string) => {
  if (name.includes('easeOut')) return easeOut;
  if (name.includes('easeInOut')) return easeInOut;
  return smootherstep;
};

const Captions: React.FC<{ words: string[]; progress: number }> = ({ words, progress }) => {
  const current = Math.min(words.length - 1, Math.floor(clamp(progress) * words.length));
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 260, pointerEvents: 'none' }}>
      <div style={{ maxWidth: 900, textAlign: 'center', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 64, lineHeight: 1.15, fontWeight: 900 }}>
        {words.map((word, index) => {
          const shown = index <= current;
          const active = index === current;
          return (
            <span
              key={`${word}-${index}`}
              style={{
                color: active ? '#ffd23a' : '#ffffff',
                opacity: shown ? 1 : 0,
                WebkitTextStroke: '8px #3b1f2b',
                paintOrder: 'stroke',
                marginRight: 18,
                display: 'inline-block',
                transform: `scale(${active ? 1.08 : 1})`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const beatIndex = Math.max(0, timeline.beats.findIndex((beat) => frame >= Math.round(beat.start_s * timeline.fps) && frame < Math.round(beat.end_s * timeline.fps)));
  const beat = timeline.beats[beatIndex];
  const startFrame = Math.round(beat.start_s * timeline.fps);
  const endFrame = Math.round(beat.end_s * timeline.fps);
  const progress = clamp((frame - startFrame) / Math.max(1, endFrame - startFrame - 1));
  const easing = easingFor(beat.camera_path.easing);
  const eased = easing(progress);
  const pullBack = beat.camera_path.move.includes('pull back') || beat.camera_path.move.includes('zoom out');
  const scale = pullBack ? 1.12 - 0.12 * eased : 1 + 0.08 * eased;
  const driftX = (eased - 0.5) * (beatIndex % 2 === 0 ? 18 : -18) + Math.sin(frame * 0.07) * 6;
  const driftY = (eased - 0.5) * 12 + Math.cos(frame * 0.05) * 4;
  const source = staticFile(`passes/preview_${String(beatIndex).padStart(2, '0')}.png`);
  return (
    <AbsoluteFill style={{ backgroundColor: '#27364f' }}>
      <AbsoluteFill style={{ transform: `scale(${scale}) translate(${driftX}px, ${driftY}px)` }}>
        <Img src={source} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.28) 100%)', pointerEvents: 'none' }} />
      <Captions words={beat.caption_words} progress={progress} />
      <Audio src={staticFile('audio/baker_final_mix.wav')} />
    </AbsoluteFill>
  );
};
