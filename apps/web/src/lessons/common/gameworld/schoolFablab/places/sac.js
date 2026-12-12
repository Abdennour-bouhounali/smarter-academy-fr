/**
 * « Le fablab du collège » — place 2, « Le sac des jetons d'or » (P2: the frequency settles). The maths room: the kit's
 * cloth bag (25 tokens, 9 golden), the 3eB's 24 tally cards pinned in six bundles, the whiteboard's STRIPS (one axis
 * 0–100 %, one row per number of draws — the rows are categories, never a scale), the tableur's lever. VIVRE: ten draws
 * by hand (7 golden: 70 %, typed); the bundles carried onto the pile, the first three frequencies typed, the next three
 * rows write themselves; DIRE, then the lever: 10 000 draws, 35,94 %, the probability's dashed line. PRÉVOIR (a flag
 * planted on the last row, or typed, then the lever; a new bag after a miss). VARIER (a sealed bag: he paints its twin's
 * tokens; the dome pawn: two faces, not two equal chances; Bastien's label of ten draws). ÉCRIRE, the window
 * `stabiliser`. Every count is DATA, every series built from it (`field.js › seriesOf`).
 */
import { fr } from '../../kit2d/num';
import {
  BAG,
  COLORS,
  PILE,
  bagSvg,
  boardSvg,
  bundleAt,
  bundleSvg,
  corkboardSvg,
  countAt,
  domeSvg,
  leverSvg,
  pctAt,
  pctOf,
  pctTxt,
  pctX,
  pileSvg,
  roomSvg,
  rowY,
  seriesOf,
  sumOf,
  tokenSvg,
  txt,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  beats,
  carry,
  clearVerdict,
  press,
  scene,
  showGesture,
  slide,
  tap,
  twin,
} from './common';

const nb = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const LABELS = ['mes 10', '25', '50', '100', '200', '400', '600', '10 000'];
const CHECK = [10, 25, 50, 100, 200, 400, 600, 10000];
const TOKENS = (i) => [380 + 36 * (i % 13), 606 + 50 * Math.floor(i / 13)];
const OPEN_BAG = [890, 632];
const DOME_AT = [860, 650]; // beside the class's pile, never on it

