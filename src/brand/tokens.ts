import { fontFamily } from './loadFonts';

export const colors = {
  background: '#0B1020',
  surface: '#161B2C',
  textPrimary: '#F4F6FB',
  textSecondary: '#A4ACC4',
  accent: '#7C5CFF',
  priorityScale: [
    '#3FB6FF', '#5AA3FF', '#7C92FF', '#9B7FFF', '#B66CFF',
    '#D45CEE', '#EE5CC9', '#FF6BA0', '#FF7B6B', '#FF6B4F',
  ] as const,
  priorityDefault: '#5C6B8A',
} as const;

export const fonts = {
  display: `${fontFamily}, system-ui, sans-serif`,
  body: `${fontFamily}, system-ui, sans-serif`,
  mono: 'JetBrains Mono, ui-monospace, monospace',
} as const;

export const logoPath = 'images/logo.svg';
export const productName = 'TaskPilot';

export type BrandTokens = {
  colors: typeof colors;
  fonts: typeof fonts;
  logoPath: typeof logoPath;
  productName: typeof productName;
};

export const tokens: BrandTokens = { colors, fonts, logoPath, productName };
