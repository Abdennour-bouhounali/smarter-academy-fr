/**
 * « Une journée sur l’île » — place 3, « La chaussée » (P3, K.priorites: brackets, then × and ÷, then + and −; the
 * result irreducible). The causeway to the lighthouse, the TIDE GAUGE to scale (0 at the road), the sea. Mme Le Bihan's
 * tide card is a row of TILES on top: he fuses two numbers — a number carried onto its neighbour, or the sign between
 * them clicked — in the order HE chooses, then types the new tile's value; the world plays HIS value: a product or a
 * quotient that does not touch the sea's height is a RISE (an arrow beside the gauge), a sum with the height MOVES the
 * sea (his mark stays), a bracket around the low and high water is the RANGE (a bar). A height multiplied (left to
 * right) sends the sea down: the card is laid again, his marks stay. A bracket refuses a fusion across it.
 * VIVRE: three cards (the first tide; the range and its quarter; an hour of tide, simplified on the gauge's « gros »
 * ticks). DIRE, PRÉVOIR (the sea slid where it will stop, then the height typed; a new card after a miss), VARIER (the
 * brackets of a card placed to reach −1/3; a card whose bracket comes first; Théo's 1/15), ÉCRIRE.
 */
import {
  F,
  GAUGE,
  OPS,
  barSvg,
  bracketed,
  cardTex,
  firstSign,
  eq,
  fusable,
  fuse,
  fx,
  gaugeSvg,
  levelAt,
  markSvg,
  num,
  riseSvg,
  runCard,
  seaSvg,
  shoreSvg,
  tilesOf,
  tilesSvg,
  twelfthsSvg,
  who,
  zeroSvg,
} from '../field';
import { ask, askChoice, askFrac, beats, carry, clearVerdict, nextCase, scene, slide, tap } from './common';

