import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';

const REQUIREMENTS = [
  { title: 'AI-Powered Task Creation', icon: '🤖' },
  { title: 'Smart Prioritization Engine', icon: '⚡' },
  { title: 'Natural Language Input', icon: '💬' },
  { title: 'Deadline Prediction', icon: '📅' },
  { title: 'Team Collaboration', icon: '👥' },
  { title: 'Real-time Sync', icon: '🔄' },
];

const STAGGER = 18;

export const RequirementsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const titleY = interpolate(frame, [0, 20], [30, 0], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
        padding: 80,
      }}
    >
      <div
        style={{
          fontFamily: tokens.fonts.display,
          fontSize: 56,
          fontWeight: 700,
          color: tokens.colors.textPrimary,
          marginBottom: 60,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        Requirements
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 24,
          maxWidth: 1200,
        }}
      >
        {REQUIREMENTS.map((req, i) => {
          const delay = 30 + i * STAGGER;

          const springVal = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, stiffness: 100, mass: 0.6 },
            durationInFrames: 30,
          });

          const opacity = interpolate(springVal, [0, 1], [0, 1]);
          const scale = interpolate(springVal, [0, 1], [0.85, 1.0]);

          const glowIntensity = interpolate(
            frame,
            [delay + 20, delay + 40],
            [0, 1],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );

          return (
            <div
              key={req.title}
              style={{
                opacity,
                transform: `scale(${scale})`,
                backgroundColor: tokens.colors.surface,
                borderRadius: 16,
                padding: '28px 36px',
                width: 340,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                border: `2px solid ${tokens.colors.accent}`,
                boxShadow: `0 0 ${glowIntensity * 20}px ${glowIntensity * 8}px ${tokens.colors.accent}40`,
              }}
            >
              <span style={{ fontSize: 32 }}>{req.icon}</span>
              <span
                style={{
                  fontFamily: tokens.fonts.body,
                  fontSize: 22,
                  fontWeight: 600,
                  color: tokens.colors.textPrimary,
                }}
              >
                {req.title}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
