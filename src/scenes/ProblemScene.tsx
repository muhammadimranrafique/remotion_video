import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';
import { sampleTasks } from '../data/sampleTasks';

const tasks = sampleTasks.slice(0, 8);

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 80,
      }}
    >
      {tasks.map((task, i) => {
        const translateX = interpolate(
          frame,
          [30 + i * 4, 30 + i * 4 + 90],
          [-width, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );

        return (
          <div
            key={task.id}
            style={{
              transform: `translateX(${translateX}px)`,
              backgroundColor: tokens.colors.surface,
              borderRadius: 12,
              padding: '16px 32px',
              marginBottom: 12,
              width: '80%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontFamily: tokens.fonts.body,
                fontSize: 28,
                color: tokens.colors.textPrimary,
              }}
            >
              {task.title}
            </span>
            <span
              style={{
                fontFamily: tokens.fonts.mono,
                fontSize: 22,
                color: tokens.colors.textSecondary,
              }}
            >
              {task.dueDate}
            </span>
          </div>
        );
      })}

      {frame >= 150 && (
        <div
          style={{
            position: 'absolute',
            top: height * 0.6,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: tokens.fonts.display,
            fontSize: 48,
            fontWeight: 700,
            color: tokens.colors.accent,
          }}
        >
          Which one matters most?
        </div>
      )}
    </AbsoluteFill>
  );
};
