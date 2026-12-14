import type { Db } from '@/db/db';
import type { Cefr } from '@/db/profiles';
import type { PackChapter } from '@/packs/schema';
import { applyPlacement } from './placement';

/** Indice du chapitre de départ pour une tranche de niveau (proportionnel à la longueur du parcours). */
export function startIndexForCefr(cefr: Cefr, chapterCount: number): number {
  if (chapterCount <= 1) return 0;
  const f = { A1: 0, A2: 0.45, B1: 0.78, B2: 1 }[cefr];
  return Math.min(chapterCount - 1, f === 1 ? chapterCount - 1 : Math.floor(chapterCount * f));
}

/** Le contenu du pack s'arrête vers A2 : au-delà, le parcours finit sur le dernier chapitre. */
export const isBeyondContent = (cefr: Cefr): boolean => cefr === 'B1' || cefr === 'B2';

/**
 * Fixe le point de départ : les mots des chapitres sautés sont marqués connus, le profil mémorise
 * la tranche et le chapitre de départ.
 */
export async function applyStart(
  db: Db,
  lang: string,
  chapters: PackChapter[],
  startIndex: number,
  cefr: Cefr | null,
): Promise<void> {
  const skipped = chapters.slice(0, startIndex).flatMap((c) => c.wordIds);
  if (skipped.length) await applyPlacement(db, lang, skipped);
  await db.run('UPDATE profiles SET placement_done=1, cefr=?, start_chapter=? WHERE lang=?', [
    cefr,
    chapters[startIndex]?.id ?? null,
    lang,
  ]);
}
