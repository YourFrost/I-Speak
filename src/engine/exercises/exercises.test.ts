import { buildCloze, gradeCloze } from './cloze';
import { buildDictation, gradeDictation } from './dictation';
import { buildShadowing, SHADOWING_CHOICES } from './shadowing';

const s = {
  id: 's9',
  text: 'Voglio un caffè, per favore.',
  fr: 'Je veux un café, s’il vous plaît.',
};

describe('cloze', () => {
  it('masque le mot le plus long et donne la traduction en indice', () => {
    const ex = buildCloze(s)!;
    expect(ex.answer).toBe('voglio');
    expect(ex.parts.filter((p) => p.blank)).toHaveLength(1);
    expect(ex.parts.map((p) => (p.blank ? '____' : p.text)).join(' ')).toBe(
      '____ un caffè, per favore.',
    );
    expect(ex.hint).toBe(s.fr);
  });
  it('tolère casse et ponctuation, signale l’accent', () => {
    const ex = buildCloze({ id: 'x', text: 'Il vino è buono.', fr: '…' })!;
    expect(ex.answer).toBe('buono');
    expect(gradeCloze(ex, 'BUONO!').rating).toBe('good');
    const ex2 = buildCloze({ id: 'y', text: 'Dov’è la perché', fr: '…' })!;
    expect(gradeCloze(ex2, 'perche').grade.result).toBe('accent');
    expect(gradeCloze(ex, 'cattivo').rating).toBe('again');
  });
  it('pas de trou possible sur une phrase d’un seul mot', () => {
    expect(buildCloze({ id: 'z', text: 'Ciao!', fr: 'Salut !' })).toBeNull();
  });
});

describe('dictée', () => {
  it('lit le texte et corrige comme une traduction', () => {
    const ex = buildDictation(s);
    expect(ex.speak).toBe(s.text);
    expect(gradeDictation(ex, 'voglio un caffe per favore').grade.result).toBe('accent');
    expect(gradeDictation(ex, 'voglio un te per favore').rating).toBe('again');
  });
});

describe('shadowing', () => {
  it('auto-évaluation en trois niveaux', () => {
    expect(buildShadowing(s).text).toBe(s.text);
    expect(SHADOWING_CHOICES.map((c) => c.rating)).toEqual(['again', 'good', 'easy']);
  });
});
