/** Horloge injectable (les gestionnaires d'événements de l'UI l'utilisent ; facile à simuler en test). */
export const now = (): number => Date.now();
