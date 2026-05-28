import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';
import { usePromoProps } from '../PromoPropsContext';
import { pulseBlur } from '../animation/pulse';

export const CallToActionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { ctaUrl } = usePromoProps();

  const springVal = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110 },
    durationInFrames: 30,
  });

  const scale = interpolate(springVal, [0, 1], [0.8, 1.0]);

  const blur = frame >= 60 ? pulseBlur(frame) : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '55%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            backgroundColor: tokens.colors.accent,
            color: tokens.colors.textPrimary,
            fontFamily: tokens.fonts.display,
            fontSize: 42,
            fontWeight: 700,
            padding: '24px 64px',
            borderRadius: 16,
            boxShadow:
              blur > 0
                ? `0 0 ${blur}px ${tokens.colors.accent}`
                : 'none',
          }}
        >
          Try it free
        </div>
        <div
          style={{
            marginTop: 48,
            fontFamily: tokens.fonts.body,
            fontSize: 28,
            color: tokens.colors.textSecondary,
          }}
        >
          {ctaUrl}
        </div>
      </div>
    </AbsoluteFill>
  );
};
