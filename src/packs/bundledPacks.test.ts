import { validatePack } from './validate';

describe.each([
  ['it', require('../../packs/it.pack.json')],
  ['en', require('../../packs/en.pack.json')],
])('pack %s', (lang, raw) => {
  const pack = validatePack(raw);
  it('est assez fourni', () => {
    expect(pack.meta.lang).toBe(lang);
    expect(pack.words.length).toBeGreaterThanOrEqual(300);
    expect(pack.sentences.length).toBeGreaterThanOrEqual(600);
  });
  it('couvre chaque mot par au moins 2 phrases', () => {
    const cov = new Map<string, number>();
    for (const s of pack.sentences) for (const w of s.wordIds) cov.set(w, (cov.get(w) ?? 0) + 1);
    for (const w of pack.words) expect(cov.get(w.id) ?? 0).toBeGreaterThanOrEqual(2);
  });
  it('a des phrases courtes avec traduction', () => {
    for (const s of pack.sentences) {
      expect(s.text.split(/\s+/).length).toBeLessThanOrEqual(10);
      expect(s.fr.length).toBeGreaterThan(0);
    }
  });
  it('porte les attributions Tatoeba', () => {
    expect(pack.meta.attributions?.some((a) => a.source.includes('Tatoeba'))).toBe(true);
  });
});

describe.each([
  ['it', require('../../packs/it.pack.json')],
  ['en', require('../../packs/en.pack.json')],
])('chapitres du pack %s', (_lang, raw) => {
  const pack = validatePack(raw);
  const chapters = pack.chapters ?? [];
  it('découpe le parcours en 9 chapitres sans trou', () => {
    expect(chapters).toHaveLength(9);
    expect(chapters.reduce((n, c) => n + c.wordIds.length, 0)).toBe(pack.words.length);
  });
  it('chaque chapitre est apprenable avec les mots des chapitres déjà ouverts', () => {
    const allowed = new Set<string>();
    for (const c of chapters) {
      c.wordIds.forEach((w) => allowed.add(w));
      const usable = new Set<string>();
      for (const s of pack.sentences) {
        if (s.wordIds.every((w) => allowed.has(w))) s.wordIds.forEach((w) => usable.add(w));
      }
      const covered = c.wordIds.filter((w) => usable.has(w)).length / c.wordIds.length;
      expect(covered).toBeGreaterThanOrEqual(0.8);
    }
  });
});
