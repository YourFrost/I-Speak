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

export const LEVEL_CHOICES: { id: 'debutant' | 'quiz' | 'manual'; label: string; hint: string }[] =
  [
    {
      id: 'debutant',
      label: 'Débutant complet',
      hint: 'Je pars de zéro : parcours depuis le chapitre 1',
    },
    {
      id: 'quiz',
      label: 'Passer le quiz de niveau',
      hint: 'Des épreuves variées pour estimer ta tranche de niveau (A1 à B2)',
    },
    { id: 'manual', label: 'Je connais mon niveau', hint: 'Je le choisis moi-même' },
  ];

export const QUIZ_LENGTHS: { n: number; label: string; hint: string }[] = [
  { n: 12, label: 'Rapide — 12 épreuves', hint: 'Environ 3 minutes' },
  { n: 20, label: 'Complet — 20 épreuves', hint: 'Environ 5 minutes, plus précis' },
];

export const MINUTES = [5, 10, 15, 20] as const;
