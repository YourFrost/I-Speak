import { SUPPORTED_FORMAT_VERSION, type Pack } from './schema';

export class PackError extends Error {}

const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Valide un pack importé (JSON inconnu). Lève PackError avec un message lisible. */
export function validatePack(input: unknown): Pack {
  if (!isObj(input)) throw new PackError('Le pack doit être un objet JSON.');
  const p = input;
  if (typeof p.formatVersion !== 'number') throw new PackError('formatVersion manquant.');
  if (p.formatVersion > SUPPORTED_FORMAT_VERSION) {
    throw new PackError(
      `Pack en format v${p.formatVersion} : cette version de l’appli gère jusqu’à v${SUPPORTED_FORMAT_VERSION}. Mets l’appli à jour.`,
    );
  }
  if (!isStr(p.packVersion)) throw new PackError('packVersion manquant.');
  const meta = p.meta;
  if (!isObj(meta)) throw new PackError('meta manquant.');
  for (const k of ['lang', 'name', 'nativeName', 'ttsLocale', 'script', 'sourceLang']) {
    if (!isStr(meta[k])) throw new PackError(`meta.${k} manquant.`);
  }
  if (!Array.isArray(p.themes) || !Array.isArray(p.words) || !Array.isArray(p.sentences)) {
    throw new PackError('themes, words et sentences doivent être des tableaux.');
  }

  const themeIds = new Set<string>();
  for (const t of p.themes as Record<string, unknown>[]) {
    if (!isObj(t) || !isStr(t.id) || !isStr(t.label)) throw new PackError('Thème invalide.');
    if (
      t.goals !== undefined &&
      (!Array.isArray(t.goals) || t.goals.some((g) => typeof g !== 'string'))
    ) {
      throw new PackError(`Thème ${t.id} : goals invalide.`);
    }
    themeIds.add(t.id);
  }

  const wordIds = new Set<string>();
  for (const w of p.words as Record<string, unknown>[]) {
    if (!isObj(w) || !isStr(w.id) || !isStr(w.lemma) || !isStr(w.gloss) || !isStr(w.level)) {
      throw new PackError(`Mot invalide : ${JSON.stringify(w)}`);
    }
    if (typeof w.rank !== 'number' || !Array.isArray(w.themes)) {
      throw new PackError(`Mot ${w.id} : rank/themes invalides.`);
    }
    if (wordIds.has(w.id)) throw new PackError(`Id de mot dupliqué : ${w.id}`);
    wordIds.add(w.id);
    for (const t of w.themes as string[]) {
      if (!themeIds.has(t)) throw new PackError(`Mot ${w.id} : thème inconnu « ${t} ».`);
    }
  }

  const sentenceIds = new Set<string>();
  for (const s of p.sentences as Record<string, unknown>[]) {
    if (!isObj(s) || !isStr(s.id) || !isStr(s.text) || !isStr(s.fr) || !isStr(s.level)) {
      throw new PackError(`Phrase invalide : ${JSON.stringify(s)}`);
    }
    if (!Array.isArray(s.wordIds) || !Array.isArray(s.themes)) {
      throw new PackError(`Phrase ${s.id} : wordIds/themes invalides.`);
    }
    if (sentenceIds.has(s.id)) throw new PackError(`Id de phrase dupliqué : ${s.id}`);
    sentenceIds.add(s.id);
    for (const w of s.wordIds as string[]) {
      if (!wordIds.has(w)) throw new PackError(`Phrase ${s.id} : mot inconnu « ${w} ».`);
    }
    for (const t of s.themes as string[]) {
      if (!themeIds.has(t)) throw new PackError(`Phrase ${s.id} : thème inconnu « ${t} ».`);
    }
  }
  const checkList = (
    key: string,
    fields: string[],
    extra?: (it: Record<string, unknown>) => void,
  ) => {
    const list = p[key];
    if (list === undefined) return;
    if (!Array.isArray(list)) throw new PackError(`${key} doit être un tableau.`);
    const ids = new Set<string>();
    for (const it of list as Record<string, unknown>[]) {
      if (!isObj(it) || !isStr(it.id) || fields.some((f) => !isStr(it[f]))) {
        throw new PackError(`${key} : élément invalide ${JSON.stringify(it)}`);
      }
      if (ids.has(it.id)) throw new PackError(`${key} : id dupliqué ${it.id}`);
      ids.add(it.id);
      extra?.(it);
    }
  };
  checkList('grammarNotes', ['title', 'body']);
  checkList('falseFriends', ['target', 'pitfallFr']);
  checkList('lessons', ['title'], (it) => {
    if (!Array.isArray(it.blocks) || it.blocks.some((b) => !isObj(b) || !isStr(b.text))) {
      throw new PackError(`Leçon ${it.id} : blocks invalide.`);
    }
  });
  checkList('listening', ['title'], (it) => {
    const lines = it.lines;
    if (
      !Array.isArray(lines) ||
      lines.length === 0 ||
      lines.some((l) => !isObj(l) || !isStr(l.text) || !isStr(l.fr))
    ) {
      throw new PackError(`Dialogue ${it.id} : lines invalide.`);
    }
  });
  validateChapters(p, wordIds);
  validatePlacement(p);
  return input as unknown as Pack;
}

