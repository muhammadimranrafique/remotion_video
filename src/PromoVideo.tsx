import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { PromoPropsProvider, PromoProps } from './PromoPropsContext';
import { computeTimeline } from './animation/timeline';
import { musicVolume } from './animation/audio';
import { tokens } from './brand/tokens';
import { HookScene } from './scenes/HookScene';
import { ProblemScene } from './scenes/ProblemScene';
import { ProductRevealScene } from './scenes/ProductRevealScene';
import { AiPrioritizationScene } from './scenes/AiPrioritizationScene';
import { SmartSchedulingScene } from './scenes/SmartSchedulingScene';
import { CallToActionScene } from './scenes/CallToActionScene';

const SCENES = [
  { id: 'HookScene', Component: HookScene, durationInFrames: 150 },
  { id: 'ProblemScene', Component: ProblemScene, durationInFrames: 240 },
  { id: 'ProductRevealScene', Component: ProductRevealScene, durationInFrames: 240 },
  { id: 'AiPrioritizationScene', Component: AiPrioritizationScene, durationInFrames: 450 },
  { id: 'SmartSchedulingScene', Component: SmartSchedulingScene, durationInFrames: 420 },
  { id: 'CallToActionScene', Component: CallToActionScene, durationInFrames: 300 },
] as const;

const OVERLAP = 15;

export const PromoVideo: React.FC<PromoProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const slots = computeTimeline(SCENES, OVERLAP);

  const totalSceneDuration = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0);
  if (totalSceneDuration !== durationInFrames) {
    throw new Error(
      `Scene durations sum to ${totalSceneDuration} but composition is ${durationInFrames} frames`,
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
      <PromoPropsProvider value={props}>
        {SCENES.map((scene, i) => (
          <Sequence
            key={scene.id}
            from={slots[i].from}
            durationInFrames={slots[i].durationInFrames}
          >
            <scene.Component />
          </Sequence>
        ))}
      </PromoPropsProvider>
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />
      <Audio
        src={staticFile('audio/music.mp3')}
        volume={(f) => musicVolume(f, durationInFrames)}
      />
    </AbsoluteFill>
  );
};
