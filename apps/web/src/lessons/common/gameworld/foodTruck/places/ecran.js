/**
 * PLACE B — « L’ÉCRAN DES COMMANDES » (docs/reports/DESIGN_2D_NOTION_DE_FONCTION.md). The unknown: THE WRITING — the
 * notation g(x) and the arrow g : x ⟼ g(x).
 * The objects: the truck's big order screen, whose line has two HOLES (g( ☐ ) = ☐, later g : ☐ ⟼ ☐); the receipt the
 * till has just printed, with its two numbers as chips; the bin by the truck; two receipts that both claim to be the
 * price of 5 wraps. The gesture: he carries COPIES of the receipt's numbers into the holes (the receipt keeps them; a
 * click lays a chip in the first empty hole). The screen READS what he wrote, as a sentence of the truck: right — « pour
 * 6 wraps, 27 € » —, or swapped — « 27 wraps pour 6 € ? » —, and his writing STAYS, red, until he changes a hole. Then the
 * receipt that cannot exist is carried to the bin: 5 wraps have ONE price.
 * Beats: VIVRE (two receipts written, g(6) = 27 then g : 2 ⟼ 11), the bin, DIRE (what g(6) = 27 means), PRÉVOIR
 * (customers who call « g(12) ? »: an estimate, then the number typed; a miss: the screen shows the till's ticket and
 * another customer calls), VARIER (Clara writes Tom's receipt as g(31) = 7), ÉCRIRE, the window.
 */
import { FLOOR, binSvg, chipSvg, personSvg, squareSvg, ticketSvg, truckSvg } from '../truck';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

const g = (x) => 4 * x + 3;
/** The screen's line: where its two holes and its KaTeX pieces sit (viewBox units). */
export const LINE = {
  paren: {
    holes: [
      [640, 168],
      [808, 168],
    ],
    tex: [
      ['$g\\Big($', 572],
      ['$\\Big)\\;=$', 724],
    ],
  },
  arrow: {
    holes: [
      [640, 168],
      [808, 168],
    ],
    tex: [
      ['$g\\;:$', 572],
      ['$\\longmapsto$', 724],
    ],
  },
};
/** What HIS two holes say: 'right', 'swap' or 'other'. PURE. */
export function writingOf(holes, x, y) {
  if (holes[0] === x && holes[1] === y) return 'right';
  if (holes[0] === y && holes[1] === x) return 'swap';
  return 'other';
}

const RECEIPT = {
  at: [450, 400],
  chips: [
    [450, 400],
    [450, 470],
  ],
};
const BIN = [880, 580];
const PAIR_AT = [
  [520, 470],
  [680, 470],
];

