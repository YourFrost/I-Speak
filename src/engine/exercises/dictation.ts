import { grade, type Grade } from '../grading/grade';
import { ratingFromGrade } from '../scheduler/rating';
import type { AppRating } from '../scheduler/scheduler';
import type { SentenceData } from './translate';

/** Dictée : on écoute la phrase (synthèse vocale) et on l'écrit. */
export interface DictationExercise {
  type: 'dictation';
  sentenceId: string;
  /** Texte à faire lire par la synthèse vocale. */
  speak: string;
  answer: string;
}

export function buildDictation(s: SentenceData): DictationExercise {
  return { type: 'dictation', sentenceId: s.id, speak: s.text, answer: s.text };
}

export function gradeDictation(
  ex: DictationExercise,
  input: string,
): { grade: Grade; rating: AppRating } {
  const g = grade(ex.answer, input);
  return { grade: g, rating: ratingFromGrade(g.result) };
}
