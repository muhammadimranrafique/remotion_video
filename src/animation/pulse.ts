export function pulseBlur(frame: number): number {
  if (frame < 60) return 16;
  const cycle = ((frame - 60) % 45) / 45;
  return 16 + (Math.sin(cycle * 2 * Math.PI) * 0.5 + 0.5) * 16;
}
