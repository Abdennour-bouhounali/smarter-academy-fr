/**
 * KIT2D GESTURES — core/sound.js: MATERIAL SOUNDS ONLY (GESTURE_LIBRARY_DESIGN.md §5.9). A gesture sounds like the
 * thing he moves — never like a judge: the library never plays `bad` (§2: no word of judgement), a refusal is a `bump`.
 *
 *   soundHooks(env, sfx?) → { pick(), tick(dir), snap(), lay(), refuse(), back(), frame(), play(hook, ...args) }
 *
 *   hook     default (world2d's sfx, world2d.js:313-336)   when
 *   pick     tap                                           a lift, the start of a press
 *   tick     up (dir > 0) / down (dir < 0)                 a new snapped value — at most ONE per move event
 *   snap     tap                                           a magnet locks, a slot fills
 *   lay      tap                                           a piece stays on a target
 *   refuse   bump                                          a bound, a refused drop. NEVER `bad`
 *   back     whoosh                                        a glide back starts
 *
 * `sfx` (the world's choice for a verb, or for the whole hand): `false` silences every hook; an object overrides hooks
 * one by one — `{ tick: false }` silences one, `{ snap: 'bonus' }` names another sound of env.sfx, `{ lay: (dir) => … }`
 * plays the world's own function. Sounds are muted at replay by the world (world2d.js:308), so a hook is always safe.
 *
 * Choices (spec silent): the « soft / high / low » shades of the table are left to the world (world2d's tap takes no
 * argument); naming `bad` for a hook THROWS when the hooks are made — the rule is the library's, not a world's option;
 * `frame()` opens a new event (the session calls it on every pointer event and key; a stepper calls it on every
 * step), so a second tick in the same event is dropped; a sound the env does not have is silently skipped.
 */

export const SOUND_DEFAULTS = {
  pick: 'tap',
  tick: (sfx, dir) => (dir < 0 ? sfx.down : sfx.up),
  snap: 'tap',
  lay: 'tap',
  refuse: 'bump',
  back: 'whoosh',
};

const HOOKS = Object.keys(SOUND_DEFAULTS);

export function soundHooks(env, sfx = undefined) {
  const bank = env?.sfx ?? {};
  const off = sfx === false;
  const own = off ? {} : (sfx ?? {});
  for (const k of HOOKS)
    if (own[k] === 'bad' || (bank.bad && own[k] === bank.bad))
      throw new Error(`gestures: le son « bad » juge — jamais dans la main (hook ${k})`);
  let ticked = false;

  const resolve = (hook, args) => {
    if (off) return null;
    const o = hook in own ? own[hook] : SOUND_DEFAULTS[hook];
    if (o === false || o === null || o === undefined) return null;
    if (typeof o === 'string') return bank[o] ?? null;
    if (hook in own) return () => o(...args);
    return o(bank, ...args) ?? null;
  };
  const play = (hook, ...args) => {
    const fn = resolve(hook, args);
    if (typeof fn !== 'function') return false;
    fn();
    return true;
  };

  return {
    play,
    pick: () => play('pick'),
    tick(dir = 1) {
      if (ticked) return false;
      ticked = true;
      return play('tick', dir);
    },
    snap: () => play('snap'),
    lay: () => play('lay'),
    refuse: () => play('refuse'),
    back: () => play('back'),
    frame() {
      ticked = false;
    },
  };
}