export default {
  enter(ctx) {
    const T = ctx.story.talk.sac;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: roomSvg() });
    const { sh } = sc;
    const st = {
      rows: LABELS.map((label) => ({ label, dot: null })),
      each: [],
      line: null,
      flag: null,
      flagLive: false,
      bundles: [], // { gold, cards, label } pinned on the cork board, in order
      pooled: 0,
      pile: null, // { gold, draws } or null (no tray)
      hand: { n: 0, gold: 0 },
      out: null, // the token out of the bag: 'or' | 'blanc' | …
      bag: { label: '', sealed: false, show: true },
      lever: { show: false, live: false, down: false },
      tokens: null, // the twin bag's 25 tokens: true = violet
      openBag: false,
      dome: null, // { up } or null
      label: null, // Bastien's label: its text
      rowPiece: false,
      person: 'Maëlle',
      phase: 'hand',
      pileWord: 'dorés',
      ready: false, // the next bundle may be taken (after its question, never during one)
      count: '', // the count written beside the bag
      formula: '',
    };
    // what the walk reads (apps/web/e2e/school-fablab.mjs)
    sh.view.fbState = () => ({
      hand: { ...st.hand },
      pooled: st.pooled,
      pile: st.pile ? { ...st.pile } : null,
      rows: st.rows.map((r) => r.dot),
      flag: st.flag,
      violet: st.tokens ? st.tokens.filter(Boolean).length : null,
      dome: st.dome,
      label: st.label,
      lever: st.lever.live,
      bagLive: Boolean(onBag),
      domeLive: Boolean(onDome),
    });

    const paint = () => {
      // the cork board while bundles wait on it
      let things = st.bundles.some((b) => !b.gone) ? corkboardSvg() : '';
      st.bundles.forEach((b, i) => {
        if (b.gone) return;
        const [x, y] = bundleAt(i);
        if (i !== st.pooled || !st.ready) things += `<g class="fb-wait">${bundleSvg(x, y, b.cards, b.label)}</g>`;
      });
      things += boardSvg({ rows: st.rows, each: st.each, line: st.line, flag: st.flag, flagRow: st.rows.length - 1 });
      things += txt(340, 522, 'tirages', { size: 13, cls: 'fb-caption' });
      if (st.pile) things += pileSvg(`${fr(st.pile.gold)} ${st.pileWord} sur ${fr(st.pile.draws)}`);
      if (st.lever.show) things += leverSvg(st.lever.down, st.lever.live);
      if (st.bag.show) {
        things += bagSvg({ label: st.bag.label, sealed: st.bag.sealed, cls: st.bag.live ? 'is-live' : '' });
        if (st.out) things += tokenSvg(BAG[0], 420, st.out, { r: 20, cls: 'is-out' });
      }
      if (st.count) things += txt(BAG[0], 630, st.count, { size: 16, cls: 'fb-countline' });
      if (st.label)
        things += `<g data-fb-label transform="translate(120 404)"><rect x="-104" y="-24" width="208" height="48" rx="8" fill="#fffbe6" stroke="#d9a441" stroke-width="2.5"/>${txt(0, -4, 'Probabilité de l’or :', { size: 13, cls: 'fb-caption' })}${txt(0, 16, st.label, { size: 15, cls: 'fb-labeltxt' })}</g>`;
      if (st.tokens)
        st.tokens.forEach((v, i) => {
          const [x, y] = TOKENS(i);
          things += tokenSvg(x, y, v ? 'violet' : 'blanc', { attr: ` data-fb-tok="${i}"` });
        });
      if (st.tokens)
        things += txt(596, 586, `${st.tokens.filter(Boolean).length} violets sur 25`, {
          size: 16,
          cls: 'fb-countline',
        });
      if (st.dome)
        things +=
          domeSvg(DOME_AT[0], DOME_AT[1], st.dome.up, 'dome') +
          txt(DOME_AT[0], DOME_AT[1] + 58, st.dome.said ?? '', { size: 15, cls: 'fb-caption' });
      things += (st.person ? who(st.person, 700, 708, 0.72) : '') + zeroSvg(272, 704, 0.95);
      sc.set('things', things);
      let pieces = '';
      const b = st.bundles[st.pooled];
      if (b && !b.gone && st.ready) {
        const [x, y] = bundleAt(st.pooled);
        pieces += bundleSvg(x, y, b.cards, b.label, 'bundle');
      }
      if (st.openBag)
        pieces += `<g transform="translate(${OPEN_BAG[0]} ${OPEN_BAG[1]}) scale(0.62)">${bagSvg({ x: 0, y: 0, piece: 'open', label: 'ouvert', labelSize: 24 })}</g>`;
      if (st.rowPiece) {
        const r = st.rows[st.rows.length - 1];
        pieces += `<g data-fb-piece="row" class="fb-rowchip" transform="translate(${pctX(r.dot).toFixed(1)} ${rowY(st.rows.length - 1)})"><circle r="30" class="fb-hit"/><rect x="-46" y="-16" width="92" height="32" rx="16" fill="${COLORS.bleu}"/>${txt(0, 6, `${pctTxt(r.dot)} %`, { size: 15, cls: 'fb-chiptxt' })}</g>`;
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'fb-formula');
    };

    // ── the bag pressed: one token comes out, is shown, goes back ──
    let onBag = null;
    press(ctx, sc, 'bag', { down: () => onBag?.() });
    let onLever = null;
    press(ctx, sc, 'press', {
      down: (v) => (v === 'lever' && st.lever.live ? onLever?.() : v === 'dome' ? onDome?.() : null),
    });
    let onDome = null;
    let onTok = null;
    tap(ctx, sc, 'tok', (i) => onTok?.(Number(i)));
    /** The rows of a run of 10 000 fill from top to bottom (`series`), then `done`. */
    let fillGen = 0; // a new board stops the run still filling the old one
    const fillRows = (series, done, key = 'dot') => {
      fillGen += 1;
      const gen = fillGen;
      let k = 0;
      const one = () => {
        if (gen !== fillGen) return;
        if (k >= CHECK.length) {
          done?.();
          return;
        }
        st.rows[k][key] = pctOf(countAt(series, CHECK[k]), CHECK[k]);
        if (key === 'dot') st.rows[k].write = k === CHECK.length - 1;
        st.rows[k].fresh = true;
        k += 1;
        ctx.sfx.tap?.();
        paint();
        ctx.later(one, 220);
      };
      one();
    };
    // the flag: dragged along the last row, snapped to 1 %
    let onFlag = null;
    slide(ctx, sc, {
      live: (id) => id === 'flag' && st.flagLive,
      zone: (at) => (st.flagLive && Math.abs(at[1] - rowY(st.rows.length - 1)) < 30 && at[0] > 370 ? 'flag' : null),
      move: (id, at) => {
        const p = pctAt(at[0]);
        if (p === st.flag) return;
        st.flag = p;
        paint();
        onFlag?.(p);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalHand, done: k > 0 },
          { text: T.goalPile, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE, goal 1: ten draws by hand ──
    const hand = (next) => {
      ctx.say(T.hello);
      st.bag.live = true;
      paint();
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.note);
        showGesture(ctx, sh, T.handQ, T.handHow);
        const series = seriesOf(S.hand.draws, S.hand.gold, ctx.rand);
        let busy = false;
        onBag = () => {
          if (busy || st.hand.n >= S.hand.draws) return;
          busy = true;
          const gold = series[st.hand.n];
          st.out = gold ? 'or' : 'blanc';
          st.hand.n += 1;
          if (gold) st.hand.gold += 1;
          st.count = `${st.hand.gold} dorés sur ${st.hand.n} tirages`;
          st.rows[0].dot = pctOf(st.hand.gold, st.hand.n);
          st.rows[0].hidden = true; // drawn once he has typed it: the board never answers for him
          ctx.sfx.tap?.();
          paint();
          ctx.later(() => {
            st.out = null;
            busy = false;
            paint();
            if (st.hand.n < S.hand.draws) return;
            onBag = null;
            st.bag.live = false;
            paint();
            askNumber(
              ctx,
              sh,
              {
                q: T.handQ2,
                small: T.handSmall,
                unit: '%',
                id: 'sa-hand',
                key: 'stabiliser',
                form: 'apply',
                ev: ['stabiliser', 70],
                judge: (v) => {
                  if (v === 70) return true;
                  if (v > 0 && v < 1) return { say: T.freqDecimal(fr(v)) };
                  return { say: T.handNo(fr(v)), family: 'denominateur' };
                },
              },
              () => {
                st.rows[0].mine = 70;
                st.rows[0].hidden = false;
                st.rows[0].write = true;
                goals(1);
                paint();
                ctx.say(T.handOk, 'good');
                ctx.afterVoice(next, 900);
              },
            );
          }, 650);
        };
      }, 300);
    };

    // ── VIVRE, goal 2: the class's pile, bundle by bundle ──
    const pile = (next) => {
      let c = 0;
      st.bundles = S.bundles.map((cards) => {
        const gold = S.cards.slice(c, c + cards);
        c += cards;
        return { cards, golds: gold, gold: sumOf(gold), label: `${sumOf(gold)} dorés` };
      });
      st.phase = 'pile';
      st.pile = { gold: 0, draws: 0 };
      st.count = '';
      paint();
      ctx.say(T.pile);
      const pooled = (i) => {
        const b = st.bundles[i];
        b.gone = true;
        st.ready = false;
        st.pile.gold += b.gold;
        st.pile.draws += S.per * b.cards;
        const cards = b.golds.map((g) => pctOf(g, S.per));
        const k = i + 1;
        st.rows[k].dot = pctOf(st.pile.gold, st.pile.draws);
        st.rows[k].fresh = true;
        // while its frequency is asked, the row's dot and its cards' dots wait: the board never answers for him
        st.rows[k].hidden = i < 3;
        if (i >= 3) st.each.push(...cards);
        st.pooled = i + 1;
        st.formula = `$\\dfrac{${st.pile.gold}}{${st.pile.draws}}$`;
        ctx.sfx.tap?.();
        paint();
        if (i < 3) {
          const right = pctOf(st.pile.gold, st.pile.draws);
          askNumber(
            ctx,
            sh,
            {
              q: T.freqQ(st.pile.gold, st.pile.draws),
              small: T.freqSmall,
              unit: '%',
              id: `sa-freq-${i}`,
              key: 'stabiliser',
              form: 'apply',
              ev: ['stabiliser', right],
              judge: (v) => {
                st.rows[k].mine = v >= 0 && v <= 100 ? v : null;
                st.rows[k].bad = v !== right;
                paint();
                if (v === right) return true;
                if (v > 0 && v < 1) return { say: T.freqDecimal(fr(v)) };
                if (i > 0 && v === pctOf(st.pile.gold, S.per))
                  return { say: T.freqDenom(st.pile.gold), family: 'denominateur' };
                return { say: T.freqNo(fr(v)) };
              },
            },
            () => {
              st.rows[k].hidden = false;
              st.each.push(...cards);
              st.rows[k].write = true;
              st.formula = `$\\dfrac{${st.pile.gold}}{${st.pile.draws}} = ${pctTxt(right)}\\,\\%$`;
              paint();
              ctx.say(T.freqOk, 'good');
              ctx.afterVoice(ask, 500);
            },
          );
          return;
        }
        st.rows[k].write = true;
        paint();
        ctx.later(ask, 700);
      };
      const ask = () => {
        if (st.pooled >= st.bundles.length) {
          sh.setDock();
          goals(2);
          st.formula = '';
          paint();
          ctx.say(T.settled);
          ctx.afterVoice(next, 600);
          return;
        }
        if (st.pooled === 3) ctx.say(T.alone);
        st.ready = true;
        paint();
        showGesture(ctx, sh, T.pileQ, T.pileHow);
      };
      carry(ctx, sc, {
        radius: 140,
        piece: (id) => {
          const b = st.bundles[st.pooled];
          if (id !== 'bundle' || !b || b.gone || st.phase !== 'pile' || !st.ready) return null;
          const at = bundleAt(st.pooled);
          return { at, svg: (x, y) => bundleSvg(x, y, b.cards, b.label) };
        },
        targets: () => [{ c: [PILE.x + PILE.w / 2, PILE.y + PILE.h / 2] }],
        drop: () => {
          clearVerdict(ctx);
          pooled(st.pooled);
          return true;
        },
        click: () => {
          clearVerdict(ctx);
          pooled(st.pooled);
        },
      });
      ctx.afterVoice(ask, 300);
    };

    // ── DIRE, then the lever ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'sa-dire1', list: S.dire1, key: 'stabiliser', form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(
              ctx,
              sh,
              { q: T.dire2Q, id: 'sa-dire2', list: S.dire2, key: 'stabiliser', form: 'explain' },
              () => {
                ctx.say(T.named2, 'good');
                st.lever = { show: true, live: true, down: false };
                paint();
                showGesture(ctx, sh, T.leverQ, T.leverHow);
                onLever = () => {
                  onLever = null;
                  st.lever = { show: true, live: false, down: true };
                  st.rows[7].dot = pctOf(S.lever.gold, S.lever.draws);
                  st.rows[7].write = true;
                  st.rows[7].fresh = true;
                  st.formula = `$\\dfrac{${nb(S.lever.gold)}}{10\\,000} = ${pctTxt(pctOf(S.lever.gold, S.lever.draws))}\\,\\%$`;
                  ctx.sfx.tap?.();
                  paint();
                  ctx.later(() => {
                    st.line = pctOf(S.bag.gold, S.bag.tokens);
                    st.lever.down = false;
                    paint();
                    sh.setDock();
                    ctx.say(T.leverDone, 'good');
                    ctx.afterVoice(next, 900);
                  }, 600);
                };
              },
            ),
          500,
        );
      });
    };
    // the gold bag's rows, kept to come back to them (Bastien's label)
    let goldRows = null;
    let goldEach = [];

    // ── PRÉVOIR: another bag; his flag, then the lever ──
    const predict = (next) => {
      goldRows = st.rows.map((r) => ({ ...r, fresh: false }));
      goldEach = st.each;
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const b = S.predict[k % S.predict.length];
        fillGen += 1;
        st.rows = LABELS.map((label, i) => ({ label: i === 0 ? '10' : label, dot: null }));
        st.each = [];
        st.line = null;
        st.pile = null;
        st.bag = { label: `${b.k} sur ${b.tokens}`, sealed: false, show: true };
        st.flag = 50;
        st.flagLive = true;
        st.lever = { show: true, live: false, down: false };
        st.formula = '';
        paint();
        const right = pctOf(b.k, b.tokens);
        const asked = askNumber(
          ctx,
          sh,
          {
            q: T.flagQ(b),
            small: T.flagHow,
            unit: '%',
            id: `sa-pred-${k}`,
            key: 'stabiliser',
            form: 'predict',
            ev: ['stabiliser', right],
            judge: (v) => {
              st.flagLive = false;
              onFlag = null;
              if (v >= 0 && v <= 100) st.flag = v;
              st.lever.down = true;
              paint();
              const series = seriesOf(10000, b.hits, ctx.rand);
              const dealt = k;
              fillRows(series, () => {
                if (dealt !== k) return; // another bag has come: this run's line is not its line
                st.lever.down = false;
                st.formula = `$\\dfrac{${nb(b.hits)}}{10\\,000} = ${pctTxt(pctOf(b.hits, 10000))}\\,\\%$`;
                paint();
              });
              if (Math.abs(v - right) < 1e-9) return true;
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1800),
                60,
              );
              return {
                say: T.predNo(fr(v), b.color),
                next: true,
                family: v === b.k ? 'denominateur' : v === 50 ? 'deux-issues' : undefined,
              };
            },
          },
          () => {
            ctx.later(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(why, 900);
            }, 2000);
          },
        );
        const write = twin(
          ctx,
          asked.field,
          (v) => v >= 0 && v <= 100,
          (v) => {
            if (!st.flagLive) return;
            st.flag = v;
            paint();
          },
        );
        onFlag = (p) => write(p);
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'sa-why', list: S.predWhy, key: 'stabiliser', form: 'explain' }, () => {
          st.flag = null;
          next();
        });
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the sealed bag; he paints its twin's tokens, then carries the open bag onto them ──
    const reverse = (next) => {
      const sealed = seriesOf(10000, S.sealed.hits, ctx.rand);
      st.rows = LABELS.map((label, i) => ({ label: i === 0 ? '10' : label, dot: null }));
      CHECK.forEach((m, i) => {
        st.rows[i].sealed = pctOf(countAt(sealed, m), m);
      });
      st.bag = { label: 'scellé', sealed: true, show: true };
      st.lever = { show: false, live: false, down: false };
      st.tokens = Array(25).fill(false);
      st.openBag = true;
      st.person = null;
      st.phase = 'reverse';
      st.formula = `$\\dfrac{1\\,207}{10\\,000} = 12{,}07\\,\\%$`;
      paint();
      ctx.say(T.reverse);
      showGesture(ctx, sh, T.reverseQ, T.reverseHow);
      onTok = (i) => {
        if (!st.tokens) return;
        clearVerdict(ctx);
        st.tokens[i] = !st.tokens[i];
        ctx.sfx.tap?.();
        paint();
      };
      let first = true;
      const pour = () => {
        const k = st.tokens.filter(Boolean).length;
        if (!k) {
          ctx.sfx.bad();
          ctx.say(T.revEmpty, 'bad');
          return;
        }
        clearVerdict(ctx);
        st.rows.forEach((r) => {
          r.dot = null;
        });
        const his = seriesOf(10000, S.bag25[k], ctx.rand);
        fillRows(his, () => {
          if (k === S.sealed.k) {
            st.openBag = false;
            onTok = null;
            ctx.sfx.good();
            if (first) ctx.learn.ok('stabiliser', 'reverse');
            ctx.say(T.revOk, 'good');
            ctx.afterVoice(next, 900);
            return;
          }
          first = false;
          ctx.sfx.bad();
          ctx.learn.miss('peu-essais', {});
          ctx.say(k < S.sealed.k ? T.revLow : T.revHigh, 'bad');
        });
      };
      carry(ctx, sc, {
        radius: 220,
        piece: (id) =>
          id === 'open' && st.openBag
            ? {
                at: OPEN_BAG,
                svg: (x, y) =>
                  `<g transform="translate(${x} ${y}) scale(0.62)">${bagSvg({ x: 0, y: 0, label: 'ouvert' })}</g>`,
              }
            : null,
        targets: () => [{ c: [596, 630] }],
        drop: () => {
          pour();
          return false;
        },
        click: () => pour(),
      });
    };

    // ── VARIER, the trap: the dome pawn ──
    const dome = (next) => {
      st.tokens = null;
      st.openBag = false;
      st.bag = { label: '', sealed: false, show: false };
      st.person = 'Bastien';
      st.phase = 'dome';
      st.pileWord = 'en haut';
      st.dome = { up: true, said: '' };
      st.rows = [
        { label: '50', dot: null },
        { label: '200', dot: null },
        { label: '1 400', dot: null },
      ];
      st.each = [];
      st.formula = '';
      paint();
      ctx.say(T.dome);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.domeQ, T.domeHow);
        onDome = () => {
          onDome = null;
          const up = ctx.rand() < 0.32;
          st.dome = { up, said: up ? 'dôme en haut' : 'dôme en bas' };
          ctx.sfx.tap?.();
          paint();
          ctx.later(sheet, 900);
        };
      }, 300);
      const sheet = () => {
        let before = [0, 0];
        st.bundles = S.dome.pool.map(([g, n], i) => {
          const b = {
            cards: (n - before[1]) / S.dome.flips,
            gold: g - before[0],
            golds: [],
            label: `${g - before[0]} en haut`,
          };
          before = [g, n];
          void i;
          return b;
        });
        st.pooled = 0;
        st.pile = { gold: 0, draws: 0 };
        st.ready = true; // no question between the dome's bundles
        paint();
        ctx.say(T.domeSheet);
        showGesture(ctx, sh, T.pileQ, T.pileHow);
        const pooledDome = () => {
          const i = st.pooled;
          const b = st.bundles[i];
          b.gone = true;
          st.pile.gold += b.gold;
          st.pile.draws += S.dome.flips * b.cards;
          st.rows[i].dot = pctOf(st.pile.gold, st.pile.draws);
          st.rows[i].write = true;
          st.rows[i].fresh = true;
          st.pooled = i + 1;
          st.formula = `$\\dfrac{${st.pile.gold}}{${nb(st.pile.draws)}} = ${pctTxt(pctOf(st.pile.gold, st.pile.draws))}\\,\\%$`;
          ctx.sfx.tap?.();
          paint();
          if (st.pooled < st.bundles.length) return;
          ctx.later(
            () =>
              askChoice(
                ctx,
                sh,
                { q: T.domeWhyQ, id: 'sa-dome', list: S.domeWhy, key: 'stabiliser', form: 'decide' },
                () => {
                  ctx.say(T.domeOk, 'good');
                  ctx.afterVoice(next, 900);
                },
              ),
            600,
          );
        };
        carry(ctx, sc, {
          radius: 140,
          piece: (id) => {
            const b = st.bundles[st.pooled];
            if (id !== 'bundle' || !b || b.gone || st.phase !== 'dome') return null;
            return { at: bundleAt(st.pooled), svg: (x, y) => bundleSvg(x, y, b.cards, b.label) };
          },
          targets: () => [{ c: [PILE.x + PILE.w / 2, PILE.y + PILE.h / 2] }],
          drop: () => {
            pooledDome();
            return true;
          },
          click: () => pooledDome(),
        });
      };
    };

    // ── VARIER: Bastien's label of ten draws; the last row carried onto it ──
    const label = (next) => {
      st.dome = null;
      st.phase = 'label';
      st.pile = null;
      st.bundles = [];
      st.rows = goldRows ?? st.rows;
      st.each = goldEach;
      st.line = pctOf(S.bag.gold, S.bag.tokens);
      st.bag = { label: '9 or sur 25', sealed: false, show: true };
      st.label = '70 % (10 tirages)';
      st.formula = '';
      paint();
      ctx.say(T.label);
      ctx.afterVoice(
        () =>
          askChoice(
            ctx,
            sh,
            { q: T.labelQ, id: 'sa-label', list: S.labelWhy, key: 'stabiliser', form: 'decide' },
            () => {
              st.rowPiece = true;
              paint();
              ctx.say(T.labelFix);
              showGesture(ctx, sh, T.labelFix, T.labelHow);
              const fix = () => {
                if (!st.rowPiece) return;
                st.rowPiece = false;
                st.label = 'environ 36 %';
                ctx.sfx.good();
                paint();
                ctx.say(T.labelOk, 'good');
                ctx.afterVoice(next, 900);
              };
              carry(ctx, sc, {
                radius: 120,
                piece: (id) => {
                  if (id !== 'row' || !st.rowPiece) return null;
                  const r = st.rows[st.rows.length - 1];
                  const at = [pctX(r.dot), rowY(st.rows.length - 1)];
                  return {
                    at,
                    svg: (x, y) =>
                      `<g transform="translate(${x} ${y})"><rect x="-46" y="-16" width="92" height="32" rx="16" fill="${COLORS.bleu}"/>${txt(0, 6, `${pctTxt(r.dot)} %`, { size: 15, cls: 'fb-chiptxt' })}</g>`,
                  };
                },
                targets: () => [{ c: [120, 404] }],
                drop: () => {
                  fix();
                  return true;
                },
                click: () => fix(),
              });
            },
          ),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('stabiliser', 'write');
        ctx.windowOf('stabiliser', () => ctx.finish());
      });
    };

    paint();
    beats([hand, pile, dire, predict, reverse, dome, label, ecrire]).start();
  },
};
