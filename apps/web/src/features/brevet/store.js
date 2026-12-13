/**
 * Where a brevet blanc is kept between two visits: ON THIS DEVICE, per student (`scopedStorage`). No server table holds a
 * sitting in progress (the practice sessions keep only what is handed in), so the paper he left — its references, his
 * answers, the page, the time spent, the clock shown or hidden — waits here and he comes back exactly where he was
 * (owner's rule « resume exactly where he left »). The last papers he handed in are kept too: they are never drawn again
 * while the bank has others, and the last one's correction can be read again.
 */
import { scopedStorage } from '../../utils/storage';

const CURRENT = 'smarter_brevet_blanc_current';
const HISTORY = 'smarter_brevet_blanc_history';
const KEEP = 12;

const read = (key, fallback, store) => {
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value, store) => {
  try {
    if (value == null) store.removeItem(key);
    else store.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the sitting goes on, it is only not kept */
  }
};

/** The sitting in progress: `{ v, seed, scope, refs, answers, page, elapsed, hideClock, startedAt }` or null. */
export const readCurrent = (store = scopedStorage) => {
  const c = read(CURRENT, null, store);
  return c && c.v === 1 && Array.isArray(c.refs) && c.refs.length ? c : null;
};
export const writeCurrent = (c, store = scopedStorage) => write(CURRENT, c ? { v: 1, ...c } : null, store);

/** The papers handed in, the last first: `{ at, seed, refs, answers, total, scale }`. */
export const readHistory = (store = scopedStorage) => {
  const h = read(HISTORY, [], store);
  return Array.isArray(h) ? h : [];
};
export function pushHistory(entry, store = scopedStorage) {
  write(HISTORY, [entry, ...readHistory(store)].slice(0, KEEP), store);
}

/** Every exercise he has already sat in a brevet blanc (kept papers and the one in progress). */
export const usedIds = (store = scopedStorage) => [
  ...new Set([...readHistory(store), readCurrent(store)].filter(Boolean).flatMap((h) => (h.refs ?? []).map((r) => r.id))),
];
