import type { BrandTokens } from '../brand/tokens';

export function priorityToColor(score: number, tokens: BrandTokens): string {
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    return tokens.colors.priorityDefault;
  }
  return tokens.colors.priorityScale[score - 1];
}
