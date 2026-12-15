/**
 * « Le jour du déménagement » — place 1, « Le magasin » (P1: from the data to the property).
 * The DIY store's aisle: one display fills the left of the scene, its measures standing ON it as labels he lights; on
 * the right, Margaux's question card hangs over an arrow with an empty slot, and her binder of six property cards.
 * He lights labels (a tap), carries a card onto the slot, then « Essayer ▸ »: each socket of the card takes one of HIS
 * lit labels (`field.js › playCard`) — a socket left empty stops the card and says what it lacks; a full card plays
 * itself on the furniture and writes what it proved; a label no socket took « n'a pas servi ». VIVRE: the folding desk
 * (the plateau lowered first, one gesture), the wall shelves; DIRE ×2; PRÉVOIR (four displays, a new one after a
 * miss); VARIER (where to lay the square; the shoe cabinet that « looks » parallel; Rémi's card that needs its own
 * conclusion, then his repair); ÉCRIRE, the window.
 */
import {
  BATH_CORNERS,
  SHELF,
  SLOT,
  askCardSvg,
  bathSvg,
  cardAt,
  cardSvg,
  chipSvg,
  cornerSvg,
  cornerTap,
  deskSvg,
  hingeOf,
  ladderSvg,
  nestSvg,
  playCard,
  plateauTip,
  round,
  shelvesSvg,
  stallKey,
  storeDecor,
  tvSvg,
  who,
  zeroSvg,
} from '../field';
import { animate, askChoice, beats, carry, clearVerdict, dock, scene, tap, turnGrip } from './common';

const CARD_IDS = ['rot', 'homo', 'perp', 'thales', 'semblables', 'somme'];

