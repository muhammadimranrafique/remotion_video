import type { Task } from '../data/sampleTasks';

export function sortedDestinationIndex(tasks: readonly Task[], i: number): number {
  const sorted = [...tasks.keys()].sort((a, b) => {
    const diff = tasks[b].aiPriority - tasks[a].aiPriority;
    if (diff !== 0) return diff;
    return a - b; // stable tie-break by original index
  });
  return sorted.indexOf(i);
}