const isNum = (t) => Array.isArray(t);
const neg = ([n, d]) => [-n, d];
/** The roles of a card's tokens: the first number is the sea's HEIGHT, every other number a rise. */
const rolesOf = (tokens) => {
  let first = true;
  return tokens.map((t) => {
    if (!isNum(t)) return null;
    const r = first ? 'level' : 'rise';
    first = false;
    return r;
  });
};
/** The roles after the fusion at i (as `field.js › fuse` moves the tokens). */
function fuseRoles(roles, i) {
  const role = roles[i - 1] === 'level' || roles[i + 1] === 'level' ? 'level' : 'rise';
  return {
    role,
    roles: (tokens) => {
      const out = [...roles.slice(0, i - 1), role, ...roles.slice(i + 2)];
      if (tokens.length < out.length) out.splice(i - 2, 3, role);
      return out;
    },
  };
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.chaussee;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: shoreSvg() });
    const { sh } = sc;
    const st = {
      tokens: [],
      roles: [],
      sea: F(-1),
      rise: null, // a rise arrow from the sea (his value while he types it)
      marks: [], // his levels: they stay
      bar: null, // { low, high, known }
      twelfths: false,
      den: 12,
      coarse: false,
      live: false,
      glow: false,
      lit: -1,
      lines: [],
      grip: false,
      pick: [], // VARIER: the tiles he clicked for a bracket
      extra: '',
      busy: false,
    };
    // what the walk reads (apps/web/e2e/island-day.mjs)
    sh.view.iyState = () => ({
      place: 'chaussee',
      card: cardTex(st.tokens),
      tokens: st.tokens.map((t) => (isNum(t) ? [...t] : t)),
      sea: st.sea,
      rise: st.rise,
      marks: st.marks.map((m) => [...m]),
      bar: st.bar && { ...st.bar },
      live: st.live,
      busy: st.busy,
      coarse: st.coarse,
    });

    const paint = () => {
      let things = gaugeSvg(st.den, { coarse: st.coarse });
      things += who('Mme Le Bihan', 700, 380) + zeroSvg(606, 386, 0.9);
      if (st.extra) things += who(st.extra, 540, 380);
      sc.set('things', seaSvg(st.sea, { grip: st.grip }) + things);
      let front = st.marks.map((m) => markSvg(m)).join('');
      if (st.bar) front += barSvg(st.bar.low, st.bar.high, { known: st.bar.known });
      if (st.twelfths && st.bar) front += twelfthsSvg(st.bar.low, st.bar.high, 3);
      if (st.rise) front += riseSvg(st.sea, st.rise, { x: 200, cls: st.rise[0] < 0 ? 'is-down' : '' });
      sc.set('front', front);
      sc.set('pieces', tilesSvg(st.tokens, { live: st.live, glow: st.glow, lit: st.lit }));
      sc.plate(
        'lines',
        st.lines.length
          ? st.lines
              .slice(-3)
              .map((l) => `$${l}$`)
              .join('<br>')
          : '',
        520,
        118,
        'iy-lines',
      );
    };

    let tween = 0;
    /** The sea goes to `f` in small steps (through the tape's clock), so he sees it move. */
    const seaTo = (f, then) => {
      const mine = (tween += 1);
      const from = num(st.sea);
      const to = num(f);
      const n = 12;
      st.busy = true;
      for (let k = 1; k <= n; k += 1)
        ctx.later(() => {
          if (mine !== tween) return;
          if (k === n) {
            st.sea = f;
            st.busy = false;
            paint();
            then?.();
            return;
          }
          // a drawing step only: an exact fraction of 1/240 m near the way
          st.sea = F(Math.round((from + ((to - from) * k) / n) * 240), 240);
          paint();
        }, k * 45);
    };

    /** A CARD played by his fusions. `o`: { levelTimes: 'wrong' | 'ok', refused, onSimpler, onStep(step) }. → done(). */
    const playCard = (card, o, done) => {
      const start = card;
      const lay = () => {
        st.tokens = card;
        st.roles = rolesOf(card);
        st.sea = st.tokens.find(isNum);
        st.rise = null;
        st.lines = [cardTex(card)];
        st.live = true;
        st.glow = false;
        st.lit = -1;
        sh.setDock(ask(ctx, T.fuseQ, T.fuseHow));
        paint();
      };
      let n = 0;
      const tryFuse = (i) => {
        if (!st.live || st.busy) return;
        const t = st.tokens;
        if (!(t[i] in OPS)) return;
        ctx.touch?.();
        clearVerdict(ctx);
        if (!fusable(t, i)) {
          st.glow = true;
          paint();
          ctx.sfx.bad();
          ctx.say(o.refused ?? T.bracketFirst, 'bad');
          ctx.learn.miss('parentheses', {});
          ctx.later(() => {
            st.glow = false;
            paint();
          }, 900);
          return;
        }
        const op = t[i];
        const left = t[i - 1];
        const right = t[i + 1];
        const exact = OPS[op](left, right);
        const { role, roles } = fuseRoles(st.roles, i);
        const inBracket = t[i - 2] === '(' && t[i + 2] === ')';
        const levelTimes = role === 'level' && (op === '×' || op === '÷');
        if (levelTimes && o.levelTimes !== 'ok') {
          // the height multiplied: the sea goes where HIS order sends it, then the card is laid again
          st.live = false;
          st.marks = [...st.marks, exact];
          ctx.sfx.bad();
          ctx.learn.miss('gauche-droite', {});
          st.lines = [...st.lines, `${cardTex(t)} \\;\\to\\; ${fx(exact)}`];
          seaTo(exact, () => {
            ctx.say(op === '×' ? T.orderDown : T.divLevel, 'bad');
            ctx.afterVoice(() => {
              ctx.say(T.again);
              card = start;
              lay();
            }, 900);
          });
          return;
        }
        st.live = false;
        st.lit = i - 1;
        paint();
        n += 1;
        const id = `ch-v-${n}`;
        const before = st.sea;
        const isBar = Boolean(st.bar) && inBracket;
        // only a fusion in the order of the priorities counts for his mastery
        const inOrder = firstSign(t) === i;
        const q = askFrac(
          ctx,
          sh,
          {
            q: T.valueQ,
            small: `$${fx(left)} ${op === '−' ? '-' : { '+': '+', '×': '\\times', '÷': '\\div' }[op]} ${right[0] < 0 ? `\\left(${fx(right)}\\right)` : fx(right)}$`,
            id,
            key: inOrder ? KEY : null,
            form: inOrder ? 'apply' : null,
            onEdit: () => {
              if (role === 'rise' && !isBar) {
                st.rise = null;
                paint();
              }
            },
            judge: (v) => {
              if (eq(v, exact)) {
                if (v[1] !== exact[1]) {
                  o.onSimpler?.(q);
                  return { simpler: true, say: T.simpler };
                }
                return true;
              }
              // the world plays HIS value
              if (isBar) {
                if (right[0] < 0 && eq(v, OPS[op](left, neg(right)))) return { say: T.minusMinus, family: 'signe' };
                if (num(v) <= 0) return { say: T.numberNo };
                return { say: num(v) < num(exact) ? T.barShort : T.barLong };
              }
              if (role === 'rise') {
                st.rise = v;
                paint();
                if (num(v) < 0) return { say: T.riseDown, family: 'signe' };
                return { say: num(v) < num(exact) ? T.riseShort : T.riseLong };
              }
              st.rise = null;
              st.marks = [...st.marks, v];
              seaTo(v);
              if (num(exact) > num(before) && num(v) < num(before)) return { say: T.levelDown, family: 'signe' };
              return { say: num(v) > num(exact) ? T.levelHigh : T.levelLow };
            },
          },
          () => {
            const next = fuse(st.tokens, i, exact);
            st.roles = roles(next);
            st.tokens = next;
            st.lit = st.tokens.findIndex((x) => x === exact);
            st.lines = [...st.lines, next.length > 1 ? `= ${cardTex(next)}` : `= ${fx(exact)}`];
            if (isBar) st.bar = { ...st.bar, known: exact };
            const go = () => {
              o.onStep?.({ op, role, value: exact, isBar });
              if (st.tokens.length === 1) {
                st.live = false;
                paint();
                done(exact);
                return;
              }
              st.live = true;
              sh.setDock(ask(ctx, T.fuseQ, T.fuseHow));
              paint();
            };
            if (role === 'level') {
              st.rise = null;
              if (!st.marks.some((m) => eq(m, exact))) st.marks = [...st.marks, exact];
              seaTo(exact, go);
            } else {
              st.rise = isBar ? null : exact;
              paint();
              go();
            }
          },
        );
      };
      st.tryFuse = tryFuse;
      lay();
    };

    // the gestures of the card: a sign clicked, or a number carried onto its neighbour across a sign
    tap(ctx, sc, 'op', (v) => st.tryFuse?.(Number(v)));
    const tiles = () => tilesOf(st.tokens);
    carry(ctx, sc, {
      piece: (id) => {
        if (!st.live || st.busy || !id.startsWith('tile-')) return null;
        const k = Number(id.slice(5));
        const tile = tiles()[k];
        if (!tile) return null;
        return {
          at: tile.c,
          svg: (x, y) =>
            tilesSvg([st.tokens[k]]).replace(
              /<g class="iy-tile/,
              `<g transform="translate(${x - 480} ${y - 40})" class="iy-tile`,
            ),
        };
      },
      targets: (id) => {
        const k = Number(id.slice(5));
        return [k - 2, k + 2]
          .filter((j) => j >= 0 && j < st.tokens.length)
          .map((j) => ({ c: tiles()[j].c, sign: (j + k) / 2 }));
      },
      radius: 60,
      drop: (id, slot) => {
        st.tryFuse?.(slot.sign);
        return false;
      },
      click: (id) => {
        if (!st.pickTile) return;
        st.pickTile(Number(id.slice(5)));
      },
    });
    // PRÉVOIR: the sea's surface slid where he thinks it will stop
    slide(ctx, sc, {
      live: (id) => id === 'sea' && st.grip,
      zone: (at) => (st.grip && at[0] > GAUGE.sea && at[0] < 900 ? 'sea' : null),
      move: (id, at) => {
        st.sea = levelAt(at[1], st.den);
        paint();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFirst, done: k > 0 },
          { text: T.goalRange, done: k > 1 },
          { text: T.goalHour, done: k > 2 },
        ],
        ctx.place.name,
      );
    const fresh = () => {
      Object.assign(st, {
        rise: null,
        bar: null,
        twelfths: false,
        coarse: false,
        glow: false,
        lit: -1,
        lines: [],
        pick: [],
      });
      st.marks = [];
      st.tryFuse = null;
      st.pickTile = null;
    };

    // ── VIVRE 1: the first tide ──
    const live1 = (next) => {
      sh.goals(null);
      fresh();
      st.tokens = S.first;
      st.sea = S.first[0];
      st.den = 12;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.rules);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.first);
          playCard(S.first, { levelTimes: 'wrong' }, (v) => {
            ctx.sfx.good();
            ctx.say(num(v) < 0 ? T.cross : T.wait, 'good');
            goals(1);
            ctx.afterVoice(next, 900);
          });
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the range and its quarter ──
    const live2 = (next) => {
      fresh();
      st.den = 12;
      st.bar = { low: S.range[5], high: S.range[3], known: null };
      ctx.say(T.range);
      ctx.afterVoice(
        () =>
          playCard(
            S.range,
            {
              levelTimes: 'wrong',
              onStep: ({ op, role }) => {
                if (op === '×' && role === 'rise') {
                  st.twelfths = true;
                  paint();
                  ctx.say(T.twelfths);
                }
              },
            },
            () => {
              ctx.sfx.good();
              ctx.afterVoice(() => {
                ctx.say(T.rangeOk, 'good');
                goals(2);
                ctx.afterVoice(next, 900);
              }, 200);
            },
          ),
        300,
      );
    };

    // ── VIVRE 3: an hour of tide; a rise not simplified is read again on the « gros » ticks ──
    const live3 = (next) => {
      fresh();
      st.den = 8;
      ctx.say(T.hour);
      ctx.afterVoice(
        () =>
          playCard(
            S.hour,
            {
              levelTimes: 'wrong',
              onSimpler: (q) => {
                if (st.coarse || q.row.querySelector('[data-k2-btn="ch-coarse"]')) return;
                const b = ctx.button('Échelle : gros', 'ch-coarse');
                b.onclick = () => {
                  ctx.touch?.();
                  st.coarse = true;
                  b.disabled = true;
                  paint();
                  ctx.say(T.switched, 'good');
                };
                q.row.after(b);
                ctx.afterVoice(() => ctx.say(T.switchSay), 200);
              },
            },
            (v) => {
              ctx.sfx.good();
              ctx.say(num(v) < 0 ? T.cross : T.wait, 'good');
              goals(3);
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      fresh();
      st.tokens = S.first;
      st.sea = runCard(S.first).value;
      st.live = false;
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'ch-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            st.tokens = S.range;
            st.bar = { low: S.range[5], high: S.range[3], known: [2, 1] };
            paint();
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ch-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 900);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the sea slid where it will stop, the height typed; the sea plays; a new card after a miss ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const deal = () => {
        const card = S.predict[k % S.predict.length];
        const right = runCard(card).value;
        fresh();
        st.den = 12;
        st.tokens = card;
        st.live = false;
        st.sea = card[0];
        st.lines = [cardTex(card)];
        st.grip = true;
        paint();
        if (!k) ctx.say(T.predict);
        const id = `ch-pred-${k}`;
        const there = ctx.button('C’est là ✓', `${id}-est`, 'k2-btn--go');
        sh.setDock(ask(ctx, T.estQ, T.estHow), there);
        there.onclick = () => {
          ctx.touch?.();
          st.grip = false;
          st.marks = [st.sea];
          st.sea = card[0];
          paint();
          const again = () =>
            nextCase(ctx, q, T.nextBtn, id, () => {
              k += 1;
              deal();
            });
          const q = askFrac(
            ctx,
            sh,
            {
              q: T.predQ,
              small: T.predSmall,
              id,
              key: KEY,
              form: 'predict',
              judge: (v) => {
                if (eq(v, right) && v[1] !== right[1]) return { simpler: true, say: T.simpler };
                st.marks = [...st.marks, v];
                st.lines = [...st.lines, `= ${fx(right)}`];
                seaTo(right);
                if (eq(v, right)) {
                  ctx.later(() => ctx.afterVoice(next, 600), 900);
                  return true;
                }
                ctx.later(again, 900);
                return { say: num(v) > num(right) ? T.predHigh : T.predLow, next: true, family: 'gauche-droite' };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          );
        };
      };
      deal();
    };

    // ── VARIER 1: the brackets of a card placed so that the sea ends at −1/3 ──
    const brackets = (next) => {
      sh.setDock();
      fresh();
      const { card, goal } = S.brackets;
      st.den = 12;
      st.tokens = card;
      st.sea = card[0];
      st.live = true; // the tiles are clicked
      st.busy = false;
      paint();
      let mine = card;
      const lay = (tokens) => {
        mine = tokens;
        st.tokens = tokens;
        st.lines = [cardTex(tokens)];
        paint();
      };
      ctx.say(T.brackets);
      ctx.afterVoice(() => {
        const none = ctx.button(T.noneBtn, 'ch-none');
        const run = ctx.button(T.runBtn, 'ch-run', 'k2-btn--go');
        sh.setDock(ask(ctx, T.bracketsQ, T.bracketsHow), none, run);
        none.onclick = () => {
          ctx.touch?.();
          st.pick = [];
          lay(card);
        };
        st.pickTile = (k) => {
          if (!st.live) return;
          ctx.touch?.();
          clearVerdict(ctx);
          // the number tiles of the card WITHOUT brackets: their order among the numbers
          const at = mine.filter((t) => t !== '(' && t !== ')');
          const tok = st.tokens[k];
          const idx = at.filter(isNum).indexOf(tok);
          if (idx < 0) return;
          st.pick = st.pick.length === 1 ? [st.pick[0], idx] : [idx];
          if (st.pick.length === 2) {
            const [p, q] = [Math.min(...st.pick), Math.max(...st.pick)];
            st.pick = [];
            if (p !== q) lay(bracketed(card, p, q));
          }
          ctx.sfx.tap?.();
        };
        run.onclick = () => {
          if (st.busy) return;
          ctx.touch?.();
          clearVerdict(ctx);
          const v = runCard(mine).value;
          st.sea = card[0];
          st.lines = [cardTex(mine), `= ${fx(v)}`];
          st.marks = [...st.marks, v];
          seaTo(v, () => {
            if (eq(v, goal)) {
              st.live = false;
              st.pickTile = null;
              none.disabled = true;
              run.disabled = true;
              ctx.sfx.good();
              ctx.learn.ok(KEY, 'reverse');
              ctx.say(T.bracketsOk, 'good');
              ctx.afterVoice(next, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.learn.miss('parentheses', {});
            ctx.say(T.bracketsNo, 'bad');
          });
        };
      }, 300);
    };

    // ── VARIER 2: a card whose bracket comes first ──
    const trap = (next) => {
      sh.setDock();
      fresh();
      st.pickTile = null;
      st.den = 12;
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          playCard(S.trap, { levelTimes: 'ok', refused: T.trapRefused }, () => {
            ctx.sfx.good();
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── VARIER 3: Théo added before multiplying ──
    const theo = (next) => {
      sh.setDock();
      fresh();
      const { card, wrote } = S.theo;
      st.den = 12;
      st.tokens = card;
      st.sea = card[0];
      st.live = false;
      st.extra = 'Théo';
      st.lines = [`${cardTex(card)} = ${fx(wrote)}\\ ?`];
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(() =>
        askChoice(ctx, sh, { q: T.theoQ, id: 'ch-theo', list: S.theoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.theoFuse);
          playCard(card, { levelTimes: 'wrong' }, () => {
            ctx.sfx.good();
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(() => {
              st.extra = '';
              next();
            }, 900);
          });
        }),
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, live3, dire, predict, brackets, trap, theo, ecrire]).start();
  },
};
