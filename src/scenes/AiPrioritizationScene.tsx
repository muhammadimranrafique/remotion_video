import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { tokens } from '../brand/tokens';
import { sampleTasks } from '../data/sampleTasks';
import { sortedDestinationIndex } from '../animation/sortedDestination';

const tasks = sampleTasks.slice(0, 8);
const ROW_HEIGHT = 60;

export const AiPrioritizationScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        padding: 80,
        justifyContent: 'center',
      }}
    >
      <div style={{ position: 'relative', height: tasks.length * ROW_HEIGHT }}>
        {tasks.map((task, i) => {
          const originalY = i * ROW_HEIGHT;
          const sortedY = sortedDestinationIndex(tasks, i) * ROW_HEIGHT;

          const y = interpolate(
            frame,
            [90, 240],
            [originalY, sortedY],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
          );

          return (
            <div
              key={task.id}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: ROW_HEIGHT,
                transform: `translateY(${y}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                paddingLeft: 24,
                paddingRight: 24,
                backgroundColor: tokens.colors.surface,
                borderRadius: 8,
                marginBottom: 4,
              }}
            >
              <span
                style={{
                  flex: 1,
                  fontFamily: tokens.fonts.body,
                  fontSize: 24,
                  color: tokens.colors.textPrimary,
                }}
              >
                {task.title}
              </span>
              <span
                style={{
                  fontFamily: tokens.fonts.mono,
                  fontSize: 20,
                  color: tokens.colors.textSecondary,
                }}
              >
                {task.dueDate}
              </span>
              <span
                style={{
                  fontFamily: tokens.fonts.mono,
                  fontSize: 20,
                  color: tokens.colors.accent,
                  width: 40,
                  textAlign: 'center',
                }}
              >
                {task.aiPriority}
              </span>
              {frame >= 90 && (
                <span
                  style={{
                    backgroundColor: tokens.colors.accent,
                    color: tokens.colors.textPrimary,
                    fontFamily: tokens.fonts.body,
                    fontSize: 14,
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: 20,
                  }}
                >
                  AI
                </span>
              )}
            </div>
          );
        })}
      </div>

      {frame >= 300 && (
        <div
          style={{
            position: 'absolute',
            top: 80,
            right: 80,
            fontFamily: tokens.fonts.display,
            fontSize: 28,
            fontWeight: 600,
            color: tokens.colors.textPrimary,
            backgroundColor: tokens.colors.surface,
            padding: '16px 28px',
            borderRadius: 12,
          }}
        >
          Auto-prioritized in 0.3s
        </div>
      )}
    </AbsoluteFill>
  );
};
