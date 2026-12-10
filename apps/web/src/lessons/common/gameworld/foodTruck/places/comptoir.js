/**
 * PLACE A — « LE COMPTOIR » (docs/reports/DESIGN_2D_NOTION_DE_FONCTION.md). The unknown: THE IMAGE of a number, computed
 * by a PROGRAMME — and what makes a machine a function: one number in, ONE number out.
 * The objects: Léa's menu board and its four step tiles (« × 4 », « + 3 », « + 4 », « × 3 »); the TILL — a slot, two
 * posts, a price screen, left to right: the order of the posts IS the order of the programme —; the customer's ticket.
 * BUILD WITH COPIES (owner, 2026-12-08): he carries COPIES of the board's tiles onto the posts (the board keeps its
 * tiles; a click on a board tile lays its copy on the first empty post; a click on a post's tile takes it off). Then
 * he carries the customer's ticket into the slot: the number rides through HIS programme, post by post, and the screen
 * shows HIS price. The customer checks it against the board: a thank-you, or what is wrong with HIS price — the
 * programme he built stays on the posts until he changes it. The third customer orders the first one's number again:
 * the same number in, the same price out.
 * Beats: VIVRE (the programme rebuilt, three customers), the programme written as one line (4x + 3), DIRE (what the till
 * does: a function, the image), PRÉVOIR (an estimate, then the price TYPED before the till runs; a miss: the till shows
 * its own price and a new customer comes), POURQUOI, VARIER (Max's crêpes given by an EXPRESSION; the trap: the
 * ice-cream cart's two prices for 2 scoops; Clara's (6 + 3) × 4), ÉCRIRE (a brevet programme), the window.
 */
import { glide } from '../../kit2d/snap';
import { BLUE, FLOOR, TILL_AT, personSvg, squareSvg, tileSvg, ticketSvg, tillSvg, truckSvg, zeroSvg } from '../truck';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

/** A step tile's label. PURE. */
export const opLabel = ({ op, n }) => (op === 'times' ? `× ${n}` : `+ ${n}`);
/** A number through a programme (a list of steps): every value on the way. PURE. */
export function runOf(x, steps) {
  const vals = [x];
  for (const s of steps) vals.push(s.op === 'times' ? vals.at(-1) * s.n : vals.at(-1) + s.n);
  return vals;
}
/** What is wrong with HIS programme, as the customer sees it (Léa's board: × 4 then + 3). PURE. */
export function programmeFault(steps) {
  const at = (op, n) => steps.findIndex((s) => s && s.op === op && s.n === n);
  const fee = at('plus', 3);
  const each = at('times', 4);
  if (fee === 0 && each === 1) return 'once';
  if (each >= 0 && fee < 0) return 'noFee';
  return 'other';
}

const BOARD = { x: 40, y: 190, w: 196, h: 250 };
const TILE_AT = [
  [92, 346],
  [184, 346],
  [92, 404],
  [184, 404],
];
const CUSTOMER = { x: 800, ticket: [712, 486] };
const PEOPLE = [
  { name: 'Inès', shirt: '#e58a5b', hair: '#2f2a33' },
  { name: 'Hugo', shirt: '#5aa7d8', hair: '#6b4426' },
  { name: 'Sami', shirt: '#7cc28a', hair: '#1f1a17' },
  { name: 'Jade', shirt: '#c58ad8', hair: '#3a2418' },
  { name: 'Nolan', shirt: '#e2b04a', hair: '#2a2320' },
  { name: 'Maël', shirt: '#6fc2c2', hair: '#4a2f22' },
];

