/**
 * THE STUDENT'S JOURNEY FOLLOWS HIM FROM ONE DEVICE TO THE NEXT (plan A2, 2026-11-17).
 *
 * The world's save lives in the browser (`scopedStorage`, one key per lesson) so the game never waits for the network.
 * This module keeps a copy on the server, in the student's PRIVATE store of in-lesson answers
 * (`GET/PUT /lessons/{code}/answers` — his alone, never evidence, never read by a teacher, a school or a parent):
 *   pull   before the world opens: when the server's copy is NEWER than the browser's, it replaces it;
 *   push   after each save, a few seconds later (one request for a burst of saves), and when the page is hidden.
 * That store takes small values, so the save is cut into chunks: `world:n` = how many, `world:0` … = the pieces, all
 * stamped with the same time. A copy whose pieces do not all carry that time is incomplete: it is ignored.
 * The newest save wins as a whole (the device's clock): two devices played at the same time do not merge.
 * Never in the teacher's preview, never without a session.
 *
 * ONE SAVE SLOT PER WORLD of a lesson (2026-12-03): a lesson that plays a new world and keeps its previous one
 * (`lesson.keep`, `tunable/Tunable.jsx`) gives the new world a SLOT of its own — `slot` = its world id — so neither
 * world ever reads or overwrites the other's progress. The lesson's FIRST save (no slot: the key it always had,
 * `smarter_world_<id>`, and the store's `world:*` entries) is unchanged, byte for byte: it holds the kept world's
 * progress and what belongs to the lesson (the practice's stars, the tools' parts). A slot is the key
 * `smarter_world_<id>@<slot>` in the browser and the entries `world@<slot>:*` in the same store (the server merges key by
 * key: its contract is unchanged).
 */
import { scopedStorage as storage } from '../../../../utils/storage';
import { fetchLessonAnswers, putLessonAnswers } from '../../../../services/lessonAnswersService';

const CHUNK = 3600; // characters of base64 per piece: the store refuses a value over 6000
const PUSH_DELAY = 4000;
const PULL_TIMEOUT = 2500;
const saveKey = (lessonId, slot = null) => `smarter_world_${lessonId}${slot ? `@${slot}` : ''}`;
/** The store's entries of a slot: `world` (the lesson's first save) or `world@<slot>`. */
const prefixOf = (slot = null) => (slot ? `world@${slot}` : 'world');

// ───────────────────────────── the browser's copy ─────────────────────────────

export function readSave(lessonId, slot = null) {
  try {
    return JSON.parse(storage.getItem(saveKey(lessonId, slot)) || 'null');
  } catch {
    return null;
  }
}
/** The slots worlds play from today (a world id each): read by what spans the lesson's worlds, below. */
const WORLD_SLOTS = ['tunable-world'];
/** Has he played this lesson in any of its worlds? */
export const anySave = (lessonId) =>
  Boolean(readSave(lessonId)) || WORLD_SLOTS.some((slot) => Boolean(readSave(lessonId, slot)));
/** Every key he ever held in this lesson, whatever the world he won it in. */
export const keysEverOf = (lessonId) => [
  ...new Set([null, ...WORLD_SLOTS].flatMap((slot) => readSave(lessonId, slot)?.keysEver ?? [])),
];
/** Writes the save with the time it was made (`at`): what decides which copy is the newest. */
export function writeSave(lessonId, data, at = Date.now(), slot = null) {
  try {
    storage.setItem(saveKey(lessonId, slot), JSON.stringify({ ...data, at }));
  } catch {
    /* storage full or blocked: the game goes on, this save is lost */
  }
}

// ───────────────────────────── the pieces (pure) ─────────────────────────────

const toBase64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const fromBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)));

/** The save as entries of the answers store: { 'world:n': { v, at }, 'world:0': { v, at }, … } (`world@<slot>:…`). */
export function toEntries(save, slot = null) {
  const pre = prefixOf(slot);
  const at = Number(save?.at) || Date.now();
  const text = toBase64(JSON.stringify(save));
  const count = Math.max(1, Math.ceil(text.length / CHUNK));
  const out = { [`${pre}:n`]: { v: count, at } };
  for (let i = 0; i < count; i += 1) out[`${pre}:${i}`] = { v: text.slice(i * CHUNK, (i + 1) * CHUNK), at };
  return out;
}
/** The save the store holds (of `slot`), or null when there is none or when its pieces are not of one push. */
export function fromEntries(answers, slot = null) {
  const pre = prefixOf(slot);
  const head = answers?.[`${pre}:n`];
  const count = Number(head?.v);
  if (!head || !Number.isInteger(count) || count < 1) return null;
  let text = '';
  for (let i = 0; i < count; i += 1) {
    const piece = answers[`${pre}:${i}`];
    if (!piece || piece.at !== head.at || typeof piece.v !== 'string') return null;
    text += piece.v;
  }
  try {
    const save = JSON.parse(fromBase64(text));
    return save && typeof save === 'object' ? { ...save, at: head.at } : null;
  } catch {
    return null;
  }
}
/** Is the server's copy the one to play from? Only when it is strictly newer than the browser's. */
export const serverWins = (local, remote) => Boolean(remote) && Number(remote.at) > (Number(local?.at) || 0);
/** The slots the store holds for a lesson: null (its first save) and every `world@<slot>` found. */
export const slotsIn = (answers) => [
  null,
  ...Object.keys(answers ?? {})
    .map((k) => /^world@(.+):n$/.exec(k)?.[1])
    .filter(Boolean),
];

// ───────────────────────────── pull and push ─────────────────────────────

/**
 * Before the world opens: brings the server's copy when it is newer. Never throws and never waits long — offline, or a
 * slow network, the student plays from the browser's copy. Resolves to true when the browser's copy was replaced.
 */
export async function pullSave(token, lessonId) {
  if (!token) return false;
  try {
    const answers = await Promise.race([
      fetchLessonAnswers(token, lessonId),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), PULL_TIMEOUT)),
    ]);
    // every slot of the lesson, each on its own: the newest copy of EACH wins
    let replaced = false;
    for (const slot of slotsIn(answers)) {
      const remote = fromEntries(answers, slot);
      if (!serverWins(readSave(lessonId, slot), remote)) continue;
      writeSave(lessonId, remote, remote.at, slot);
      replaced = true;
    }
    return replaced;
  } catch {
    return false;
  }
}

const timers = new Map();
const timerKey = (lessonId, slot) => saveKey(lessonId, slot);
async function pushNow(token, lessonId, slot = null) {
  clearTimeout(timers.get(timerKey(lessonId, slot))?.t);
  timers.delete(timerKey(lessonId, slot));
  const save = readSave(lessonId, slot);
  if (!token || !save) return;
  try {
    await putLessonAnswers(token, lessonId, toEntries(save, slot));
  } catch {
    /* offline or refused: the next save tries again */
  }
}
/** After a save: one push a few seconds later, however many saves come in between. */
export function schedulePush(token, lessonId, slot = null) {
  if (!token) return;
  const key = timerKey(lessonId, slot);
  clearTimeout(timers.get(key)?.t);
  timers.set(key, { lessonId, slot, t: setTimeout(() => pushNow(token, lessonId, slot), PUSH_DELAY) });
}
/** When the page is hidden or the world closes: what is waiting goes now (every slot of the lesson). */
export function flushPush(token, lessonId) {
  for (const { lessonId: id, slot } of [...timers.values()]) if (id === lessonId) pushNow(token, lessonId, slot);
}
