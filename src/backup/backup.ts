import type { Db, SqlValue } from '@/db/db';
import { createScheduler } from '@/engine/scheduler/scheduler';

export const BACKUP_FORMAT = 2;

type Row = Record<string, SqlValue>;

export interface Backup {
  app: 'i-speak';
  format: number;
  exportedAt: number;
  settings: Row[];
  profiles: Row[];
  cards: Row[];
  wordStatus: Row[];
  reviewLogs: Row[];
  dailyStats: Row[];
  /** Ajouté au format 2 : étapes lues et chapitres ouverts. */
  stepProgress?: Row[];
}

export class BackupError extends Error {}

const TABLES = {
  settings: 'app_settings',
  profiles: 'profiles',
  cards: 'cards',
  wordStatus: 'word_status',
  reviewLogs: 'review_logs',
  dailyStats: 'daily_stats',
} as const;

export async function exportBackup(db: Db, now = Date.now()): Promise<Backup> {
  const all = (t: string) => db.all<Row>(`SELECT * FROM ${t}`);
  return {
    app: 'i-speak',
    format: BACKUP_FORMAT,
    exportedAt: now,
    settings: await all(TABLES.settings),
    profiles: await all(TABLES.profiles),
    // Seules les cartes déjà travaillées ou marquées connues portent une progression.
    cards: await db.all<Row>(
      'SELECT * FROM cards WHERE state<>0 OR known_by_placement=1 OR suspended=1',
    ),
    wordStatus: await all(TABLES.wordStatus),
    reviewLogs: await all(TABLES.reviewLogs),
    dailyStats: await all(TABLES.dailyStats),
    stepProgress: await all('step_progress'),
  };
}

/** Valide un fichier de sauvegarde inconnu ; lève BackupError avec un message lisible. */
export function validateBackup(input: unknown): Backup {
  if (typeof input !== 'object' || input === null)
    throw new BackupError('Fichier illisible : ce n’est pas une sauvegarde I-Speak.');
  const b = input as Record<string, unknown>;
  if (b.app !== 'i-speak') throw new BackupError('Ce fichier n’est pas une sauvegarde I-Speak.');
  if (typeof b.format !== 'number') throw new BackupError('Sauvegarde sans numéro de format.');
  if (b.format > BACKUP_FORMAT) {
    throw new BackupError(`Sauvegarde trop récente (format ${b.format}) : mets l’appli à jour.`);
  }
  for (const k of [
    'settings',
    'profiles',
    'cards',
    'wordStatus',
    'reviewLogs',
    'dailyStats',
  ] as const) {
    if (!Array.isArray(b[k])) throw new BackupError(`Sauvegarde incomplète : « ${k} » manquant.`);
    for (const r of b[k] as unknown[]) {
      if (typeof r !== 'object' || r === null || Array.isArray(r))
        throw new BackupError(`Sauvegarde corrompue (${k}).`);
    }
  }
  if (b.stepProgress !== undefined && !Array.isArray(b.stepProgress)) {
    throw new BackupError('Sauvegarde corrompue (stepProgress).');
  }
  return input as Backup;
}

export interface ImportReport {
  cards: number;
  skippedCards: number;
  logs: number;
}

/** Remet une langue à zéro (cartes neuves, journaux, stats, mots, profil). À appeler dans une transaction. */
export async function resetLanguageProgress(db: Db, lang: string, now = Date.now()): Promise<void> {
  const n = createScheduler().newCard(now);
  await db.run(
    `UPDATE cards SET due=?,stability=?,difficulty=?,elapsed_days=?,scheduled_days=?,reps=?,lapses=?,
       learning_steps=?,state=?,last_review=NULL,suspended=0,known_by_placement=0 WHERE lang=?`,
    [
      n.due,
      n.stability,
      n.difficulty,
      n.elapsedDays,
      n.scheduledDays,
      n.reps,
      n.lapses,
      n.learningSteps,
      n.state,
      lang,
    ],
  );
  for (const t of ['review_logs', 'daily_stats', 'word_status', 'profiles', 'step_progress']) {
    await db.run(`DELETE FROM ${t} WHERE lang=?`, [lang]);
  }
}

const str = (v: SqlValue | undefined) => String(v ?? '');
const num = (v: SqlValue | undefined) => Number(v ?? 0);

/**
 * `replace` : la progression des langues présentes dans la sauvegarde est remplacée par celle du fichier.
 * `merge` : on garde le plus récent (carte revue en dernier, stats maximales, journaux sans doublon).
 * Les cartes dont la phrase n'existe pas dans les packs installés sont ignorées (et comptées).
 */
