import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';
import { usePromoProps } from '../PromoPropsContext';

export const ProductRevealScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { productName, tagline } = usePromoProps();

  const springVal = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
    durationInFrames: 30,
  });

  const scale = interpolate(springVal, [0, 1], [0.6, 1.0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
      }}
    >
      <Img
        src={staticFile(tokens.logoPath)}
        style={{
          width: 160,
          height: 160,
          transform: `scale(${scale})`,
        }}
      />
      <div
        style={{
          marginTop: 120,
          fontFamily: tokens.fonts.display,
          fontSize: 72,
          fontWeight: 700,
          color: tokens.colors.textPrimary,
          textAlign: 'center',
        }}
      >
        {productName}
      </div>
      <div
        style={{
          marginTop: 64,
          fontFamily: tokens.fonts.body,
          fontSize: 36,
          color: tokens.colors.textSecondary,
          textAlign: 'center',
          maxWidth: '70%',
        }}
      >
        {tagline}
      </div>
    </AbsoluteFill>
  );
};
