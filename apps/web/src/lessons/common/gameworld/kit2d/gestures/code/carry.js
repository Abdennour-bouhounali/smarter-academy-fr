/**
 * KIT2D GESTURES — code/carry.js: A CODE PIECE CARRIED ONTO A PLACE (the hand under `h.blocks`, `h.stack`, `h.slots`,
 * `h.defineBlock` — GESTURE_LIBRARY_DESIGN.md §6.3 / §6.9). A block, a stack, a piece of ribbon, a number, a hexagon:
 * pressed, carried (its ghost follows the hand in the scene's `drag` layer), dropped where the world says it can land.
 * A refused or missed drop GLIDES BACK (core/targets.js); only `accepts() === true` lands. The tap path is « press the
 * piece, then press where it goes » (§13 decision 3): a click never does the task for him.
 *
 *   carry(hand, {
 *     id,                                 the gesture's id: pieces are drawn with `data-<P>-hand="<id>:<arg>"`
 *     piece(arg) → { at: [x, y], ghost(x, y) → svg } | null   the piece now (null: it does not move now)
 *     targets(arg) → [{ id, region | c, accepts?(arg, target) → true | { say, family } }]   where it may land
 *     drop(arg, target, info)             it landed (info: { source: 'drag' | 'tap', verdict })
 *     refused?(arg, target, why)          the world's sentence for HIS drop (never the right place)
 *     miss?(arg)                          dropped on nothing
 *     lift?(arg, on)                      the original dims while it is in the air (a world repaints)
 *     aim?(arg, target | null)            the target under the hand while carried (a halo: it judges nothing)
 *     select?(arg | null)                 the tap path: a piece chosen / let go
 *     pad = 24, radius = 60, hot = 'hand' | 'piece'   how far a drop is caught; which point is measured
 *   }) → Ctl { selected(), select(arg | null), busy(), remove(), lock(on) }
 *
 * The tap path: a tap on a piece selects it (a second tap on it lets it go); then a tap on a target (anywhere on its
 * region — a second gesture `<id>-to` whose zone is the targets while something is selected) drops it there, judged the
 * same way as a drag. Tape-safe: everything happens on the session's quantised points and `env.later` (§3.2).
 */
import { pick, under } from '../core/targets';

export function carry(hand, o) {
  const { env } = hand;
  const pad = o.pad ?? 24;
  const radius = o.radius ?? 60;
  let held = null; // { arg, p, pos }
  let selected = null;

  const ghost = (pos) => env.layer('drag', held ? held.p.ghost(pos[0], pos[1]) : '');
  const hotOf = (at) => (o.hot === 'piece' && held ? held.pos : at);

  const land = (arg, at, source, onBack) => {
    const targets = o.targets(arg) ?? [];
    const r = pick(at, targets, { pad, radius, piece: arg });
    if (r.verdict === 'ok') {
      o.drop(arg, r.target, { source, verdict: 'ok' });
      return true;
    }
    if (r.verdict === 'refused') {
      env.sfx?.bump?.();
      o.refused?.(arg, r.target, { say: r.say, family: r.family });
    } else o.miss?.(arg);
    onBack?.();
    return false;
  };

  const back = (arg, from, to) =>
    hand.glide(
      `${o.id}-back`,
      from,
      to,
      (pos) => env.layer('drag', o.piece(arg)?.ghost(pos[0], pos[1]) ?? ''),
      () => {
        env.layer('drag', '');
        o.lift?.(arg, false);
      },
    );

  const reg = hand.register({
    id: o.id,
    start(at, { arg }) {
      const p = o.piece(arg);
      if (!p) return false;
      held = { arg, p, pos: p.at };
      return { offset: 'keep', at: p.at };
    },
    move(p) {
      if (!held) return;
      if (held.pos === held.p.at) o.lift?.(held.arg, true);
      held.pos = p;
      ghost(p);
      if (o.aim) {
        const u = under(p, o.targets(held.arg) ?? [], { pad, radius });
        o.aim(held.arg, u?.target ?? null);
      }
    },
    end(p) {
      if (!held) return;
      const h = held;
      held = null;
      o.aim?.(h.arg, null);
      if (land(h.arg, hotOf(p), 'drag', () => back(h.arg, p, h.p.at))) {
        env.layer('drag', '');
        o.lift?.(h.arg, false);
      }
    },
    cancel(info) {
      if (!held) return;
      const h = held;
      held = null;
      o.aim?.(h.arg, null);
      back(h.arg, info?.last ?? h.p.at, h.p.at);
    },
    tap(at, { arg }) {
      held = null;
      env.layer('drag', '');
      selected = selected === arg ? null : arg;
      o.select?.(selected);
    },
  });

  // the tap path's second press: anywhere on a target while a piece is chosen
  const tapTo = (at) => {
    if (selected === null) return;
    const arg = selected;
    selected = null;
    o.select?.(null);
    land(arg, at, 'tap');
  };
  const to = hand.register({
    id: `${o.id}-to`,
    priority: 5,
    zone(at) {
      if (selected === null) return false;
      const u = under(at, o.targets(selected) ?? [], { pad, radius });
      return u ? String(u.index) : false;
    },
    start: () => ({ offset: 'keep' }),
    tap: (at) => tapTo(at),
    end: (p) => tapTo(p),
  });

  return {
    selected: () => selected,
    select(arg) {
      selected = arg;
      o.select?.(arg);
    },
    busy: () => Boolean(held),
    lock(on) {
      reg.lock(on);
      to.lock(on);
      if (on && selected !== null) {
        selected = null;
        o.select?.(null);
      }
    },
    remove() {
      reg.remove();
      to.remove();
    },
  };
}
