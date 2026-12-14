import type { Db } from '@/db/db';

/**
 * Enregistre le résultat : mots connus → `word_status`, phrases entièrement composées de mots connus →
 * `known_by_placement` (jamais proposées comme nouvelles ni révisées).
 */
export async function applyPlacement(db: Db, lang: string, knownWordIds: string[]): Promise<void> {
  await db.transaction(async () => {
    for (const id of knownWordIds) {
      await db.run(
        `INSERT INTO word_status (lang,word_id,status,first_seen_at) VALUES (?,?,'known_placement',NULL)
         ON CONFLICT(lang,word_id) DO UPDATE SET status='known_placement'`,
        [lang, id],
      );
    }
    await db.run(
      `UPDATE cards SET known_by_placement=1
        WHERE lang=? AND state=0 AND sentence_id IN (
          SELECT sentence_id FROM sentence_words sw
           GROUP BY lang, sentence_id
          HAVING lang=? AND SUM(CASE WHEN word_id IN (SELECT word_id FROM word_status WHERE lang=? AND status='known_placement') THEN 0 ELSE 1 END) = 0)`,
      [lang, lang, lang],
    );
    await db.run('UPDATE profiles SET placement_done=1 WHERE lang=?', [lang]);
  });
}
