export function musicVolume(frame: number, totalFrames: number): number {
  const fadeStart = totalFrames - 60;
  const fadeEnd = totalFrames;
  if (frame <= fadeStart) return 0.25;
  if (frame >= fadeEnd) return 0;
  return 0.25 * (1 - (frame - fadeStart) / (fadeEnd - fadeStart));
}
