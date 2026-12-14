import type { Db } from './db';

export type Goal = 'voyage' | 'conversation' | 'lecture' | 'travail';
export type Level = 'debutant' | 'notions' | 'intermediaire';

export interface Profile {
  lang: string;
  goal: Goal;
  level: Level;
  dailyMinutes: number;
  placementDone: boolean;
  createdAt: number;
}

interface Row {
  lang: string;
  goal: string;
  level: string;
  daily_minutes: number;
  placement_done: number;
  created_at: number;
}

const toProfile = (r: Row): Profile => ({
  lang: r.lang,
  goal: r.goal as Goal,
  level: r.level as Level,
  dailyMinutes: r.daily_minutes,
  placementDone: r.placement_done === 1,
  createdAt: r.created_at,
});

export async function getProfile(db: Db, lang: string): Promise<Profile | null> {
  const r = await db.get<Row>('SELECT * FROM profiles WHERE lang=?', [lang]);
  return r ? toProfile(r) : null;
}

export async function listProfiles(db: Db): Promise<Profile[]> {
  return (await db.all<Row>('SELECT * FROM profiles ORDER BY created_at')).map(toProfile);
}

export async function saveProfile(db: Db, p: Profile): Promise<void> {
  await db.run(
    `INSERT INTO profiles (lang,goal,level,daily_minutes,placement_done,created_at) VALUES (?,?,?,?,?,?)
     ON CONFLICT(lang) DO UPDATE SET goal=excluded.goal, level=excluded.level,
       daily_minutes=excluded.daily_minutes, placement_done=excluded.placement_done`,
    [p.lang, p.goal, p.level, p.dailyMinutes, p.placementDone ? 1 : 0, p.createdAt],
  );
}

// ---- Réglages clé/valeur ----

export async function getSetting(db: Db, key: string): Promise<string | null> {
  const r = await db.get<{ value: string }>('SELECT value FROM app_settings WHERE key=?', [key]);
  return r?.value ?? null;
}

export async function setSetting(db: Db, key: string, value: string): Promise<void> {
  await db.run(
    'INSERT INTO app_settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',
    [key, value],
  );
}

export const SETTING = {
  activeLang: 'activeLang',
  theme: 'theme', // 'auto' | 'light' | 'dark'
  reminderEnabled: 'reminder.enabled', // '1' | '0'
  reminderTime: 'reminder.time', // 'HH:MM'
  retention: 'fsrs.retention', // '0.9'
} as const;
