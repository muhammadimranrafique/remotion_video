export type TimelineSlot = {
  from: number;
  durationInFrames: number;
};

export function computeTimeline(
  scenes: readonly { durationInFrames: number }[],
  overlap: number,
): TimelineSlot[] {
  const slots: TimelineSlot[] = [];
  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const isLast = i === scenes.length - 1;
    const extended = isLast ? scenes[i].durationInFrames : scenes[i].durationInFrames + overlap;
    slots.push({ from: cursor, durationInFrames: extended });
    cursor += scenes[i].durationInFrames;
  }
  return slots;
}
