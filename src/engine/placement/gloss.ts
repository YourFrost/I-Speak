import { grade } from '../grading/grade';

/** « aller (santé), rester » → ['aller', 'rester'] ; « le / la » → ['le', 'la']. */
export function glossVariants(gloss: string): string[] {
  const noParens = gloss.replace(/\([^)]*\)/g, ' ');
  const parts = noParens
    .split(/[,;/]|\bou\b/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length ? parts : [gloss];
}

/** Vrai si la réponse correspond à l'une des traductions acceptées (casse, ponctuation, accent tolérés). */
export function isGlossCorrect(gloss: string, input: string): boolean {
  if (input.trim() === '') return false;
  return grade(glossVariants(gloss), input).result !== 'wrong';
}
