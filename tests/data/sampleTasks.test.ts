import { describe, it, expect } from 'vitest';
import { toAiPriority, sampleTasks } from '../../src/data/sampleTasks';

describe('toAiPriority', () => {
  it('accepts valid integers 1-10', () => {
    for (let i = 1; i <= 10; i++) {
      const result = toAiPriority(i);
      expect(result).toBe(i);
    }
  });

  it('throws RangeError for 0', () => {
    expect(() => toAiPriority(0)).toThrow(RangeError);
  });

  it('throws RangeError for 11', () => {
    expect(() => toAiPriority(11)).toThrow(RangeError);
  });

  it('throws RangeError for -1', () => {
    expect(() => toAiPriority(-1)).toThrow(RangeError);
  });

  it('throws RangeError for 0.5', () => {
    expect(() => toAiPriority(0.5)).toThrow(RangeError);
  });

  it('throws RangeError for NaN', () => {
    expect(() => toAiPriority(NaN)).toThrow(RangeError);
  });

  it('throws RangeError for Infinity', () => {
    expect(() => toAiPriority(Infinity)).toThrow(RangeError);
  });

  it('throws RangeError for -Infinity', () => {
    expect(() => toAiPriority(-Infinity)).toThrow(RangeError);
  });
});

describe('sampleTasks', () => {
  it('has at least 12 entries', () => {
    expect(sampleTasks.length).toBeGreaterThanOrEqual(12);
  });

  it('each entry has all required fields', () => {
    for (const task of sampleTasks) {
      expect(task).toHaveProperty('id');
      expect(task).toHaveProperty('title');
      expect(task).toHaveProperty('dueDate');
      expect(task).toHaveProperty('aiPriority');
      expect(task).toHaveProperty('estimatedMinutes');
      expect(typeof task.id).toBe('string');
      expect(typeof task.title).toBe('string');
      expect(typeof task.dueDate).toBe('string');
      expect(typeof task.aiPriority).toBe('number');
      expect(typeof task.estimatedMinutes).toBe('number');
    }
  });
});
