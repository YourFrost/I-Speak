import { getCard, listDue } from '@/db/cards';
import type { Db } from '@/db/db';
import { buildCloze } from '../exercises/cloze';
import { chooseExercise, type ExerciseKind } from '../exercises/choose';
import type { SentenceData } from '../exercises/translate';
import { pickNewFromDb } from './pickNew';
import { planSession } from './plan';

export interface SessionItem {
  sentence: SentenceData;
  kind: ExerciseKind;
  /** Nouvelle phrase : une découverte (écoute + traduction) précède la question. */
  isNew: boolean;
  /** Déjà noté dans cette session : une nouvelle tentative ne compte plus. */
  recorded: boolean;
}

export const DEFAULT_DAILY_MINUTES = 10;

export async function getDailyMinutes(db: Db, lang: string): Promise<number> {
  const r = await db.get<{ daily_minutes: number | null }>(
    'SELECT daily_minutes FROM profiles WHERE lang=?',
    [lang],
  );
  return r?.daily_minutes ?? DEFAULT_DAILY_MINUTES;
}

async function loadItem(
  db: Db,
  lang: string,
  id: string,
  isNew: boolean,
  oralShare: number,
  rand?: () => number,
): Promise<SessionItem | null> {
  const sentence = await db.get<SentenceData>(
    'SELECT id, text, fr FROM sentences WHERE lang=? AND id=?',
    [lang, id],
  );
  const card = await getCard(db, lang, id);
  if (!sentence || !card) return null;
  let kind = chooseExercise(card, { oralShare, rand });
  if (kind === 'cloze' && !buildCloze(sentence)) kind = 'translate';
  return { sentence, kind, isNew, recorded: false };
}

/** File de session : révisions dues, puis nouvelles phrases (quantités selon le temps quotidien). */
export async function buildSession(
  db: Db,
  lang: string,
  now: number,
  opts: {
    minutes?: number;
    oralShare?: number;
    preferredThemes?: string[];
    /** Chapitres ouverts : restreint les nouvelles phrases (les révisions dues restent toutes proposées). */
    scope?: { allowed: Set<string>; focus?: Set<string> };
    rand?: () => number;
  } = {},
): Promise<SessionItem[]> {
  const minutes = opts.minutes ?? (await getDailyMinutes(db, lang));
  const oralShare = opts.oralShare ?? 0.4;
  const due = await listDue(db, lang, now);
  const plan = planSession(due.length, minutes);
  let newIds = await pickNewFromDb(db, lang, plan.news, opts.preferredThemes, opts.scope);
  // Ne jamais laisser l'apprenant bloqué : si la portée est épuisée, on élargit à tout le pack.
  if (newIds.length === 0 && opts.scope) {
    newIds = await pickNewFromDb(db, lang, plan.news, opts.preferredThemes);
  }
  const items: SessionItem[] = [];
  for (const d of due.slice(0, plan.reviews)) {
    const it = await loadItem(db, lang, d.sentence_id, false, oralShare, opts.rand);
    if (it) items.push(it);
  }
  for (const id of newIds) {
    const it = await loadItem(db, lang, id, true, oralShare, opts.rand);
    if (it) items.push(it);
  }
  return items;
}
