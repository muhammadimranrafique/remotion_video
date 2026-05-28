import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { sortedDestinationIndex } from '../../src/animation/sortedDestination';
import { toAiPriority, type Task } from '../../src/data/sampleTasks';

const taskArb = fc.array(
  fc.record({
    id: fc.uuid(),
    title: fc.string({ minLength: 1 }),
    dueDate: fc.constantFrom('2025-01-01', '2025-02-15', '2025-03-20'),
    aiPriority: fc.integer({ min: 1, max: 10 }),
    estimatedMinutes: fc.integer({ min: 5, max: 120 }),
  }),
  { minLength: 1, maxLength: 15 },
);

function buildTasks(
  raw: readonly { id: string; title: string; dueDate: string; aiPriority: number; estimatedMinutes: number }[],
): Task[] {
  return raw.map((r) => ({
    id: r.id,
    title: r.title,
    dueDate: r.dueDate,
    aiPriority: toAiPriority(r.aiPriority),
    estimatedMinutes: r.estimatedMinutes,
  }));
}

describe('sortedDestinationIndex', () => {
  it('matches manual descending sort by aiPriority with stable tie-break', () => {
    fc.assert(
      fc.property(taskArb, (rawTasks) => {
        const tasks = buildTasks(rawTasks);

        // Compute expected sorted order: descending by aiPriority, tie-break by original index
        const sortedIndices = [...tasks.keys()].sort((a, b) => {
          const diff = tasks[b].aiPriority - tasks[a].aiPriority;
          if (diff !== 0) return diff;
          return a - b;
        });

        for (let i = 0; i < tasks.length; i++) {
          const expected = sortedIndices.indexOf(i);
          expect(sortedDestinationIndex(tasks, i)).toBe(expected);
        }
      }),
      { numRuns: 100 },
    );
  });
});
