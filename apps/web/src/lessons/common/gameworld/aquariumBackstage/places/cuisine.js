/**
 * « Les coulisses de l’aquarium » — place 2, « La cuisine des soigneurs » (P1 from a result + P2: a product or a quotient
 * in scientific notation). The keepers' kitchen: each jar of the plankton farm wears a two-part MAGNET LABEL (a number |
 * a power of ten); he pulls the four pieces into the two trays « les nombres » and « les puissances de 10 », types the
 * two results; Mme Delaunay's slate has ONE box before the comma: a tile « 20 » or « 0,4 » bounces off it, a tap SPLITS
 * it (« 2 » and « × 10 »), the « × 10 » is carried to the powers tray, which merges it. The slate multiplies back.
 * VIVRE: « Combien de rotifères ? » (bac A, bac B, the artemias), « Le partage » (two quotients). DIRE. PRÉVOIR: the
 * writing typed, the slate unfolds HIS writing; a new case after a miss. VARIER: the missing label, the negative
 * exponents' trap, Enzo's slate. ÉCRIRE, the window.
 */
import {
  LABELS,
  TRAYS,
  dec,
  div,
  isFront,
  jarSvg,
  kitchenDecor,
  mul,
  pieceSvg,
  powText,
  same,
  sciOf,
  sciTex,
  slateSvg,
  tileSvg,
  traySeat,
  traySvg,
  tx,
  txt,
  underOne,
  valueOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askSci, askTwo, beats, carry, clearVerdict, scene, showGesture, tap } from './common';

/** A case's two labels as exact numbers: { a, m, b, n, op } → the raw result { front, exp } and the scientific one. PURE. */
export function resultOf({ a, m, b, n, op }) {
  const A = dec(a);
  const B = dec(b);
  const front = op === '×' ? mul(A, B) : div(A, B);
  const exp = op === '×' ? m + n : m - n;
  const sci = sciOf(valueOf(front, exp));
  return { front, exp, sci, value: valueOf(front, exp) };
}
/** How a raw front splits: « 20 » → 2 and × 10¹; « 0,4 » → 4 and × 10⁻¹ (k the power carried). PURE. */
export function splitOf(front) {
  const { a, n } = sciOf(front);
  return { a, k: n };
}
const pieceText = (kind, v) => (kind === 'num' ? txt(dec(v)) : powText(v));

