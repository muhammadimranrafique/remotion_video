import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { tokens } from '../brand/tokens';
import { sampleTasks } from '../data/sampleTasks';
import { priorityToColor } from '../animation/priorityColor';
import { sortedDestinationIndex } from '../animation/sortedDestination';

type Status = 'Todo' | 'In Progress' | 'Done';

const STATUS_COLORS: Record<Status, string> = {
  Todo: '#5C6B8A',
  'In Progress': '#E8A838',
  Done: '#34D399',
};

interface TaskCard {
  id: string;
  title: string;
  priority: number;
  status: Status;
}

const TASK_CARDS: TaskCard[] = [
  { id: 'k1', title: 'Finalize Q2 OKRs', priority: 10, status: 'In Progress' },
  { id: 'k2', title: 'Prep board deck', priority: 9, status: 'Todo' },
  { id: 'k3', title: 'Reply to investor', priority: 9, status: 'Done' },
  { id: 'k4', title: 'Sign vendor contract', priority: 8, status: 'Todo' },
  { id: 'k5', title: 'Code review: payments', priority: 7, status: 'In Progress' },
  { id: 'k6', title: '1:1 with new hire', priority: 6, status: 'Done' },
  { id: 'k7', title: 'Update roadmap', priority: 6, status: 'Todo' },
  { id: 'k8', title: 'Renew domain', priority: 5, status: 'In Progress' },
  { id: 'k9', title: 'Draft newsletter', priority: 4, status: 'Done' },
];

const COLUMNS: Status[] = ['Todo', 'In Progress', 'Done'];

const tasksSlice = sampleTasks.slice(0, 8);
const ROW_HEIGHT = 56;

