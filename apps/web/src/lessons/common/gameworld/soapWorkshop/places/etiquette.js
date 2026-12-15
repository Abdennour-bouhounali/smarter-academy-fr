/**
 * « La savonnerie » — place 1, « L’étiquette » (P1 the lengths × k, a beat: the ribbon; P2 the areas × k²).
 * The packing table from above (40 px a cm): the roll of small labels (4,4 × 2,4 cm) and the cut pieces on the left,
 * the gabarit of the enlarged label printed on the right, pinned at its corner G (the centre of the homothety).
 * VIVRE: the gabarit × 2 covered by four labels carried from the roll, the ribbon laid around both (× 2); the gabarit
 * × 1,5 covered by a whole label, two halves and a quarter cut with the cutter, then its area TYPED — HIS paper laid on
 * it; the lid's triangle × 2 covered by four triangles, one upside down. DIRE, PRÉVOIR (an area and a ratio dealt, HIS
 * paper rolled over the gabarit, a new case after a miss), VARIER (the ratio found back from 66 cm²; the label only
 * stretched in length; Arthur's × 1,5), ÉCRIRE, the window. Every area is the one of the drawn pieces (`field.js`).
 */
import {
  BIG_SLOTS,
  ET,
  LABEL,
  LID,
  MID_SLOTS,
  PIECES,
  TRAY,
  areaOf,
  centreOf,
  epx,
  etiquetteDecor,
  gabaritSvg,
  lidSlots,
  paperSvg,
  rectPts,
  ribbonRoll,
  ribbonSvg,
  round,
  texN,
  triSvg,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, same, scene, showGesture, tap } from './common';

const S40 = ET.s;
/** A label's area, measured on its drawn rectangle. */
const LABEL_AREA = areaOf(rectPts(0, 0, LABEL.a, LABEL.b));

