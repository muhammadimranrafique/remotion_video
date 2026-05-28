export type AiPriority = number & { readonly __brand: 'AiPriority' };

export function toAiPriority(value: number): AiPriority {
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    throw new RangeError(
      `AiPriority must be an integer in [1, 10], received ${value}`
    );
  }
  return value as AiPriority;
}

export type Task = {
  readonly id: string;
  readonly title: string;
  readonly dueDate: string;
  readonly aiPriority: AiPriority;
  readonly estimatedMinutes: number;
};

export const sampleTasks: readonly Task[] = [
  { id: 't01', title: 'Finalize Q2 OKRs', dueDate: '2025-04-12', aiPriority: toAiPriority(10), estimatedMinutes: 45 },
  { id: 't02', title: 'Prep board deck', dueDate: '2025-04-14', aiPriority: toAiPriority(9), estimatedMinutes: 90 },
  { id: 't03', title: 'Reply to investor email', dueDate: '2025-04-11', aiPriority: toAiPriority(9), estimatedMinutes: 15 },
  { id: 't04', title: 'Sign vendor contract', dueDate: '2025-04-13', aiPriority: toAiPriority(8), estimatedMinutes: 20 },
  { id: 't05', title: 'Code review: payments PR', dueDate: '2025-04-12', aiPriority: toAiPriority(7), estimatedMinutes: 30 },
  { id: 't06', title: '1:1 with new hire', dueDate: '2025-04-15', aiPriority: toAiPriority(6), estimatedMinutes: 30 },
  { id: 't07', title: 'Update launch roadmap', dueDate: '2025-04-16', aiPriority: toAiPriority(6), estimatedMinutes: 60 },
  { id: 't08', title: 'Renew domain registration', dueDate: '2025-04-18', aiPriority: toAiPriority(5), estimatedMinutes: 10 },
  { id: 't09', title: 'Draft next week newsletter', dueDate: '2025-04-17', aiPriority: toAiPriority(4), estimatedMinutes: 45 },
  { id: 't10', title: 'Schedule team offsite venue', dueDate: '2025-04-22', aiPriority: toAiPriority(3), estimatedMinutes: 30 },
  { id: 't11', title: 'Clean up Slack channels', dueDate: '2025-04-25', aiPriority: toAiPriority(2), estimatedMinutes: 20 },
  { id: 't12', title: 'Read industry report', dueDate: '2025-04-30', aiPriority: toAiPriority(1), estimatedMinutes: 60 },
];
