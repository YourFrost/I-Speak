import type { Db } from '@/db/db';
import type { SentenceData } from '../exercises/translate';

export interface ListeningItem {
  title: string;
  lines: SentenceData[];
}

/** Phrases déjà vues, les plus récemment travaillées d'abord. */
export function listRecentLearned(db: Db, lang: string, limit: number): Promise<SentenceData[]> {
  return db.all<SentenceData>(
    `SELECT s.id, s.text, s.fr FROM cards c JOIN sentences s ON s.lang=c.lang AND s.id=c.sentence_id
      WHERE c.lang=? AND c.state<>0 ORDER BY c.last_review DESC LIMIT ?`,
    [lang, limit],
  );
}

/**
 * Courte écoute construite avec du vocabulaire déjà vu : 3 à 4 phrases enchaînées.
 * (Les mini-dialogues rédigés du pack, quand ils existent, auront la priorité plus tard.)
 * Renvoie null s'il y a moins de 3 phrases connues.
 */
export function buildListening(known: SentenceData[], max = 4): ListeningItem | null {
  if (known.length < 3) return null;
  return { title: 'Écoute', lines: known.slice(0, max) };
}