export default {
  enter(ctx) {
    const T = ctx.story.talk.etiquette;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: etiquetteDecor() });
    const { sh } = sc;
    const st = {
      view: 'big',
      gabarit: [LABEL.a * S.k1, LABEL.b * S.k1], // cm
      gabTone: '',
      laid: [], // [{ x, y, w, h, word }] cm from G: the papers laid on the gabarit
      tray: ['roll'], // the pieces that wait on the table
      small: [LABEL.a, LABEL.b], // the small label shown on the table (cm), or null
      lid: false,
      lidLaid: [], // [{ kind, pts }]
      his: null, // HIS paper: { w, h } cm from G, or { copies } on the gabarit
      ribbon: null, // [small length, big length]
      roll: false, // the ribbon's roll answers his hand
      who: ['Mme Perrin', 880],
      formula: '',
      stretch: null,
    };
    // what the walk reads (apps/web/e2e/soap-workshop.mjs)
    sh.view.svState = () => ({
      view: st.view,
      laid: st.laid.length,
      kinds: st.laid.map((p) => p.kind ?? 'label'),
      lid: st.lidLaid.length,
      tray: [...st.tray],
      roll: st.roll,
      ribbon: st.ribbon,
      his: st.his,
    });

    const trayAt = (id) => TRAY[id === 'roll' ? 'entiere' : id] ?? TRAY.entiere;
    /** A piece of the tray: its size (px) and how it is drawn centred at (x, y). */
    const pieceOf = (id) => {
      if (id === 'haut' || id === 'bas') {
        const pts = id === 'haut' ? LID : LID.map(([x, y]) => [round(x), round(2.6 - y)]);
        const at = id === 'haut' ? [70, 140] : [210, 140];
        const c = centreOf(pts.map(([x, y]) => [at[0] + S40 * x, at[1] + S40 * y]));
        return {
          at: c,
          draw: (x, y, extra = {}) => triSvg(pts, { at: [at[0] + x - c[0], at[1] + y - c[1]], ...extra }),
        };
      }
      const p = id === 'roll' ? { w: LABEL.a, h: LABEL.b, word: '' } : PIECES[id];
      const [tx, ty] = trayAt(id);
      const [w, h] = [S40 * p.w, S40 * p.h];
      return {
        at: [tx + w / 2, ty + h / 2],
        draw: (x, y, extra = {}) => paperSvg(x - w / 2, y - h / 2, w, h, { word: p.word, ...extra }),
      };
    };

    const paint = () => {
      let things = '';
      let pieces = '';
      let front = '';
      if (st.lid) {
        const big = LID.map(([x, y]) => [x * 2, y * 2]);
        things += `<path d="M${big.map((p) => epx(p).join(' ')).join('L')}z" class="sv-gabarit ${st.gabTone}"/>`;
        for (const t of st.lidLaid) things += triSvg(t.pts, { cls: 'is-laid' });
      } else if (st.gabarit) things += gabaritSvg(...st.gabarit, { tone: st.gabTone });
      for (const p of st.laid) {
        const [x, y] = epx([p.x, p.y]);
        things += paperSvg(x, y, S40 * p.w, S40 * p.h, { cls: 'is-laid', word: p.word ?? '' });
      }
      if (st.stretch) {
        const [x, y] = epx([0, 0]);
        things += paperSvg(x, y, S40 * st.stretch[0], S40 * st.stretch[1], { cls: 'is-stretched' });
      }
      if (st.his) {
        const [x, y] = epx([0, 0]);
        if (st.his.copies)
          for (const p of st.his.copies) {
            const [px, py] = epx([p.x, p.y]);
            front += paperSvg(px, py, S40 * p.w, S40 * p.h, { cls: 'is-his' });
          }
        else front += paperSvg(x, y, S40 * st.his.w, S40 * st.his.h, { cls: 'is-his' });
      }
      if (st.small) {
        const [tx, ty] = TRAY.entiere;
        things += paperSvg(tx, ty + 236, S40 * st.small[0], S40 * st.small[1], { cls: 'is-model' });
        things += `<text class="sv-caption sv-caption--small" x="${tx}" y="${ty + 230}">${st.smallWord ?? `${txtN(LABEL_AREA)} cm²`}</text>`;
      }
      for (const id of st.tray) pieces += pieceOf(id).draw(...pieceOf(id).at, { id });
      if (st.ribbon) {
        const [tx, ty] = TRAY.entiere;
        front += ribbonSvg(tx, ty + 236, S40 * LABEL.a, S40 * LABEL.b, txtN(st.ribbon[0]));
        const [gx, gy] = epx([0, 0]);
        front += ribbonSvg(gx, gy, S40 * st.gabarit[0], S40 * st.gabarit[1], txtN(st.ribbon[1]));
      }
      if (st.view === 'big' || st.view === 'ribbon') things += ribbonRoll(290, 405, st.roll);
      const [name, px] = st.who;
      things += who(name, px, 704, 0.72) + zeroSvg(770, 704, 0.85);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.set('front', front);
      sc.plate('formula', st.formula, 480, 26, 'sv-formula');
    };

    // ── the carry: a label, a cut piece, a triangle onto its place on the gabarit ──
    let slots = () => [];
    let onDrop = () => false;
    carry(ctx, sc, {
      piece: (id) => {
        if (!st.tray.includes(id)) return null;
        const p = pieceOf(id);
        return { at: p.at, svg: (x, y) => p.draw(x, y) };
      },
      copy: () => true,
      targets: () => slots(),
      drop: (id, slot) => onDrop(id, slot),
      miss: () => clearVerdict(ctx),
      radius: 120,
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBig, done: k > 0 },
          { text: T.goalMid, done: k > 1 },
          { text: T.goalLid, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the gabarit × 2 covered by four labels from the roll; the ribbon ──
    const big = (next) => {
      const free = () => BIG_SLOTS.filter((s) => !st.laid.some((p) => same(p.x, s.x) && same(p.y, s.y)));
      slots = () => free().map((s) => ({ ...s, c: epx([s.x + LABEL.a / 2, s.y + LABEL.b / 2]) }));
      onDrop = (id, s) => {
        st.laid.push({ x: s.x, y: s.y, w: LABEL.a, h: LABEL.b });
        ctx.sfx.tap?.();
        st.formula = `$${st.laid.length} \\text{ étiquette${st.laid.length > 1 ? 's' : ''}}$`;
        paint();
        if (st.laid.length === BIG_SLOTS.length) done1();
        return true;
      };
      const done1 = () => {
        st.tray = [];
        slots = () => [];
        st.formula = `$4 \\times ${texN(LABEL_AREA)} = ${texN(areaOf(rectPts(0, 0, ...st.gabarit)))} \\text{ cm}^2$`;
        paint();
        ctx.sfx.good();
        ctx.learn.ok(KEY, 'calc');
        ctx.say(T.bigDone, 'good');
        ctx.afterVoice(() => {
          st.view = 'ribbon';
          st.roll = true;
          paint();
          showGesture(ctx, sh, T.ribbonQ, T.ribbonHow);
        }, 400);
      };
      st.onRibbon = () => {
        st.roll = false;
        const per = (w, h) => round(2 * (w + h), 6);
        st.ribbon = [per(LABEL.a, LABEL.b), per(...st.gabarit)];
        st.formula = `$\\text{ruban} \\times ${texN(st.ribbon[1] / st.ribbon[0])} \\qquad \\text{papier} \\times 4$`;
        ctx.sfx.whoosh?.();
        paint();
        ctx.say(T.ribbonDone, 'good');
        ctx.afterVoice(() => {
          goals(1);
          next();
        }, 600);
      };
      st.formula = `$4{,}4 \\text{ cm} \\times 2{,}4 \\text{ cm} = ${texN(LABEL_AREA)} \\text{ cm}^2$`;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        // (a quick hand may have covered the gabarit already: nothing is asked again)
        if (st.laid.length >= BIG_SLOTS.length) return;
        ctx.say(T.big);
        showGesture(ctx, sh, T.bigQ, T.bigHow);
      }, 300);
    };
    tap(
      ctx,
      sc,
      'ribbon',
      () => st.onRibbon?.(),
      () => st.roll,
    );

    // ── VIVRE 2: the gabarit × 1,5 covered by a label and its cut pieces; the area typed ──
    const mid = (next) => {
      st.view = 'mid';
      st.ribbon = null;
      st.laid = [];
      st.gabarit = [round(LABEL.a * S.k2), round(LABEL.b * S.k2)];
      st.small = null;
      st.tray = Object.keys(PIECES);
      st.formula = `$\\text{gabarit} : ${texN(st.gabarit[0])} \\text{ cm} \\times ${texN(st.gabarit[1])} \\text{ cm}$`;
      paint();
      sh.setDock(); // the big step's card must not stay while the voice speaks
      ctx.say(T.mid);
      const free = () => MID_SLOTS.filter((s) => !st.laid.some((p) => p.kind === s.kind));
      slots = () => free().map((s) => ({ ...s, c: epx([s.x + PIECES[s.kind].w / 2, s.y + PIECES[s.kind].h / 2]) }));
      onDrop = (id, s) => {
        if (s.kind !== id) {
          ctx.sfx.bad();
          ctx.say(T.pieceNo, 'bad');
          return false;
        }
        clearVerdict(ctx);
        st.laid.push({ x: s.x, y: s.y, w: PIECES[id].w, h: PIECES[id].h, word: PIECES[id].word, kind: id });
        st.tray = st.tray.filter((t) => t !== id);
        ctx.sfx.tap?.();
        paint();
        if (st.laid.length === MID_SLOTS.length) ctx.later(covered, 300);
        return true;
      };
      const covered = () => {
        slots = () => [];
        const right = areaOf(rectPts(0, 0, ...st.gabarit));
        ctx.say(T.midCovered, 'good');
        ctx.afterVoice(
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.midAreaQ,
                small: T.areaSmall,
                id: 'et-mid',
                unit: 'cm²',
                key: KEY,
                form: 'calc',
                ev: [KEY, right],
                judge: (v) => {
                  if (same(v, right)) {
                    st.his = null;
                    paint();
                    return true;
                  }
                  const copies = v / LABEL_AREA;
                  if (same(copies, 1.5)) {
                    st.his = { copies: MID_SLOTS.slice(0, 2).map((s) => ({ x: s.x, y: s.y, ...PIECES[s.kind] })) };
                    paint();
                    return { say: T.midShort(v, '1,5'), family: 'aire-k' };
                  }
                  st.his = { w: Math.min(Math.max(v, 0) / st.gabarit[1], 13), h: st.gabarit[1] };
                  paint();
                  return { say: v > right ? T.midOver(v) : T.midLess(v) };
                },
              },
              () => {
                st.formula = `$1 + \\tfrac{1}{2} + \\tfrac{1}{2} + \\tfrac{1}{4} = 2{,}25 \\text{ étiquettes}$`;
                paint();
                ctx.say(T.midOk, 'good');
                ctx.afterVoice(() => {
                  st.small = [LABEL.a, LABEL.b];
                  st.ribbon = [round(2 * (LABEL.a + LABEL.b), 6), round(2 * (st.gabarit[0] + st.gabarit[1]), 6)];
                  st.formula = `$\\text{ruban} \\times ${texN(st.ribbon[1] / st.ribbon[0])} \\qquad \\text{papier} \\times ${texN(right / LABEL_AREA)}$`;
                  paint();
                  ctx.say(T.midRibbon);
                  ctx.afterVoice(() => {
                    goals(2);
                    next();
                  }, 700);
                }, 500);
              },
            ),
          300,
        );
      };
      ctx.afterVoice(() => st.laid.length < MID_SLOTS.length && showGesture(ctx, sh, T.midQ, T.midHow), 300);
    };

    // ── VIVRE 3: the lid's triangle × 2 covered by four triangles ──
    const lid = (next) => {
      st.view = 'lid';
      st.ribbon = null;
      st.laid = [];
      st.small = null;
      st.lid = true;
      st.tray = ['haut', 'bas'];
      st.who = ['Inaya', 880];
      st.formula = `$\\text{triangle} : \\dfrac{3 \\times 2{,}6}{2} = ${texN(areaOf(LID))} \\text{ cm}^2$`;
      paint();
      sh.setDock(); // the last step's card must not stay while the voice speaks
      ctx.say(T.lid);
      slots = () =>
        lidSlots()
          .map((s, i) => ({ ...s, i, c: epx(centreOf(s.pts)) }))
          .filter((s) => !st.lidLaid.some((t) => t.i === s.i));
      onDrop = (id, s) => {
        if (s.kind !== id) {
          ctx.sfx.bad();
          ctx.say(T.pieceNo, 'bad');
          return false;
        }
        clearVerdict(ctx);
        st.lidLaid.push({ i: s.i, kind: id, pts: s.pts });
        ctx.sfx.tap?.();
        paint();
        if (st.lidLaid.length === 4) {
          slots = () => [];
          st.tray = [];
          const bigArea = areaOf(LID.map(([x, y]) => [2 * x, 2 * y]));
          st.formula = `$4 \\times ${texN(areaOf(LID))} = ${texN(bigArea)} \\text{ cm}^2$`;
          paint();
          ctx.sfx.good();
          ctx.later(() => {
            ctx.say(T.lidDone, 'good');
            ctx.afterVoice(() => {
              goals(3);
              next();
            }, 700);
          }, 300);
        }
        return true;
      };
      ctx.afterVoice(() => st.lidLaid.length < 4 && showGesture(ctx, sh, T.lidQ, T.lidHow), 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'et-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: an area and a ratio dealt; the area typed, HIS paper rolled over the gabarit ──
    const predict = (next) => {
      let n = 0;
      st.view = 'predict';
      st.lid = false;
      st.lidLaid = [];
      st.who = ['Mme Perrin', 880];
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        const small = [round(c.A / 2), 2];
        const img = [round(small[0] * c.k), round(small[1] * c.k)];
        const right = areaOf(rectPts(0, 0, ...img));
        st.small = small;
        st.smallWord = `${txtN(c.A)} cm²`;
        st.gabarit = img;
        st.gabTone = '';
        st.his = null;
        st.laid = [];
        st.formula = `$${texN(c.A)} \\text{ cm}^2 \\qquad k = ${texN(c.k)}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `et-est-${n}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c),
              small: T.predictSmall,
              id: `et-pred-${n}`,
              unit: 'cm²',
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                st.his = { w: Math.min(Math.max(v, 0) / img[1], 13), h: img[1] };
                ctx.sfx.whoosh?.();
                if (same(v, right)) {
                  st.his = null;
                  st.laid = [{ x: 0, y: 0, w: img[0], h: img[1] }];
                  paint();
                  return true;
                }
                paint();
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  300,
                );
                return { say: T.predNo(v), next: true, family: same(v, c.A * c.k) ? 'aire-k' : undefined };
              },
            },
            () => {
              st.formula = `$${texN(c.k)}^2 \\times ${texN(c.A)} = ${texN(right)} \\text{ cm}^2$`;
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the ratio found back from 66 cm² ──
    const reverse = (next) => {
      st.view = 'reverse';
      const k = Math.sqrt(S.reverse.A2 / S.reverse.A);
      st.small = [LABEL.a, LABEL.b];
      st.smallWord = `${txtN(S.reverse.A)} cm²`;
      st.gabarit = [round(LABEL.a * k), round(LABEL.b * k)];
      st.laid = [{ x: 0, y: 0, w: st.gabarit[0], h: st.gabarit[1] }];
      st.his = null;
      st.who = ['Gabin', 880];
      st.formula = `$${texN(S.reverse.A)} \\text{ cm}^2 \\longrightarrow ${texN(S.reverse.A2)} \\text{ cm}^2$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'et-rev',
              key: KEY,
              form: 'reverse',
              ev: [KEY, round(k, 6)],
              judge: (v) => {
                if (same(v, k)) {
                  st.his = null;
                  paint();
                  return true;
                }
                if (v > 0 && v <= 3) st.his = { w: LABEL.a * v, h: LABEL.b * v };
                paint();
                if (same(v, S.reverse.A2 / S.reverse.A)) return { say: T.reverseSquare, family: 'aire-k' };
                return { say: T.reverseNo(v, areaOf(rectPts(0, 0, LABEL.a * v, LABEL.b * v))) };
              },
            },
            () => {
              st.formula = `$${texN(k)} \\times ${texN(k)} = ${texN(S.reverse.A2 / S.reverse.A)}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the label stretched in length only ──
    const trap = (next) => {
      st.view = 'trap';
      st.laid = [];
      st.his = null;
      st.gabarit = null;
      st.small = [LABEL.a, LABEL.b];
      st.smallWord = `${txtN(LABEL.a)} cm × ${txtN(LABEL.b)} cm`;
      st.stretch = [S.stretch.a, S.stretch.b];
      st.formula = `$${texN(S.stretch.a)} \\text{ cm} \\times ${texN(S.stretch.b)} \\text{ cm}$`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'et-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── VARIER: Arthur's « × 1,5 » — his paper on the gabarit × 1,5 ──
    const arthur = (next) => {
      st.view = 'arthur';
      st.stretch = null;
      st.gabarit = [round(LABEL.a * S.k2), round(LABEL.b * S.k2)];
      st.gabTone = 'is-bare';
      st.small = [LABEL.a, LABEL.b];
      st.smallWord = `${txtN(LABEL_AREA)} cm²`;
      st.his = { copies: MID_SLOTS.slice(0, 2).map((s) => ({ x: s.x, y: s.y, ...PIECES[s.kind] })) };
      st.who = ['Arthur', 880];
      st.formula = `$${texN(LABEL_AREA)} \\times 1{,}5 = ${texN(S.arthur)}$`;
      paint();
      ctx.say(T.arthur);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.arthurQ, id: 'et-arthur', list: S.arthurList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.arthurOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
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
    beats([big, mid, lid, dire, predict, reverse, trap, arthur, ecrire]).start();
  },
};
