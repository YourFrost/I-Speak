import { dark, light, type Theme } from './theme';

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe.each([
  ['clair', light],
  ['sombre', dark],
] as [string, Theme][])('contrastes WCAG AA — thème %s', (_n, t) => {
  it.each([
    ['text', 'bg'],
    ['text', 'card'],
    ['muted', 'bg'],
    ['muted', 'card'],
    ['onPrimary', 'primary'],
    ['ok', 'bg'],
    ['warn', 'bg'],
    ['bad', 'bg'],
    ['warn', 'card'],
  ] as [keyof Theme, keyof Theme][])('%s sur %s ≥ 4,5', (fg, bg) => {
    expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
