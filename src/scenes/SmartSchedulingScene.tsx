import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';
import { sampleTasks } from '../data/sampleTasks';
import { priorityToColor } from '../animation/priorityColor';

const tasks = sampleTasks.slice(0, 6);
const COLS = 7;
const ROWS = 12;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SmartSchedulingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tokens.colors.background,
        padding: 60,
        flexDirection: 'column',
      }}
    >
      {frame >= 300 && (
        <div
          style={{
            fontFamily: tokens.fonts.display,
            fontSize: 40,
            fontWeight: 700,
            color: tokens.colors.textPrimary,
            textAlign: 'center',
            marginBottom: 24,
          }}
        >
          Smart Scheduling
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `auto repeat(${ROWS}, 1fr)`,
          flex: 1,
          gap: 2,
        }}
      >
        {DAYS.map((day) => (
          <div
            key={day}
            style={{
              backgroundColor: tokens.colors.surface,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: tokens.fonts.body,
              fontSize: 18,
              color: tokens.colors.textSecondary,
              padding: 8,
              borderRadius: 4,
            }}
          >
            {day}
          </div>
        ))}

        {Array.from({ length: COLS * ROWS }).map((_, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: tokens.colors.surface,
              border: `1px solid ${tokens.colors.textSecondary}22`,
              borderRadius: 4,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {tasks.map((task, i) => {
              const col = i % COLS;
              const row = Math.floor(i / COLS) * 2;
              const cellIdx = row * COLS + col;

              if (cellIdx !== idx) return null;

              const translateX = interpolate(
                frame,
                [60 + i * 12, 60 + i * 12 + 30],
                [width, 0],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              );

              return (
                <div
                  key={task.id}
                  style={{
                    position: 'absolute',
                    inset: 4,
                    backgroundColor: priorityToColor(task.aiPriority, tokens),
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `translateX(${translateX}px)`,
                    fontFamily: tokens.fonts.body,
                    fontSize: 14,
                    fontWeight: 600,
                    color: tokens.colors.textPrimary,
                    padding: 4,
                    textAlign: 'center',
                    overflow: 'hidden',
                  }}
                >
                  {task.title}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
