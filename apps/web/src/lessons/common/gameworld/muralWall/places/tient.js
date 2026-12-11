/**
 * « La fresque du préau » — place 2, « Le mur qui tient » (P1: irreducible — no common prime factor, PGCD 1). THE
 * UNKNOWN: a verdict — can this wall still be regrouped — and its reason.
 * VIVRE: 9 tiles painted of 16; he poses every stencil of the rack, and two lists fill (« regroupe les carreaux
 * peints », « regroupe tout le mur ») — none is in both. Then five small walls on easels to carry onto two rails (the
 * rack gets a 17): a wall on « ne se regroupe plus » that a stencil regroups is sent back and regrouped in front of him;
 * a wall that holds is refused by the other rail. DIRE (when; why, though 20 and 33 are not prime), PRÉVOIR (a verdict
 * between two buttons, then every stencil is played on the wall; a new wall after a miss), VARIER (two numbers that
 * follow each other: the PGCD typed; Tim's « les nombres sont grands »; the word « irréductible »), ÉCRIRE, the window.
 */
import {
  CATCH,
  HIGH,
  RACK,
  RAILS,
  WALL,
  catchOf,
  countOf,
  easelAt,
  easelSvg,
  fracTex,
  gcd,
  listsSvg,
  misfits,
  onRail,
  preauSvg,
  primeFactors,
  railSvg,
  regroup,
  stencilOn,
  wallStart,
  wallSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  askTwo,
  beats,
  carry,
  clearVerdict,
  dropped,
  play,
  rackPiece,
  rackSvg,
  scene,
  showGesture,
  stencilOf,
} from './common';

const GAP = 750;
/** The rack of the sorting: one more stencil. */
const RACK17 = [...RACK, 17];

