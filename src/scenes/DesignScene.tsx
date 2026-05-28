import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';

const PALETTE = [
  { label: 'Background', color: tokens.colors.background },
  { label: 'Surface', color: tokens.colors.surface },
  { label: 'Accent', color: tokens.colors.accent },
  { label: 'Text', color: tokens.colors.textPrimary },
  { label: 'Muted', color: tokens.colors.textSecondary },
];

const FONT_WEIGHTS = [
  { weight: 300, label: 'Light' },
  { weight: 400, label: 'Regular' },
  { weight: 600, label: 'Semi Bold' },
  { weight: 700, label: 'Bold' },
];

export const DesignScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 100 },
    durationInFrames: 30,
  });
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);
  const titleY = interpolate(titleSpring, [0, 1], [40, 0]);

  const mockupOpacity = interpolate(frame, [20, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mockupY = interpolate(frame, [20, 50], [30, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const paletteOpacity = interpolate(frame, [50, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const typoOpacity = interpolate(frame, [80, 110], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const componentsOpacity = interpolate(frame, [110, 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const taglineOpacity = interpolate(frame, [160, 190], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        padding: 60,
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Title */}
      <div
        style={{
          fontFamily: tokens.fonts.display,
          fontSize: 52,
          fontWeight: 700,
          color: tokens.colors.textPrimary,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          marginBottom: 40,
          marginTop: 20,
        }}
      >
        Design
      </div>

      <div
        style={{
          display: 'flex',
          width: '100%',
          gap: 40,
          flex: 1,
        }}
      >
        {/* Left: Dark UI Mockup */}
        <div
          style={{
            flex: 1,
            opacity: mockupOpacity,
            transform: `translateY(${mockupY}px)`,
            backgroundColor: tokens.colors.surface,
            borderRadius: 20,
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* Mock sidebar */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#FF5F57' }} />
            <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#FEBC2E' }} />
            <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#28C840' }} />
          </div>
          {/* Mock content lines */}
          {[0.8, 0.6, 0.9, 0.5, 0.7].map((w, i) => (
            <div
              key={i}
              style={{
                height: 14,
                width: `${w * 100}%`,
                backgroundColor: tokens.colors.textSecondary + '30',
                borderRadius: 7,
              }}
            />
          ))}
          {/* Mock card */}
          <div
            style={{
              marginTop: 16,
              backgroundColor: tokens.colors.background,
              borderRadius: 12,
              padding: 20,
              border: `1px solid ${tokens.colors.accent}40`,
            }}
          >
            <div style={{ height: 12, width: '60%', backgroundColor: tokens.colors.textPrimary + '60', borderRadius: 6, marginBottom: 10 }} />
            <div style={{ height: 10, width: '90%', backgroundColor: tokens.colors.textSecondary + '40', borderRadius: 5 }} />
          </div>
        </div>

        {/* Right: Design elements */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {/* Color Palette */}
          <div style={{ opacity: paletteOpacity }}>
            <div
              style={{
                fontFamily: tokens.fonts.body,
                fontSize: 18,
                color: tokens.colors.textSecondary,
                marginBottom: 12,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: 2,
              }}
            >
              Color Palette
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              {PALETTE.map((p) => (
                <div key={p.label} style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      backgroundColor: p.color,
                      border: `2px solid ${tokens.colors.textSecondary}40`,
                    }}
                  />
                  <div
                    style={{
                      fontFamily: tokens.fonts.mono,
                      fontSize: 11,
                      color: tokens.colors.textSecondary,
                      marginTop: 6,
                    }}
                  >
                    {p.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typography */}
          <div style={{ opacity: typoOpacity }}>
            <div
              style={{
                fontFamily: tokens.fonts.body,
                fontSize: 18,
                color: tokens.colors.textSecondary,
                marginBottom: 12,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: 2,
              }}
            >
              Typography - Inter
            </div>
            <div style={{ display: 'flex', gap: 20 }}>
              {FONT_WEIGHTS.map((fw) => (
                <div key={fw.weight}>
                  <div
                    style={{
                      fontFamily: tokens.fonts.display,
                      fontSize: 28,
                      fontWeight: fw.weight,
                      color: tokens.colors.textPrimary,
                    }}
                  >
                    Aa
                  </div>
                  <div
                    style={{
                      fontFamily: tokens.fonts.mono,
                      fontSize: 12,
                      color: tokens.colors.textSecondary,
                    }}
                  >
                    {fw.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Component Preview */}
          <div style={{ opacity: componentsOpacity }}>
            <div
              style={{
                fontFamily: tokens.fonts.body,
                fontSize: 18,
                color: tokens.colors.textSecondary,
                marginBottom: 12,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: 2,
              }}
            >
              Components
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              {/* Button */}
              <div
                style={{
                  backgroundColor: tokens.colors.accent,
                  color: tokens.colors.textPrimary,
                  fontFamily: tokens.fonts.body,
                  fontSize: 16,
                  fontWeight: 600,
                  padding: '12px 24px',
                  borderRadius: 8,
                }}
              >
                Primary
              </div>
              {/* Outlined button */}
              <div
                style={{
                  border: `2px solid ${tokens.colors.accent}`,
                  color: tokens.colors.accent,
                  fontFamily: tokens.fonts.body,
                  fontSize: 16,
                  fontWeight: 600,
                  padding: '10px 22px',
                  borderRadius: 8,
                }}
              >
                Secondary
              </div>
              {/* Input */}
              <div
                style={{
                  backgroundColor: tokens.colors.background,
                  border: `1px solid ${tokens.colors.textSecondary}40`,
                  borderRadius: 8,
                  padding: '10px 18px',
                  fontFamily: tokens.fonts.body,
                  fontSize: 14,
                  color: tokens.colors.textSecondary,
                  minWidth: 140,
                }}
              >
                Search tasks...
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tagline */}
      <div
        style={{
          fontFamily: tokens.fonts.display,
          fontSize: 36,
          fontWeight: 700,
          color: tokens.colors.accent,
          opacity: taglineOpacity,
          marginTop: 30,
        }}
      >
        Designed for Developers
      </div>
    </AbsoluteFill>
  );
};
