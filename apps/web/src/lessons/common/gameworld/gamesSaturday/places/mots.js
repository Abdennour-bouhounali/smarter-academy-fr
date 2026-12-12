/**
 * « Le samedi des jeux » — place 2, « La table des mots » (P2: a probability as favourable over possible outcomes).
 * The médiathèque's table of word games: Bilal runs « Le mot éclair » — a tile drawn blind; a consonant and you play
 * again. VIVRE: he POURS the bag onto the tray (a carry, or a click), CARRIES the tiles that make him play again onto
 * the RACK — one slot per tile of the bag, always 860 px long and graduated from 0 to 1 —, a wrong tile glides back
 * with its reason; then he TYPES the share as a fraction (two fields over a bar), drawn under the rack on the same
 * length. A second bag: the E, then E or S (an event of several outcomes). DIRE (« issues favorables / possibles »,
 * p(A); 0 and 1), PRÉVOIR (closed bags: the pin set on the rack's edge, the fraction typed, the tiles fly; a miss: a new
 * bag), VARIER (a rack of 21 for 3/7; « E ou une voyelle »; Noam's 9/14), ÉCRIRE (a brevet copy), the window `compter`.
 */
import { fr } from '../../kit2d/num';
import {
  BAG,
  RACK,
  TRAY,
  bagSvg,
  chanceOf,
  edgeX,
  fits,
  isVowel,
  lettersOf,
  librarySvg,
  pinSvg,
  rackSvg,
  sameFrac,
  shareAt,
  shareBarSvg,
  slotAt,
  tableFrontSvg,
  tableTopSvg,
  tileOn,
  tileSvg,
  tilesOf,
  trayAt,
  traySvg,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askFrac, askNumber, beats, carry, clearVerdict, scene, showGesture, slide, steps } from './common';

const BAR_Y = 682;