export default {
  enter(ctx) {
    const T = ctx.story.talk.cuisine;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: kitchenDecor(), ground: '#f4f7f8' });
    const { sh } = sc;
    const st = {
      c: null, // the case on the counter
      pieces: {}, // id → { kind: 'num'|'pow', v, home: [x, y], tray: null|'nums'|'pows', seat }
      live: false,
      typed: null, // { front, exp } he typed
      tile: null, // { front, split: false } the result's tile on the nums tray
      ten: null, // { k, at, live } the « × 10 » piece after a split
      slate: { front: null, exp: null, back: '', ok: false },
      people: ['Mme Delaunay'],
      enzo: false,
      formula: '',
      onSplit: null,
      onTen: null,
    };
    sh.view.aqState = () => ({
      trays: Object.fromEntries(Object.entries(st.pieces).map(([id, p]) => [id, p.tray])),
      tile: st.tile ? { text: txt(st.tile.front), split: st.tile.split } : null,
      ten: st.ten ? st.ten.k : null,
      slate: { front: st.slate.front ? txt(st.slate.front) : null, exp: st.slate.exp, ok: st.slate.ok },
    });
    const frac = () => st.c?.op === '÷';
    /** The result's tile in the numbers tray: under the pieces (a product), alone in the middle (a quotient). */
    const tileY = () => (frac() ? 42 : 70);

    const paint = () => {
      let things = '';
      things += jarSvg(40) + jarSvg(130) + jarSvg(220, 'tank');
      things +=
        traySvg('nums', { live: st.live, frac: frac() && !st.tile }) +
        traySvg('pows', { live: st.live || Boolean(st.ten?.live), frac: frac() });
      // on the kitchen's floor, in front of the counter (the labels' corner on the left stays free)
      things += who('Mme Delaunay', 540, 700, 0.8) + zeroSvg(670, 700, 0.9);
      if (st.enzo) things += who('Enzo', 860, 700, 0.74);
      things += `<g data-aq-slate>${slateSvg(st.slate)}</g>`;
      if (st.c) {
        const L = LABELS[frac() ? 'quot' : 'prod'];
        things += `<text class="aq-caption" x="${L[0][0] + 75}" y="${L[0][1] - 10}" text-anchor="middle">${st.c.label}</text>`;
        // the label's fraction bar, while its pieces are still on the counter
        if (frac() && Object.values(st.pieces).some((p) => !p.tray))
          things += `<line class="aq-tray__bar" x1="${L[0][0]}" y1="${L[1][1] - 7}" x2="${L[0][0] + 150}" y2="${L[1][1] - 7}"/>`;
      }
      sc.set('things', things);
      let pieces = '';
      for (const [id, p] of Object.entries(st.pieces)) {
        // a quotient's two numbers became its tile: they leave the tray when it comes
        if (st.tile && frac() && p.tray === 'nums') continue;
        const at = p.tray ? p.seat : p.home;
        pieces += pieceSvg(id, p.kind, pieceText(p.kind, p.v), at[0], at[1], { live: st.live && !p.tray });
      }
      if (st.tile) {
        const t = TRAYS.nums;
        if (!st.tile.split)
          pieces += tileSvg(txt(st.tile.front), t.x + 60, t.y + tileY(), {
            id: st.tile.live ? 'tile' : '',
            cls: st.tile.live ? 'is-live' : '',
          });
        else pieces += tileSvg(txt(splitOf(st.tile.front).a), t.x + 30, t.y + tileY());
      }
      if (st.ten) {
        const at = st.ten.at ?? [TRAYS.nums.x + 140, TRAYS.nums.y + tileY()];
        if (st.ten.at !== 'merged')
          pieces += pieceSvg('ten', 'pow', `×${powText(st.ten.k)}`, at[0], at[1], { live: st.ten.live, cls: 'is-ten' });
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, /dfrac/.test(st.formula) ? 44 : 34, 'aq-formula');
    };

    /** Lay a case on the counter: its two labels, each split in a number piece and a power piece. */
    const lay = (c, { live = true, inTrays = false } = {}) => {
      st.c = c;
      st.tile = null;
      st.ten = null;
      st.slate = { front: null, exp: null, back: '', ok: false };
      const L = LABELS[c.op === '÷' ? 'quot' : 'prod'];
      st.pieces = {
        a: { kind: 'num', v: c.a, home: [L[0][0], L[0][1]], tray: null },
        m: { kind: 'pow', v: c.m, home: [L[0][0] + 80, L[0][1]], tray: null },
        b: { kind: 'num', v: c.b, home: [L[1][0], L[1][1]], tray: null },
        n: { kind: 'pow', v: c.n, home: [L[1][0] + 80, L[1][1]], tray: null },
      };
      if (inTrays)
        for (const [id, p] of Object.entries(st.pieces)) {
          p.tray = p.kind === 'num' ? 'nums' : 'pows';
          p.seat = traySeat(p.tray, ['a', 'm'].includes(id) ? 0 : 1, c.op === '÷');
        }
      st.live = live && !inTrays;
      st.formula = c.op === '×' ? `$(${c.aT}) \\times (${c.bT})$` : `$\\dfrac{${c.aT}}{${c.bT}}$`;
      paint();
    };
    const allIn = () => Object.values(st.pieces).every((p) => p.tray);
    let onAllIn = null;

    // ── the carry: a label's piece into its tray; the « × 10 » of a split into the powers tray ──
    carry(ctx, sc, {
      radius: 150,
      piece: (id) => {
        if (id === 'ten') {
          if (!st.ten?.live) return null;
          const at = st.ten.at ?? [TRAYS.nums.x + 140, TRAYS.nums.y + tileY()];
          return { at, svg: (x, y) => pieceSvg('', 'pow', `×${powText(st.ten.k)}`, x, y, { cls: 'is-ten' }) };
        }
        const p = st.pieces[id];
        if (!p || p.tray || !st.live) return null;
        return { at: p.home, svg: (x, y) => pieceSvg('', p.kind, pieceText(p.kind, p.v), x, y) };
      },
      targets: () => ['nums', 'pows'].map((t) => ({ t, c: [TRAYS[t].x + 75, TRAYS[t].y + 40] })),
      drop: (id, slot) => dropOn(id, slot.t),
      click: (id) => {
        // a click carries it to the tray of its kind — the same gesture for a replay (kit2d/resume.js)
        if (id === 'ten') dropOn(id, 'pows');
        else if (st.pieces[id]) dropOn(id, st.pieces[id].kind === 'num' ? 'nums' : 'pows');
      },
    });
    function dropOn(id, t) {
      ctx.touch?.();
      clearVerdict(ctx);
      if (id === 'ten') {
        if (t !== 'pows') {
          ctx.sfx.bad();
          ctx.say(T.tenNo, 'bad');
          return false;
        }
        st.ten.at = 'merged';
        st.ten.live = false;
        ctx.sfx.good();
        paint();
        st.onTen?.();
        return true;
      }
      const p = st.pieces[id];
      if (!p || p.tray) return false;
      const want = p.kind === 'num' ? 'nums' : 'pows';
      if (t !== want) {
        ctx.sfx.bad();
        ctx.say(p.kind === 'pow' ? T.trayPow(`$10^{${p.v}}$`) : T.trayNum(`$${tx(dec(p.v))}$`), 'bad');
        return false;
      }
      const i = ['a', 'm'].includes(id) ? 0 : 1;
      p.tray = t;
      p.seat = traySeat(t, i, frac());
      ctx.sfx.tap();
      paint();
      if (allIn()) {
        st.live = false;
        paint();
        onAllIn?.();
      }
      return true;
    }
    tap(ctx, sc, 'split', () => {
      if (!st.tile?.live) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onSplit?.();
    });

    /** The slate takes a writing; Mme Delaunay multiplies back. */
    const slateTakes = (front, exp, back, ok) => {
      st.slate = { front, exp, back, ok };
      paint();
    };
    /**
     * A tile that does not fit the slot's one box: it bounces, he taps it (it splits), carries the « × 10 », then the
     * slate takes the scientific writing → then(). `talkNo` says why it bounced (HIS tile).
     */
    const splitBeat = (front, exp, then) => {
      st.tile = { front, split: false, live: true };
      paint();
      ctx.sfx.bump();
      ctx.say(underOne(front) ? T.bounceZero(`$${tx(front)}$`) : T.bounceTwo(`$${tx(front)}$`), 'bad');
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.splitQ, T.splitHow);
        st.onSplit = () => {
          const { a, k } = splitOf(front);
          st.tile.split = true;
          st.tile.live = false;
          st.ten = { k, at: null, live: true };
          ctx.sfx.tap();
          paint();
          showGesture(ctx, sh, T.tenQ, T.tenHow);
          st.onTen = () => {
            st.formula = `$${sciTex(front, exp)}$ $= ${sciTex(a, exp + k)}$`;
            slateTakes(a, exp + k, '', true);
            then(a, exp + k);
          };
        };
      }, 200);
    };

    /**
     * ONE CASE of the free play: the four pieces into the trays, the two results typed, the slate; `then()` at the end.
     */
    const oneCase = (c, intro, then, { inTrays = false } = {}) => {
      lay(c, { inTrays });
      const R = resultOf(c);
      const typedTwo = () => {
        const op = c.op === '×';
        askTwo(
          ctx,
          sh,
          {
            q: op ? T.twoQ : T.twoQuotQ,
            small: T.twoSmall,
            id: `cu-${c.id}`,
            labels: ['les nombres', 'l’exposant de 10'],
            before: op
              ? [`$${tx(dec(c.a))} \\times ${tx(dec(c.b))} =$`, `$10^{${c.m}} \\times 10^{${c.n}} = 10$`]
              : [`$${tx(dec(c.a))} \\div ${tx(dec(c.b))} =$`, `$10^{${c.m}} \\div 10^{${c.n}} = 10$`],
            judge: (va, vb) => {
              if (!Number.isInteger(vb)) return { say: 'Un exposant est un nombre entier.' };
              const sayFront = !same(va, R.front);
              const sayExp = vb !== R.exp;
              if (sayFront) {
                const plus = same(va, norm2(dec(c.a), dec(c.b)));
                return {
                  say: plus ? T.frontPlus(tx(va)) : T.frontNo(tx(va), tx(dec(c.a)), tx(dec(c.b)), op),
                  family: plus ? 'devant-plus' : undefined,
                };
              }
              if (sayExp) {
                if (op && vb === c.m * c.n) return { say: T.expTimes(vb, c.m, c.n), family: 'exposants-fois' };
                if (!op && vb === c.m + c.n) return { say: T.expQuotPlus(vb, c.n), family: 'signe-quotient' };
                return { say: op ? T.expNo(vb, c.m, c.n) : T.expQuotNo(vb), family: op ? undefined : 'signe-quotient' };
              }
              return true;
            },
          },
          () => {
            st.formula = `${st.formula} $= ${sciTex(R.front, R.exp)}$`;
            paint();
            if (isFront(R.front)) {
              slateTakes(R.front, R.exp, '', true);
              ctx.say(c.ok, 'good');
              ctx.afterVoice(then, 800);
            } else
              splitBeat(R.front, R.exp, () => {
                ctx.say(c.ok, 'good');
                ctx.afterVoice(then, 800);
              });
          },
        );
      };
      ctx.say(intro);
      if (inTrays) {
        ctx.afterVoice(typedTwo, 300);
        return;
      }
      showGesture(ctx, sh, T.sortQ, T.sortHow);
      onAllIn = () => {
        onAllIn = null;
        typedTwo();
      };
    };
    /** a + b (the fronts added: a family of its own). */
    const norm2 = (x, y) => {
      const m = Math.min(x.p, y.p);
      return { i: x.i * 10 ** (x.p - m) + y.i * 10 ** (y.p - m), p: m };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCount, done: k > 0 },
          { text: T.goalShare, done: k > 1 },
        ],
        ctx.place.name,
      );
    const run = (list, k, done) => {
      if (k >= list.length) {
        done();
        return;
      }
      oneCase(list[k], list[k].say, () => run(list, k + 1, done));
    };

    // ── VIVRE ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        run(S.prod, 0, () => {
          goals(1);
          next();
        });
      }, 300);
    };
    const live2 = (next) => {
      ctx.say(T.share);
      ctx.afterVoice(
        () =>
          run(S.quot, 0, () => {
            goals(2);
            next();
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'cu-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'cu-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: the writing of the result typed; the slate unfolds HIS writing; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const R = resultOf(c);
        lay(c, { inTrays: true });
        st.formula = c.op === '×' ? `$(${c.aT}) \\times (${c.bT})$` : `$\\dfrac{${c.aT}}{${c.bT}}$`;
        paint();
        ctx.say(c.say);
        ctx.afterVoice(
          () =>
            askEstimate(ctx, sh, { q: c.estimateQ, choices: c.estimate, id: `cu-est-${k}` }, () =>
              askSci(
                ctx,
                sh,
                {
                  q: T.predictQ,
                  small: T.predictSmall,
                  id: `cu-pred-${k}`,
                  key: KEY,
                  form: 'predict',
                  ev: [KEY, R.sci.n],
                  judge: (a, n) => {
                    const his = valueOf(a, n);
                    slateTakes(a, n, `= ${txt(his)}`, same(his, R.value) && isFront(a));
                    if (same(his, R.value) && isFront(a)) {
                      ctx.later(() => ctx.afterVoice(next, 900), 600);
                      return true;
                    }
                    ctx.later(
                      () =>
                        ctx.afterVoice(() => {
                          k += 1;
                          deal();
                        }, 1400),
                      900,
                    );
                    if (same(his, R.value))
                      return { say: T.predNotSci(`$${sciTex(a, n)}$`), next: true, family: 'pas-fini' };
                    return { say: T.predNo(`$${sciTex(a, n)}$`, `$${tx(his)}$`), next: true, family: 'exposants-fois' };
                  },
                },
                () => ctx.say(T.predOk, 'good'),
              ),
            ),
          300,
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the missing label ──
    const reverse = (next) => {
      const c = S.reverse;
      st.pieces = {};
      st.c = null;
      st.tile = null;
      st.ten = null;
      st.formula = `$\\square \\times (${c.bT}) = ${c.totalT}$`;
      slateTakes(null, null, '', false);
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askSci(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'cu-rev',
              unit: 'L',
              key: KEY,
              form: 'reverse',
              ev: [KEY, c.n],
              judge: (a, n) => {
                const back = mul(valueOf(a, n), valueOf(dec(c.b), c.bn));
                slateTakes(
                  a,
                  n,
                  `× ${txt(valueOf(dec(c.b), c.bn))} = ${txt(back)}`,
                  same(back, dec(c.total)) && isFront(a),
                );
                if (same(back, dec(c.total)) && isFront(a)) return true;
                if (same(back, dec(c.total))) return { say: T.predNotSci(`$${sciTex(a, n)}$`), family: 'pas-fini' };
                return { say: T.reverseNo(`$${sciTex(a, n)}$`, `$${tx(back)}$`), family: 'signe-quotient' };
              },
            },
            () => {
              st.formula = `$${c.aT} \\times (${c.bT}) = ${c.totalT}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — negative exponents in a quotient ──
    const trap = (next) => {
      oneCase(S.trap, T.trap, next, { inTrays: true });
    };

    // ── VARIER: Enzo's slate ──
    const enzo = (next) => {
      st.enzo = true;
      const c = S.enzo;
      lay(c, { inTrays: true });
      const R = resultOf(c);
      st.formula = `$(${c.aT}) \\times (${c.bT}) = ${sciTex(R.front, R.exp)}$`;
      st.slate = {
        front: null,
        exp: null,
        back: `Enzo : ${txt(R.front)} × ${powText(R.exp)}<tspan dy="12">, terminé.</tspan>`,
        ok: false,
      };
      st.tile = { front: R.front, split: false, live: false };
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 'cu-enzo', list: S.enzoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.enzoOk, 'good');
            ctx.afterVoice(
              () =>
                splitBeat(R.front, R.exp, () => {
                  ctx.say(T.enzoFixed, 'good');
                  ctx.afterVoice(next, 900);
                }),
              400,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.enzo = false;
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, enzo, ecrire]).start();
  },
};