export const TasksScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const titleY = interpolate(frame, [0, 20], [30, 0], {
    extrapolateRight: 'clamp',
  });

  // Phase 1: Task cards with priority colors (frames 0-150)
  const phase1Opacity = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const phase1Exit = interpolate(frame, [140, 160], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Phase 2: AI sorting animation (frames 150-300)
  const phase2Opacity = interpolate(frame, [150, 170], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const phase2Exit = interpolate(frame, [290, 310], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Phase 3: Kanban board (frames 300-450)
  const phase3Opacity = interpolate(frame, [300, 320], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Progress bar (frames 200-280)
  const progressFill = interpolate(frame, [200, 280], [0, 100], {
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
          marginTop: 10,
        }}
      >
        Tasks
      </div>

      {/* Phase 1: Task cards with priorities and status badges */}
      {frame < 160 && (
        <div
          style={{
            opacity: phase1Opacity * phase1Exit,
            width: '85%',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {TASK_CARDS.slice(0, 6).map((task, i) => {
            const delay = 30 + i * 10;
            const cardSpring = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 14, stiffness: 120 },
              durationInFrames: 20,
            });
            const cardOpacity = interpolate(cardSpring, [0, 1], [0, 1]);
            const cardX = interpolate(cardSpring, [0, 1], [-60, 0]);

            return (
              <div
                key={task.id}
                style={{
                  opacity: cardOpacity,
                  transform: `translateX(${cardX}px)`,
                  backgroundColor: tokens.colors.surface,
                  borderRadius: 10,
                  padding: '14px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  borderLeft: `4px solid ${priorityToColor(task.priority, tokens)}`,
                }}
              >
                <span
                  style={{
                    flex: 1,
                    fontFamily: tokens.fonts.body,
                    fontSize: 22,
                    color: tokens.colors.textPrimary,
                  }}
                >
                  {task.title}
                </span>
                <span
                  style={{
                    fontFamily: tokens.fonts.mono,
                    fontSize: 14,
                    fontWeight: 600,
                    padding: '4px 12px',
                    borderRadius: 12,
                    backgroundColor: STATUS_COLORS[task.status] + '30',
                    color: STATUS_COLORS[task.status],
                  }}
                >
                  {task.status}
                </span>
                <span
                  style={{
                    fontFamily: tokens.fonts.mono,
                    fontSize: 16,
                    color: priorityToColor(task.priority, tokens),
                    fontWeight: 700,
                    width: 30,
                    textAlign: 'center',
                  }}
                >
                  {task.priority}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Phase 2: AI Sorting + Progress bar */}
      {frame >= 150 && frame < 310 && (
        <div
          style={{
            opacity: phase2Opacity * phase2Exit,
            width: '85%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div style={{ position: 'relative', width: '100%', height: tasksSlice.length * ROW_HEIGHT }}>
            {tasksSlice.map((task, i) => {
              const originalY = i * ROW_HEIGHT;
              const sortedY = sortedDestinationIndex(tasksSlice, i) * ROW_HEIGHT;

              const y = interpolate(
                frame,
                [170, 260],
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
                    height: ROW_HEIGHT - 6,
                    transform: `translateY(${y}px)`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    paddingLeft: 20,
                    paddingRight: 20,
                    backgroundColor: tokens.colors.surface,
                    borderRadius: 8,
                    borderLeft: `4px solid ${priorityToColor(task.aiPriority, tokens)}`,
                  }}
                >
                  <span
                    style={{
                      flex: 1,
                      fontFamily: tokens.fonts.body,
                      fontSize: 20,
                      color: tokens.colors.textPrimary,
                    }}
                  >
                    {task.title}
                  </span>
                  <span
                    style={{
                      fontFamily: tokens.fonts.mono,
                      fontSize: 18,
                      color: priorityToColor(task.aiPriority, tokens),
                      fontWeight: 700,
                    }}
                  >
                    {task.aiPriority}
                  </span>
                  {frame >= 200 && (
                    <span
                      style={{
                        backgroundColor: tokens.colors.accent,
                        color: tokens.colors.textPrimary,
                        fontFamily: tokens.fonts.body,
                        fontSize: 12,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 10,
                      }}
                    >
                      AI
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div
            style={{
              width: '80%',
              height: 8,
              backgroundColor: tokens.colors.surface,
              borderRadius: 4,
              marginTop: 20,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressFill}%`,
                height: '100%',
                backgroundColor: tokens.colors.accent,
                borderRadius: 4,
              }}
            />
          </div>
          <div
            style={{
              fontFamily: tokens.fonts.mono,
              fontSize: 16,
              color: tokens.colors.textSecondary,
            }}
          >
            AI sorting by priority...
          </div>
        </div>
      )}

      {/* Phase 3: Kanban board */}
      {frame >= 300 && (
        <div
          style={{
            opacity: phase3Opacity,
            display: 'flex',
            gap: 24,
            width: '95%',
            flex: 1,
          }}
        >
          {COLUMNS.map((col, colIdx) => {
            const columnDelay = 310 + colIdx * 12;
            const columnSpring = spring({
              frame: Math.max(0, frame - columnDelay),
              fps,
              config: { damping: 14, stiffness: 100 },
              durationInFrames: 20,
            });
            const columnOpacity = interpolate(columnSpring, [0, 1], [0, 1]);
            const columnY = interpolate(columnSpring, [0, 1], [40, 0]);

            const columnTasks = TASK_CARDS.filter((t) => t.status === col);

            return (
              <div
                key={col}
                style={{
                  flex: 1,
                  opacity: columnOpacity,
                  transform: `translateY(${columnY}px)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                {/* Column header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: STATUS_COLORS[col],
                    }}
                  />
                  <span
                    style={{
                      fontFamily: tokens.fonts.body,
                      fontSize: 20,
                      fontWeight: 600,
                      color: tokens.colors.textPrimary,
                    }}
                  >
                    {col}
                  </span>
                  <span
                    style={{
                      fontFamily: tokens.fonts.mono,
                      fontSize: 14,
                      color: tokens.colors.textSecondary,
                    }}
                  >
                    {columnTasks.length}
                  </span>
                </div>

                {/* Column cards */}
                {columnTasks.map((task, cardIdx) => {
                  const cardDelay = columnDelay + 15 + cardIdx * 8;
                  const cardSpring = spring({
                    frame: Math.max(0, frame - cardDelay),
                    fps,
                    config: { damping: 12, stiffness: 110 },
                    durationInFrames: 20,
                  });
                  const cardOpacity = interpolate(cardSpring, [0, 1], [0, 1]);
                  const cardScale = interpolate(cardSpring, [0, 1], [0.9, 1.0]);

                  return (
                    <div
                      key={task.id}
                      style={{
                        opacity: cardOpacity,
                        transform: `scale(${cardScale})`,
                        backgroundColor: tokens.colors.surface,
                        borderRadius: 10,
                        padding: '14px 18px',
                        borderLeft: `3px solid ${priorityToColor(task.priority, tokens)}`,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: tokens.fonts.body,
                          fontSize: 17,
                          color: tokens.colors.textPrimary,
                          marginBottom: 8,
                        }}
                      >
                        {task.title}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span
                          style={{
                            fontFamily: tokens.fonts.mono,
                            fontSize: 12,
                            padding: '2px 8px',
                            borderRadius: 8,
                            backgroundColor: STATUS_COLORS[task.status] + '25',
                            color: STATUS_COLORS[task.status],
                          }}
                        >
                          {task.status}
                        </span>
                        <span
                          style={{
                            fontFamily: tokens.fonts.mono,
                            fontSize: 13,
                            color: priorityToColor(task.priority, tokens),
                            fontWeight: 700,
                          }}
                        >
                          P{task.priority}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};
