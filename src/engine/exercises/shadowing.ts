import type { AppRating } from '../scheduler/scheduler';
import type { SentenceData } from './translate';

/** Shadowing : écouter, répéter à voix haute, s'auto-évaluer (pas de reconnaissance vocale). */
export interface ShadowingExercise {
  type: 'shadowing';
  sentenceId: string;
  text: string;
  fr: string;
}

export const SHADOWING_CHOICES: { label: string; rating: AppRating }[] = [
  { label: 'À revoir', rating: 'again' },
  { label: 'Bien', rating: 'good' },
  { label: 'Facile', rating: 'easy' },
];

export function buildShadowing(s: SentenceData): ShadowingExercise {
  return { type: 'shadowing', sentenceId: s.id, text: s.text, fr: s.fr };
}
