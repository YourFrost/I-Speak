import type { Db } from '@/db/db';
import type { Level } from '@/db/profiles';

export interface PlacementWord {
  id: string;
  lemma: string;
  gloss: string;
  rank: number;
}

const MAX_QUESTIONS = 10;
const START_FRACTION: Record<Exclude<Level, 'debutant'>, number> = {
  notions: 0.15,
  intermediaire: 0.35,
};

/**
 * Test de placement adaptatif par dichotomie sur les rangs de fréquence :
 * on cherche le rang à partir duquel l'utilisateur ne connaît plus les mots.
 * `lo` = dernier indice connu, `hi` = premier indice inconnu.
 */
export class PlacementTest {
  private lo = -1;
  private hi: number;
  private probe: number | null;
  private asked = 0;
  private readonly words: PlacementWord[];

  constructor(words: PlacementWord[], level: Exclude<Level, 'debutant'>) {
    this.words = [...words].sort((a, b) => a.rank - b.rank);
    this.hi = this.words.length;
    this.probe = this.words.length
      ? Math.min(this.words.length - 1, Math.round(START_FRACTION[level] * this.words.length))
      : null;
  }

  private get minGap(): number {
    return Math.max(2, Math.round(this.words.length * 0.05));
  }

  /** Mot à proposer, ou null si le test est terminé. */
  next(): PlacementWord | null {
    if (this.probe === null || this.asked >= MAX_QUESTIONS || this.hi - this.lo <= this.minGap)
      return null;
    return this.words[this.probe];
  }

  get questionCount(): number {
    return this.asked;
  }

  /** `known` : l'utilisateur a su traduire le mot courant. */
  answer(known: boolean): void {
    if (this.probe === null) return;
    if (known) this.lo = this.probe;
    else this.hi = this.probe;
    this.asked++;
    const mid = Math.floor((this.lo + this.hi) / 2);
    this.probe = mid > this.lo && mid < this.hi ? mid : null;
  }

  /** Mots à marquer connus : ceux sous le seuil estimé, avec 10 % de marge de prudence. */
  result(): { knownWordIds: string[] } {
    const count = Math.max(0, Math.floor((this.lo + 1) * 0.9));
    return { knownWordIds: this.words.slice(0, count).map((w) => w.id) };
  }
}

export async function loadPlacementWords(db: Db, lang: string): Promise<PlacementWord[]> {
  return db.all<PlacementWord>(
    'SELECT id, lemma, gloss, rank FROM words WHERE lang=? ORDER BY rank',
    [lang],
  );
}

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
