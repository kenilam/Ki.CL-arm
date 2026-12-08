import type { Run } from './types';

const NAME = 'kicl--arm';
const RUNS = 'runs';

// Raised whenever a line's shape changes, so the runs an older page kept are dropped rather than read wrong.
const VERSION = 1;

type Kept = { id: string; version: number; run: Run };

let opened: Promise<IDBDatabase> | null = null;

const asked = <Value>(request: IDBRequest<Value>) => {
  return new Promise<Value>((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error);
    };
  });
};

const open = () => {
  opened ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(RUNS, { keyPath: 'id' });
    };
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error);
    };
  });

  return opened;
};

const runs = async (mode: IDBTransactionMode) => {
  return (await open()).transaction(RUNS, mode).objectStore(RUNS);
};

// Every run kept, and the ids of those an older page wrote.
const read = async () => {
  const records = await asked<Kept[]>((await runs('readonly')).getAll());

  return {
    runs: records.flatMap(({ run, version }) => {
      return version === VERSION ? [run] : [];
    }),
    stale: records.flatMap(({ id, version }) => {
      return version === VERSION ? [] : [id];
    }),
  };
};

const write = async (run: Run) => {
  const kept: Kept = { id: run.id, version: VERSION, run };

  await asked((await runs('readwrite')).put(kept));
};

const remove = async (ids: string[]) => {
  const store = await runs('readwrite');

  await Promise.all(
    ids.map((id) => {
      return asked(store.delete(id));
    })
  );
};

export { read, remove, write };