function validateChapters(p: Record<string, unknown>, wordIds: Set<string>): void {
  if (p.chapters === undefined) return;
  if (!Array.isArray(p.chapters) || p.chapters.length === 0)
    throw new PackError('chapters invalide.');
  const refs: Record<string, Set<string>> = {
    lesson: new Set(),
    grammar: new Set(),
    dialogue: new Set(),
  };
  for (const l of (p.lessons ?? []) as { id: string }[]) refs.lesson.add(l.id);
  for (const l of (p.grammarNotes ?? []) as { id: string }[]) refs.grammar.add(l.id);
  for (const l of (p.listening ?? []) as { id: string }[]) refs.dialogue.add(l.id);
  const seenWords = new Set<string>();
  const ids = new Set<string>();
  for (const c of p.chapters as Record<string, unknown>[]) {
    if (!isObj(c) || !isStr(c.id) || !isStr(c.title) || !isStr(c.summary) || !isStr(c.level)) {
      throw new PackError(`Chapitre invalide : ${JSON.stringify(c)}`);
    }
    if (ids.has(c.id)) throw new PackError(`Id de chapitre dupliqué : ${c.id}`);
    ids.add(c.id);
    if (!Array.isArray(c.wordIds) || !Array.isArray(c.steps)) {
      throw new PackError(`Chapitre ${c.id} : wordIds/steps invalides.`);
    }
    for (const w of c.wordIds as string[]) {
      if (!wordIds.has(w)) throw new PackError(`Chapitre ${c.id} : mot inconnu « ${w} ».`);
      if (seenWords.has(w)) throw new PackError(`Le mot ${w} est dans deux chapitres.`);
      seenWords.add(w);
    }
    for (const st of c.steps as Record<string, unknown>[]) {
      const set = isObj(st) && isStr(st.type) ? refs[st.type] : undefined;
      if (!set || !isStr(st.ref) || !set.has(st.ref)) {
        throw new PackError(`Chapitre ${c.id} : étape invalide ${JSON.stringify(st)}.`);
      }
    }
  }
  if (seenWords.size !== wordIds.size) {
    throw new PackError('Chaque mot du pack doit appartenir à un chapitre.');
  }
}

function validatePlacement(p: Record<string, unknown>): void {
  if (p.placement === undefined) return;
  if (!Array.isArray(p.placement)) throw new PackError('placement doit être un tableau.');
  const ids = new Set<string>();
  for (const it of p.placement as Record<string, unknown>[]) {
    const ok =
      isObj(it) &&
      isStr(it.id) &&
      ['vocab', 'grammar', 'reading', 'listening'].includes(it.type as string) &&
      ['A1', 'A2', 'B1', 'B2'].includes(it.level as string) &&
      isStr(it.prompt) &&
      isStr(it.text) &&
      Array.isArray(it.choices) &&
      it.choices.length >= 2 &&
      it.choices.every((c) => isStr(c)) &&
      Number.isInteger(it.answer) &&
      (it.answer as number) >= 0 &&
      (it.answer as number) < (it.choices as unknown[]).length;
    if (!ok) throw new PackError(`Question de placement invalide : ${JSON.stringify(it)}`);
    if (ids.has(it.id as string)) throw new PackError(`Question dupliquée : ${it.id}`);
    ids.add(it.id as string);
  }
}
