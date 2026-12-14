import { loadBundledPacks } from '../packs';
import { getDb } from '@/db/expoDb';
import { getProfile, getSetting, listProfiles, SETTING, type Profile } from '@/db/profiles';
import { installPack } from '@/packs/install';
import type { Db } from '@/db/db';

export interface PackInfo {
  lang: string;
  name: string;
  nativeName: string;
  ttsLocale: string;
}

export interface BaseContext {
  db: Db;
  packs: PackInfo[];
}

/** Contexte de la langue active (avec son profil). */
export interface AppContext {
  db: Db;
  lang: string;
  ttsLocale: string;
  languageName: string;
  profile: Profile;
}

let base: Promise<BaseContext> | null = null;

/** Ouvre la base et installe/met à jour les packs embarqués (une seule fois). */
export function bootstrap(): Promise<BaseContext> {
  base ??= (async () => {
    const db = await getDb();
    const bundled = loadBundledPacks();
    for (const p of bundled) {
      const cur = await db.get<{ pack_version: string }>(
        'SELECT pack_version FROM packs WHERE lang=?',
        [p.meta.lang],
      );
      if (cur?.pack_version !== p.packVersion) await installPack(db, p);
    }
    const packs = await db.all<{
      lang: string;
      name: string;
      native_name: string;
      tts_locale: string;
    }>('SELECT lang, name, native_name, tts_locale FROM packs ORDER BY name');
    return {
      db,
      packs: packs.map((p) => ({
        lang: p.lang,
        name: p.name,
        nativeName: p.native_name,
        ttsLocale: p.tts_locale,
      })),
    };
  })();
  return base;
}

/** Langue active et son profil ; null tant qu'aucune langue n'a été configurée (→ onboarding). */
export async function loadActive(ctx?: BaseContext): Promise<AppContext | null> {
  const { db, packs } = ctx ?? (await bootstrap());
  const saved = await getSetting(db, SETTING.activeLang);
  let profile = saved ? await getProfile(db, saved) : null;
  profile ??= (await listProfiles(db))[0] ?? null;
  if (!profile) return null;
  const pack = packs.find((p) => p.lang === profile.lang);
  if (!pack) return null;
  return { db, lang: profile.lang, ttsLocale: pack.ttsLocale, languageName: pack.name, profile };
}