export default {
  enter(ctx) {
    const T = ctx.story.talk.tient;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: preauSvg() });
    const { sh } = sc;
    /** The place with nothing on its wall: every beat starts from it (`fresh`). */
    const blank = () => ({
      wall: null,
      box: WALL,
      left: [], // the tiles that do not fit the last stencil: they blink, counted, until his next pose
      lists: null, // { top: [p], bottom: [p] }
      tried: new Set(),
      easels: null, // [{ n, k, rail: null | 'encore' | 'plus' }]
      flash: null, // { i, p }: the easel a stencil regroups, until his next gesture
      rack: RACK,
      now: null, // the stencil the world is trying (a prediction played)
      mode: null, // 'try' | 'sort' | null
      formula: '',
      word: '',
      extra: '',
      onDone: null,
    });
    const st = blank();
    let turn = 0; // his gestures on the easels: a late drawing never falls on a newer one
    /** A beat starts: nothing of the one before stays, then what this one shows. */
    const fresh = (patch = {}) => {
      Object.assign(st, blank(), patch);
      sh.setDock();
    };
    sh.view.mwState = () => ({
      ...(st.wall ? countOf(st.wall) : {}),
      mode: st.mode,
      flash: st.flash?.i ?? null,
      left: st.left.length,
      tried: st.tried.size,
      rails: st.easels?.map((e) => e.rail) ?? null,
    });

    const paint = () => {
      let things = '';
      if (st.wall) things += wallSvg(st.wall, st.box, { left: st.left });
      if (st.lists) things += listsSvg(st.lists.top, st.lists.bottom);
      if (st.easels) {
        things += railSvg('encore') + railSvg('plus');
        const on = { encore: 0, plus: 0 };
        st.easels.forEach((e) => {
          if (!e.rail) return;
          const [x, y] = onRail(e.rail, on[e.rail]);
          on[e.rail] += 1;
          things += easelSvg(x, y, e.n, e.k, { tilt: true, cls: 'is-set' });
        });
      }
      things += who('Mme Roche', 226, 704) + zeroSvg(340, 706);
      if (st.extra) things += who(st.extra, 456, 704);
      sc.set('things', things);
      let pieces = rackSvg(st.mode === 'try', { list: st.rack, off: [...st.tried], now: st.now });
      if (st.easels)
        st.easels.forEach((e, i) => {
          if (e.rail) return;
          const [x, y] = easelAt(i);
          const f = st.flash?.i === i ? st.flash.p : 1;
          pieces += easelSvg(x, y, e.n / f, e.k / f, {
            piece: st.mode === 'sort' ? `ea-${i}` : '',
            cls: f > 1 ? 'is-flash' : '',
          });
        });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'mw-formula');
      sc.plate('rule', T.rule, 88, 92, 'mw-rule');
      sc.plate('word', st.word, 560, 560, 'mw-word');
    };

    // ── goal 1: every stencil posed on the wall; the two lists fill ──
    const tryOne = (p) => {
      if (st.mode !== 'try' || st.tried.has(p)) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const v = stencilOn(st.wall, p);
      st.tried.add(p);
      const over = st.tried.size === RACK.length;
      if (over) st.mode = null;
      if (v === 'painted' || v === 'ok') st.lists.bottom.push(p);
      if (v === 'wall' || v === 'ok') st.lists.top.push(p);
      st.left = misfits(st.wall, p);
      paint();
      ctx.sfx.tap?.();
      const say = v === 'painted' ? T.wallOnly(p) : v === 'wall' ? T.topOnly(p) : T.neither(p);
      ctx.say(say);
      if (over) ctx.later(() => st.onDone?.(), 2600);
      // one that fits neither glides back to the rack; the others are in their list
      return v !== 'both';
    };

    // ── goal 2: a wall carried onto a rail, its verdict tested ──
    const onto = (i, rail) => {
      const e = st.easels[i];
      if (!e || e.rail || st.mode !== 'sort') return false;
      turn += 1;
      const mine = turn;
      ctx.touch?.();
      clearVerdict(ctx);
      const g = gcd(e.n, e.k);
      if (rail === 'encore' && g === 1) {
        ctx.sfx.bad();
        ctx.say(T.sortBack(e.k, e.n), 'bad');
        ctx.learn.miss('premier-seul', {});
        return false;
      }
      if (rail === 'plus' && g > 1) {
        const p = primeFactors(g)[0];
        ctx.sfx.bad();
        ctx.say(T.sortRegroup(p, e.k, e.n), 'bad');
        ctx.learn.miss('pas-fini', {});
        // back on its easel, the stencil regroups it: it stays so until his next gesture
        ctx.later(() => {
          if (mine !== turn) return;
          st.flash = { i, p };
          paint();
        }, 350);
        return false;
      }
      e.rail = rail;
      ctx.sfx.good();
      const over = st.easels.every((x) => x.rail);
      if (over) st.mode = null;
      paint();
      if (over) ctx.later(() => st.onDone?.(), 900);
      return true;
    };
    const eId = (id) => (id.startsWith('ea-') ? Number(id.slice(3)) : null);
    carry(ctx, sc, {
      radius: CATCH,
      piece: (id) => {
        const p = stencilOf(id);
        if (p) return st.mode === 'try' && !st.tried.has(p) ? rackPiece(p) : null;
        const i = eId(id);
        if (i === null || st.mode !== 'sort' || st.easels[i].rail) return null;
        // a new gesture: the wall regrouped in front of him is whole again
        turn += 1;
        if (st.flash) {
          st.flash = null;
          paint();
        }
        const e = st.easels[i];
        return { at: easelAt(i), svg: (cx, cy) => easelSvg(cx, cy, e.n, e.k, { tilt: true, cls: 'is-lifted' }) };
      },
      targets: (id) => (stencilOf(id) ? catchOf(HIGH) : ['encore', 'plus'].flatMap((r) => catchOf(RAILS[r], { r }))),
      drop: (id, slot) => (stencilOf(id) ? dropped(sc, id, tryOne(stencilOf(id))) : onto(eId(id), slot.r)),
      click: (id) => stencilOf(id) && tryOne(stencilOf(id)),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTry, done: k > 0 },
          { text: T.goalSort, done: k > 1 },
        ],
        ctx.place.name,
      );

    const live = (next) => {
      const [k, n] = S.wall;
      fresh({
        box: HIGH,
        wall: wallStart(n, k, { box: HIGH }),
        lists: { top: [], bottom: [] },
        formula: `$${fracTex(k, n)}$`,
      });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.mode = 'try';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          goals(1);
          ctx.say(T.none, 'good');
          ctx.afterVoice(next, 900);
        };
        paint();
        showGesture(ctx, sh, T.tryQ, T.tryHow);
      }, 300);
    };
    const sort = (next) => {
      fresh({ rack: RACK17, easels: S.easels.map(([k, n]) => ({ n, k, rail: null })) });
      paint();
      ctx.say(T.sort);
      ctx.afterVoice(() => {
        st.mode = 'sort';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          goals(2);
          ctx.say(T.sorted, 'good');
          ctx.afterVoice(next, 900);
        };
        paint();
        showGesture(ctx, sh, T.sortQ, T.sortHow);
      }, 300);
    };

    // ── DIRE: each question over the walls it talks about ──
    const dire = (next) => {
      sh.goals(null);
      fresh({
        rack: RACK17,
        easels: S.easels.map(([k, n]) => ({ n, k, rail: gcd(k, n) === 1 ? 'plus' : 'encore' })),
      });
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ti-dire1', list: S.when, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          show(S.easels[0]);
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ti-dire2', list: S.why, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the verdict, then every stencil played on the wall ──
    const show = ([k, n], patch = {}) => {
      fresh({ wall: wallStart(n, k), formula: `$${fracTex(k, n)}$`, ...patch });
      paint();
    };
    /** The stencils of the rack play on the wall, up to the first that regroups it → the time it takes. */
    const playAll = (after) => {
      const w0 = st.wall;
      const hit = RACK.findIndex((p) => stencilOn(w0, p) === 'ok');
      const list = hit < 0 ? RACK : RACK.slice(0, hit + 1);
      const ms = play(
        ctx,
        list.map((p) => () => {
          const ok = stencilOn(w0, p) === 'ok';
          st.now = p;
          st.left = ok ? [] : misfits(w0, p);
          if (ok) st.wall = regroup(w0, p);
          paint();
          if (ok) ctx.sfx.good();
          else ctx.sfx.tap?.();
        }),
        GAP,
      );
      ctx.later(() => {
        st.now = null;
        st.left = [];
        paint();
        after();
      }, ms + 300);
      return hit < 0 ? null : RACK[hit];
    };
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        show(c);
        askTwo(
          ctx,
          sh,
          {
            q: T.predictQ(`$${fracTex(...c)}$`),
            id: `ti-pred-${k}`,
            key: KEY,
            form: 'predict',
            choices: [
              ['encore', T.encoreBtn],
              ['plus', T.plusBtn],
            ],
            judge: (id) => {
              const holds = gcd(...c) === 1;
              const right = (id === 'plus') === holds;
              // the verdict is said once the stencils have played
              const p = playAll(() => {
                if (right) {
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(next, 900);
                  return;
                }
                ctx.say(holds ? T.predGone(...c) : T.predHeld(p, ...c), 'bad');
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 3200);
              });
              return right || { next: true, family: holds ? 'premier-seul' : 'pas-fini' };
            },
          },
          () => {},
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: two numbers that follow each other; Tim's big numbers; the word ──
    const follow = (next) => {
      show(S.neighbours);
      ctx.say(T.next);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.nextQ,
            id: 'ti-next',
            key: KEY,
            form: 'decide',
            ev: [KEY, 1],
            judge: (v) => v === 1 || { say: T.nextNo(v) },
          },
          () => {
            ctx.say(T.nextOk, 'good');
            playAll(() => ctx.afterVoice(next, 600));
          },
        );
      }, 300);
    };
    const tim = (next) => {
      show(S.timWall, { extra: 'Tim' });
      ctx.say(T.tim);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.timQ, id: 'ti-tim', list: S.tim, key: KEY, form: 'decide' }, () => {
          ctx.say(T.timOk, 'good');
          ctx.afterVoice(() => {
            show(S.timWall, { word: 'irréductible' });
            ctx.say(T.word, 'good');
            ctx.afterVoice(next, 1800);
          }, 700);
        });
      }, 400);
    };

    const ecrire = () => {
      fresh();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, sort, dire, predict, follow, tim, ecrire]).start();
  },
};