export async function importBackup(
  db: Db,
  backup: Backup,
  mode: 'replace' | 'merge',
  now = Date.now(),
): Promise<ImportReport> {
  const report: ImportReport = { cards: 0, skippedCards: 0, logs: 0 };
  const langs = [...new Set([...backup.profiles, ...backup.cards].map((r) => str(r.lang)))];
  await db.transaction(async () => {
    if (mode === 'replace') {
      for (const lang of langs) await resetLanguageProgress(db, lang, now);
    }

    for (const s of backup.settings) {
      const sql =
        mode === 'replace'
          ? 'INSERT INTO app_settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value'
          : 'INSERT OR IGNORE INTO app_settings (key,value) VALUES (?,?)';
      await db.run(sql, [str(s.key), str(s.value)]);
    }

    for (const p of backup.profiles) {
      await db.run(
        `INSERT OR IGNORE INTO profiles (lang,goal,level,daily_minutes,placement_done,created_at,cefr,start_chapter)
         VALUES (?,?,?,?,?,?,?,?)`,
        [
          str(p.lang),
          str(p.goal),
          str(p.level),
          num(p.daily_minutes),
          num(p.placement_done),
          num(p.created_at),
          p.cefr === undefined || p.cefr === null ? null : str(p.cefr),
          p.start_chapter === undefined || p.start_chapter === null ? null : str(p.start_chapter),
        ],
      );
    }

    for (const sp of backup.stepProgress ?? []) {
      await db.run(
        'INSERT OR IGNORE INTO step_progress (lang,chapter_id,step_ref,done_at) VALUES (?,?,?,?)',
        [str(sp.lang), str(sp.chapter_id), str(sp.step_ref), num(sp.done_at)],
      );
    }

    for (const c of backup.cards) {
      const lang = str(c.lang);
      const sid = str(c.sentence_id);
      const cur = await db.get<{ last_review: number | null }>(
        'SELECT last_review FROM cards WHERE lang=? AND sentence_id=?',
        [lang, sid],
      );
      if (!cur) {
        report.skippedCards++;
        continue;
      }
      const incoming =
        c.last_review === null || c.last_review === undefined ? null : num(c.last_review);
      const newer = incoming !== null && (cur.last_review === null || incoming > cur.last_review);
      const markedKnown = num(c.known_by_placement) === 1;
      if (mode === 'replace' || newer || (markedKnown && cur.last_review === null)) {
        await db.run(
          `UPDATE cards SET due=?,stability=?,difficulty=?,elapsed_days=?,scheduled_days=?,reps=?,lapses=?,
             learning_steps=?,state=?,last_review=?,suspended=?,known_by_placement=? WHERE lang=? AND sentence_id=?`,
          [
            num(c.due),
            num(c.stability),
            num(c.difficulty),
            num(c.elapsed_days),
            num(c.scheduled_days),
            num(c.reps),
            num(c.lapses),
            num(c.learning_steps),
            num(c.state),
            incoming,
            num(c.suspended),
            num(c.known_by_placement),
            lang,
            sid,
          ],
        );
        report.cards++;
      }
    }

    for (const w of backup.wordStatus) {
      await db.run(
        'INSERT OR IGNORE INTO word_status (lang,word_id,status,first_seen_at) VALUES (?,?,?,?)',
        [
          str(w.lang),
          str(w.word_id),
          str(w.status),
          w.first_seen_at === null || w.first_seen_at === undefined ? null : num(w.first_seen_at),
        ],
      );
    }

    for (const l of backup.reviewLogs) {
      const dup = await db.get(
        'SELECT 1 x FROM review_logs WHERE lang=? AND sentence_id=? AND reviewed_at=? AND exercise_type=?',
        [str(l.lang), str(l.sentence_id), num(l.reviewed_at), str(l.exercise_type)],
      );
      if (dup) continue;
      await db.run(
        `INSERT INTO review_logs (lang,sentence_id,rating,exercise_type,reviewed_at,duration_ms,state_before)
         VALUES (?,?,?,?,?,?,?)`,
        [
          str(l.lang),
          str(l.sentence_id),
          str(l.rating),
          str(l.exercise_type),
          num(l.reviewed_at),
          l.duration_ms === null || l.duration_ms === undefined ? null : num(l.duration_ms),
          num(l.state_before),
        ],
      );
      report.logs++;
    }

    for (const d of backup.dailyStats) {
      await db.run(
        `INSERT INTO daily_stats (lang,date,new_count,review_count,seconds_spent) VALUES (?,?,?,?,?)
         ON CONFLICT(lang,date) DO UPDATE SET new_count=MAX(new_count,excluded.new_count),
           review_count=MAX(review_count,excluded.review_count), seconds_spent=MAX(seconds_spent,excluded.seconds_spent)`,
        [str(d.lang), str(d.date), num(d.new_count), num(d.review_count), num(d.seconds_spent)],
      );
    }
  });
  return report;
}
