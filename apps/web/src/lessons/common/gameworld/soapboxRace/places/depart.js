/**
 * « La course de caisses à savon » — place 3, « La ligne de départ » (P3: the proof that cites the converse; P4, beyond
 * the 2020 programme: the contraposée). La Boulonnée on its line, seen from above (2,2 px/cm), on the left; Mme
 * Carvalho's fiche « Contrôle des essieux » on the right with its PROOF LADDER — « On sait que » (three rungs), « Or »,
 * « Donc » —, the desk's cards under it. A plank tapped gives its order card (both planks: « dans le même ordre »), a
 * length tapped gives a ratio card whose value he types. « Faire tamponner »: the commissaire takes from her shed a
 * TRAP CART that has everything his fiche says and still turns — and releases it; a complete proof has none.
 * VIVRE: the Boulonnée's fiche (then the window), the Hérisson refused (hors programme), the run down the côte (4 s, a
 * click cuts it). DIRE, PRÉVOIR (a fiche with a hidden rung, then the cart released), VARIER (the data that make the
 * conclusion true; Tiago's fiche without the order; Tiago citing the theorem backwards), ÉCRIRE.
 */
import { cartFrom, cartSvg, poseAt, round, startDecor, texN, turnOf, who, zeroSvg } from '../field';
import { quotientFits } from './controle';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

const V = { ox: 235, oy: 330, k: 2.2 };
const FICHE = { x: 490, y: 64, w: 460, h: 400 };
/** The rungs of the ladder: their role, their centre. */
const RUNGS = [
  { role: 'data', c: [720, 132] },
  { role: 'data', c: [720, 184] },
  { role: 'data', c: [720, 236] },
  { role: 'prop', c: [720, 318] },
  { role: 'concl', c: [720, 400] },
];
const TRAY = Array.from({ length: 8 }, (_, i) => [600 + (i % 2) * 240, 510 + Math.floor(i / 2) * 50]);
const CARD = { w: 232, h: 46 };

