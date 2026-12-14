import { validatePack } from './validate';

const pack = validatePack(require('../../packs/it.pack.json'));

describe('pack italien', () => {
  it('est assez fourni', () => {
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
