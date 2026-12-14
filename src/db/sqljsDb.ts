import type { Database } from 'sql.js';
import type { Db, SqlValue } from './db';

/**
 * Adaptateur de l'interface `Db` pour sql.js (SQLite en WebAssembly), utilisé par la version web.
 * `persist` est appelé (hors transaction) après chaque écriture avec la base exportée : l'appelant
 * décide où la sauvegarder (IndexedDB dans le navigateur).
 */
export function createSqlJsDb(raw: Database, persist: (bytes: Uint8Array) => void): Db {
  let depth = 0;
  const changed = () => {
    if (depth === 0) persist(raw.export());
  };
  return {
    exec: async (sql) => {
      raw.exec(sql);
      changed();
    },
    run: async (sql, params = []) => {
      raw.run(sql, params as SqlValue[]);
      changed();
    },
    all: async <T>(sql: string, params: SqlValue[] = []) => {
      const stmt = raw.prepare(sql);
      try {
        stmt.bind(params);
        const rows: T[] = [];
        while (stmt.step()) rows.push(stmt.getAsObject() as T);
        return rows;
      } finally {
        stmt.free();
      }
    },
    get: async <T>(sql: string, params: SqlValue[] = []) => {
      const stmt = raw.prepare(sql);
      try {
        stmt.bind(params);
        return stmt.step() ? (stmt.getAsObject() as T) : null;
      } finally {
        stmt.free();
      }
    },
    transaction: async (fn) => {
      if (depth++ === 0) raw.exec('BEGIN');
      try {
        await fn();
        if (--depth === 0) {
          raw.exec('COMMIT');
          persist(raw.export());
        }
      } catch (e) {
        depth = 0;
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
