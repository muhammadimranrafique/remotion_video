import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { pulseBlur } from '../../src/animation/pulse';

describe('pulseBlur', () => {
  it('returns 16 for frames < 60', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 59 }),
        (frame) => {
          expect(pulseBlur(frame)).toBe(16);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('is bounded between 16 and 32', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 60, max: 100000 }),
        (frame) => {
          const result = pulseBlur(frame);
          expect(result).toBeGreaterThanOrEqual(16);
          expect(result).toBeLessThanOrEqual(32);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('has period of 45 frames', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 60, max: 100000 }),
        (frame) => {
          const a = pulseBlur(frame);
          const b = pulseBlur(frame + 45);
          expect(Math.abs(a - b)).toBeLessThan(1e-10);
        },
      ),
      { numRuns: 100 },
    );
  });
});