export default {
  enter(ctx) {
    const T = ctx.story.talk.mots;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: librarySvg() + tableTopSvg() });
    const { sh } = sc;
    const st = {
      word: '', // the bag on the table
      bag: false, // the bag is drawn (closed until poured)
      open: false,
      tray: [], // the tiles on the tray: { c, k } (k: its place on the tray), null once laid
      n: 0, // the rack's slots (0: no rack)
      laid: [], // the rack's tiles from the left
      event: '', // what makes him play again
      blink: [],
      his: null, // his fraction drawn under the rack: [a, b]
      pin: null, // { p, live }
      goal: null, // a share marked on the rack's edge (Bilal's wish)
      noam: false,
      formula: '',
    };
    // what the walk reads (apps/web/e2e/games-saturday.mjs)
    sh.view.sjState = () => ({
      word: st.word,
      open: st.open,
      tray: st.tray.map((t) => t?.c ?? null),
      n: st.n,
      laid: [...st.laid],
      event: st.event,
      pin: st.pin ? st.pin.p : null,
      his: st.his,
    });

    const paint = () => {
      let things = tableFrontSvg();
      if (st.n) {
        things += rackSvg(st.n, [], { mark: st.laid.length || null, blink: st.blink });
        if (st.goal !== null) things += `<path d="M${edgeX(st.goal)} ${RACK.y + RACK.h + 4}v26" class="sj-goalmark"/>`;
      }
      if (st.his) things += shareBarSvg(st.his[0], st.his[1], BAR_Y);
      if (st.open) things += traySvg();
      things += who('Bilal', 830, 522, 1);
      if (st.noam) things += who('Noam', 700, 522, 0.9);
      things += zeroSvg(906, 524, 1.05);
      sc.set('things', things);
      let pieces = '';
      if (st.bag) pieces += bagSvg({ open: st.open, label: st.word, piece: st.open ? '' : 'bag' });
      st.tray.forEach((t, k) => {
        if (t) {
          const [x, y] = trayAt(t.k);
          pieces += tileSvg(t.c, x, y, 52, { piece: `tray:${k}` });
        }
      });
      if (st.n) pieces += rackSvg(st.n, st.laid, { edge: false, cls: 'is-tiles' });
      if (st.pin) pieces += pinSvg(st.pin.p, { live: st.pin.live });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 26, 'sj-formula');
      sc.plate('rule', st.n && st.open ? T.rule : '', 480, 470, 'sj-rule');
    };

    // ── THE BAG POURED, THE TILES LAID ──
    let onPour = null;
    let onLaid = null;
    const pour = () => {
      if (!onPour || st.open) return;
      const go = onPour;
      onPour = null;
      st.open = true;
      const tiles = ctx.shuffle(tilesOf(st.word));
      st.tray = [];
      ctx.sfx.tap?.();
      steps(
        ctx,
        tiles.length,
        60,
        (t) => {
          const k = Math.round(t * tiles.length) - 1;
          st.tray.push({ c: tiles[k], k });
          paint();
        },
        go,
      );
    };
    /** A tile of the tray laid on the rack's next free slot — if it makes him play again. */
    const lay = (k) => {
      const t = st.tray[k];
      if (!t || !st.event || !onLaid) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      if (!fits(st.event, t.c)) {
        ctx.sfx.bad();
        ctx.say(st.event === 'consonne' && isVowel(t.c) ? T.vowel(t.c) : T.notIt(t.c), 'bad');
        return false;
      }
      st.laid.push(t.c);
      st.tray[k] = null;
      ctx.sfx.tap?.();
      paint();
      onLaid();
      return true;
    };
    /** A laid tile carried back to the tray: the rack closes up from the left. */
    const unlay = (j) => {
      const c = st.laid[j];
      if (!c || !onLaid) return;
      ctx.touch?.();
      st.laid.splice(j, 1);
      const free = st.tray.findIndex((t) => t === null);
      st.tray[free] = { c, k: free };
      paint();
    };
    carry(ctx, sc, {
      radius: 110,
      piece: (id) => {
        if (id === 'bag' && onPour)
          return {
            at: [BAG.x + BAG.w / 2, BAG.y + BAG.h / 2],
            svg: (x, y) =>
              `<g transform="translate(${x - BAG.x - BAG.w / 2} ${y - BAG.y - BAG.h / 2})">${bagSvg({ label: st.word })}</g>`,
          };
        if (id.startsWith('tray:') && onLaid) {
          const t = st.tray[Number(id.slice(5))];
          return t ? { at: trayAt(t.k), svg: (x, y) => tileSvg(t.c, x, y, 52, { cls: 'is-lifted' }) } : null;
        }
        if (id.startsWith('laid:') && onLaid) {
          const j = Number(id.slice(5));
          const u = tileOn(st.n);
          return { at: slotAt(j, st.n), svg: (x, y) => tileSvg(st.laid[j], x, y, u, { cls: 'is-lifted' }) };
        }
        return null;
      },
      targets: (id) => {
        if (id === 'bag') return [{ c: [TRAY.x + TRAY.w / 2, TRAY.y + TRAY.h / 2] }];
        if (id.startsWith('laid:')) return [{ c: [TRAY.x + TRAY.w / 2, TRAY.y + TRAY.h / 2], tray: true }];
        return Array.from({ length: st.n }, (_, k) => ({ c: slotAt(k, st.n) }));
      },
      drop: (id) => {
        if (id === 'bag') {
          pour();
          return true;
        }
        if (id.startsWith('laid:')) {
          unlay(Number(id.slice(5)));
          return true;
        }
        return lay(Number(id.slice(5)));
      },
      click: (id) => {
        if (id === 'bag') pour();
        else if (id.startsWith('tray:')) lay(Number(id.slice(5)));
        else if (id.startsWith('laid:')) unlay(Number(id.slice(5)));
      },
    });
    // the pin of his estimate, slid along the rack's edge (a click on the edge sets it too)
    slide(ctx, sc, {
      live: (id) => id === 'pin' && Boolean(st.pin?.live),
      zone: ([x, y]) =>
        st.pin?.live && y > RACK.y + RACK.h && y < RACK.y + RACK.h + 70 && x > RACK.x - 20 && x < RACK.x + RACK.w + 20
          ? 'pin'
          : null,
      move: (id, [x]) => {
        st.pin.p = Math.round(shareAt(x) * 100) / 100;
        paint();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalOne, done: k > 0 },
          { text: T.goalTwo, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** A bag set on the table, closed; `then` once he has poured it. */
    const setBag = (word, then) => {
      st.word = word;
      st.bag = true;
      st.open = false;
      st.tray = [];
      st.n = 0;
      st.laid = [];
      st.his = null;
      st.event = '';
      paint();
      showGesture(ctx, sh, T.pourQ, T.pourHow);
      onPour = () => {
        st.n = tilesOf(word).length;
        paint();
        ctx.say(T.poured(st.n));
        ctx.afterVoice(then, 300);
      };
    };
    /** He lays the tiles of `event`; `then` once all are on the rack. */
    const layAll = (event, then) => {
      st.event = event;
      const want = chanceOf(st.word, event)[0];
      showGesture(ctx, sh, T.layQ, T.layHow);
      onLaid = () => {
        if (st.laid.length !== want) return;
        onLaid = null;
        st.event = '';
        then();
      };
      onLaid();
    };
    /** The share typed as a fraction, drawn under the rack; `say(a, b)` the reasons of a miss. */
    const share = (id, q, right, miss, then, o = {}) =>
      askFrac(
        ctx,
        sh,
        {
          q,
          small: o.small ?? T.fracSmall,
          id,
          key: o.key,
          form: o.form,
          ev: o.ev,
          judge: (a, b) => {
            st.his =
              Number.isInteger(a) && Number.isInteger(b) && b > 0 && b <= 30 && a >= 0 && a <= 34 ? [a, b] : null;
            paint();
            if (a === right[0] && b === right[1]) return true;
            if (b > 0 && sameFrac([a, b], right)) return true;
            return miss(a, b);
          },
        },
        then,
      );
    const consonants = (w) => chanceOf(w, 'consonne')[0];

    // ── VIVRE 1: MEDIATHEQUE — the consonants on the rack, the share typed ──
    const one = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        ctx.afterVoice(() => {
          ctx.say(T.bag1);
          setBag(S.word1, () =>
            layAll('consonne', () => {
              ctx.say(T.laid);
              const n = tilesOf(S.word1).length;
              const a = consonants(S.word1);
              const v = n - a;
              share(
                'mo-frac',
                T.fracQ,
                [a, n],
                (x, y) => {
                  if (x === a && y === v) return { say: T.frac56, family: 'autres' };
                  if (x === a && y === lettersOf(S.word1)) return { say: T.frac59, family: 'couleurs' };
                  if (x > y) return { say: T.over1, family: 'sup-un' };
                  if (y !== n) return { say: T.denNo };
                  return { say: T.numNo };
                },
                () => {
                  st.formula = `$\\dfrac{${a}}{${n}}$`;
                  paint();
                  goals(1);
                  ctx.say(T.fracOk, 'good');
                  ctx.afterVoice(next, 700);
                },
                { key: 'compter', form: 'compute', ev: ['compter', a] },
              );
            }),
          );
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: JEUX DE SOCIETE — the E, then E or S ──
    const two = (next) => {
      ctx.say(T.two);
      ctx.afterVoice(() => {
        st.formula = '';
        setBag(S.word2, () => {
          const n = tilesOf(S.word2).length;
          const miss = (x, y) =>
            x > y ? { say: T.over1, family: 'sup-un' } : y !== n ? { say: T.denNo } : { say: T.numNo };
          layAll('E', () => {
            const e = st.laid.length;
            share('mo-e', T.fracQ, [e, n], miss, () => {
              st.formula = `$\\dfrac{${e}}{${n}}$`;
              paint();
              ctx.say(T.eOk, 'good');
              ctx.afterVoice(() => {
                st.his = null;
                ctx.say(T.es);
                layAll('E|S', () => {
                  const es = st.laid.length;
                  share('mo-es', T.fracQ, [es, n], miss, () => {
                    st.formula = `$\\dfrac{${es}}{${n}}$`;
                    paint();
                    goals(2);
                    ctx.say(T.esOk, 'good');
                    ctx.afterVoice(next, 700);
                  });
                });
              }, 500);
            });
          });
        });
      }, 300);
    };

    // ── DIRE: favourable over possible; 0 and 1 ──
    const dire = (next) => {
      sh.goals(null);
      const n = tilesOf(S.word1).length;
      const a = consonants(S.word1);
      st.word = S.word1;
      st.bag = true;
      st.open = true;
      st.n = n;
      st.laid = tilesOf(S.word1).filter((c) => !isVowel(c));
      st.tray = tilesOf(S.word1)
        .filter(isVowel)
        .map((c, k) => ({ c, k }));
      st.his = null;
      st.formula = '';
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'mo-dire1', list: S.dire1, key: 'compter', form: 'explain' }, () => {
            st.formula = `$p(\\text{consonne}) = \\dfrac{${a}}{${n}}$`;
            paint();
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.dire2Q, id: 'mo-dire2', list: S.dire2, key: 'compter', form: 'explain' },
                  () => {
                    ctx.say(T.named2, 'good');
                    ctx.afterVoice(next, 700);
                  },
                ),
              400,
            );
          }),
        300,
      );
    };

    // ── PRÉVOIR: closed bags — the pin, then the fraction, then the tiles fly ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const tiles = tilesOf(c.word);
        const n = tiles.length;
        const a = tiles.filter((x) => fits(c.event, x)).length;
        st.word = c.word;
        st.bag = true;
        st.open = false;
        st.tray = [];
        st.n = n;
        st.laid = [];
        st.his = null;
        st.pin = { p: 0.5, live: true };
        st.formula = '';
        paint();
        const btn = ctx.button(T.pinBtn, `mo-pin-${k}`, 'k2-btn--go');
        showGesture(ctx, sh, T.pinQ, T.pinHow);
        sh.dock.append(btn);
        const run = (then) => {
          st.open = true;
          const fav = tiles.filter((x) => fits(c.event, x));
          steps(
            ctx,
            fav.length,
            110,
            (t) => {
              st.laid = fav.slice(0, Math.round(t * fav.length));
              paint();
              ctx.sfx.tap?.();
            },
            then,
          );
        };
        btn.onclick = () => {
          ctx.touch?.();
          btn.disabled = true;
          st.pin.live = false;
          paint();
          share(
            `mo-pred-${k}`,
            T.pFracQ(c.word, c.say),
            [a, n],
            (x, y) => {
              ctx.later(
                () =>
                  run(() =>
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1600),
                  ),
                50,
              );
              return { next: true, say: y !== n ? T.pDen : T.pNum, family: y === n - a ? 'autres' : undefined };
            },
            () => {
              ctx.learn.ok('compter', 'predict');
              run(() => {
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(why, 900);
              });
            },
            { ev: ['compter', a] },
          );
        };
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'mo-why', list: S.predWhy, key: 'compter', form: 'explain' }, () => {
          st.pin = null;
          next();
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: a rack of 21 for 3/7 — how many vowels ──
    const reverse = (next) => {
      const { n, p } = S.reverse;
      st.bag = false;
      st.open = false;
      st.tray = [];
      st.word = '';
      st.n = n;
      st.laid = [];
      st.his = null;
      st.goal = p[0] / p[1];
      st.formula = `$p(\\text{voyelle}) = \\dfrac{${p[0]}}{${p[1]}}$`;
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
              id: 'mo-reverse',
              key: 'compter',
              form: 'reverse',
              ev: ['compter', (n * p[0]) / p[1]],
              judge: (v) => {
                const k = Number.isInteger(v) && v >= 0 && v <= n ? v : 0;
                st.laid = Array.from({ length: k }, (_, j) => 'AEIOU'[j % 5]);
                paint();
                if (v * p[1] === n * p[0]) return true;
                return { say: T.reverseNo(fr(v), v * p[1] > n * p[0] ? 'à droite' : 'à gauche') };
              },
            },
            () => {
              st.goal = null;
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
        300,
      );
    };

    // ── VARIER: « E ou une voyelle » — an E is counted once ──
    const trap = (next) => {
      const tiles = tilesOf(S.word2);
      const n = tiles.length;
      const vowels = tiles.filter(isVowel);
      st.word = S.word2;
      st.bag = true;
      st.open = true;
      st.n = n;
      st.laid = [];
      st.his = null;
      st.formula = '';
      st.tray = tiles.map((c, k) => ({ c, k }));
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.trapQ,
              small: T.trapSmall,
              id: 'mo-trap',
              key: 'compter',
              form: 'decide',
              ev: ['compter', vowels.length],
              judge: (v) => {
                // the rack lays the vowels, E first, and blinks the slots he asked for beyond them
                const sorted = [...vowels].sort((x, y) => (y === 'E') - (x === 'E'));
                const k = Number.isInteger(v) && v >= 0 ? Math.min(v, n) : 0;
                st.laid = sorted.slice(0, k);
                st.blink = Array.from({ length: Math.max(0, k - vowels.length) }, (_, j) => vowels.length + j);
                paint();
                if (v === vowels.length) return true;
                const e = tiles.filter((c) => c === 'E').length;
                if (v === e + vowels.length) return { say: T.trapTwice, family: 'deux-fois' };
                if (v === e) return { say: T.trapE };
                return { say: T.trapNo(fr(v)) };
              },
            },
            () => {
              st.blink = [];
              st.formula = `$p(\\text{E ou voyelle}) = \\dfrac{${vowels.length}}{${n}}$`;
              paint();
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
        300,
      );
    };

    // ── VARIER: Noam's bag — 9 over 14 ──
    const noam = (next) => {
      const { n, vowels } = S.noam;
      st.noam = true;
      st.bag = false;
      st.open = false;
      st.tray = [];
      st.n = n;
      st.laid = Array.from({ length: vowels }, (_, j) => 'AEIOU'[j % 5]);
      st.his = [vowels, n - vowels];
      st.formula = `$p(\\text{voyelle}) = \\dfrac{${vowels}}{${n - vowels}}$`;
      paint();
      ctx.say(T.noam);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.noamQ, id: 'mo-noam', list: S.noamWhy, key: 'compter', form: 'decide' }, () => {
            st.formula = '';
            paint();
            share(
              'mo-fix',
              T.fixQ,
              [vowels, n],
              (x, y) =>
                y !== n ? { say: T.fixDen, family: y === n - vowels ? 'autres' : undefined } : { say: T.fixNum },
              () => {
                st.formula = `$p(\\text{voyelle}) = \\dfrac{${vowels}}{${n}}$`;
                paint();
                ctx.say(T.fixOk, 'good');
                ctx.afterVoice(() => {
                  st.noam = false;
                  st.his = null;
                  paint();
                  next();
                }, 700);
              },
              { small: T.fixSmall },
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('compter', 'write');
        ctx.windowOf('compter', () => ctx.finish());
      });
    };

    paint();
    beats([one, two, dire, predict, reverse, trap, noam, ecrire]).start();
  },
};
