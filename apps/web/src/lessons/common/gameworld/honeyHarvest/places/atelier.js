/**
 * « La récolte du rucher » — place 1, « L’atelier » (P1: decompose by trying 2, 3, 5, 7… in order). The club's packing
 * table: the shelf of SEPARATORS (2, 3, 5, 7, 11, 13) on the left, the LOT in the middle, the rail of labels at the top.
 * VIVRE: he carries a separator onto the lot (a click does the same) — the pots fall in equal parts and one part is the
 * new lot, or the pots left over blink beside the parts and stay till his next separator; 60 in any order, then 84 in
 * the order of the shelf (a bigger one while a smaller one works is told by HIS number: « Pas encore le 3 »). DIRE (no 4
 * on the shelf; when it is over), PRÉVOIR (the first separator that works for 91, typed, then the shelf plays its tries;
 * a new lot after a miss), VARIER (495 in cartons; Inès's labels ranged under the same ones in order; Sacha's 60 =
 * 4 × 15), ÉCRIRE (a brevet copy), the window. The words « facteur premier » and « décomposition » are born in that
 * window: here it is « séparateur » and « étiquette ».
 */
import {
  LOT_CATCH,
  SHELF,
  isPrime,
  labelSvg,
  lotSvg,
  LOT_LEFT,
  reserveSvg,
  productTex,
  railSvg,
  separatorSvg,
  shelfAt,
  texN,
  houseSvg,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

const SEP = { w: 140, h: 60 };
/** Inès's beat: the labels of 60 in order, the slots under them, hers. */
const inesX = (i) => 360 + i * 110;
const INES_Y = { sorted: 210, slot: 300, hers: 440 };
/** How long one try of the shelf is shown when the shelf plays alone. */
const STEP = 900;
/** How long a sharing that works stays on the table before its other parts go to the reserve. */
const SHARE_MS = 1800;
/** How long the lot is whole again between a try that left pots over and the next separator. */
const BACK_MS = 600;

export default {
  enter(ctx) {
    const T = ctx.story.talk.atelier;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: houseSvg() });
    const { sh } = sc;
    const st = {
      n0: null, // the lot he started from
      n: null, // the lot on the table now
      labels: [], // the sharings done, in HIS order
      aside: [], // { p, k }: the parts each sharing set aside — where the other pots went (the reserve)
      split: null, // { p }: the pots falling in p parts
      pick: false, // the part that becomes the new lot is lit
      mode: null, // 'free' | 'order' | 'ines' | null (the shelf does not answer)
      busy: false,
      formula: '',
      sorted: [], // Inès's beat: the labels of 60 in order (whatever order he shared them in)
      hers: [], // Inès's labels: { v, slot }
      extra: '', // a person who comes for a beat (Inès, Sacha)
      onDone: null,
    };
    // what the walk reads (apps/web/e2e/honey-harvest.mjs)
    sh.view.hhState = () => ({
      n: st.n,
      labels: [...st.labels],
      aside: st.aside.map((a) => `${a.p - 1}x${a.k}`),
      mode: st.mode,
      busy: st.busy,
      split: st.split ? st.split.p : null,
      hers: st.hers.map((h) => h.slot),
    });

    const formulaOf = () =>
      st.labels.length ? `$${texN(st.n0)} = ${productTex(st.labels)}${st.n > 1 ? ` \\times ${texN(st.n)}` : ''}$` : '';
    const paint = () => {
      const live = st.mode === 'free' || st.mode === 'order';
      let things = SHELF.map((p, i) => {
        const [x, y] = shelfAt(i);
        return `<rect class="hh-slot" x="${x - 4}" y="${y - 4}" width="${SEP.w + 8}" height="${SEP.h + 8}" rx="11"/>`;
      }).join('');
      if (st.n !== null) things += lotSvg(st.n, st.split, { pick: st.pick, box: LOT_LEFT }) + reserveSvg(st.aside);
      if (st.mode !== 'ines') things += railSvg(st.labels);
      if (st.mode === 'ines') {
        things += `<text class="hh-caption" x="${inesX(0) - 50}" y="${INES_Y.sorted + 6}" text-anchor="end">${T.inesSmall}</text><text class="hh-caption" x="${inesX(0) - 50}" y="${INES_Y.hers + 6}" text-anchor="end">Inès</text>`;
        things += st.sorted.map((v, i) => labelSvg(inesX(i), INES_Y.sorted, String(v))).join('');
        things += st.sorted
          .map((_, i) =>
            st.hers.some((h) => h.slot === i)
              ? ''
              : `<rect class="hh-place" x="${inesX(i) - 30}" y="${INES_Y.slot - 30}" width="60" height="60" rx="12"/>`,
          )
          .join('');
      }
      things += who('Mme Castel', 236, 704) + zeroSvg(330, 706, 0.82);
      if (st.extra) things += who(st.extra, 430, 704);
      sc.set('things', things);
      let pieces = SHELF.map((p, i) => {
        const [x, y] = shelfAt(i);
        return separatorSvg(x, y, p, { ...SEP, piece: live ? `sep-${p}` : '', cls: live ? '' : 'is-off' });
      }).join('');
      if (st.mode === 'ines')
        pieces += st.hers
          .map((h, i) =>
            h.slot === null
              ? labelSvg(inesX(i), INES_Y.hers, String(h.v), { piece: `ines-${i}` })
              : labelSvg(inesX(h.slot), INES_Y.slot, String(h.v), { cls: 'is-set' }),
          )
          .join('');
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'hh-formula');
      sc.plate('rule', T.rule, 97, 112, 'hh-rule');
    };

    // ── a separator on the lot: equal parts, or the pots left over ──
    const share = (p) => {
      if (st.busy || st.n === null || st.n <= 1 || !(st.mode === 'free' || st.mode === 'order')) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      if (st.mode === 'order') {
        if (SHELF.some((x) => x < p && st.n % x === 0)) {
          ctx.sfx.bad();
          ctx.say(T.order(p), 'bad');
          ctx.learn.miss('ordre', {});
          return true;
        }
      }
      // a try that left pots over is still on the table: its pots come back together first, in front of him
      if (st.split) {
        st.busy = true;
        st.split = null;
        paint();
        ctx.sfx.tap?.();
        ctx.later(() => cut(p), BACK_MS);
      } else cut(p);
      return true;
    };
    const cut = (p) => {
      st.split = { p };
      if (st.n % p) {
        // what he did STAYS: the parts and the pots left over wait for his next separator (founder, 2026-12-11)
        st.pick = false;
        st.busy = false;
        paint();
        ctx.sfx.bad();
        ctx.say(T.left(st.n % p, p), 'bad');
        return;
      }
      st.busy = true;
      const k = st.n / p;
      st.pick = true;
      paint();
      ctx.sfx.good();
      ctx.say(T.works(p, k), 'good');
      ctx.later(() => {
        st.labels.push(p);
        st.aside.push({ p, k });
        st.n = k;
        st.split = null;
        st.pick = false;
        st.busy = false;
        st.formula = formulaOf();
        paint();
        if (k === 1) st.onDone?.();
      }, SHARE_MS);
    };
    /** Inès's label i laid in the slot under the sorted label `slot`. */
    const lay = (i, slot) => {
      const h = st.hers[i];
      if (!h || h.slot !== null) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      if (st.sorted[slot] !== h.v || st.hers.some((x) => x.slot === slot)) {
        ctx.sfx.bad();
        ctx.say(T.inesNo, 'bad');
        return false;
      }
      h.slot = slot;
      ctx.sfx.tap?.();
      paint();
      if (st.hers.every((x) => x.slot !== null)) st.onDone?.();
      return true;
    };
    carry(ctx, sc, {
      radius: LOT_CATCH.r,
      piece: (id) => {
        const [kind, v] = id.split('-');
        if (kind === 'sep' && (st.mode === 'free' || st.mode === 'order') && !st.busy) {
          const p = Number(v);
          const [x, y] = shelfAt(SHELF.indexOf(p));
          return {
            at: [x + SEP.w / 2, y + SEP.h / 2],
            svg: (cx, cy) => separatorSvg(cx - SEP.w / 2, cy - SEP.h / 2, p, { ...SEP, cls: 'is-lifted' }),
          };
        }
        if (kind === 'ines' && st.mode === 'ines' && st.hers[Number(v)]?.slot === null) {
          const i = Number(v);
          return {
            at: [inesX(i), INES_Y.hers],
            svg: (cx, cy) => labelSvg(cx, cy, String(st.hers[i].v), { cls: 'is-lifted' }),
          };
        }
        return null;
      },
      targets: (id) =>
        id.startsWith('sep')
          ? LOT_CATCH.at.map((c) => ({ c }))
          : st.sorted.map((_, i) => ({ c: [inesX(i), INES_Y.slot], slot: i })),
      drop: (id, slot) => (id.startsWith('sep') ? share(Number(id.slice(4))) : lay(Number(id.slice(5)), slot.slot)),
      click: (id) => {
        if (id.startsWith('sep')) share(Number(id.slice(4)));
        else {
          const i = Number(id.slice(5));
          const slot = st.sorted.findIndex((v, k) => v === st.hers[i].v && !st.hers.some((x) => x.slot === k));
          lay(i, slot);
        }
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalShare, done: k > 0 },
          { text: T.goalOrder, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** A new lot on the table, shared by his hand in `mode`; `done` once a single pot is left per part. */
    const lot = (k, mode, done) => {
      st.n0 = k;
      st.n = k;
      st.labels = [];
      st.aside = [];
      st.split = null;
      st.pick = false;
      st.formula = `$${texN(k)}$`;
      st.mode = mode;
      st.onDone = () => {
        st.onDone = null;
        st.mode = null;
        sh.setDock();
        paint();
        done();
      };
      paint();
      showGesture(ctx, sh, T.shareQ(k), T.shareHow);
    };

    // ── VIVRE: 60 pots in any order; then 84 in the order of the shelf ──
    const live = (next) => {
      sh.goals(null);
      st.n = S.lots.free;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        lot(S.lots.free, 'free', () => {
          goals(1);
          ctx.say(T.one, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 300);
    };
    const ordered = (next) => {
      st.n = S.lots.order;
      st.labels = [];
      st.aside = [];
      st.formula = '';
      paint();
      ctx.say(T.castel);
      ctx.afterVoice(
        () =>
          lot(S.lots.order, 'order', () => {
            goals(2);
            ctx.say(T.ordered, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── DIRE: why no 4 on the shelf; when it is over ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'at-dire1', list: S.why4, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          askChoice(ctx, sh, { q: T.dire2Q, id: 'at-dire2', list: S.when, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the first separator that works, typed; then the shelf plays its tries ──
    /** The shelf tries 2, 3, 5… on the lot by itself, up to the first that works → its length in ms. */
    const play = (k) => {
      const tries = SHELF.slice(0, SHELF.findIndex((p) => k % p === 0) + 1);
      tries.forEach((p, i) =>
        ctx.later(() => {
          st.split = { p };
          st.pick = k % p === 0;
          paint();
          if (k % p) ctx.sfx.tap?.();
          else ctx.sfx.good();
        }, i * STEP),
      );
      return tries.length * STEP;
    };
    const predict = (next) => {
      let k = 0;
      const lotNow = () => S.predict[k % S.predict.length];
      /** The lot k on the table, whole: nothing of the lot before. */
      const bring = () => {
        const c = lotNow();
        st.n0 = c;
        st.n = c;
        st.labels = [];
        st.aside = [];
        st.split = null;
        st.pick = false;
        st.formula = `$${texN(c)}$`;
        paint();
      };
      const deal = () => {
        const c = lotNow();
        const right = SHELF.find((p) => c % p === 0);
        bring();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `at-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const ms = play(c);
              if (v === right) {
                ctx.later(() => ctx.afterVoice(next, 600), ms + 400);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 900),
                ms + 400,
              );
              if (!SHELF.includes(v))
                return { say: T.predShelf(v), next: true, family: isPrime(v) ? undefined : 'compose' };
              if (c % v === 0) return { say: T.predLate(v), next: true, family: 'ordre' };
              return { say: T.predNot(v, c), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      bring();
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: 495 in cartons, in the order of the shelf ──
    const big = (next) => {
      st.split = null;
      st.pick = false;
      st.n = S.lots.big;
      st.labels = [];
      st.aside = [];
      st.formula = '';
      paint();
      ctx.say(T.big);
      ctx.afterVoice(
        () =>
          lot(S.lots.big, 'order', () => {
            ctx.say(T.bigOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── VARIER: Inès began with 5 — her labels ranged under the same ones, in order ──
    const ines = (next) => {
      st.n = null;
      st.sorted = [...S.ines].sort((a, b) => a - b);
      st.hers = S.ines.map((v) => ({ v, slot: null }));
      st.mode = 'ines';
      st.extra = 'Inès';
      st.formula = `$60 = ${productTex(S.ines)}$`;
      paint();
      ctx.say(T.ines);
      st.onDone = () => {
        st.onDone = null;
        st.formula = `$60 = ${productTex(st.sorted)}$`;
        paint();
        sh.setDock();
        ctx.say(T.inesOk, 'good');
        ctx.afterVoice(next, 800);
      };
      // his hand may be quicker than the voice: the question is shown only while a label is still to range
      ctx.afterVoice(() => st.hers.some((h) => h.slot === null) && showGesture(ctx, sh, T.inesQ, T.inesHow), 300);
    };

    // ── VARIER: Sacha's « 60 = 4 × 15 » ──
    const sacha = (next) => {
      st.mode = null;
      st.extra = 'Sacha';
      st.n = 60;
      st.labels = [];
      st.aside = [];
      st.split = null;
      st.formula = '$60 = 4 \\times 15$';
      paint();
      ctx.say(T.sacha);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.sachaQ, id: 'at-sacha', list: S.sacha, key: KEY, form: 'decide' }, () => {
          ctx.say(T.sachaOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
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
    beats([live, ordered, dire, predict, big, ines, sacha, ecrire]).start();
  },
};
