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

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const springVal = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  const opacity = interpolate(springVal, [0, 1], [0, 1]);
  const translateY = interpolate(springVal, [0, 1], [40, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Img
        src={staticFile(tokens.logoPath)}
        style={{
          position: 'absolute',
          left: 64,
          top: 48,
          width: 80,
          height: 80,
        }}
      />
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          fontFamily: tokens.fonts.display,
          fontSize: 64,
          fontWeight: 700,
          color: tokens.colors.textPrimary,
          textAlign: 'center',
          maxWidth: '70%',
        }}
      >
        Your to-do list runs you. Not the other way around.
      </div>
    </AbsoluteFill>
  );
};
