/**
 * « La place aux jets d’eau » — place 3, « Le grand jet » (P3: reach a zero product by factorising first — a common
 * factor, a² − b² —, never dividing by x). The centre of the square: the big plate and its nozzle at 0, the ruler, Mme
 * Rocher's box whose lamps module reads only products. The PROGRAM CARD on the box's screen: each term a row of factor
 * PIECES. VIVRE: a piece pulled out to the front of the bracket — with its twin in the other term, or it glides back
 * (5x − x², 6x − 4x²); the umbrella, a square split in two and the mould a² − b² = (a − b)(a + b) (4 − x², 4 − (x + 3)²);
 * the box develops HIS product back; his typed lamps; the water runs. DIRE (the lamp at the centre; what comes first).
 * PRÉVOIR (10x − 4x²: by eye, factorised, where it falls typed; a new jet after). VARIER: Hugo's « ÷ x » (2x moved
 * across « = », then x pulled out: the centre lamp), the vertical jet 12t − 5t² (a stopwatch), 9 − 4x² without the
 * mould. ÉCRIRE, the window `factoriser`.
 */
import {
  B,
  CARD,
  LAT,
  N,
  RX,
  RY,
  SLOTS,
  V,
  archSvg,
  basketSvg,
  boxSvg,
  cardTex,
  commonTex,
  crossOver,
  lampSvg,
  monoTex,
  mouldPoly,
  mouldTex,
  pieceAt,
  pieceSvg,
  pieceTex,
  pieceW,
  personSvg,
  polyAt,
  polyEq,
  polyMul,
  polyOfCard,
  polyScale,
  polyTex,
  productOfCard,
  pullOut,
  rootOfPiece,
  rulerSvg,
  same,
  samePiece,
  splitPiece,
  squareSvg,
  termTex,
  tn,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumbers, beats, carry, clearVerdict, dock, scene } from './common';

/** A card of the story (`CARDS.<id>`: terms [sign, pieces, side?]) as the field's card. PURE. */
export function cardOf(spec) {
  const letter = spec.letter ?? 'x';
  const piece = (p) => (Array.isArray(p) ? B(p[0], p[1]) : typeof p === 'number' ? N(p) : V);
  return {
    letter,
    eq: Boolean(spec.eq),
    mould: Boolean(spec.mould),
    frame: Boolean(spec.frame),
    terms: spec.terms.map(([sign, pieces, side = 'L']) => ({ sign, side, pieces: pieces.map(piece) })),
    front: [],
  };
}