/** The desk's cards: their role and what they say (KaTeX). */
const DESK = {
  entre: ['data', '$O$ entre $M$ et $B$, entre $N$ et $C$'],
  reci: ['prop', 'la réciproque du théorème de Thalès'],
  thales: ['prop', 'le théorème de Thalès'],
  contra: ['prop', 'la contraposée du théorème de Thalès'],
  par: ['concl', '$(MN) \\parallel (BC)$'],
  nonpar: ['concl', '$(MN)$, $(BC)$ pas parallèles'],
  egal: ['concl', '$\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$'],
  none: ['concl', 'on ne peut pas conclure'],
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.depart;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: startDecor() });
    const { sh } = sc;
    const team = S.team;
    const st = {
      view: 'fiche',
      L: team, // the lengths of the cart on the line
      c: cartFrom(team),
      pose: null,
      cards: {}, // id → { role, text, plain }
      at: {}, // id → rung index | 'tray'
      locked: {}, // id → true: a card written in by the story
      hidden: null, // a rung hidden (PRÉVOIR)
      tapped: {},
      stamp: '',
      badge: false,
      run: null,
      formula: '',
      who: ['Mme Carvalho', 410],
      cardsLive: false,
    };
    sh.view.ksState = () => ({
      view: st.view,
      cards: Object.keys(st.cards),
      rungs: RUNGS.map((_, i) => Object.keys(st.at).find((id) => st.at[id] === i) ?? null),
      stamp: st.stamp,
      run: st.run,
    });

    const posOf = (id) => {
      const a = st.at[id];
      if (a !== 'tray') return RUNGS[a].c;
      const inTray = Object.keys(st.cards).filter((k) => st.at[k] === 'tray');
      return TRAY[inTray.indexOf(id)] ?? TRAY[0];
    };
    const cardSvg = (id, [x, y], role, cls = '') =>
      `<g class="ks-card ks-card--${role} ${cls}" ${id ? `data-ks-piece="card-${id}"` : ''}><rect x="${x - CARD.w / 2}" y="${y - CARD.h / 2}" width="${CARD.w}" height="${CARD.h}" rx="9"/></g>`;
    const labels = (c) => [
      ['red', c.tM, `${texN(-c.tM).replace('{,}', ',')} cm`],
      ['red', c.OB, `${texN(c.OB).replace('{,}', ',')} cm`],
      ['blue', c.tN, `${texN(-c.tN).replace('{,}', ',')} cm`],
      ['blue', c.OC, `${texN(c.OC).replace('{,}', ',')} cm`],
    ];
    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.view === 'run') {
        const y = st.run;
        // the côte seen from above, the whole place wide: the two carts race down to the finish line
        things += `<rect x="0" y="56" width="960" height="656" fill="#ecedea"/><rect x="40" y="680" width="880" height="12" fill="#ffd23f"/><text class="ks-caption" x="480" y="704" text-anchor="middle">arrivée</text>`;
        things += `<g transform="translate(380 ${round(y)})"><rect class="ks-minicart" x="-34" y="-22" width="68" height="44" rx="10"/></g>`;
        things += zeroSvg(380, round(y) - 6, 0.45);
        things += `<g transform="translate(600 ${round(y + 30)})"><rect class="ks-minicart is-other" x="-30" y="-20" width="60" height="40" rx="10"/><text class="ks-caption ks-caption--small" x="0" y="-28" text-anchor="middle">le Requin</text></g>`;
        sc.set('things', things);
        sc.set('pieces', '');
        for (const id of Object.keys(st.cards)) sc.plate(`card-${id}`, '', 0, 0);
        sc.plate('formula', '', 0, 0);
        return;
      }
      things += cartSvg(st.c, V, {
        front: 10,
        axles: Boolean(st.pose),
        pose: st.pose,
        labels: labels(st.c),
        off: st.c.off,
      });
      // the fiche and its ladder
      things += `<g class="ks-fiche"><rect x="${FICHE.x}" y="${FICHE.y}" width="${FICHE.w}" height="${FICHE.h}" rx="10"/><text class="ks-fiche__t" x="${FICHE.x + 16}" y="${FICHE.y + 28}">Contrôle des essieux · ${st.name ?? 'la Boulonnée'}</text>
        <text class="ks-rung" x="${FICHE.x + 16}" y="112">On sait que</text><text class="ks-rung" x="${FICHE.x + 16}" y="298">Or</text><text class="ks-rung" x="${FICHE.x + 16}" y="380">Donc</text>
        ${RUNGS.map((r, i) => `<rect class="ks-slot${st.hidden === i ? ' is-hidden' : ''}" x="${r.c[0] - CARD.w / 2 - 4}" y="${r.c[1] - CARD.h / 2 - 4}" width="${CARD.w + 8}" height="${CARD.h + 8}" rx="11"/>${st.hidden === i ? `<text class="ks-slot__q" x="${r.c[0]}" y="${r.c[1] + 8}" text-anchor="middle">?</text>` : ''}`).join('')}
        ${st.badge ? `<g class="ks-badge"><rect x="${FICHE.x + 250}" y="${FICHE.y + 40}" width="200" height="40" rx="8"/><text x="${FICHE.x + 350}" y="${FICHE.y + 57}" text-anchor="middle">Hors programme en 2020</text><text x="${FICHE.x + 350}" y="${FICHE.y + 74}" text-anchor="middle">au programme en 2028</text></g>` : ''}
        ${st.stamp ? `<g class="ks-bigstamp ${st.stamp === 'REFUSÉ' ? 'is-refused' : ''}" transform="rotate(-8 ${FICHE.x + 330} ${FICHE.y + 250})"><rect x="${FICHE.x + 230}" y="${FICHE.y + 222}" width="200" height="56" rx="8"/><text x="${FICHE.x + 330}" y="${FICHE.y + 260}" text-anchor="middle">${st.stamp}</text></g>` : ''}</g>`;
      for (const id of Object.keys(st.cards)) {
        const card = st.cards[id];
        const p = posOf(id);
        const live = st.cardsLive && !st.locked[id];
        if (live) pieces += cardSvg(id, p, card.role);
        else things += cardSvg('', p, card.role, st.locked[id] ? 'is-locked' : '');
        sc.plate(`card-${id}`, card.text, p[0], p[1], 'ks-cardtext');
      }
      const [name, x] = st.who;
      things += who(name, x, 690, 0.6) + zeroSvg(60, 690, 0.7);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula.replace(/\$ \$/g, '$\u2003\u2003$'), 480, 30, 'ks-formula');
    };
    const clearCards = () => {
      for (const id of Object.keys(st.cards)) sc.plate(`card-${id}`, '', 0, 0);
      st.cards = {};
      st.at = {};
      st.locked = {};
      st.tapped = {};
      st.hidden = null;
      st.stamp = '';
    };
    const addCard = (id, role, text, at = 'tray', locked = false) => {
      st.cards[id] = { role, text };
      st.at[id] = at;
      if (locked) st.locked[id] = true;
    };
    const desk = (...ids) => ctx.shuffle(ids).forEach((id) => addCard(id, DESK[id][0], DESK[id][1]));
    const inRung = (i) => Object.keys(st.at).find((id) => st.at[id] === i) ?? null;
    const data = () => [0, 1, 2].map(inRung).filter(Boolean);

    // ── the cards: carried onto a rung; a card of another role glides back with what the rung waits for ──
    const ROLE_SAY = { data: 'roleData', prop: 'roleProp', concl: 'roleConcl' };
    const put = (id, i) => {
      if (i !== 'tray' && st.cards[id].role !== RUNGS[i].role) {
        ctx.sfx.bad();
        ctx.say(T[ROLE_SAY[RUNGS[i].role]], 'bad');
        return false;
      }
      if (i !== 'tray') {
        const other = inRung(i);
        if (other) {
          if (st.locked[other]) return false;
          st.at[other] = st.at[id];
        }
      }
      st.at[id] = i;
      st.stamp = '';
      ctx.sfx.tap?.();
      paint();
      return true;
    };
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        const k = id.slice(5);
        if (!st.cardsLive || !st.cards[k] || st.locked[k]) return null;
        return {
          at: posOf(k),
          svg: (x, y) => cardSvg('', [x, y], st.cards[k].role, 'is-held'),
        };
      },
      targets: () => [...RUNGS.map((r, i) => ({ c: r.c, i })), ...TRAY.map((c) => ({ c, i: 'tray' }))],
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return put(id.slice(5), slot.i);
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        const k = id.slice(5);
        if (st.at[k] !== 'tray') {
          put(k, 'tray');
          return;
        }
        const free = RUNGS.findIndex((r, i) => r.role === st.cards[k].role && !inRung(i));
        put(k, free >= 0 ? free : RUNGS.findIndex((r) => r.role === st.cards[k].role));
      },
    });
    // a card's text over a dragged card would stay behind: the plates follow the paint only
    // ── the cart's pieces make the data cards (goal 1) ──
    let onPiece = null;
    ctx.on(sh.svg, 'click', (e) => {
      if (!onPiece) return;
      const plank = e.target.closest?.('[data-ks-plank]')?.dataset.ksPlank;
      const len = e.target.closest?.('[data-ks-len]')?.dataset.ksLen;
      if (plank || len) {
        ctx.touch?.();
        onPiece(plank ? 'plank' : 'len', plank ?? len);
      }
    });

    /** The cart on the line rolls (a short run, or about where its axles meet), then `done(turn)`. */
    const roll = (c, done) => {
      st.c = c;
      const t = turnOf(c);
      ctx.sfx.whoosh?.();
      for (let i = 1; i <= 18; i += 1)
        ctx.later(() => {
          st.pose = poseAt(c, ((t.straight ? 40 : 220) * i) / 18);
          paint();
          if (i === 18) done(t);
        }, i * 55);
    };
    const homeCart = (L) => {
      st.L = L;
      st.c = cartFrom(L);
      st.pose = null;
    };
    /** A trap cart rolls, its sentence is said, then the cart of the fiche comes back. */
    const trap = (c, say, family, then) => {
      ctx.say(T.trapCart);
      ctx.afterVoice(
        () =>
          roll(c, () => {
            ctx.sfx.bad();
            if (family) ctx.learn.miss(family, {});
            ctx.say(say, 'bad');
            ctx.afterVoice(() => {
              homeCart(st.L);
              paint();
              then();
            }, 600);
          }),
        200,
      );
    };
    const stampButton = (onStamp) => {
      const b = ctx.button(T.stampBtn, 'de-stamp', 'k2-btn--go');
      sh.dock.append(b);
      b.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        b.disabled = true;
        onStamp(() => {
          b.disabled = false;
        });
      };
      return b;
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFiche, done: k > 0 },
          { text: T.goalHerisson, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the Boulonnée's fiche ──
    const live1 = (next) => {
      st.name = 'la Boulonnée';
      homeCart(team);
      desk('entre', 'reci', 'thales', 'par', 'nonpar', 'egal');
      st.cardsLive = true;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.fiche);
        showGesture(ctx, sh, T.ficheQ, T.ficheHow);
        let first = true;
        const typing = { on: false };
        onPiece = (kind, plank) => {
          if (typing.on) return;
          if (kind === 'plank') {
            st.tapped[plank] = true;
            ctx.sfx.tap?.();
            if (st.tapped.red && st.tapped.blue) {
              for (const id of ['ordreR', 'ordreB'])
                if (st.cards[id]) {
                  sc.plate(`card-${id}`, '', 0, 0);
                  delete st.cards[id];
                  delete st.at[id];
                }
              if (!st.cards.ordre) addCard('ordre', 'data', '$M, O, B$ et $N, O, C$ dans le même ordre, alignés');
            } else if (plank === 'red' && !st.cards.ordreR)
              addCard('ordreR', 'data', '$M, O, B$ alignés dans cet ordre');
            else if (plank === 'blue' && !st.cards.ordreB)
              addCard('ordreB', 'data', '$N, O, C$ alignés dans cet ordre');
            paint();
            return;
          }
          const id = plank === 'red' ? 'rR' : 'rB';
          if (st.cards[id]) return;
          const [a, b] = plank === 'red' ? [team.OM, team.OB] : [team.ON, team.OC];
          typing.on = true;
          askNumber(
            ctx,
            sh,
            {
              q: T.ratioQ(a, b),
              small: T.ratioSmall,
              id: `de-ratio-${plank}`,
              key: KEY,
              form: 'calc',
              judge: (v) => (quotientFits(v, a, b) ? true : { say: T.ratioNo(a, b, v) }),
            },
            (v) => {
              typing.on = false;
              const name = plank === 'red' ? '\\dfrac{OM}{OB}' : '\\dfrac{ON}{OC}';
              addCard(id, 'data', `$${name} = \\dfrac{${a}}{${b}} = ${texN(v)}$`);
              paint();
              dock();
            },
          );
        };
        const dock = () => {
          showGesture(ctx, sh, T.ficheQ, T.ficheHow);
          stampButton((again) => {
            const d = data();
            const prop = inRung(3);
            const concl = inRung(4);
            const fail = (say, family) => {
              first = false;
              ctx.sfx.bad();
              if (family) ctx.learn.miss(family, {});
              ctx.say(say, 'bad');
              again();
            };
            if (!prop || !concl || !d.length) return fail(T.empty);
            if (prop === 'thales') return fail(T.sens, 'sens');
            if (concl === 'egal') return fail(T.conclusion, 'conclusion');
            if (concl === 'nonpar') return fail(T.againstRec, 'conclusion');
            const rollTrap = (c, say, family) => {
              first = false;
              trap(c, say, family, again);
            };
            if (!d.includes('ordre')) {
              if (d.includes('entre'))
                return rollTrap(
                  cartFrom({ ...team, OM: 41, OB: 50, ON: 61.5, OC: 75, r: 40, off: 8 }),
                  T.noAlign,
                  'aligne',
                );
              return rollTrap(cartFrom({ ...team, sideN: -1 }), T.noOrder, 'ordre');
            }
            const ratios = d.filter((id) => id === 'rR' || id === 'rB');
            if (ratios.length < 2)
              return rollTrap(cartFrom(S.counter), ratios.length ? T.oneRatio : T.noRatio, 'presque');
            // complete: no trap cart exists — the stamp, and the proof written in full
            onPiece = null;
            st.cardsLive = false;
            st.stamp = 'CONTRÔLÉ';
            if (first) ctx.learn.ok(KEY, 'live');
            ctx.sfx.good();
            paint();
            sh.setDock();
            ctx.say(T.stamped, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.proof1);
              ctx.afterVoice(() => {
                ctx.say(T.proof2);
                ctx.afterVoice(() => {
                  ctx.say(T.proof3);
                  ctx.afterVoice(() => {
                    goals(1);
                    ctx.windowOf(KEY, next);
                  }, 600);
                }, 300);
              }, 300);
            }, 300);
          });
        };
        dock();
      }, 300);
    };

    // ── VIVRE 2: the Hérisson refused (hors programme en 2020 · au programme en 2028) ──
    const live2 = (next) => {
      const Hh = ctx.story.places.find((p) => p.id === 'controle').set.herisson;
      clearCards();
      st.name = 'le Hérisson';
      homeCart(Hh);
      st.badge = true;
      addCard('ordre', 'data', '$M, O, B$ et $N, O, C$ dans le même ordre, alignés', 0, true);
      addCard('rR', 'data', `$\\dfrac{OM}{OB} = \\dfrac{${texN(Hh.OM)}}{${Hh.OB}} = 0{,}58$`, 1, true);
      addCard('rB', 'data', `$\\dfrac{ON}{OC} = \\dfrac{${texN(Hh.ON)}}{${Hh.OC}} \\approx 0{,}5697$`, 2, true);
      desk('reci', 'thales', 'contra', 'par', 'nonpar', 'egal');
      st.cardsLive = true;
      paint();
      ctx.say(T.herisson);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.herissonQ, T.ficheHow);
        let first = true;
        stampButton((again) => {
          const prop = inRung(3);
          const concl = inRung(4);
          const fail = (say, family) => {
            first = false;
            ctx.sfx.bad();
            if (family) ctx.learn.miss(family, {});
            ctx.say(say, 'bad');
            again();
          };
          if (!prop || !concl) return fail(T.empty);
          if (prop === 'reci') return fail(T.herRec, 'sens');
          if (prop === 'thales') return fail(T.herThales, 'sens');
          if (concl === 'egal') return fail(T.conclusion, 'conclusion');
          if (concl === 'par') return fail(T.herPar, 'conclusion');
          st.cardsLive = false;
          st.stamp = 'REFUSÉ';
          if (first) ctx.learn.ok(KEY, 'reverse');
          ctx.sfx.good();
          paint();
          sh.setDock();
          ctx.say(T.herOk, 'good');
          ctx.afterVoice(() => {
            goals(2);
            run(next);
          }, 700);
        });
      }, 300);
    };
    /** The run down the côte: 4 s, cut by his click. */
    const run = (next) => {
      clearCards();
      st.view = 'run';
      st.run = 110;
      paint();
      ctx.say(T.run);
      showGesture(ctx, sh, T.runQ);
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        st.run = 650;
        paint();
        ctx.say(T.runDone, 'good');
        ctx.afterVoice(() => {
          st.view = 'fiche';
          st.badge = false;
          sh.goals(null);
          next();
        }, 600);
      };
      ctx.on(sh.svg, 'click', () => {
        if (st.view === 'run') {
          ctx.touch?.();
          end();
        }
      });
      for (let i = 1; i <= 40; i += 1)
        ctx.later(() => {
          if (over) return;
          st.run = 110 + (540 * i) / 40;
          paint();
          if (i === 40) end();
        }, i * 100);
    };

    // ── DIRE ──
    const dire = (next) => {
      homeCart(team);
      st.name = 'la Boulonnée';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'de-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'de-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    /** A fiche written in by the story for the cart `L` (its ratios), the rung `hide` left empty. */
    const writtenFiche = (L, { order = true, hide = null, prop = 'reci', concl = 'par' } = {}) => {
      clearCards();
      const q = (a, b) => texN(round(a / b, 4));
      const rungs = [
        order ? ['ordre', 'data', '$M, O, B$ et $N, O, C$ dans le même ordre, alignés'] : null,
        ['rR', 'data', `$\\dfrac{OM}{OB} = \\dfrac{${texN(L.OM)}}{${L.OB}} = ${q(L.OM, L.OB)}$`],
        ['rB', 'data', `$\\dfrac{ON}{OC} = \\dfrac{${texN(L.ON)}}{${L.OC}} = ${q(L.ON, L.OC)}$`],
        prop ? [prop, ...DESK[prop]] : null,
        concl ? [concl, ...DESK[concl]] : null,
      ];
      const slots = { ordre: 0, rR: 1, rB: 2 };
      rungs.forEach((r, i) => {
        if (!r) return;
        const idx = i < 3 ? slots[r[0]] : i;
        if (hide !== null && idx === hide) return;
        addCard(r[0], r[1], r[2], idx, true);
      });
      st.hidden = hide;
    };

    // ── PRÉVOIR: a fiche with ONE rung hidden; then the cart of the fiche released ──
    const predict = (next) => {
      const cases = S.predict;
      let k = 0;
      const deal = () => {
        const p = cases[k];
        const hide = p.hide === 'prop' ? 3 : p.hide === 'ordre' ? 0 : 4;
        st.name = p.id === 'mini' ? 'la Mini' : p.id === 'banane' ? 'la Banane' : 'la Fusée';
        homeCart(p.cart);
        writtenFiche(p.cart, { hide, concl: p.hide === 'concl' ? null : 'par' });
        paint();
        askChoice(ctx, sh, { q: T.hiddenQ, id: `de-hidden-${p.id}`, list: p.list, key: KEY, form: 'predict' }, () => {
          st.hidden = null;
          const right = p.list.find((x) => x.right);
          addCard(`h-${p.id}`, RUNGS[hide].role, right.text, hide, true);
          paint();
          ctx.say(T.predStamp);
          ctx.afterVoice(
            () =>
              roll(cartFrom(p.cart), () => {
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(() => {
                  homeCart(p.cart);
                  k += 1;
                  if (k < cases.length) deal();
                  else next();
                }, 700);
              }),
            200,
          );
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the data that make the conclusion true ──
    const reverse = (next) => {
      const CS = ctx.story.places.find((p) => p.id === 'controle').set;
      const B = CS.banane;
      const R = CS.requin;
      clearCards();
      st.name = 'la Banane ou le Requin ?';
      homeCart(B);
      addCard('reci', 'prop', DESK.reci[1], 3, true);
      addCard('par', 'concl', DESK.par[1], 4, true);
      const six = [
        ['bO', 'Banane : $M, O, B$ et $N, O, C$, même ordre'],
        ['bR', `Banane : $\\dfrac{${B.OM}}{${B.OB}} = \\dfrac{${B.mark}}{${B.n}}$`],
        ['bB', `Banane : $\\dfrac{${B.ON}}{${B.OC}} = \\dfrac{${B.mark}}{${B.n}}$`],
        ['rO', 'Requin : $M, O, B$ et $N, O, C$, même ordre'],
        ['rR', `Requin : $\\dfrac{${R.OM}}{${R.OB}} = \\dfrac{${R.mark}}{${R.n}}$`],
        ['rB', `Requin : $\\dfrac{${R.ON}}{${R.OC}} \\approx 0{,}568$`],
      ];
      ctx.shuffle(six).forEach(([id, text]) => addCard(id, 'data', text));
      st.cardsLive = true;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        let first = true;
        stampButton((again) => {
          const d = data();
          if (d.length < 3) {
            ctx.sfx.bad();
            ctx.say(T.empty, 'bad');
            return again();
          }
          const carts = new Set(d.map((id) => id[0]));
          if (carts.size > 1) {
            first = false;
            ctx.sfx.bad();
            ctx.say(T.reverseMix, 'bad');
            return again();
          }
          if (carts.has('r')) {
            first = false;
            homeCart(R);
            return trap(cartFrom(R), T.reverseRequin, 'presque', () => {
              homeCart(B);
              paint();
              again();
            });
          }
          st.cardsLive = false;
          st.stamp = 'CONTRÔLÉ';
          if (first) ctx.learn.ok(KEY, 'reverse');
          ctx.sfx.good();
          paint();
          sh.setDock();
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 300);
    };

    // ── VARIER: the trap — Tiago's fiche without the order; then Tiago citing the theorem backwards ──
    const tiago = (next) => {
      const Mi = ctx.story.places.find((p) => p.id === 'garage').set.mini;
      st.name = 'la Mini';
      st.who = ['Tiago', 410];
      homeCart(Mi);
      writtenFiche(Mi, { order: false });
      st.cardsLive = false;
      paint();
      ctx.say(T.tiagoFiche);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.tiagoFiche);
        stampButton(() => {
          roll(cartFrom({ ...Mi, sideM: -1 }), () => {
            ctx.sfx.bad();
            ctx.say(T.tiagoTurn);
            ctx.afterVoice(() => {
              homeCart(Mi);
              clearCards();
              st.formula = '$(MN) \\parallel (BC) \\Rightarrow \\dfrac{OM}{OB} = \\dfrac{ON}{OC}$';
              paint();
              ctx.say(T.tiagoSens);
              ctx.afterVoice(
                () =>
                  askChoice(ctx, sh, { q: T.tiagoQ, id: 'de-tiago', list: S.tiagoList, key: KEY, form: 'trap' }, () => {
                    ctx.say(T.tiagoOk, 'good');
                    ctx.afterVoice(next, 700);
                  }),
                300,
              );
            }, 500);
          });
        });
      }, 300);
    };

    // ── ÉCRIRE: the window was opened after the first sealed proof ──
    const ecrire = () => {
      sh.setDock();
      st.formula = '';
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.finish();
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, tiago, ecrire]).start();
  },
};
