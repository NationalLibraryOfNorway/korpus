/**
 * My corpora, corpus families and word lists in IndexedDB: one record per corpus and per family, so the
 * collection is not bound by localStorage's few megabytes. The app keeps the lists in React state;
 * each change is written back whole (a cleared store, then every record) in one transaction.
 *
 * The first time, the corpora and families in localStorage are copied over. The old localStorage
 * keys are left as they were (a backup), and a marker says the move is done, so corpora removed
 * later never come back from the old copy.
 */

const DB_NAME = 'neo-dhlab';
const DB_VERSION = 2;
export type StoreName = 'corpora' | 'families' | 'wordlists';
const MIGRATED_KEY = 'neo-dhlab-idb-migrated';

/** How many corpora My corpora keeps; more push the oldest out. */
export const SAVED_CORPORA_MAX = 500;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not available'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('corpora')) db.createObjectStore('corpora', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('families')) db.createObjectStore('families', { keyPath: 'id' });
        // Version 2: word lists.
        if (!db.objectStoreNames.contains('wordlists')) db.createObjectStore('wordlists', { keyPath: 'id' });
      };
      req.onsuccess = () => {
        const db = req.result;
        // A newer version opened in another tab: let it upgrade, and open again next time.
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => reject(req.error);
      // Blocked by another tab on an older version: wait until it closes. Falling back to
      // localStorage here would show the old copy of My corpora, so nothing is written meanwhile.
      req.onblocked = () => undefined;
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

/** Every record in a store, in the order kept by the `order` field (the list's own order). */
export async function readAll<T>(store: StoreName): Promise<(T & { order?: number })[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(store, 'readonly').objectStore(store).getAll();
    req.onsuccess = () => {
      const rows = req.result as (T & { order?: number })[];
      rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      resolve(rows);
    };
    req.onerror = () => reject(req.error);
  });
}

/** Replaces a store with the list, keeping its order. */
export async function writeAll<T extends { id: string }>(store: StoreName, rows: T[]): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    os.clear();
    rows.forEach((r, order) => os.put({ ...r, order }));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Drops the stored order field again. */
export function withoutOrder<T>(rows: (T & { order?: number })[]): T[] {
  return rows.map(({ order: _order, ...rest }) => rest as T);
}

/**
 * The lists to start from: what IndexedDB holds, or, the first time, what localStorage held
 * (copied over). Null when IndexedDB cannot be used; the app then stays on localStorage.
 */
export async function loadStores<C extends { id: string }, F extends { id: string }>(
  fromLocal: { corpora: C[]; families: F[] }
): Promise<{ corpora: C[]; families: F[] } | null> {
  try {
    let migrated = false;
    try {
      migrated = localStorage.getItem(MIGRATED_KEY) === '1';
    } catch {
      // no marker: try the copy
    }
    if (!migrated) {
      const [have, haveF] = await Promise.all([readAll<C>('corpora'), readAll<F>('families')]);
      if (have.length === 0) await writeAll('corpora', fromLocal.corpora);
      if (haveF.length === 0) await writeAll('families', fromLocal.families);
      try {
        localStorage.setItem(MIGRATED_KEY, '1');
      } catch {
        // copied again next time, into stores that are no longer empty
      }
    }
    const [corpora, families] = await Promise.all([readAll<C>('corpora'), readAll<F>('families')]);
    // Ask the browser not to clear the data when space runs short.
    void navigator.storage?.persist?.().catch(() => false);
    return { corpora: withoutOrder(corpora), families: withoutOrder(families) };
  } catch {
    return null;
  }
}

/** The word lists: what IndexedDB holds, or, the first time, the copy in localStorage. Null without IndexedDB. */
export async function loadWordListStore<W extends { id: string }>(fromLocal: W[]): Promise<W[] | null> {
  try {
    let rows = await readAll<W>('wordlists');
    if (rows.length === 0 && fromLocal.length > 0) {
      await writeAll('wordlists', fromLocal);
      rows = await readAll<W>('wordlists');
    }
    return withoutOrder(rows);
  } catch {
    return null;
  }
}