export default {
  enter(ctx) {
    const T = ctx.story.talk.ecran;
    const S = ctx.place.set;
    const art = `${squareSvg()}${truckSvg({ x0: 20, x1: 380, top: 150, wx0: 120, wx1: 360, counter: 410 })}
      <g data-ft-screen-big><rect x="470" y="78" width="470" height="180" rx="16" fill="#f7fbff" stroke="#3b6cf6" stroke-width="4"/>
      <rect x="690" y="258" width="16" height="70" fill="#d8dde8"/>
      <text x="705" y="108" text-anchor="middle" class="ft-small">écran des commandes</text></g>`;
    const sc = scene(ctx, { id: ctx.place.id, art });
    const { sh } = sc;
    const st = {
      form: 'paren',
      receipt: null, // { x, y } — the receipt on the counter
      holes: [null, null],
      mark: '', // '', 'ok', 'no'
      pair: null, // the two receipts of 5 wraps: [price, price] (null: thrown)
      binOn: false,
      people: '',
      onFull: null,
    };
    const paint = () => {
      let things = personSvg(240, 424, { name: '', shirt: '#f08a8a', hair: '#5a3522', apron: true, s: 0.86 });
      things += `<rect x="108" y="410" width="264" height="16" rx="5" fill="#e9d6bb" stroke="#d3bb98" stroke-width="2"/><text x="240" y="282" text-anchor="middle" class="ft-name">Léa</text>`;
      // the holes of the screen's line
      LINE[st.form].holes.forEach(([x, y], i) => {
        things += `<rect x="${x - 46}" y="${y - 32}" width="92" height="64" rx="12" fill="#fff" stroke="${st.mark === 'no' ? '#e0405e' : st.mark === 'ok' ? '#2f9e6a' : '#3b6cf6'}" stroke-width="3" stroke-dasharray="${st.holes[i] === null ? '7 6' : '0'}" data-ft-hole="${i}" data-ft-hole-value="${st.holes[i] ?? ''}"/>`;
        if (st.holes[i] !== null)
          things += `<text x="${x}" y="${y + 12}" text-anchor="middle" class="ft-hole${st.mark === 'no' ? ' is-no' : ''}">${st.holes[i]}</text>`;
      });
      if (st.binOn) things += binSvg(BIN[0], BIN[1]);
      things += st.people;
      sc.set('things', things);
      let pieces = '';
      if (st.receipt) {
        pieces += ticketSvg(RECEIPT.at[0], RECEIPT.at[1] + 20, ['ticket', '', ''], { w: 150, h: 190, cls: 'is-big' });
        pieces += `<text x="${RECEIPT.at[0] - 52}" y="${RECEIPT.chips[0][1] + 8}" class="ft-small">wraps</text><text x="${RECEIPT.at[0] - 52}" y="${RECEIPT.chips[1][1] + 8}" class="ft-small">prix</text>`;
        pieces += chipSvg(RECEIPT.chips[0][0] + 26, RECEIPT.chips[0][1], st.receipt.x, { id: 'cx' });
        pieces += chipSvg(RECEIPT.chips[1][0] + 26, RECEIPT.chips[1][1], st.receipt.y, { id: 'cy' });
      }
      if (st.pair)
        st.pair.forEach((p, i) => {
          if (p !== null) pieces += ticketSvg(PAIR_AT[i][0], PAIR_AT[i][1], ['5 wraps', `${p} €`], { id: `tk${i}` });
        });
      sc.set('pieces', pieces);
      LINE[st.form].tex.forEach(([t, x], i) => sc.plate(`line${i}`, t, x, 168, 'ft-plate--screen'));
    };
    sh.view.ftState = () => ({
      form: st.form,
      holes: st.holes.slice(),
      mark: st.mark,
      pair: st.pair?.slice() ?? null,
      writing: Boolean(st.onFull),
      binning: Boolean(st.onBin),
    });
    const chipOf = (id) => (id === 'cx' ? st.receipt.x : st.receipt.y);
    const chipAt = (id) => (id === 'cx' ? RECEIPT.chips[0] : RECEIPT.chips[1]).map((v, k) => (k ? v : v + 26));
    const fill = (i, v) => {
      st.holes[i] = v;
      st.mark = '';
      ctx.sfx.tap();
      clearVerdict(ctx);
      paint();
      if (st.holes.every((h) => h !== null)) st.onFull?.();
    };
    carry(ctx, sc, {
      copy: (id) => id === 'cx' || id === 'cy',
      piece: (id) => {
        if ((id === 'cx' || id === 'cy') && st.receipt && st.onFull)
          return { at: chipAt(id), svg: (x, y) => chipSvg(x, y, chipOf(id), { cls: 'is-held' }) };
        if (/^tk\d$/.test(id) && st.pair) {
          const i = Number(id.slice(2));
          return {
            at: PAIR_AT[i],
            svg: (x, y) => ticketSvg(x, y, ['5 wraps', `${st.pair[i]} €`], { cls: 'is-held' }),
          };
        }
        return null;
      },
      targets: (id) =>
        /^tk/.test(id) ? [{ c: BIN, kind: 'bin' }] : LINE[st.form].holes.map((c, i) => ({ c, kind: 'hole', i })),
      drop: (id, slot) => {
        ctx.touch?.();
        if (slot.kind === 'bin') return st.onBin?.(Number(id.slice(2))) ?? false;
        fill(slot.i, chipOf(id));
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        if (/^tk/.test(id)) return;
        const i = st.holes.findIndex((h) => h === null);
        fill(i < 0 ? 0 : i, chipOf(id));
      },
    });

    // ── one receipt written on the screen: `form` 'paren' or 'arrow' → next() once the line reads right ──
    const write = (k, next) => {
      const { x, form } = S.receipts[k];
      const y = g(x);
      st.form = form;
      st.receipt = { x, y };
      st.holes = [null, null];
      st.mark = '';
      paint();
      sh.goals(
        S.receipts.map((_, i) => ({ text: T.goal(i), done: i < k })),
        'L’écran',
      );
      showGesture(ctx, sh, form === 'paren' ? T.writeQ : T.writeQArrow, T.writeHow);
      let first = true;
      st.onFull = () => {
        const how = writingOf(st.holes, x, y);
        if (first) ctx.evidence(true, 'notation', 1, how === 'right' ? 1 : 0);
        if (how === 'right') {
          if (first) ctx.learn.ok('notation', 'write');
          first = false;
          st.mark = 'ok';
          st.onFull = null;
          paint();
          ctx.sfx.good();
          ctx.say(form === 'paren' ? T.written(x, y) : T.writtenArrow(x, y), 'good');
          ctx.afterVoice(next, 800);
          return;
        }
        first = false;
        st.mark = 'no';
        paint();
        ctx.sfx.bad();
        if (how === 'swap') {
          ctx.learn.miss('swapnote', {});
          ctx.say(form === 'paren' ? T.swapped(x, y) : T.swappedArrow(x, y), 'bad');
        } else ctx.say(T.writeQ, 'bad');
      };
    };
    const vivre = (next) => {
      ctx.say(T.hello);
      ctx.afterVoice(() => write(0, () => write(1, next)), 300);
    };

    // ── the bin: two receipts for 5 wraps, one cannot exist ──
    const bin = (next) => {
      sh.goals([{ text: T.goalBin, done: false }], 'L’écran');
      st.receipt = null;
      st.binOn = true;
      const right = g(S.pair.x);
      const list = ctx.shuffle([right, S.pair.wrong]);
      st.pair = list.slice();
      paint();
      ctx.say(T.bin);
      showGesture(ctx, sh, T.binQ, T.binHow);
      let first = true;
      st.onBin = (i) => {
        const v = st.pair[i];
        if (v === right) {
          if (first) ctx.learn.miss('oneprice', {});
          first = false;
          ctx.sfx.bad();
          ctx.say(T.binWrong(v), 'bad');
          return false;
        }
        if (first) ctx.learn.ok('notation', 'decide');
        st.pair[i] = null;
        st.onBin = null;
        ctx.sfx.good();
        paint();
        sh.goals([{ text: T.goalBin, done: true }], 'L’écran');
        ctx.say(T.binOk, 'good');
        ctx.afterVoice(() => {
          st.pair = null;
          st.binOn = false;
          paint();
          next();
        }, 800);
        return true;
      };
    };

    const dire = (next) => {
      sh.goals(null);
      st.form = 'paren';
      st.receipt = null;
      st.holes = [6, g(6)];
      st.mark = 'ok';
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ec-dire', list: S.dire, key: 'notation', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: customers call « g(12) ? » ──
    const predict = (next) => {
      let k = 0;
      const PEOPLE = [
        { name: 'Yanis', shirt: '#5aa7d8', hair: '#2a2320' },
        { name: 'Lina', shirt: '#c58ad8', hair: '#3a2418' },
        { name: 'Adam', shirt: '#7cc28a', hair: '#1f1a17' },
      ];
      const ask = () => {
        const x = S.predict[k % S.predict.length];
        st.people = personSvg(620, FLOOR, { ...PEOPLE[k % 3], key: 'client', s: 0.95 });
        st.holes = [x, null];
        st.mark = '';
        paint();
        sc.plate('bubble', `« $g(${x})$, c’est combien ? »`, 620, 300, 'ft-bubble');
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(x),
            small: T.predictSmall,
            id: `ec-pred-${k}`,
            key: 'notation',
            form: 'predict',
            ev: ['notation', g(x)],
            judge: (v) => {
              if (v === g(x)) return true;
              st.holes = [x, g(x)];
              st.mark = 'ok';
              paint();
              sc.plate('bubble', `Tu as répondu ${v}.`, 620, 300, 'ft-bubble');
              const fam = v === 4 * (x + 3) ? 'priority' : v === 4 * x ? 'once' : null;
              ctx.say(fam ? T.predSwap(v, x) : T.predOther(v), 'bad');
              if (fam) ctx.learn.miss(fam, {});
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { next: true };
            },
          },
          (v) => {
            st.holes = [x, v];
            st.mark = 'ok';
            paint();
            sc.plate('bubble', 'Merci !', 620, 300, 'ft-bubble');
            ctx.say(T.predOk(x, v), 'good');
            ctx.afterVoice(() => {
              sc.plate('bubble', '');
              st.people = '';
              paint();
              next();
            }, 800);
          },
        );
      };
      ctx.say(T.predict);
      st.people = personSvg(620, FLOOR, { ...PEOPLE[0], key: 'client', s: 0.95 });
      st.holes = [S.predict[0], null];
      paint();
      askEstimate(ctx, sh, { q: T.estimate(S.estimate), choices: T.estimateChoices, id: 'ec-est' }, () => {
        ctx.say(T.estimated);
        ask();
      });
    };

    // ── VARIER: Clara writes Tom's receipt the wrong way round ──
    const clara = (next) => {
      const x = S.clara.x;
      st.people = personSvg(620, FLOOR, { name: 'Clara', shirt: '#e58a5b', hair: '#2f2a33', apron: true, s: 0.95 });
      st.receipt = { x, y: g(x) };
      st.holes = [g(x), x];
      st.mark = 'no';
      paint();
      ctx.say(T.clara);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.claraQ, id: 'ec-clara', list: S.claraWhy, key: 'notation', form: 'decide' }, () => {
          st.holes = [x, g(x)];
          st.mark = 'ok';
          paint();
          ctx.say(T.claraOk, 'good');
          ctx.afterVoice(next, 900);
        });
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('notation', 'write');
        ctx.windowOf('notation', () => ctx.finish());
      });
    };

    paint();
    beats([vivre, bin, dire, predict, clara, ecrire]).start();
  },
};
