/** Version web de la base : sql.js (SQLite WebAssembly) + sauvegarde dans IndexedDB. */
import initSqlJs from 'sql.js/dist/sql-wasm-browser.js';
import type { Db } from './db';
import { migrate } from './migrations';
import { createSqlJsDb } from './sqljsDb';

const IDB_NAME = 'ispeak';
const STORE = 'db';
const KEY = 'main';

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function load(): Promise<Uint8Array | null> {
  try {
    const d = await idb();
    return await new Promise((resolve, reject) => {
      const r = d.transaction(STORE).objectStore(STORE).get(KEY);
      r.onsuccess = () => resolve((r.result as Uint8Array | undefined) ?? null);
      r.onerror = () => reject(r.error);
    });
  } catch {
    return null; // navigation privée : on travaille sans persistance
  }
}

async function save(bytes: Uint8Array): Promise<void> {
  try {
    const d = await idb();
    await new Promise<void>((resolve, reject) => {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(bytes, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    /* sans persistance */
  }
}

let instance: Promise<Db> | null = null;

export function getDb(): Promise<Db> {
  instance ??= (async () => {
    const base = process.env.EXPO_BASE_URL ?? '';
    const SQL = await initSqlJs({ locateFile: (f: string) => `${base}/${f}` });
    const saved = await load();
    const raw = saved ? new SQL.Database(saved) : new SQL.Database();

    // Sauvegarde différée (300 ms) et forcée quand l'onglet se cache ou se ferme.
    let timer: ReturnType<typeof setTimeout> | null = null;
    let pending: Uint8Array | null = null;
    const flush = () => {
      if (timer) clearTimeout(timer);
      timer = null;
      if (pending) void save(pending);
      pending = null;
    };
    if (typeof document !== 'undefined') {
      document.addEventListener(
        'visibilitychange',
        () => document.visibilityState === 'hidden' && flush(),
      );
      window.addEventListener('pagehide', flush);
    }
    const db = createSqlJsDb(raw, (bytes) => {
      pending = bytes;
      timer ??= setTimeout(flush, 100);
    });
    await migrate(db);
    return db;
  })();
  return instance;
}
