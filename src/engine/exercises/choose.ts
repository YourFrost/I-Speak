export type ExerciseKind = 'translate' | 'cloze' | 'dictation' | 'shadowing';

/**
 * Choisit l'exercice d'une carte selon sa maturité :
 * neuve ou en réapprentissage → traduction ; 1re révision → phrase à trou ; 2e → dictée ;
 * ensuite rotation, avec une part orale (dictée/shadowing) réglée par `oralShare` (0..1).
 * `rand` est injectable pour des tests déterministes.
 */
export function chooseExercise(
  card: { state: number; reps: number },
  opts: { oralShare?: number; rand?: () => number } = {},
): ExerciseKind {
  const rand = opts.rand ?? Math.random;
  const oralShare = opts.oralShare ?? 0.4;
  if (card.state === 0 || card.state === 3) return 'translate';
  if (card.reps <= 1) return 'cloze';
  if (card.reps === 2) return 'dictation';
  if (rand() < oralShare) return rand() < 0.5 ? 'dictation' : 'shadowing';
  return rand() < 0.5 ? 'translate' : 'cloze';
}