/** The feet of a program written as a polynomial of degree 2 with two roots, the smaller first. PURE. */
export function rootsOf([c, b, a]) {
  const d = Math.sqrt(b * b - 4 * a * c);
  return [(-b - d) / (2 * a) + 0, (-b + d) / (2 * a) + 0].sort((p, q) => p - q);
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.grandjet;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: squareSvg(), ground: '#f2ead9' });
    const { sh } = sc;
    const st = {
      card: null, // the program card, or null (a program without its card)
      prog: [0], // the program as a polynomial (the water's height)
      label: '', // the program as written on the formula line
      mode: 'off', // what a piece does: 'off', 'common' (pulled out), 'mould' (dropped in a or b), 'move' (across « = »)
      a: [],
      b: [],
      before: null, // the card before its first piece went into the mould (a refused mould gives the pieces back)
      lamps: [],
      run: false,
      jet: null, // the vertical jet: { t, h } the drop at the time t
      rise: false, // the water is rising (drawn once)
    };
    sh.view.wjState = () => ({
      card: st.card ? cardTex(st.card) : '',
      pieces: st.card ? st.card.terms.map((t) => t.pieces.length) : [],
      front: st.card ? monoTex(st.card.front ?? [], st.card.letter) : '',
      a: st.a.length,
      b: st.b.length,
      mode: st.mode,
      lamps: [...st.lamps],
      run: st.run,
      jet: st.jet,
    });

    /** Every piece of the card on the box's screen, with its place. */
    const piecesOfCard = () => {
      const out = [];
      if (!st.card) return out;
      st.card.terms.forEach((t, i) => {
        let x = pieceAt(i, 0)[0];
        t.pieces.forEach((p, j) => {
          out.push({ id: `t${i}-${j}`, i, j, p, x, y: pieceAt(i, 0)[1] });
          x += pieceW(p) + CARD.gap;
        });
      });
      return out;
    };
    const centre = (q) => [q.x + pieceW(q.p) / 2, q.y + CARD.size / 2];

    const paint = () => {
      let things = boxSvg(CARD.x - 6, CARD.y - 16, CARD.w + 12, CARD.h + 26);
      things += `<ellipse cx="${RX(0)}" cy="${LAT.floor}" rx="70" ry="14" class="wj-bigplate"/>`;
      things += personSvg(40, 708, 'Mme Rocher', { s: 0.72 });
      const h = (x) => polyAt(st.prog, x);
      if (st.run && !st.jet) {
        const feet = rootsOf([...st.prog, 0, 0].slice(0, 3));
        things += archSvg(h, feet, { run: true, under: false, cls: st.rise ? 'is-rising' : '' });
      }
      if (st.jet) {
        const y = RY(Math.max(0, st.jet.h));
        things += `<path d="M${RX(0)} ${LAT.floor}V${RY(7.2)}" class="wj-jetline"/><circle cx="${RX(0)}" cy="${y}" r="9" class="wj-drop"/>`;
      }
      things += rulerSvg();
      things += basketSvg(Math.max(0, 2 - st.lamps.length));
      // the card's rows: a sign, then its pieces; the right side of an equation after « = »
      if (st.card) {
        const c = st.card;
        c.terms.forEach((t, i) => {
          const [, y] = pieceAt(i, 0);
          const sign =
            t.side === 'R' && c.terms.filter((u) => u.side === 'R').indexOf(t) === 0
              ? '='
              : t.sign < 0
                ? '−'
                : i
                  ? '+'
                  : '';
          things += `<text x="${CARD.x + 36}" y="${y + 28}" text-anchor="middle" class="wj-sign">${sign}</text>`;
          if (!t.pieces.length)
            things += `<text x="${pieceAt(i, 0)[0] + 20}" y="${y + 28}" class="wj-sign is-soft">1</text>`;
        });
        if (c.eq && !c.terms.some((t) => t.side === 'R'))
          things += `<text x="${CARD.x + CARD.w - 50}" y="${pieceAt(0, 0)[1] + 28}" class="wj-sign">= 0</text>`;
        const [fx0, fy0] = SLOTS.front;
        if (st.mode === 'common' || c.front.length)
          things += `<rect x="${fx0 - 26}" y="${fy0 - 26}" width="${Math.max(52, c.front.length * 46 + 6)}" height="52" rx="10" class="wj-slot" data-wj-slot="front"/>`;
        if (c.mould && (st.mode === 'mould' || st.a.length || st.b.length))
          for (const k of ['a', 'b']) {
            const [sx, sy] = SLOTS[k];
            things += `<rect x="${sx - 50}" y="${sy - 26}" width="100" height="52" rx="10" class="wj-slot" data-wj-slot="${k}"/>`;
            if (!c.frame)
              things += `<text x="${sx + 62}" y="${sy + 6}" text-anchor="middle" class="wj-soft">${k}</text>`;
          }
      }
      sc.set('things', things);
      sc.set('front', zeroSvg(842, 652, 0.82));
      let pieces = '';
      if (st.card) {
        const hot = st.mode !== 'off';
        for (const q of piecesOfCard()) {
          const movable = hot && (st.mode !== 'move' || st.card.terms[q.i].side === 'R');
          pieces += pieceSvg(q.x, q.y, q.p, st.card.letter, {
            hook: movable || (hot && rootOfPiece(q.p) !== null) ? q.id : '',
          });
        }
        st.card.front.forEach((p, k) => {
          pieces += pieceSvg(SLOTS.front[0] - 20 + k * 46, SLOTS.front[1] - 20, p, st.card.letter, { cls: 'is-out' });
        });
        for (const k of ['a', 'b'])
          st[k].forEach((p, n) => {
            pieces += pieceSvg(SLOTS[k][0] - 44 + n * 46, SLOTS[k][1] - 20, p, st.card.letter, { cls: 'is-out' });
          });
      }
      st.lamps.forEach((x) => {
        pieces += lampSvg(RX(x), LAT.floor - 2, { lit: st.run && Math.abs(polyAt(st.prog, x)) < 1e-9 });
      });
      sc.set('pieces', pieces);
      sc.plate('formula', st.card?.eq ? `$${st.label}$` : `$h = ${st.label}$`, 480, 26, 'wj-formula');
      // the bracket after the pulls, the mould's product, the mould itself
      let row3 = '';
      if (st.card?.front.length) row3 = `$${commonTex(st.card)}$`;
      sc.plate('row3', row3, SLOTS.front[0] + st.card?.front.length * 46 + 120 || 0, SLOTS.front[1] - 14, 'wj-row3');
      const mouldText = st.card?.mould
        ? st.card.frame
          ? '$(\\quad - \\quad)(\\quad + \\quad)$'
          : '$a^2 - b^2 = (a - b)(a + b)$'
        : '';
      sc.plate(
        'mould',
        st.mode === 'mould' || st.a.length || st.b.length ? mouldText : '',
        CARD.x + CARD.w / 2,
        CARD.y + CARD.h - 18,
        'wj-mould',
      );
      sc.plate('watch', st.jet ? `⏱ $t = ${tn(st.jet.t)}$ s` : '', 620, 120, 'wj-watch');
    };

    // ── the hand: a piece carried (pulled out, into the mould, across « = »); a square tapped in two ──
    let onCard = null;
    carry(ctx, sc, {
      radius: 110,
      piece: (id) => {
        const q = piecesOfCard().find((u) => u.id === id);
        if (!q || st.mode === 'off') return null;
        if (st.mode === 'move' && st.card.terms[q.i].side !== 'R') return null;
        const w = pieceW(q.p);
        return { at: centre(q), svg: (x, y) => pieceSvg(x - w / 2, y - 20, q.p, st.card.letter, { cls: 'is-held' }) };
      },
      targets: () =>
        st.mode === 'common'
          ? [{ c: SLOTS.front, k: 'front' }]
          : st.mode === 'mould'
            ? [
                { c: SLOTS.a, k: 'a' },
                { c: SLOTS.b, k: 'b' },
              ]
            : [{ c: [CARD.x + 160, pieceAt(0, 0)[1] + 20], k: 'left' }],
      drop: (id, slot) => {
        clearVerdict(ctx);
        const q = piecesOfCard().find((u) => u.id === id);
        if (!q) return false;
        if (slot.k === 'front') {
          const out = pullOut(st.card, q.p);
          if (!out) {
            const other = st.card.terms.find((t) => !t.pieces.some((u) => samePiece(u, q.p)));
            ctx.sfx.bad();
            ctx.learn.miss('facteur', {});
            ctx.say(
              T.notCommon(pieceTex(q.p, st.card.letter), termTex({ ...other, sign: 1 }, st.card.letter, true)),
              'bad',
            );
            return false;
          }
          st.card = out;
          ctx.sfx.tap?.();
          paint();
          onCard?.('pull');
          return true;
        }
        if (slot.k === 'a' || slot.k === 'b') {
          if (!st.before) st.before = st.card;
          st[slot.k] = [...st[slot.k], q.p];
          st.card = {
            ...st.card,
            terms: st.card.terms.map((t, i) =>
              i === q.i ? { ...t, pieces: t.pieces.filter((_, j) => j !== q.j) } : t,
            ),
          };
          ctx.sfx.tap?.();
          paint();
          return true;
        }
        st.card = crossOver(st.card, q.i);
        ctx.sfx.tap?.();
        paint();
        onCard?.('moved');
        return true;
      },
      click: (id) => {
        const q = piecesOfCard().find((u) => u.id === id);
        if (!q || st.mode === 'off') return;
        const out = splitPiece(st.card, q.i, q.j);
        if (!out) return;
        ctx.touch?.();
        ctx.sfx.tap?.();
        st.card = out;
        paint();
      },
    });

    const setCard = (id) => {
      st.card = cardOf(S.cards[id]);
      st.prog = polyOfCard(st.card);
      st.label = cardTex(st.card);
      Object.assign(st, { a: [], b: [], before: null, lamps: [], run: false, jet: null });
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCommon, done: k > 0 },
          { text: T.goalUmbrella, done: k > 1 },
          { text: T.goalLamps, done: k > 2 },
        ],
        'Le grand jet',
      );

    /** The water runs (the program's arch), then `then()`. */
    const runWater = (then) => {
      st.run = true;
      st.rise = true;
      paint();
      ctx.sfx.whoosh?.();
      ctx.later(() => {
        st.rise = false;
        then();
      }, 1300);
    };

    /** His typed lamps for the card's product: right → the water runs; a wrong one: what the product is THERE. */
    const lamps = (id, feet, then) => {
      dockLamps(id, feet, then);
    };
    const dockLamps = (id, feet, then) => {
      const prod = st.card.front.length ? commonTex(st.card) : st.label;
      askNumbers(
        ctx,
        sh,
        {
          q: T.lampsQ(prod),
          id,
          fields: [{ before: '$x =$' }, { before: '$x =$' }],
          key: 'factoriser',
          form: 'predict',
          ev: ['factoriser', feet, 'set'],
          judge: (vs) => {
            if (same(vs[0], vs[1])) return { say: T.lampsSame, family: 'un-seul' };
            const x = vs.find((v) => Math.abs(polyAt(st.prog, v)) > 1e-9);
            if (x === undefined) return true;
            return {
              say: T.lampsNo(x, polyAt(st.prog, x)),
              family: same(x, -feet[1]) || same(x, -feet[0]) ? 'signe' : null,
            };
          },
        },
        (vs) => {
          st.lamps = [...vs];
          runWater(() => {
            ctx.say(T.lampsOk, 'good');
            ctx.afterVoice(then, 700);
          });
        },
      );
    };

    /** The card factorised by a common factor, then « C’est un produit ». */
    const pullCard = (q, then) => {
      st.mode = 'common';
      paint();
      const btn = ctx.button(T.productBtn, `gj-prod-${st.label.length}`, 'k2-btn--go');
      dock(ctx, sh, q, T.commonHow, btn);
      btn.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (!st.card.front.length) {
          ctx.sfx.bad();
          ctx.say(T.noPull, 'bad');
          return;
        }
        btn.disabled = true;
        st.mode = 'off';
        paint();
        ctx.sfx.good();
        ctx.say(T.dev(commonTex(st.card), polyTex(productOfCard(st.card), { letter: st.card.letter })), 'good');
        ctx.afterVoice(then, 600);
      };
    };

    /** The card factorised in the mould, then « Le boîtier développe ». */
    const mouldCard = (q, then) => {
      st.mode = 'mould';
      paint();
      const btn = ctx.button(T.mouldBtn, `gj-mould-${st.label.length}`, 'k2-btn--go');
      dock(ctx, sh, q, T.umbHow, btn);
      btn.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (!st.a.length || !st.b.length) {
          ctx.sfx.bad();
          ctx.say(T.mouldEmpty, 'bad');
          return;
        }
        const dev = mouldPoly(st.a, st.b);
        if (polyEq(dev, st.prog)) {
          btn.disabled = true;
          st.mode = 'off';
          paint();
          ctx.sfx.good();
          ctx.say(T.dev(mouldTex(st.a, st.b, st.card.letter), st.label), 'good');
          ctx.afterVoice(then, 600);
          return;
        }
        ctx.sfx.bad();
        ctx.learn.miss('carre', {});
        const back = polyEq(dev, polyScale(st.prog, -1));
        ctx.say((back ? T.mouldBack : T.mouldNo)(polyTex(dev, { order: 'down', letter: st.card.letter })), 'bad');
        // the pieces go back to their terms
        st.card = st.before ?? st.card;
        Object.assign(st, { a: [], b: [], before: null });
        paint();
      };
    };

    // ── VIVRE 1: the common factor — 5x − x², then 6x − 4x² ──
    const common = (next) => {
      sh.goals(null);
      setCard('five');
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.common);
        pullCard(T.commonQ, () =>
          lamps('gj-five', S.feet.five, () => {
            setCard('six');
            paint();
            ctx.say(T.six);
            pullCard(T.commonQ, () =>
              lamps('gj-six', S.feet.six, () => {
                goals(1);
                ctx.learn.ok('factoriser', 'choose');
                ctx.say(T.sixOk, 'good');
                ctx.afterVoice(next, 800);
              }),
            );
          }),
        );
      }, 300);
    };

    // ── VIVRE 2: the umbrella — a square split, the mould ──
    const umbrella = (next) => {
      setCard('umb');
      paint();
      ctx.say(T.umb);
      ctx.afterVoice(() => {
        mouldCard(T.umbQ, () =>
          lamps('gj-umb', S.feet.umb, () => {
            setCard('umb3');
            paint();
            ctx.say(T.umb3);
            mouldCard(T.umbQ, () => {
              // the brackets removed: (□ − x)(x + □)
              askNumbers(
                ctx,
                sh,
                {
                  q: T.bracketQ,
                  id: 'gj-bracket',
                  fields: [
                    { before: '$($', unit: '$- x)$' },
                    { before: '$(x +$', unit: '$)$' },
                  ],
                  key: 'factoriser',
                  form: 'vary',
                  judge: ([p, q]) =>
                    polyEq(polyMul([p, -1], [q, 1]), st.prog) ? true : { say: T.bracketNo(p, q), family: 'signe' },
                },
                ([p, q]) => {
                  st.label = `(${tn(p)} - x)(x + ${tn(q)})`;
                  paint();
                  lamps('gj-umb3', S.feet.umb3, () => {
                    goals(2);
                    next();
                  });
                },
              );
            });
          }),
        );
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      setCard('five');
      st.card = pullOut(st.card, V);
      st.lamps = [...S.feet.five];
      st.run = true;
      paint();
      ctx.say(T.dire1);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'gj-dire1', list: S.dire1, key: 'factoriser', form: 'explain' }, () => {
        ctx.say(T.dire1Ok, 'good');
        ctx.afterVoice(() => {
          ctx.say(T.dire2);
          askChoice(ctx, sh, { q: T.dire2Q, id: 'gj-dire2', list: S.dire2, key: 'factoriser', form: 'explain' }, () => {
            ctx.say(T.dire2Ok, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: 10x − 4x² by eye, factorised, where it falls typed; then new jets ──
    const predict = (next) => {
      setCard('ten');
      paint();
      ctx.say(T.predict);
      ctx.afterVoice(() => {
        askEstimate(ctx, sh, { q: T.eyeQ, choices: S.eye, id: 'gj-eye' }, (pick) => {
          pullCard(T.tenQ, () => {
            const cases = [
              { first: true, prog: st.prog, label: st.label, far: S.feet.ten[1] },
              ...S.predict.map((c) => {
                const prog = polyMul([c.f[0][1], c.f[0][0]], [c.f[1][1], c.f[1][0]]);
                return { prog, label: c.label, far: rootsOf(prog)[1] };
              }),
            ];
            let k = 0;
            const deal = () => {
              if (k >= cases.length) {
                next();
                return;
              }
              const c = cases[k];
              if (!c.first) {
                st.card = null;
                st.prog = c.prog;
                st.label = c.label;
              }
              Object.assign(st, { lamps: [], run: false });
              paint();
              const after = () => {
                k += 1;
                // the verdict on HIS disc is heard to its end before the question « why »
                if (c.first)
                  ctx.afterVoice(() => {
                    ctx.say(T.whyQ);
                    askChoice(
                      ctx,
                      sh,
                      { q: T.whyQ, id: 'gj-why', list: S.why, key: 'factoriser', form: 'explain' },
                      () => {
                        ctx.say(T.whyOk, 'good');
                        ctx.afterVoice(deal, 600);
                      },
                    );
                  }, 1200);
                else ctx.afterVoice(deal, 400);
              };
              askNumbers(
                ctx,
                sh,
                {
                  q: T.fallQ(c.label),
                  id: `gj-fall${k}`,
                  fields: [{ before: '$x =$' }],
                  key: 'factoriser',
                  form: 'predict',
                  ev: ['factoriser', [c.far]],
                  judge: ([v]) => {
                    if (v < LAT.min || v > LAT.max) return { say: ctx.story.talk.arche.range };
                    st.lamps = [v];
                    const ok = same(v, c.far);
                    runWater(() => {
                      if (ok) return;
                      ctx.say(T.fallMiss(v, polyAt(c.prog, v)), 'bad');
                      after();
                    });
                    return ok ? true : { next: true, family: same(v, 2 * c.far) ? 'coef' : null };
                  },
                },
                () =>
                  ctx.later(() => {
                    ctx.say(c.first ? `${T.eyeSaid(pick)} ${T.fallOk}` : T.fallOk, 'good');
                    after();
                  }, 1400),
              );
            };
            deal();
          });
        });
      }, 300);
    };

    // ── VARIER: Hugo divides by x — the centre lamp lost; everything to one side, then x pulled out ──
    const trap = (next) => {
      setCard('hugo');
      st.prog = [0, 2, -1]; // the small jet h = 2x − x²
      st.lamps = [S.feet.hugo[1]];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() =>
        runWater(() => {
          ctx.say(T.trapQ);
          askChoice(ctx, sh, { q: T.trapQ, id: 'gj-trap', list: S.trap, key: 'factoriser', form: 'decide' }, () => {
            ctx.say(T.trapOk, 'good');
            st.mode = 'move';
            paint();
            dock(ctx, sh, T.moveQ, T.moveHow);
            onCard = (what) => {
              if (what !== 'moved') return;
              onCard = null;
              st.label = cardTex(st.card);
              paint();
              pullCard(T.movedQ, () => {
                st.lamps = [S.feet.hugo[1], S.feet.hugo[0]];
                paint();
                ctx.say(T.trapDone, 'good');
                ctx.afterVoice(next, 900);
              });
            };
          });
        }),
      );
    };

    // ── VARIER: another letter — the vertical jet, a stopwatch ──
    const drop = (next) => {
      setCard('drop');
      st.run = false;
      paint();
      ctx.say(T.drop);
      ctx.afterVoice(() =>
        pullCard(T.commonQ, () => {
          askNumbers(
            ctx,
            sh,
            {
              q: T.dropQ(commonTex(st.card)),
              id: 'gj-drop',
              fields: [{ before: '$t =$', unit: 's' }],
              key: 'factoriser',
              form: 'vary',
              ev: ['factoriser', [S.feet.drop[1]]],
              judge: ([t]) => {
                if (same(t, S.feet.drop[1])) return true;
                if (same(t, 0)) return { say: T.dropStart, family: 'un-seul' };
                return { say: T.dropNo(t, polyAt(st.prog, t)) };
              },
            },
            () => {
              // the drop goes up and comes back, a tenth of a second at a time
              const steps = Math.round(S.feet.drop[1] * 10);
              const tick = (n) => {
                const t = n / 10;
                st.jet = { t, h: Math.max(0, polyAt(st.prog, t)) };
                paint();
                if (n < steps) ctx.later(() => tick(n + 1), 90);
                else {
                  ctx.say(T.dropOk, 'good');
                  ctx.afterVoice(() => {
                    st.jet = null;
                    paint();
                    next();
                  }, 900);
                }
              };
              tick(0);
            },
          );
        }),
      );
    };

    // ── VARIER: 9 − 4x² without the mould ──
    const nine = (next) => {
      setCard('nine');
      paint();
      ctx.say(T.nine);
      ctx.afterVoice(() =>
        mouldCard(T.nineQ, () =>
          lamps('gj-nine', S.feet.nine, () => {
            goals(3);
            next();
          }),
        ),
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (firstTry) => {
        if (firstTry) ctx.learn.ok('factoriser', 'write');
        ctx.windowOf('factoriser', () => ctx.finish());
      });
    };

    paint();
    beats([common, umbrella, dire, predict, trap, drop, nine, ecrire]).start();
  },
};
