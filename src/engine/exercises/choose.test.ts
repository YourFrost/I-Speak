import { chooseExercise } from './choose';

describe('chooseExercise', () => {
  it('suit la maturité de la carte', () => {
    expect(chooseExercise({ state: 0, reps: 0 })).toBe('translate');
    expect(chooseExercise({ state: 3, reps: 5 })).toBe('translate');
    expect(chooseExercise({ state: 2, reps: 1 })).toBe('cloze');
    expect(chooseExercise({ state: 2, reps: 2 })).toBe('dictation');
  });
  it('oralShare=1 : uniquement dictée ou shadowing ; 0 : uniquement écrit', () => {
    let i = 0;
    const seq = () => [0.1, 0.9, 0.2, 0.3, 0.7, 0.1][i++ % 6];
    const oral = Array.from({ length: 20 }, () =>
      chooseExercise({ state: 2, reps: 5 }, { oralShare: 1, rand: seq }),
    );
    expect(oral.every((k) => k === 'dictation' || k === 'shadowing')).toBe(true);
    const written = Array.from({ length: 20 }, () =>
      chooseExercise({ state: 2, reps: 5 }, { oralShare: 0, rand: seq }),
    );
    expect(written.every((k) => k === 'translate' || k === 'cloze')).toBe(true);
  });
});
