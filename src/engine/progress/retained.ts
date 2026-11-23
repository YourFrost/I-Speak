import type { Db } from '@/db/db';

/** Un mot est « retenu » quand une carte qui le contient a une stabilité FSRS ≥ 21 jours (ou marqué connu au placement). */
export const RETAINED_STABILITY_DAYS = 21;

export async function countRetainedWords(db: Db, lang: string): Promise<number> {
  const r = await db.get<{ n: number }>(
    `SELECT COUNT(*) n FROM (
       SELECT sw.word_id FROM cards c
         JOIN sentence_words sw ON sw.lang=c.lang AND sw.sentence_id=c.sentence_id
        WHERE c.lang=? AND c.state=2 AND c.stability>=?
       UNION SELECT word_id FROM word_status WHERE lang=? AND status='known_placement'
     )`,
    [lang, RETAINED_STABILITY_DAYS, lang],
  );
  return r?.n ?? 0;
}

/** Mots rencontrés mais pas encore retenus (information secondaire). */
export async function countLearningWords(db: Db, lang: string): Promise<number> {
  const seen = await db.get<{ n: number }>(
    `SELECT COUNT(DISTINCT sw.word_id) n FROM cards c
       JOIN sentence_words sw ON sw.lang=c.lang AND sw.sentence_id=c.sentence_id
      WHERE c.lang=? AND c.state<>0`,
    [lang],
  );
  return Math.max(0, (seen?.n ?? 0) - (await countRetainedWords(db, lang)));
}
