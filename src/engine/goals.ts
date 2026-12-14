import type { Db } from '@/db/db';
import type { Goal } from '@/db/profiles';

export const GOALS: { id: Goal; label: string; hint: string }[] = [
  {
    id: 'voyage',
    label: 'Voyage',
    hint: 'Se débrouiller sur place : transports, restaurant, hôtel',
  },
  { id: 'conversation', label: 'Conversation', hint: 'Parler avec des gens, comprendre à l’oral' },
  { id: 'lecture', label: 'Lecture / films', hint: 'Comprendre des textes, séries et films' },
  { id: 'travail', label: 'Travail', hint: 'Vocabulaire et échanges professionnels' },
];

/** Part d'exercices oraux (dictée, shadowing) selon l'objectif. */
export function oralShareFor(goal: Goal): number {
  return { voyage: 0.5, conversation: 0.6, lecture: 0.25, travail: 0.4 }[goal];
}

/** Thèmes du pack prioritaires pour un objectif. */
export async function themesForGoal(db: Db, lang: string, goal: Goal): Promise<string[]> {
  const rows = await db.all<{ id: string; goals: string }>(
    'SELECT id, goals FROM themes WHERE lang=?',
    [lang],
  );
  return rows.filter((r) => (JSON.parse(r.goals) as string[]).includes(goal)).map((r) => r.id);
}

export const LEVELS: {
  id: 'debutant' | 'notions' | 'intermediaire';
  label: string;
  hint: string;
}[] = [
  { id: 'debutant', label: 'Débutant complet', hint: 'Je pars de zéro' },
  { id: 'notions', label: 'Quelques notions', hint: 'Je connais quelques mots et expressions' },
  {
    id: 'intermediaire',
    label: 'Intermédiaire',
    hint: 'Je me débrouille déjà, je veux consolider',
  },
];

export const MINUTES = [5, 10, 15, 20] as const;
