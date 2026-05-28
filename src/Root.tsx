import React from 'react';
import { Composition } from 'remotion';
import { PromoVideo } from './PromoVideo';
import type { PromoProps } from './PromoPropsContext';
import './brand/loadFonts';

const FPS = 30;
const DURATION_FRAMES = 1800;

const DEFAULT_PROPS: PromoProps = {
  productName: 'TaskPilot',
  tagline: "AI that runs your day, so you don't have to.",
  ctaUrl: 'https://taskpilot.app',
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="AiTaskManagerPromo"
      component={PromoVideo}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={DURATION_FRAMES}
      defaultProps={DEFAULT_PROPS}
    />
    <Composition
      id="AiTaskManagerPromoVertical"
      component={PromoVideo}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={DURATION_FRAMES}
      defaultProps={DEFAULT_PROPS}
    />
  </>
);
