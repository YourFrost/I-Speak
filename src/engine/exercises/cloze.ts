import { grade, type Grade } from '../grading/grade';
import { normalize } from '../grading/normalize';
import { ratingFromGrade } from '../scheduler/rating';
import type { AppRating } from '../scheduler/scheduler';
import type { SentenceData } from './translate';

/** Phrase à trou : un mot est masqué, l'utilisateur le tape (la traduction française sert d'indice). */
export interface ClozeExercise {
  type: 'cloze';
  sentenceId: string;
  /** Segments de la phrase ; `blank` marque le trou. */
  parts: { text: string; blank: boolean }[];
  answer: string;
  hint: string;
}

/** Masque le mot le plus long (hors ponctuation) ; null si la phrase est trop courte. */
export function buildCloze(s: SentenceData): ClozeExercise | null {
  const tokens = s.text.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  let best = -1;
  let bestLen = 0;
  tokens.forEach((t, i) => {
    const len = normalize(t).length;
    if (len > bestLen) {
      best = i;
      bestLen = len;
    }
  });
  if (best < 0) return null;
  const answer = normalize(tokens[best]);
  const parts = tokens.map((t, i) => ({ text: i === best ? '' : t, blank: i === best }));
  return { type: 'cloze', sentenceId: s.id, parts, answer, hint: s.fr };
}

export function gradeCloze(ex: ClozeExercise, input: string): { grade: Grade; rating: AppRating } {
  const g = grade(ex.answer, input);
  return { grade: g, rating: ratingFromGrade(g.result) };
}
