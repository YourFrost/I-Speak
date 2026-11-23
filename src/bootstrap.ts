import { loadBundledPacks } from '../packs';
import { getDb } from '@/db/expoDb';
import { installPack } from '@/packs/install';
import type { Db } from '@/db/db';

export interface AppContext {
  db: Db;
  lang: string;
  ttsLocale: string;
  languageName: string;
}

let ctx: Promise<AppContext> | null = null;

/** Ouvre la base, installe/met à jour les packs embarqués, renvoie la langue active (pour l'instant : la première). */
export function bootstrap(): Promise<AppContext> {
  ctx ??= (async () => {
    const db = await getDb();
    const packs = loadBundledPacks();
    for (const p of packs) {
      const cur = await db.get<{ pack_version: string }>(
        'SELECT pack_version FROM packs WHERE lang=?',
        [p.meta.lang],
      );
      if (cur?.pack_version !== p.packVersion) await installPack(db, p);
    }
    const p = packs[0];
    return { db, lang: p.meta.lang, ttsLocale: p.meta.ttsLocale, languageName: p.meta.nativeName };
  })();
  return ctx;
}
