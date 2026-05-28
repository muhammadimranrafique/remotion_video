import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { musicVolume } from '../../src/animation/audio';

describe('musicVolume', () => {
  it('returns 0.25 before fade region', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 60, max: 10000 }),
        (totalFrames) => {
          const fadeStart = totalFrames - 60;
          fc.assert(
            fc.property(
              fc.integer({ min: 0, max: fadeStart }),
              (frame) => {
                expect(musicVolume(frame, totalFrames)).toBe(0.25);
              },
            ),
            { numRuns: 10 },
          );
        },
      ),
      { numRuns: 100 },
    );
  });

  it('returns 0 at or after totalFrames', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 60, max: 10000 }),
        fc.integer({ min: 0, max: 5000 }),
        (totalFrames, extra) => {
          const frame = totalFrames + extra;
          expect(musicVolume(frame, totalFrames)).toBe(0);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('returns value in [0, 0.25] during fade region', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 60, max: 10000 }),
        fc.integer({ min: 1, max: 59 }),
        (totalFrames, offset) => {
          const fadeStart = totalFrames - 60;
          const frame = fadeStart + offset;
          const result = musicVolume(frame, totalFrames);
          expect(result).toBeGreaterThanOrEqual(0);
          expect(result).toBeLessThanOrEqual(0.25);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('is monotonic non-increasing', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 60, max: 10000 }),
        fc.integer({ min: 0, max: 9999 }),
        fc.integer({ min: 0, max: 9999 }),
        (totalFrames, rawF1, rawF2) => {
          const f1 = Math.min(rawF1, rawF2);
          const f2 = Math.max(rawF1, rawF2);
          expect(musicVolume(f1, totalFrames)).toBeGreaterThanOrEqual(
            musicVolume(f2, totalFrames),
          );
        },
      ),
      { numRuns: 100 },
    );
  });
});
