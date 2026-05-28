import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { priorityToColor } from '../../src/animation/priorityColor';
import { tokens } from '../../src/brand/tokens';

describe('priorityToColor', () => {
  it('maps valid scores 1-10 to priorityScale entries', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        (score) => {
          expect(priorityToColor(score, tokens)).toBe(
            tokens.colors.priorityScale[score - 1],
          );
        },
      ),
      { numRuns: 100 },
    );
  });

  it('maps invalid inputs to priorityDefault', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer().filter((n) => n < 1 || n > 10),
          fc.double({ noNaN: false }).filter((n) => !Number.isInteger(n) || n < 1 || n > 10),
          fc.constantFrom(NaN, Infinity, -Infinity, 0, 11, -1, 0.5, 10.1),
        ),
        (score) => {
          expect(priorityToColor(score, tokens)).toBe(tokens.colors.priorityDefault);
        },
      ),
      { numRuns: 100 },
    );
  });
});