/** The displays: their labels (kind, words, place) and what each card proves on them. */
function displays(S) {
  const D = S.desk;
  const sh = S.shelves;
  return {
    desk: {
      ask: 'deskCardQ',
      labels: [
        { id: 'H', kind: 'centre', tex: '$H$', at: [56, 300], w: 76 },
        { id: 'q90', kind: 'angle', tex: `↻ $${D.turn}^\\circ$`, at: [300, 170], w: 100 },
        { id: 'p47', kind: 'longueur', tex: `$${D.plateau}$ cm`, at: null, w: 96 },
        { id: 'h74', kind: 'longueur', tex: `$${D.hinge}$ cm`, at: [52, 505], w: 84 },
        { id: 'w83', kind: 'longueur', tex: `largeur $${D.width}$ cm`, at: [320, 560], w: 170 },
        { id: 'kg13', kind: 'poids', tex: `$${D.weight}$ kg`, at: [320, 614], w: 110 },
      ],
      proof: { rot: ['H', 'q90', 'p47'] },
      other: { rot: (lit) => (lit.includes('h74') ? 'desk74' : 'desk83') },
      ok: 'deskOk',
      formula: `$HB' = HB = ${D.plateau}$ cm $< ${D.wardrobe}$ cm`,
    },
    shelves: {
      ask: 'shelvesCardQ',
      labels: [
        { id: 'sq1', kind: 'droit', tex: '⊾', at: [196, 290], w: 64 },
        { id: 'sq2', kind: 'droit', tex: '⊾', at: [196, 290 + SHELF.s * sh.gap], w: 64 },
        { id: 't59', kind: 'longueur', tex: `$${sh.tablet}$ cm`, at: [287, 212], w: 96 },
        { id: 'g31', kind: 'longueur', tex: `$${sh.gap}$ cm`, at: [548, 343], w: 88 },
        {
          id: 'ep',
          kind: 'longueur',
          tex: `épaisseur $${String(sh.thick).replace('.', '{,}')}$ cm`,
          at: [320, 600],
          w: 210,
        },
      ],
      proof: { perp: ['sq1', 'sq2'] },
      asked: 'paralleles',
      ok: 'shelvesOk',
      formula: '$(T_1) \\perp (M)$ et $(T_2) \\perp (M)$, donc $(T_1) \\parallel (T_2)$',
    },
    coin: {
      ask: 'coinCardQ',
      labels: [
        { id: 'a1', kind: 'angle', tex: `$${S.coin.big[0]}^\\circ$`, at: [74, 598], w: 70 },
        { id: 'b1', kind: 'angle', tex: `$${S.coin.big[1]}^\\circ$`, at: [306, 598], w: 70 },
        { id: 'a2', kind: 'angle', tex: `$${S.coin.small[0]}^\\circ$`, at: [394, 598], w: 70 },
        { id: 'b2', kind: 'angle', tex: `$${S.coin.small[1]}^\\circ$`, at: [528, 598], w: 70 },
      ],
      proof: { semblables: ['a1', 'b1', 'a2', 'b2'] },
      other: { semblables: 'coinFew', somme: 'coinSomme' },
      ok: 'coinOk',
      formula: '$180 - 37 - 73 = 70$ et $180 - 37 - 70 = 73$',
    },
    tv: {
      ask: 'tvCardQ',
      labels: [
        { id: 'O', kind: 'centre', tex: '$O$', at: [58, 380], w: 70 },
        { id: 't75', kind: 'angle', tex: `↻ $${S.tv.turn}^\\circ$`, at: [250, 340], w: 100 },
        { id: 'a43', kind: 'longueur', tex: `$${S.tv.arm}$ cm`, at: [240, 240], w: 96 },
      ],
      proof: { rot: ['O', 't75', 'a43'] },
      ok: 'tvOk',
      formula: `$OB' = OB = ${S.tv.arm}$ cm`,
    },
    gigognes: {
      ask: 'gigCardQ',
      labels: [
        { id: 'O', kind: 'centre', tex: '$O$', at: [44, 660], w: 64 },
        { id: 'k', kind: 'rapport', tex: `$k = ${String(S.gigognes.k).replace('.', '{,}')}$`, at: [330, 300], w: 150 },
        { id: 'l62', kind: 'longueur', tex: `$${S.gigognes.big}$ cm`, at: [235, 372], w: 96 },
      ],
      proof: { homo: ['O', 'k', 'l62'] },
      ok: 'gigOk',
      formula: `$${String(S.gigognes.k).replace('.', '{,}')} \\times ${S.gigognes.big} = ${String(S.gigognes.small).replace('.', '{,}')}$ cm`,
    },
    echelle: {
      ask: 'echCardQ',
      labels: [
        { id: 'par', kind: 'paralleles', tex: '∥ tablettes', at: [500, 130], w: 160 },
        { id: 'al', kind: 'alignes', tex: 'sangles droites', at: [500, 350], w: 180 },
        { id: 't57', kind: 'longueur', tex: `$${S.echelle.top}$ cm`, at: [300, 92], w: 96 },
        { id: 'b72', kind: 'longueur', tex: `$${S.echelle.bottom}$ cm`, at: [300, 666], w: 96 },
      ],
      proof: { thales: ['par', 'al', 't57', 'b72'] },
      other: { thales: 'echFew' },
      ok: 'echOk',
      formula: `$\\dfrac{OA}{OC} = \\dfrac{${S.echelle.top}}{${S.echelle.bottom}}$`,
    },
  };
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.magasin;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const CARDS = ctx.story.cards;
    const SOCK = ctx.story.sockets;
    const D = displays(S);
    const sc = scene(ctx, { id: ctx.place.id, art: storeDecor() });
    const { sh } = sc;
    const st = {
      view: 'desk',
      lit: [],
      faded: [],
      card: null, // the card on the slot (its id), or 'remi'
      order: [...CARD_IDS],
      deg: 0, // the desk's plateau (0: folded up)
      grip: false,
      stamp: false,
      busy: false,
      tilt: 0,
      level: false,
      marks: [true, true],
      bath: [],
      chips: true,
      formula: '',
      who: 'Anaïs',
      tries: 0,
      ask: '',
    };
    // what the walk reads (apps/web/e2e/moving-day.mjs)
    sh.view.mvState = () => ({
      view: st.view,
      lit: [...st.lit],
      card: st.card,
      deg: st.deg,
      stamp: st.stamp,
      order: [...st.order],
      bath: [...st.bath],
    });

    const disp = () => D[st.view === 'remi' ? 'shelves' : st.view];
    const cardTex = (id) =>
      id === 'remi'
        ? `<span class="mv-cardtext">${T.remiCardQ}</span>`
        : `<span class="mv-cardtext">${CARDS[id].text}<small>${CARDS[id].needs.map((k) => SOCK[k]).join(' · ')}</small></span>`;
    const labelAt = (l) => {
      if (l.at) return l.at;
      // the plateau's label rides on it
      const [hx, hy] = hingeOf(S.desk);
      const [tx, ty] = plateauTip(S.desk, st.deg);
      const mx = (hx + tx) / 2;
      const my = (hy + ty) / 2;
      const a = (st.deg * Math.PI) / 180;
      return [round(mx + 56 * Math.cos(a), 1), round(my + 56 * Math.sin(a), 1)];
    };

    const paint = () => {
      let things = '';
      // the people first: a label standing near them stays on top of them, and answers his hand
      let front = who(st.who, 48, 704, 0.6) + zeroSvg(566, 704, 0.62);
      const d = disp();
      if (st.view === 'desk') things += deskSvg(S.desk, st.deg, { grip: st.grip });
      else if (st.view === 'shelves' || st.view === 'shoe' || st.view === 'remi')
        things += shelvesSvg(S.shelves, { level: st.level, tilt: st.tilt, marks: st.marks });
      else if (st.view === 'coin') things += cornerSvg(S.coin);
      else if (st.view === 'tv') things += tvSvg(S.tv);
      else if (st.view === 'gigognes') things += nestSvg(S.gigognes);
      else if (st.view === 'echelle') things += ladderSvg(S.echelle);
      else if (st.view === 'bath') {
        things += bathSvg(st.bath);
        for (const [id, at] of Object.entries(BATH_CORNERS)) if (!st.bath.includes(id)) front += cornerTap(id, at);
      }
      // the labels standing on the display
      const plates = [];
      if (d && st.chips)
        for (const l of d.labels) {
          const at = labelAt(l);
          front += chipSvg(l.id, at[0], at[1], l.w, {
            lit: st.lit.includes(l.id),
            cls: st.faded.includes(l.id) ? 'is-faded' : '',
          });
          plates.push([`lab-${l.id}`, l.tex, at[0], at[1], `mv-chiptext ${st.lit.includes(l.id) ? 'is-lit' : ''}`]);
        }
      // the question card, the slot, the binder
      things += askCardSvg(Boolean(st.card));
      let pieces = '';
      st.order.forEach((id, i) => {
        const [x, y] = cardAt(i);
        pieces += cardSvg(x, y, { id: `card:${id}`, cls: st.card === id ? 'is-used' : '' });
      });
      if (st.card)
        front += cardSvg(SLOT.x + SLOT.w / 2, SLOT.y + SLOT.h / 2, { cls: `is-slot ${st.stamp ? 'is-proved' : ''}` });
      if (st.stamp)
        front += `<g class="mv-stamp"><rect x="480" y="120" width="120" height="40" rx="8" transform="rotate(-8 540 140)"/></g>`;
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.set('front', front);
      // the plates (KaTeX words): the labels, the question, the cards
      for (const k of sc.sh.scene.querySelectorAll('[data-mv-plate]'))
        if (/^(lab|card|slot)-/.test(k.dataset.mvPlate)) k.remove();
      for (const p of plates) sc.plate(...p);
      sc.plate('ask', st.ask, SLOT.x + SLOT.w / 2, 103, 'mv-asktext');
      st.order.forEach((id, i) => {
        const [x, y] = cardAt(i);
        sc.plate(`card-${id}`, cardTex(id), x, y, `mv-cardplate ${st.card === id ? 'is-used' : ''}`);
      });
      if (st.card)
        sc.plate('slot-card', cardTex(st.card), SLOT.x + SLOT.w / 2, SLOT.y + SLOT.h / 2, 'mv-cardplate is-slot');
      sc.plate('stamp', st.stamp ? 'Prouvé' : '', 540, 140, 'mv-stamptext');
      sc.plate('formula', st.formula, 480, 28, 'mv-formula');
    };

    // ── the labels he lights, the card he carries onto the slot ──
    let chipsLive = () => false;
    tap(
      ctx,
      sc,
      'lab',
      (id) => {
        clearVerdict(ctx);
        st.lit = st.lit.includes(id) ? st.lit.filter((x) => x !== id) : [...st.lit, id];
        st.faded = [];
        ctx.sfx.tap?.();
        paint();
      },
      () => chipsLive(),
    );
    let cardsLive = () => false;
    carry(ctx, sc, {
      piece: (pid) => {
        if (!cardsLive() || !pid.startsWith('card:')) return null;
        const id = pid.slice(5);
        const at = cardAt(st.order.indexOf(id));
        return { at, svg: (x, y) => cardSvg(x, y, { ghost: CARDS[id].name }) };
      },
      copy: () => true,
      targets: () => [{ c: [SLOT.x + SLOT.w / 2, SLOT.y + SLOT.h / 2] }],
      drop: (pid) => {
        clearVerdict(ctx);
        st.card = pid.slice(5);
        st.stamp = false;
        ctx.sfx.tap?.();
        paint();
        return true;
      },
      click: (pid) => {
        // a mouse-only student: a click on a card lays it on the slot
        clearVerdict(ctx);
        st.card = pid.slice(5);
        st.stamp = false;
        ctx.sfx.tap?.();
        paint();
      },
      miss: () => clearVerdict(ctx),
      radius: 150,
    });

    // ── the plateau, turned by its grip (free play: it shows the situation, it never answers) ──
    let onPlateau = () => {};
    turnGrip(ctx, sc, 'plateau', {
      live: () => st.grip && !st.busy,
      angleOf: ([x, y]) => {
        const [hx, hy] = hingeOf(S.desk);
        const a = (Math.atan2(x - hx, hy - y) * 180) / Math.PI;
        return Math.max(0, Math.min(90, Math.round(a)));
      },
      move: (deg) => {
        st.deg = deg;
        paint();
      },
      end: (deg) => {
        st.deg = deg >= 85 ? 90 : deg;
        paint();
        onPlateau(st.deg);
      },
      click: () => {
        animate(
          ctx,
          6,
          50,
          (k) => {
            st.deg = Math.round(90 * k);
            paint();
          },
          () => onPlateau(90),
        );
      },
    });

    const tryBtn = () => {
      const b = ctx.button(T.tryBtn, 'mv-try', 'k2-btn--go');
      b.onclick = () => st.onTry?.();
      return b;
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDesk, done: k > 0 },
          { text: T.goalShelves, done: k > 1 },
        ],
        ctx.place.name,
      );

    /** A display dealt: its labels out, the slot empty, the cards dealt anew. */
    const deal = (view) => {
      st.view = view;
      st.lit = [];
      st.faded = [];
      st.card = null;
      st.stamp = false;
      st.order = ctx.shuffle([...CARD_IDS]);
      st.ask = D[view] ? T[D[view].ask] : '';
      st.formula = '';
      st.tries = 0;
      paint();
    };

    /**
     * « Essayer »: HIS card plays HIS lit labels. → 'ok' | 'stall' | 'other' (and says it). `play(done)`: the card's own
     * motion on the furniture before the verdict.
     */
    const judge = (play = (done) => done()) => {
      if (!st.card) {
        ctx.sfx.bad();
        ctx.say(T.noCard, 'bad');
        return null;
      }
      const d = disp();
      const res = playCard({ ...CARDS[st.card], id: st.card }, st.lit, d);
      st.tries += 1;
      if (res.stall) {
        ctx.sfx.bad();
        if (res.asked) ctx.learn.miss('circulaire', {});
        ctx.say(T[stallKey(res)], 'bad');
        return 'stall';
      }
      if (res.other) {
        ctx.sfx.bad();
        ctx.say(T[res.other] ?? T.other, 'bad');
        return 'other';
      }
      st.busy = true;
      play(() => {
        st.busy = false;
        st.stamp = true;
        st.formula = d.formula;
        st.faded = st.lit.filter((id) => !res.used.includes(id));
        paint();
        ctx.sfx.good();
        ctx.say(T[d.ok], 'good');
      });
      return 'ok';
    };
    /** What he lit and no socket took, said once the verdict is said. */
    const unused = (then) => {
      const d = disp();
      const left = st.faded.map((id) =>
        d.labels
          .find((l) => l.id === id)
          ?.tex.replace(/\$/g, '')
          .replace('{,}', ','),
      );
      if (!left.length) return then();
      ctx.afterVoice(() => {
        ctx.say(T.unused(left.join(', ')));
        ctx.afterVoice(then, 500);
      }, 300);
    };

    // ── VIVRE 1: the folding desk — the plateau lowered first, then the question ──
    const desk = (next) => {
      deal('desk');
      st.ask = '';
      st.grip = true;
      st.chips = false;
      paint();
      goals(0);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.desk);
        dock(ctx, sh, T.deskPlayQ, T.deskHow);
      }, 300);
      let asked = false;
      onPlateau = (deg) => {
        if (asked || deg < 90) return;
        asked = true;
        st.chips = true;
        st.ask = T.deskCardQ;
        paint();
        ctx.afterVoice(() => {
          ctx.say(T.deskAsk);
          chipsLive = () => !st.busy && !st.stamp;
          cardsLive = () => !st.busy && !st.stamp;
          dock(ctx, sh, T.cardQ, T.cardHow, tryBtn());
        }, 400);
      };
      st.onTry = () => {
        const v = judge((done) => {
          st.deg = 0;
          paint();
          animate(
            ctx,
            9,
            60,
            (k) => {
              st.deg = Math.round(90 * k);
              paint();
            },
            done,
          );
        });
        if (v === 'ok') {
          if (st.tries === 1) ctx.learn.ok(KEY, 'choose');
          ctx.later(
            () =>
              ctx.afterVoice(
                () =>
                  unused(() => {
                    goals(1);
                    next();
                  }),
                600,
              ),
            700,
          );
        }
      };
    };

    // ── VIVRE 2: the wall shelves ──
    const shelves = (next) => {
      onPlateau = () => {};
      st.grip = false;
      st.chips = true;
      deal('shelves');
      sh.setDock();
      ctx.say(T.shelves);
      ctx.afterVoice(() => dock(ctx, sh, T.cardQ, T.cardHow, tryBtn()), 300);
      st.onTry = () => {
        const v = judge();
        if (v === 'ok') {
          if (st.tries === 1) ctx.learn.ok(KEY, 'choose');
          ctx.afterVoice(
            () =>
              unused(() => {
                goals(2);
                ctx.say(T.anais1);
                ctx.afterVoice(() => {
                  ctx.say(T.anais2);
                  ctx.afterVoice(next, 700);
                }, 500);
              }),
            600,
          );
        }
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      chipsLive = () => false;
      cardsLive = () => false;
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ma-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ma-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          600,
        );
      });
    };

    // ── PRÉVOIR: a display dealt; HIS card and HIS labels; a new display after a miss ──
    const predict = (next) => {
      const views = ['coin', 'tv', 'gigognes', 'echelle'];
      let n = 0;
      const one = () => {
        deal(views[n % views.length]);
        st.who = 'Margaux';
        paint();
        chipsLive = () => !st.busy && !st.stamp;
        cardsLive = () => !st.busy && !st.stamp;
        ctx.say(T[`${{ coin: 'coin', tv: 'tv', gigognes: 'gig', echelle: 'ech' }[st.view]}Ask`]);
        ctx.afterVoice(() => dock(ctx, sh, T.cardQ, T.cardHow, tryBtn()), 300);
        st.onTry = () => {
          if (st.busy || st.stamp) return;
          const v = judge();
          if (v === null) return;
          if (v === 'ok') {
            ctx.learn.ok(KEY, 'predict');
            ctx.afterVoice(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
            }, 400);
            return;
          }
          // a prediction is run, then a new display is dealt (never the right card shown)
          chipsLive = () => false;
          cardsLive = () => false;
          sh.setDock();
          ctx.afterVoice(() => {
            ctx.say(T.predNext);
            n += 1;
            ctx.afterVoice(one, 500);
          }, 900);
        };
      };
      ctx.say(T.predict);
      ctx.afterVoice(one, 300);
    };

    // ── VARIER: the reverse — where to lay the square for the card to work ──
    const reverse = (next) => {
      chipsLive = () => false;
      cardsLive = () => false;
      st.view = 'bath';
      st.bath = [];
      st.lit = [];
      st.card = 'perp';
      st.stamp = false;
      st.ask = T.shelvesCardQ;
      st.formula = '';
      st.who = 'Anaïs';
      paint();
      sh.setDock();
      ctx.say(T.reverse);
      let done = false;
      st.onCorner = (id) => {
        if (done || st.bath.includes(id)) return;
        clearVerdict(ctx);
        st.bath = [...st.bath, id];
        paint();
        if (id === 'other') {
          done = true;
          st.stamp = true;
          st.formula = '$(T_1) \\perp (M)$ et $(T_2) \\perp (M)$, donc $(T_1) \\parallel (T_2)$';
          paint();
          ctx.sfx.good();
          if (st.bath.length === 1) ctx.learn.ok(KEY, 'reverse');
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 800);
          return;
        }
        ctx.sfx.bad();
        ctx.say(id === 'floor' ? T.revFloor : T.revFront, 'bad');
      };
      ctx.afterVoice(() => dock(ctx, sh, T.reverseQ, T.reverseHow), 300);
    };
    tap(
      ctx,
      sc,
      'corner',
      (id) => st.onCorner?.(id),
      () => st.view === 'bath',
    );

    // ── VARIER: the trap — the shoe cabinet that « looks » parallel ──
    const trap = (next) => {
      st.view = 'shoe';
      st.chips = false;
      st.marks = [false, false];
      st.tilt = S.shoe.tilt;
      st.card = null;
      st.stamp = false;
      st.ask = T.shelvesCardQ;
      st.formula = '';
      st.who = 'Rémi';
      paint();
      sh.setDock();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'ma-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.level = true;
            st.who = 'Anaïs';
            paint();
            ctx.say(T.level, 'good');
            ctx.afterVoice(next, 800);
          }),
        300,
      );
    };

    // ── VARIER: Rémi's card, which needs what Margaux wants to prove; then his repair ──
    const remi = (next) => {
      st.view = 'remi';
      st.level = false;
      st.tilt = 0;
      st.marks = [true, true];
      st.chips = true;
      st.lit = ['sq1', 'sq2'];
      st.card = 'remi';
      st.stamp = false;
      st.ask = T.shelvesCardQ;
      st.who = 'Rémi';
      paint();
      sh.setDock();
      ctx.say(T.remi);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.remiQ, id: 'ma-remi', list: S.remiList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.remiOk, 'good');
            ctx.afterVoice(() => {
              // the repair: he lays the right card himself, on the same lit labels
              st.view = 'shelves';
              st.card = null;
              st.order = ctx.shuffle([...CARD_IDS]);
              paint();
              chipsLive = () => !st.busy && !st.stamp;
              cardsLive = () => !st.busy && !st.stamp;
              dock(ctx, sh, T.cardQ, T.cardHow, tryBtn());
              st.onTry = () => {
                if (judge() === 'ok') ctx.afterVoice(next, 800);
              };
            }, 500);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      chipsLive = () => false;
      cardsLive = () => false;
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([desk, shelves, dire, predict, reverse, trap, remi, ecrire]).start();
  },
};
