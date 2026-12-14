import type { Db } from './db';
import type {
  PackChapter,
  PackDialogue,
  PackFalseFriend,
  PackGrammarNote,
  PackLesson,
  PackPlacementItem,
} from '@/packs/schema';

type Kind = 'lesson' | 'grammar' | 'falsefriend' | 'dialogue' | 'chapter' | 'placement';

async function list<T>(db: Db, lang: string, kind: Kind): Promise<T[]> {
  const rows = await db.all<{ data: string }>(
    'SELECT data FROM content WHERE lang=? AND kind=? ORDER BY position',
    [lang, kind],
  );
  return rows.map((r) => JSON.parse(r.data) as T);
}

export const listLessons = (db: Db, lang: string) => list<PackLesson>(db, lang, 'lesson');
export const listGrammar = (db: Db, lang: string) => list<PackGrammarNote>(db, lang, 'grammar');
export const listFalseFriends = (db: Db, lang: string) =>
  list<PackFalseFriend>(db, lang, 'falsefriend');
export const listChapters = (db: Db, lang: string) => list<PackChapter>(db, lang, 'chapter');
export const listPlacement = (db: Db, lang: string) =>
  list<PackPlacementItem>(db, lang, 'placement');
export const listDialogues = (db: Db, lang: string) => list<PackDialogue>(db, lang, 'dialogue');

const words = (text: string) => text.toLowerCase().match(/[\p{L}']+/gu) ?? [];

/** Faux amis dont le mot cible figure dans la phrase. */
export function falseFriendsIn(all: PackFalseFriend[], sentenceText: string): PackFalseFriend[] {
  const ws = new Set(words(sentenceText));
  return all.filter((f) => ws.has(f.target.toLowerCase()));
}

/** Dialogue du jour (rotation), ou null s'il n'y en a pas. */
export function dialogueOfDay(all: PackDialogue[], nowMs: number): PackDialogue | null {
  if (all.length === 0) return null;
  return all[Math.floor(nowMs / 86_400_000) % all.length];
}