export default {
  enter(ctx) {
    const T = ctx.story.talk.comptoir;
    const S = ctx.place.set;
    const tiles = Object.fromEntries(S.tiles.map((t) => [t.id, t]));
    const art = `${squareSvg()}${truckSvg({ x0: 20, x1: 660, top: 120, wx0: 250, wx1: 640, counter: 410 })}
      <g data-ft-board><rect x="${BOARD.x}" y="${BOARD.y}" width="${BOARD.w}" height="${BOARD.h}" rx="14" fill="#fffdf6" stroke="#cdbf9b" stroke-width="3"/>
      <text x="${BOARD.x + BOARD.w / 2}" y="${BOARD.y + 30}" text-anchor="middle" class="ft-board__head">Le tableau</text>
      <text x="${BOARD.x + 16}" y="${BOARD.y + 66}" class="ft-board__line">Wrap : 4 €</text>
      <text x="${BOARD.x + 16}" y="${BOARD.y + 96}" class="ft-board__line">Livraison : 3 €</text>
      <text x="${BOARD.x + 16}" y="${BOARD.y + 118}" class="ft-small">(une fois par commande)</text>
      <path d="M${BOARD.x + 14} ${BOARD.y + 130}h${BOARD.w - 28}" stroke="#e4dac0" stroke-width="2"/></g>`;
    const sc = scene(ctx, { id: ctx.place.id, art });
    const { sh } = sc;
    const st = {
      posts: [null, null], // tile ids on the posts — HIS programme
      lock: false, // the posts may not change (the till is fixed: after VIVRE)
      who: 0, // the customer now (index in PEOPLE)
      x: null, // his ticket's number of wraps
      ticket: false, // the ticket is in the customer's hand, ready to carry
      token: null, // the number riding through the till: { at: [x, y], v }
      screen: '',
      trail: [], // [[post index, value after it]]
      glow: -1,
      onSend: null,
      extra: '', // the people and boards a beat adds (Clara, the cart)
    };
    const steps = () => st.posts.map((id) => (id ? tiles[id] : null));
    // what the walk reads (apps/web/e2e/food-truck.mjs): HIS programme, the customer, the screen
    sh.view.ftState = () => ({
      posts: st.posts.slice(),
      x: st.x,
      ticket: st.ticket,
      screen: st.screen,
      running: Boolean(st.token),
      lock: st.lock,
    });
    const leaVisible = () => !st.extra.includes('data-ft-person="Clara"');

    const paint = () => {
      const T0 = TILL_AT;
      let things = '';
      // inside the window: Zéro and Léa behind the counter, the ledge in front of their feet
      things += zeroSvg(320, 424, 0.98);
      if (leaVisible())
        things += personSvg(560, 424, { name: '', shirt: '#f08a8a', hair: '#5a3522', apron: true, s: 0.86 });
      things += st.extra;
      // the ledge in front of every foot behind the counter (Clara's too), the name above the head
      things += `<rect x="238" y="410" width="414" height="16" rx="5" fill="#e9d6bb" stroke="#d3bb98" stroke-width="2"/>`;
      things += `<text x="560" y="282" text-anchor="middle" class="ft-name">${leaVisible() ? 'Léa' : 'Clara'}</text>`;
      things += tillSvg(T0, { glow: st.glow });
      // the price screen
      things += `<text x="${T0.screen[0]}" y="${T0.screen[1] + 9}" text-anchor="middle" class="ft-screen" data-ft-price="${st.screen}">${st.screen ? `${st.screen} €` : ''}</text>`;
      // the trail of values above the posts
      for (const [i, v] of st.trail)
        things += `<text x="${T0.posts[i][0]}" y="${T0.y - 10}" text-anchor="middle" class="ft-trail" data-ft-trail="${i}">${v}</text>`;
      // the customer at the counter
      const p = PEOPLE[st.who % PEOPLE.length];
      if (st.x !== null) things += personSvg(CUSTOMER.x, FLOOR, { ...p, key: 'client', s: 0.95 });
      sc.set('things', things);
      // the pieces: the board's tiles (always there: he carries COPIES), the posts' tiles, the ticket
      let pieces = S.tiles.map((t, i) => tileSvg(TILE_AT[i][0], TILE_AT[i][1], opLabel(t), { id: t.id })).join('');
      st.posts.forEach((id, i) => {
        if (id)
          pieces += tileSvg(T0.posts[i][0], T0.posts[i][1], opLabel(tiles[id]), { id: `post${i}`, cls: 'is-set' });
      });
      if (st.ticket && st.x !== null)
        pieces += ticketSvg(CUSTOMER.ticket[0], CUSTOMER.ticket[1], ['commande', `${st.x} wraps`], { id: 'ticket' });
      sc.set('pieces', pieces);
      sc.set(
        'front',
        st.token
          ? `<g transform="translate(${st.token.at[0]} ${st.token.at[1] - 2})" data-ft-token="${st.token.v}"><circle r="22" fill="${BLUE}"/><text y="7" text-anchor="middle" class="ft-token">${st.token.v}</text></g>`
          : '',
      );
    };

    // ── the till runs a number through the posts: the token glides post by post, the screen shows the price ──
    const run = (x, prog, done) => {
      const T0 = TILL_AT;
      const vals = runOf(x, prog);
      st.trail = [];
      st.screen = '';
      st.token = { at: T0.slot, v: x };
      paint();
      ctx.sfx.tap();
      const stops = [T0.posts[0], T0.posts[1], T0.screen];
      const leg = (k) => {
        const from = st.token.at;
        glide(
          ctx.later,
          from,
          stops[k],
          (at) => {
            st.token = { ...st.token, at };
            paint();
          },
          () => {
            if (k < 2) {
              st.token = { at: stops[k], v: vals[k + 1] };
              st.trail.push([k, vals[k + 1]]);
              st.glow = k;
              ctx.sfx.tap();
              paint();
              ctx.later(() => leg(k + 1), 420);
            } else {
              st.token = null;
              st.glow = -1;
              st.screen = String(vals[2]);
              paint();
              ctx.sfx.bonus();
              done(vals[2]);
            }
          },
          { steps: 14, ms: 28 },
        );
      };
      ctx.later(() => leg(0), 380);
    };

    const say = (key, text, x, y = 250) =>
      sc.plate(key, text ? `<span>${ctx.tex(text)}</span>` : '', x, y, 'ft-bubble');

    // ── the carry: copies of the board's tiles onto the posts; the ticket into the slot ──
    const firstEmpty = () => st.posts.findIndex((p) => !p);
    const lay = (id, i) => {
      st.posts[i] = id;
      ctx.sfx.tap();
      paint();
      afterLay();
    };
    let afterLay = () => {};
    carry(ctx, sc, {
      copy: (id) => Boolean(tiles[id]),
      piece: (id) => {
        if (tiles[id] && !st.lock) {
          const k = S.tiles.findIndex((t) => t.id === id);
          return { at: TILE_AT[k], svg: (x, y) => tileSvg(x, y, opLabel(tiles[id]), { cls: 'is-held' }) };
        }
        if (/^post\d$/.test(id) && !st.lock) {
          const i = Number(id.slice(4));
          return {
            at: TILL_AT.posts[i],
            svg: (x, y) => tileSvg(x, y, opLabel(tiles[st.posts[i]]), { cls: 'is-held' }),
          };
        }
        if (id === 'ticket' && st.ticket)
          return {
            at: CUSTOMER.ticket,
            svg: (x, y) => ticketSvg(x, y, ['commande', `${st.x} wraps`], { cls: 'is-held' }),
          };
        return null;
      },
      targets: (id) =>
        id === 'ticket'
          ? [{ c: TILL_AT.slot, kind: 'slot' }]
          : [
              ...TILL_AT.posts.map((c, i) => ({ c, kind: 'post', i })),
              ...(/^post/.test(id) ? [{ c: TILE_AT[0], kind: 'board' }] : []),
            ],
      drop: (id, slot) => {
        ctx.touch?.();
        if (id === 'ticket') {
          st.onSend?.();
          return true;
        }
        if (slot.kind === 'board') {
          st.posts[Number(id.slice(4))] = null;
          paint();
          return true;
        }
        if (/^post/.test(id)) {
          const from = Number(id.slice(4));
          const moved = st.posts[from];
          st.posts[from] = st.posts[slot.i];
          lay(moved, slot.i);
          return true;
        }
        lay(id, slot.i);
        return true;
      },
      miss: (id) => {
        if (/^post/.test(id)) {
          // a post's tile let go far from the till: taken off
          st.posts[Number(id.slice(4))] = null;
          paint();
        }
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'ticket') return st.onSend?.();
        if (/^post/.test(id)) {
          if (st.lock) return;
          st.posts[Number(id.slice(4))] = null;
          ctx.sfx.tap();
          paint();
          return;
        }
        if (st.lock) return;
        const i = firstEmpty();
        if (i < 0) {
          ctx.say(T.buildFull, 'bad');
          return;
        }
        lay(id, i);
      },
    });

    const goals = (k) =>
      sh.goals(
        [{ text: T.goalBuild, done: k > 0 }, ...S.serve.map((x, i) => ({ text: T.goal(x), done: k > i + 1 }))],
        'Les commandes',
      );

    // ── VIVRE: the programme rebuilt, three customers served through HIS programme ──
    const vivre = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      showGesture(ctx, sh, T.buildQ, T.buildHow);
      let served = 0;
      const customer = () => {
        st.who = served;
        st.x = S.serve[served];
        st.ticket = true;
        st.screen = '';
        st.trail = [];
        paint();
        say('bubble', served === 2 ? T.again : `${st.x} wraps, ça fait combien ?`, CUSTOMER.x, 300);
        showGesture(ctx, sh, T.sendQ, T.sendHow);
      };
      afterLay = () => {
        clearVerdict(ctx);
        if (st.posts.every(Boolean) && st.x === null) {
          goals(1);
          ctx.say(T.built, 'good');
          customer();
        }
      };
      st.onSend = () => {
        if (!st.posts.every(Boolean)) {
          ctx.say(T.sendEmpty, 'bad');
          return;
        }
        const x = st.x;
        st.ticket = false;
        clearVerdict(ctx);
        say('bubble', '', 0, 0);
        run(x, steps(), (v) => {
          const right = v === x * 4 + 3;
          if (!right) {
            const fault = programmeFault(steps());
            ctx.learn.miss(fault === 'once' ? 'priority' : fault === 'noFee' ? 'once' : 'swap', {});
            ctx.sfx.bad();
            say(
              'bubble',
              fault === 'once' ? T.wrongOnce(x, v) : fault === 'noFee' ? T.wrongNoFee(x, v) : T.wrongOther(x, v),
              CUSTOMER.x,
              300,
            );
            st.ticket = true;
            paint();
            return;
          }
          ctx.sfx.good();
          say('bubble', T.thanks(x, v), CUSTOMER.x, 300);
          served += 1;
          goals(served + 1);
          if (served < S.serve.length) ctx.later(customer, 1500);
          else {
            st.lock = true;
            st.onSend = null;
            ctx.later(() => {
              say('bubble', '', 0, 0);
              st.x = null;
              paint();
              ctx.say(T.served, 'good');
              ctx.afterVoice(next, 600);
            }, 1300);
          }
        });
      };
    };

    // ── the programme in one line, then DIRE ──
    const dire = (next) => {
      sh.goals(null);
      sc.plate('expr', '$4 \\times x + 3 \\;=\\; 4x + 3$', 445, 205, 'ft-plate--sign');
      ctx.say(T.expr);
      ctx.afterVoice(() => {
        ctx.say(T.dire);
        askChoice(ctx, sh, { q: T.direQ, id: 'co-dire', list: S.dire, key: 'image', form: 'explain' }, () => {
          ctx.say(T.named, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 600);
    };

    // ── PRÉVOIR: an estimate, then the price typed BEFORE the till runs ──
    const predict = (next) => {
      let k = 0;
      const ask = () => {
        const x = S.predict[k % S.predict.length];
        st.who = 3 + (k % 3);
        st.x = x;
        st.ticket = false;
        st.screen = '';
        st.trail = [];
        paint();
        say('bubble', `${x} wraps, s’il te plaît !`, CUSTOMER.x, 300);
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(x),
            small: T.predictSmall,
            id: `co-pred-${k}`,
            unit: '€',
            key: 'image',
            form: 'predict',
            ev: ['image', 4 * x + 3],
            judge: (v) => {
              if (v === 4 * x + 3) return true;
              run(x, steps(), () => {
                say('bubble', `Tu avais annoncé ${v} €.`, CUSTOMER.x, 300);
                const fam = v === 4 * (x + 3) ? 'priority' : v === 4 * x ? 'once' : null;
                ctx.say(
                  fam === 'priority' ? T.predPriority(v, x) : fam === 'once' ? T.predNoFee(v, x) : T.predOther(v),
                  'bad',
                );
                if (fam) ctx.learn.miss(fam, {});
                ctx.afterVoice(() => {
                  k += 1;
                  ask();
                }, 1200);
              });
              return { next: true };
            },
          },
          () =>
            run(x, steps(), () => {
              say('bubble', 'Merci !', CUSTOMER.x, 300);
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
            }),
        );
      };
      ctx.say(T.predict);
      st.who = 3;
      st.x = S.predict[0];
      paint();
      say('bubble', `${S.predict[0]} wraps, s’il te plaît !`, CUSTOMER.x, 300);
      askEstimate(ctx, sh, { q: T.estimate(S.estimate), choices: T.estimateChoices, id: 'co-est' }, () => {
        ctx.say(T.estimated);
        ask();
      });
    };
    const why = (next) => {
      ctx.say(T.why);
      askChoice(ctx, sh, { q: T.whyQ, id: 'co-why', list: S.why, key: 'image', form: 'explain' }, () => {
        ctx.say(T.whyOk, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── VARIER 1: Max's crêpes, given by an EXPRESSION ──
    const crepes = (next) => {
      const C = S.crepes;
      say('bubble', '', 0, 0);
      st.x = null;
      st.screen = '';
      st.trail = [];
      st.extra = `${personSvg(880, FLOOR, { name: 'Max', shirt: '#8a9ee0', hair: '#2a2320', apron: true, s: 0.92 })}
        <g transform="translate(700 180)"><rect width="230" height="110" rx="12" fill="#fffdf6" stroke="#cdbf9b" stroke-width="3"/>
        <text x="115" y="30" text-anchor="middle" class="ft-board__head">Les crêpes de Max</text></g>`;
      paint();
      sc.plate('max', `prix $= ${C.a}x + ${C.b}$`, 815, 258, 'ft-plate--sign');
      ctx.say(T.crepes);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.crepesQ(C.x),
            small: T.crepesSmall,
            id: 'co-crepes',
            unit: '€',
            key: 'image',
            form: 'decide',
            ev: ['image', C.a * C.x + C.b],
            judge: (v) => {
              if (v === C.a * C.x + C.b) return true;
              if (v === C.a * (C.x + C.b)) return { say: T.crepesPriority(v), family: 'priority' };
              if (v === C.a * C.x) return { say: T.crepesNoB(v), family: 'once' };
              return { say: T.crepesOther(v) };
            },
          },
          () => {
            ctx.say(T.crepesOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      }, 400);
    };

    // ── VARIER 2: the trap — the ice-cream cart, two prices for 2 scoops ──
    const trap = (next) => {
      sc.plate('max', '');
      st.extra = `<g transform="translate(690 170)" data-ft-cart><rect width="250" height="170" rx="14" fill="#fffdf6" stroke="#cdbf9b" stroke-width="3"/>
        <text x="125" y="32" text-anchor="middle" class="ft-board__head">Glaces</text>
        <text x="20" y="72" class="ft-board__line">1 boule : 3 €</text>
        <text x="20" y="106" class="ft-board__line">2 boules : 5 € (cornet)</text>
        <text x="20" y="140" class="ft-board__line">2 boules : 6 € (pot)</text></g>
        <g transform="translate(815 ${FLOOR})"><rect x="-70" y="-120" width="140" height="90" rx="12" fill="#fde7ef" stroke="#e7b6c6" stroke-width="3"/>
        <circle cx="-40" cy="-20" r="20" fill="#dcd8cc"/><circle cx="40" cy="-20" r="20" fill="#dcd8cc"/></g>`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.trapQ, id: 'co-trap', list: S.trap, key: 'image', form: 'decide' }, () => {
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 400);
    };

    // ── VARIER 3: Clara adds before she multiplies ──
    const clara = (next) => {
      st.extra = personSvg(560, 424, {
        name: '',
        key: 'Clara',
        shirt: '#e58a5b',
        hair: '#2f2a33',
        apron: true,
        s: 0.86,
      });
      paint();
      sc.plate('clara', `Clara : $(${S.clara.x} + 3) \\times 4 = ${S.clara.says}$ €`, 760, 230, 'ft-plate--sign is-no');
      ctx.say(T.clara);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.claraQ, id: 'co-clara', list: S.claraWhy, key: 'image', form: 'decide' }, () => {
          ctx.say(T.claraOk, 'good');
          st.x = S.clara.x;
          st.who = 1;
          paint();
          run(S.clara.x, steps(), () => {
            sc.plate('clara', '');
            ctx.afterVoice(next, 900);
          });
        });
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      sc.plate('expr', '');
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('image', 'write');
        ctx.windowOf('image', () => ctx.finish());
      });
    };

    paint();
    beats([vivre, dire, predict, why, crepes, trap, clara, ecrire]).start();
  },
};
