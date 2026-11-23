/** Secondes estimées par élément (révision : réponse tapée ; nouveauté : découverte + 1re question). */
const SEC_REVIEW = 20;
const SEC_NEW = 45;

/**
 * Répartit le temps quotidien : les révisions dues d'abord (jusqu'à 70 % du budget),
 * le reste pour les nouvelles phrases ; au moins 2 nouvelles si des nouvelles existent encore
 * (on avance même quand les révisions s'accumulent).
 */
export function planSession(dueCount: number, minutes: number): { reviews: number; news: number } {
  const budget = minutes * 60;
  const reviews = Math.min(dueCount, Math.floor((budget * 0.7) / SEC_REVIEW));
  const news = Math.max(2, Math.floor((budget - reviews * SEC_REVIEW) / SEC_NEW));
  return { reviews, news };
}
