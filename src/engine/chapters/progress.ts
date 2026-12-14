import { listChapters } from '@/db/content';
import type { Db } from '@/db/db';
import type { PackChapter } from '@/packs/schema';

/** Part de mots acquis qui valide un chapitre et ouvre le suivant. */
export const VALIDATE_AT = 0.8;

export const ACQUIRED_STABILITY_DAYS = 2.5;

const OPEN_STEP = '__open__';

/**
 * Mots « acquis » : au moins une carte qui les contient a été réussie (FSRS en révision, stabilité ≥ 2,5 j,
 * ce qu'atteint une réponse « bien »), ou le mot a été marqué connu par le quiz de niveau. Une phrase ratée
 * (stabilité < 1 j) ne compte pas.
 */
export async function acquiredWordIds(db: Db, lang: string): Promise<Set<string>> {
  const rows = await db.all<{ word_id: string }>(
    `SELECT DISTINCT sw.word_id FROM cards c
       JOIN sentence_words sw ON sw.lang=c.lang AND sw.sentence_id=c.sentence_id
      WHERE c.lang=? AND ((c.state=2 AND c.stability>=?) OR c.known_by_placement=1)
     UNION SELECT word_id FROM word_status WHERE lang=? AND status IN ('retained','known_placement')`,
    [lang, ACQUIRED_STABILITY_DAYS, lang],
  );
  return new Set(rows.map((r) => r.word_id));
}

export type ChapterState = 'done' | 'current' | 'open' | 'locked';

export interface ChapterView {
  chapter: PackChapter;
  index: number;
  state: ChapterState;
  total: number;
  acquired: number;
  ratio: number;
}

/**
 * Calcule l'état de chaque chapitre. Les chapitres avant `startIndex` (quiz de niveau) sont « done ».
 * Le premier chapitre non validé est « current » ; les suivants sont « locked » sauf s'ils ont été
 * ouverts à la main (« open »).
 */
export function computeChapterViews(
  chapters: PackChapter[],
  acquired: Set<string>,
  opened: Set<string> = new Set(),
  startIndex = 0,
): ChapterView[] {
  let currentFound = false;
  return chapters.map((chapter, index) => {
    const total = chapter.wordIds.length;
    const got = chapter.wordIds.filter((w) => acquired.has(w)).length;
    const ratio = total === 0 ? 1 : got / total;
    let state: ChapterState;
    if (index < startIndex || ratio >= VALIDATE_AT) state = 'done';
    else if (!currentFound) {
      state = 'current';
      currentFound = true;
    } else state = opened.has(chapter.id) ? 'open' : 'locked';
    return { chapter, index, state, total, acquired: got, ratio };
  });
}

export interface Scope {
  /** Mots autorisés dans les nouvelles phrases (chapitres ouverts, cumulés). */
  allowed: Set<string>;
  /** Mots à introduire en priorité (chapitre ciblé). */
  focus: Set<string>;
}

/**
 * Portée d'une session. Sans cible : tous les chapitres déjà ouverts, focus sur le chapitre courant.
 * Avec une cible : les chapitres jusqu'à la cible comprise, focus sur la cible.
 */
export function scopeFor(views: ChapterView[], targetId?: string): Scope {
  const target = targetId
    ? views.find((v) => v.chapter.id === targetId)
    : (views.find((v) => v.state === 'current') ?? views[views.length - 1]);
  const allowed = new Set<string>();
  const focus = new Set<string>();
  if (!target) return { allowed, focus };
  for (const v of views) {
    const inScope = targetId ? v.index <= target.index : v.state !== 'locked';
    if (inScope) v.chapter.wordIds.forEach((w) => allowed.add(w));
  }
  target.chapter.wordIds.forEach((w) => allowed.add(w));
  target.chapter.wordIds.forEach((w) => focus.add(w));
  return { allowed, focus };
}

export async function startIndexFor(
  db: Db,
  lang: string,
  chapters: PackChapter[],
): Promise<number> {
  const r = await db.get<{ start_chapter: string | null }>(
    'SELECT start_chapter FROM profiles WHERE lang=?',
    [lang],
  );
  const i = chapters.findIndex((c) => c.id === r?.start_chapter);
  return i < 0 ? 0 : i;
}

export async function openedChapters(db: Db, lang: string): Promise<Set<string>> {
  const rows = await db.all<{ chapter_id: string }>(
    'SELECT chapter_id FROM step_progress WHERE lang=? AND step_ref=?',
    [lang, OPEN_STEP],
  );
  return new Set(rows.map((r) => r.chapter_id));
}

export async function openChapter(db: Db, lang: string, chapterId: string, now: number) {
  await db.run(
    'INSERT OR IGNORE INTO step_progress (lang,chapter_id,step_ref,done_at) VALUES (?,?,?,?)',
    [lang, chapterId, OPEN_STEP, now],
  );
}

export async function markStepDone(
  db: Db,
  lang: string,
  chapterId: string,
  stepRef: string,
  now: number,
) {
  await db.run(
    'INSERT OR IGNORE INTO step_progress (lang,chapter_id,step_ref,done_at) VALUES (?,?,?,?)',
    [lang, chapterId, stepRef, now],
  );
}

/** Étapes lues, sous la forme « chapitre/réf ». */
export async function doneSteps(db: Db, lang: string): Promise<Set<string>> {
  const rows = await db.all<{ chapter_id: string; step_ref: string }>(
    'SELECT chapter_id, step_ref FROM step_progress WHERE lang=? AND step_ref<>?',
    [lang, OPEN_STEP],
  );
  return new Set(rows.map((r) => `${r.chapter_id}/${r.step_ref}`));
}

export async function loadChapterViews(db: Db, lang: string): Promise<ChapterView[]> {
  const chapters = await listChapters(db, lang);
  return computeChapterViews(
    chapters,
    await acquiredWordIds(db, lang),
    await openedChapters(db, lang),
    await startIndexFor(db, lang, chapters),
  );
}
