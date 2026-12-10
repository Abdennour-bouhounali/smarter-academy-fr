/**
 * THE STUDENT'S SOUND CHOICES — three switches and a few places (docs/architecture/SOUND.md §2). PURE: the storage is
 * passed in, so the rules are tested without a browser.
 *
 *   fx      the effects, everywhere (a key, a card, a right answer, a world's jump)          default ON
 *   music   the music, everywhere                                                             default ON
 *   voice   Zéro's voice, everywhere — the master switch                                      default ON
 *   voiceAt { place: bool }  outside lessons Zéro speaks only where the student turned it on, place by place; ONE place
 *           speaks by default, « Aujourd'hui » (owner, 2026-12-10: « for Aujourd'hui only but in other places he can
 *           turn them on but only that chosen place not globally »). In a lesson the master switch alone decides.
 *   musicAt { place: bool }  his music choice for one place (a claim's `place`); a place absent here plays when the music
 *           switch is on. No place waits for his word today: the one that did, « Vers le brevet », was deleted by the
 *           founder on 2026-12-10.
 *
 * Kept for his ACCOUNT on THIS device (the scoped storage: `u_<id>_sa_sound`), never sent to the server.
 */
export const PREF_KEY = 'sa_sound';

/** Outside lessons, where Zéro may speak — and whether he does before the student says anything. */
const VOICE_PLACES = { today: true, lessonHome: false, chapter: false, deck: false, brevet: false, games: false };
/** Places whose music waits for the student's word (none since « Vers le brevet » was deleted, 2026-12-10). */
const MUSIC_PLACES = {};

export const DEFAULTS = Object.freeze({ fx: true, music: true, voice: true, voiceAt: {}, musicAt: {} });

/**
 * The old keys (unscoped, one per page before 2026-12-10) and what each said. A student who turned a sound OFF anywhere
 * keeps it off (owner, 2026-12-10, question 7: « exactly »); a student who never chose gets the defaults. A key that
 * muted EVERYTHING (the worlds', the games') turns off the music too.
 */
const LEGACY = [
  { key: 'smarter_world_sound', off: '0', mutes: ['fx', 'music'] }, // the worlds (kit, kit2d, Ligne Express, slab yard)
  { key: 'madar.muted', off: '1', mutes: ['fx', 'music'] }, // « Espace jeux »
  { key: 'sa:revision:sound', off: '0', mutes: ['fx'] }, // the revision deck
  { key: 'vb-sound', off: 'off', mutes: ['fx'] }, // « Vers le brevet » (deleted 2026-12-10): his choice still migrates
  { key: 'smarter_effects_enabled', off: '0', mutes: ['fx'] }, // exercises, medals, old lessons, class session, riddles
];

const bool = (v, d) => (typeof v === 'boolean' ? v : d);
const flags = (o) =>
  Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => typeof v === 'boolean'));

/** A stored value (anything, even broken) → a whole set of choices. */
export function normalise(raw) {
  const o = raw && typeof raw === 'object' ? raw : {};
  return {
    fx: bool(o.fx, DEFAULTS.fx),
    music: bool(o.music, DEFAULTS.music),
    voice: bool(o.voice, DEFAULTS.voice),
    voiceAt: flags(o.voiceAt),
    musicAt: flags(o.musicAt),
  };
}

/**
 * The choices a student had before this system, read from the old keys — in his account's storage (`scoped`: the worlds
 * kept theirs there) or in the device's (`raw`: the deck, the games, the deleted « Vers le brevet », the exercises).
 */
export function fromLegacy(raw, scoped = null) {
  const p = normalise({});
  for (const { key, off, mutes } of LEGACY)
    if (scoped?.getItem(key) === off || raw.getItem(key) === off) mutes.forEach((m) => (p[m] = false));
  return p;
}

/** His choices: the stored ones, else the old keys' (written at once, so the migration happens once per account). */
export function load(scoped, raw) {
  const text = scoped.getItem(PREF_KEY);
  if (text) {
    try {
      return normalise(JSON.parse(text));
    } catch {
      /* a broken value: start again from the old keys */
    }
  }
  const p = fromLegacy(raw, scoped);
  save(scoped, raw, p);
  return p;
}

/**
 * Writes his choices — and mirrors the effects switch into the two old keys still READ by code that is not this service:
 * the frozen legacy lessons (`smarter_effects_enabled`, never edited, LEGACY_LESSONS.md) and any world host not yet moved.
 */
export function save(scoped, raw, p) {
  scoped.setItem(PREF_KEY, JSON.stringify(p));
  raw.setItem('smarter_effects_enabled', p.fx ? '1' : '0');
  scoped.setItem('smarter_world_sound', p.fx ? '1' : '0');
}

/** Does Zéro speak in this place? In a lesson (`place` absent) the master switch decides alone. */
export function voiceIn(p, place) {
  if (!p.voice) return false;
  if (!place) return true;
  return p.voiceAt[place] ?? VOICE_PLACES[place] ?? false;
}

/** Does the music play in this place? */
export function musicIn(p, place) {
  if (!p.music) return false;
  if (!place) return true;
  return p.musicAt[place] ?? MUSIC_PLACES[place] ?? true;
}

/** One change: `{ fx: false }`, `{ voiceAt: { deck: true } }` … → the new whole set (the old one is never changed). */
export function apply(p, patch) {
  return normalise({
    ...p,
    ...patch,
    voiceAt: { ...p.voiceAt, ...(patch.voiceAt ?? {}) },
    musicAt: { ...p.musicAt, ...(patch.musicAt ?? {}) },
  });
}
