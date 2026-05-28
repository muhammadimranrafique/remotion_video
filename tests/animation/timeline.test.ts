import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { computeTimeline } from '../../src/animation/timeline';

describe('computeTimeline', () => {
  it('first slot always starts at 0', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 1, maxLength: 20 }),
        fc.nat({ max: 100 }),
        (durations, overlap) => {
          const scenes = durations.map((d) => ({ durationInFrames: d }));
          const slots = computeTimeline(scenes, overlap);
          expect(slots[0].from).toBe(0);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('slots[i].from equals sum of preceding durations', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 2, maxLength: 20 }),
        fc.nat({ max: 100 }),
        (durations, overlap) => {
          const scenes = durations.map((d) => ({ durationInFrames: d }));
          const slots = computeTimeline(scenes, overlap);
          let sum = 0;
          for (let i = 0; i < slots.length; i++) {
            expect(slots[i].from).toBe(sum);
            sum += durations[i];
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  it('non-final slots have overlap added to duration', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 2, maxLength: 20 }),
        fc.nat({ max: 100 }),
        (durations, overlap) => {
          const scenes = durations.map((d) => ({ durationInFrames: d }));
          const slots = computeTimeline(scenes, overlap);
          for (let i = 0; i < slots.length - 1; i++) {
            expect(slots[i].durationInFrames).toBe(durations[i] + overlap);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  it('final slot keeps raw duration without overlap', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 10000 }), { minLength: 1, maxLength: 20 }),
        fc.nat({ max: 100 }),
        (durations, overlap) => {
          const scenes = durations.map((d) => ({ durationInFrames: d }));
          const slots = computeTimeline(scenes, overlap);
          expect(slots[slots.length - 1].durationInFrames).toBe(
            durations[durations.length - 1],
          );
        },
      ),
      { numRuns: 100 },
    );
  });
});
