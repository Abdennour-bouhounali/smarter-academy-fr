/**
 * « Le samedi des jeux » — place 1, « L'atelier des dés » (P1: outcomes, equally likely outcomes). The woodwork
 * workshop of the maison de quartier: Mme Delorme mends the dice of « La course des animaux ». VIVRE: he CARRIES
 * stickers from the sheet onto the faces of a die's NET (a copy: the pile never runs out; a sticker carried back to the
 * sheet empties its face), presses « Plier et lancer ▸ », carries the folded die onto the mat: it rolls (`ctx.rand`) and
 * its faces are GROUPED in columns, one per animal — the chances, built with pieces. Three animals share six faces
 * 2 + 2 + 2; four never can (the hedgehog), and the octahedron's eight faces can. DIRE (the die 3 + 2 + 1: the word
 * « équiprobables »; what a fair die makes equally likely), PRÉVOIR (dice already stuck: the number of outcomes TYPED,
 * equally likely or not, then the die is run; after a miss a new die), VARIER (a twelve-faced die for four animals;
 * the wooden block 2 × 3 × 5 cm and a true die TIPPED by hand; Noam's BALLON), ÉCRIRE (a brevet copy), the window
 * `issues`.
 */
import { fr } from '../../kit2d/num';
import {
  ANIMAL_NAME,
  MAT,
  NET,
  blockSvg,
  columnsSvg,
  countsOf,
  dieSvg,
  evenOf,
  extremes,
  faceAreas,
  faceAt,
  faceR,
  facesOf,
  matSvg,
  netSvg,
  pileAt,
  sheetSvg,
  stickerSvg,
  tileSvg,
  tilesOf,
  tipAngle,
  who,
  workshopSvg,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  scene,
  showGesture,
  slide,
  steps,
  tap,
} from './common';

/** Where the die rests on the mat, and its columns of faces. */
const DIE_AT = [745, 380];
const COLS = { x: MAT.x + 22, bottom: 588, u: 40 };
/** The block: 30 px a centimetre; its floor (the bench) and the true die's (the mat). */
const CM = 30;
const FLOOR = { block: [210, 470, 440], cube: [690, 588, 810] };

export default {
  enter(ctx) {
    const T = ctx.story.talk.atelier;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: workshopSvg() + matSvg() });
    const { sh } = sc;
    const st = {
      n: 6, // the die's faces
      animals: null, // the sheet's piles (null: no sheet)
      faces: [], // his sticker on each face (null: empty)
      net: true, // the net is drawn
      fold: 0,
      stick: false, // his stickers answer the hand
      die: null, // { at, top, live }
      cols: null, // the columns shown: { counts, animals }
      lit: null,
      block: null, // { w, h, d, deg, px, tipped }
      cube: null, // { deg, px, tipped }
      tiles: null, // Noam's tiles: { word, lit: Set }
      noam: false,
      formula: '',
      plate: null, // a plate near a pivot: [html, x, y]
    };
    // what the walk reads (apps/web/e2e/games-saturday.mjs)
    sh.view.sjState = () => ({
      n: st.n,
      faces: [...st.faces],
      animals: st.animals ? [...st.animals] : null,
      die: st.die ? { top: st.die.top, live: st.die.live } : null,
      cols: st.cols ? [...st.cols.counts] : null,
      block: st.block ? { ...st.block } : null,
      cube: st.cube ? { ...st.cube } : null,
      tiles: st.tiles ? [...st.tiles.lit] : null,
    });

    const paint = () => {
      let things = '';
      if (st.animals) things += sheetSvg(st.animals);
      if (st.net) things += netSvg(st.n, st.stick ? [] : st.faces, { live: st.stick, fold: st.fold, lit: st.lit });
      if (st.cols) things += columnsSvg(st.cols.counts, st.cols.animals, COLS);
      if (st.block) {
        const [x0, y, x1] = FLOOR.block;
        things += `<path d="M${x0 - 160} ${y}H${x1}" class="sj-floor"/>`;
        things += blockSvg(st.block.px, y, st.block.w * CM, st.block.h * CM, st.block.deg, { id: 'block' });
      }
      if (st.cube)
        things += blockSvg(st.cube.px, FLOOR.cube[1], 3 * CM, 3 * CM, st.cube.deg, { id: 'cube', cls: 'is-die' });
      if (st.tiles)
        things += tilesOf(st.tiles.word)
          .map(
            (c, k) =>
              `<g data-sj-tile="${k}">${tileSvg(c, 110 + k * 62, 300, 54, { cls: st.tiles.lit.has(k) ? 'is-lit' : '' })}</g>`,
          )
          .join('');
      if (st.noam) things += who('Noam', 300, 704, 0.9);
      things += who('Mme Delorme', 890, 704, 1) + zeroSvg(452, 706, 1.12);
      sc.set('things', things);
      let pieces = '';
      if (st.stick)
        st.faces.forEach((a, k) => {
          if (a) {
            const [x, y] = faceAt(k, st.n);
            pieces += stickerSvg(a, x, y, faceR(st.n), { piece: `face:${k}` });
          }
        });
      if (st.die)
        pieces += dieSvg(st.n, st.die.at[0], st.die.at[1], st.die.top, {
          piece: st.die.live ? 'die' : '',
          s: st.cols ? 0.8 : 1,
        });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 26, 'sj-formula');
      sc.plate('rule', st.stick ? T.rule : '', 252, 548, 'sj-rule');
      sc.plate('angle', st.plate?.[0] ?? '', st.plate?.[1] ?? 0, st.plate?.[2] ?? 0, 'sj-angle');
    };

    // ── THE STICKERS: a copy from a pile onto a face, a face's sticker moved or carried back to the sheet ──
    const nextEmpty = () => st.faces.findIndex((f) => !f);
    const put = (k, a) => {
      st.faces[k] = a;
      ctx.sfx.tap?.();
      paint();
    };
    let onThrow = null;
    carry(ctx, sc, {
      radius: 60,
      copy: (id) => id.startsWith('pile:'),
      piece: (id) => {
        if (id.startsWith('pile:') && st.stick) {
          const a = id.slice(5);
          return {
            at: pileAt(st.animals.indexOf(a), st.animals.length),
            svg: (x, y) => stickerSvg(a, x, y, 34, { cls: 'is-lifted' }),
          };
        }
        if (id.startsWith('face:') && st.stick) {
          const k = Number(id.slice(5));
          const a = st.faces[k];
          return a ? { at: faceAt(k, st.n), svg: (x, y) => stickerSvg(a, x, y, 30, { cls: 'is-lifted' }) } : null;
        }
        if (id === 'die' && st.die?.live)
          return { at: st.die.at, svg: (x, y) => dieSvg(st.n, x, y, null, { cls: 'is-lifted' }) };
        return null;
      },
      targets: (id) => {
        if (id === 'die') return [{ c: DIE_AT, mat: true }];
        const faces = Array.from({ length: st.n }, (_, k) => ({ c: faceAt(k, st.n), face: k }));
        if (id.startsWith('face:'))
          return [...faces, ...st.animals.map((a, k) => ({ c: pileAt(k, st.animals.length), sheet: true }))];
        return faces;
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'die') {
          onThrow?.();
          return true;
        }
        if (id.startsWith('pile:')) {
          put(slot.face, id.slice(5));
          return true;
        }
        const k = Number(id.slice(5));
        const a = st.faces[k];
        if (slot.sheet) {
          st.faces[k] = null;
          paint();
          return true;
        }
        if (slot.face === k) return false;
        st.faces[k] = st.faces[slot.face];
        put(slot.face, a);
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'die') onThrow?.();
        else if (id.startsWith('pile:')) {
          const k = nextEmpty();
          if (k >= 0) put(k, id.slice(5));
        } else if (id.startsWith('face:')) {
          st.faces[Number(id.slice(5))] = null;
          paint();
        }
      },
    });

    // ── THE TIP: the block and the true die, tilted by their handle about their right edge ──
    const thing = (id) => (id === 'block' ? st.block : st.cube);
    const dims = (id) => (id === 'block' ? [st.block.w, st.block.h] : [3, 3]);
    const floorOf = (id) => FLOOR[id];
    let onTip = null;
    slide(ctx, sc, {
      live: (id) => (id === 'block' || id === 'cube') && Boolean(thing(id)) && !thing(id).busy,
      move: (id, [x, y]) => {
        const o = thing(id);
        const [w, h] = dims(id);
        const py = floorOf(id)[1];
        // the grip's own angle at rest, and the pointer's about the pivot (degrees, clockwise on screen)
        const rest = Math.atan2(-h * CM, (-w * CM) / 2);
        const now = Math.atan2(y - py, x - o.px);
        const deg = Math.max(0, Math.min(89, ((now - rest) * 180) / Math.PI));
        o.deg = deg;
        st.plate = [`${Math.round(deg)}°`, o.px + 18, py - 14];
        paint();
      },
      end: (id) => {
        const o = thing(id);
        const [w, h] = dims(id);
        const tip = tipAngle(w, h);
        if (o.deg >= tip) {
          // past its edge: it tips over onto the next face
          o.busy = true;
          const from = o.deg;
          steps(
            ctx,
            6,
            40,
            (t) => {
              o.deg = from + (90 - from) * t;
              paint();
            },
            () => {
              const [x0, , x1] = floorOf(id);
              o.px += h * CM;
              if (id === 'block') [st.block.w, st.block.h] = [st.block.h, st.block.w];
              if (o.px > x1) o.px = x0;
              o.deg = 0;
              o.busy = false;
              o.tipped = true;
              st.plate = null;
              ctx.sfx.tap?.();
              paint();
              ctx.say(T.tipped(Math.round(tip)));
              onTip?.();
            },
          );
          return;
        }
        const at = Math.round(o.deg);
        o.deg = 0;
        st.plate = null;
        paint();
        if (at > 2) ctx.say(T.back(at));
      },
    });
    // Noam's tiles: a tile tapped lights every tile of its letter
    tap(ctx, sc, 'tile', (k) => {
      if (!st.tiles) return;
      ctx.touch?.();
      const t = tilesOf(st.tiles.word);
      t.forEach((c, j) => c === t[Number(k)] && st.tiles.lit.add(j));
      ctx.sfx.tap?.();
      paint();
      st.tiles.onTap?.(t[Number(k)]);
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFair, done: k > 0 },
          { text: T.goalFour, done: k > 1 },
        ],
        ctx.place.name,
      );
    const name = (a) => ANIMAL_NAME[a];
    let toldIssue = false;

    /**
     * ONE DIE STUCK AND THROWN: the net of `n` faces, the sheet of `animals`; he sticks, folds, throws. → `judge(counts)`
     * says the verdict and returns true (done), false (he sticks again, his stickers kept) or 'hold' (the place goes on).
     */
    const stickAndThrow = (n, animals, judge, done) => {
      st.n = n;
      st.animals = animals;
      st.faces = Array(n).fill(null);
      const round = () => {
        st.net = true;
        st.stick = true;
        st.fold = 0;
        st.die = null;
        st.cols = null;
        st.formula = '';
        paint();
        const btn = ctx.button(T.foldBtn, 'at-fold', 'k2-btn--go');
        showGesture(ctx, sh, T.stickQ, T.stickHow);
        sh.dock.append(btn);
        btn.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          if (nextEmpty() >= 0) {
            ctx.sfx.bad();
            ctx.say(T.blank, 'bad');
            st.lit = st.faces.map((f, k) => (f ? -1 : k)).filter((k) => k >= 0);
            paint();
            ctx.later(() => {
              st.lit = null;
              paint();
            }, 1200);
            return;
          }
          btn.disabled = true;
          st.stick = false;
          // the net folds into a die where its middle face lies
          steps(
            ctx,
            8,
            60,
            (t) => {
              st.fold = t;
              paint();
            },
            () => {
              st.net = false;
              st.die = { at: [NET.x + 2 * NET.u, NET.y + 1.5 * NET.u], top: null, live: true };
              paint();
              showGesture(ctx, sh, T.flickQ, T.flickHow);
              onThrow = () => throwIt();
            },
          );
        };
      };
      const throwIt = () => {
        onThrow = null;
        st.die.live = false;
        const from = st.die.at;
        const top = st.faces[Math.floor(ctx.rand() * n)];
        ctx.sfx.tap?.();
        steps(
          ctx,
          7,
          80,
          (t) => {
            st.die.at = [
              from[0] + (DIE_AT[0] - from[0]) * t,
              from[1] + (DIE_AT[1] - from[1]) * t - 60 * Math.sin(Math.PI * t),
            ];
            st.die.top = t < 1 ? st.faces[Math.floor(ctx.rand() * n)] : top;
            paint();
          },
          () => {
            sh.setDock();
            ctx.say(T.landed(name(top)));
            ctx.afterVoice(() => {
              const show = () => {
                const counts = countsOf(st.faces, animals);
                st.cols = { counts, animals };
                st.formula = `$${counts.join(' + ')} = ${n}$`;
                paint();
                const verdict = judge(counts);
                if (verdict === true) ctx.afterVoice(done, 700);
                else if (verdict === false)
                  ctx.afterVoice(() => {
                    ctx.say(T.again);
                    ctx.afterVoice(round, 300);
                  }, 600);
              };
              if (toldIssue) show();
              else {
                toldIssue = true;
                ctx.say(T.issue);
                ctx.afterVoice(show, 300);
              }
            }, 900);
          },
        );
      };
      round();
    };
    /** His die's verdict, said from HIS counts: an animal on no face, or the most and the fewest faces. */
    const unevenSay = (counts, animals) => {
      const none = counts.indexOf(0);
      if (none >= 0) return T.none(name(animals[none]));
      const e = extremes(counts, animals);
      return T.uneven(name(e.most), e.many, name(e.least), e.few);
    };

    // ── VIVRE 1: three animals, six faces ──
    const fair = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        stickAndThrow(
          6,
          S.animals3,
          (counts) => {
            if (evenOf(counts)) {
              ctx.sfx.good();
              ctx.say(T.even, 'good');
              return true;
            }
            ctx.sfx.bad();
            ctx.say(unevenSay(counts, S.animals3), 'bad');
            ctx.learn.miss('couleurs', {});
            return false;
          },
          () => {
            goals(1);
            next();
          },
        );
      }, 300);
    };

    // ── VIVRE 2: four animals on six faces never share them; the octahedron does ──
    const four = (next) => {
      ctx.say(T.four);
      let tries = 0;
      ctx.afterVoice(() => {
        const octa = () => {
          ctx.say(T.octa);
          ctx.afterVoice(
            () =>
              stickAndThrow(
                8,
                S.animals4,
                (counts) => {
                  if (evenOf(counts)) {
                    ctx.sfx.good();
                    ctx.say(T.octaOk, 'good');
                    return true;
                  }
                  ctx.sfx.bad();
                  ctx.say(unevenSay(counts, S.animals4), 'bad');
                  return false;
                },
                () => {
                  goals(2);
                  next();
                },
              ),
            300,
          );
        };
        stickAndThrow(
          6,
          S.animals4,
          (counts) => {
            tries += 1;
            ctx.sfx.bad();
            ctx.say(unevenSay(counts, S.animals4), 'bad');
            if (tries < 2) return false;
            ctx.afterVoice(() => {
              ctx.say(T.fourNo);
              ctx.afterVoice(octa, 400);
            }, 500);
            return 'hold';
          },
          () => {},
        );
      }, 300);
    };

    // ── DIRE: the die 3 + 2 + 1 — « équiprobables »; what a fair die makes equally likely ──
    const dire = (next) => {
      sh.goals(null);
      st.n = 6;
      st.animals = null;
      st.faces = facesOf(S.die321, S.animals3);
      st.net = true;
      st.fold = 0;
      st.die = null;
      st.cols = { counts: S.die321, animals: S.animals3 };
      st.formula = `$${S.die321.join(' + ')} = 6$`;
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'at-dire1', list: S.dire1, key: 'issues', form: 'explain' }, () => {
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.dire2Q, id: 'at-dire2', list: S.dire2, key: 'issues', form: 'explain' },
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

    // ── PRÉVOIR: dice already stuck — the outcomes counted and judged BEFORE the die is run ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const faces = ctx.shuffle(facesOf(c.counts, c.animals));
        const m = c.counts.length;
        const even = evenOf(c.counts);
        st.n = c.n;
        st.faces = faces;
        st.net = true;
        st.fold = 0;
        st.cols = null;
        st.die = null;
        st.formula = '';
        paint();
        const run = () => {
          st.cols = { counts: c.counts, animals: c.animals };
          st.formula = `$${c.counts.join(' + ')} = ${c.n}$`;
          paint();
          ctx.sfx.tap?.();
        };
        const missed = (say, family) => {
          run();
          ctx.sfx.bad();
          ctx.say(say, 'bad');
          if (family) ctx.learn.miss(family, {});
          ctx.afterVoice(() => {
            k += 1;
            deal();
          }, 1600);
        };
        askEstimate(
          ctx,
          sh,
          {
            q: T.eyeQ,
            id: `at-eye-${k}`,
            choices: [
              ['same', 'Autant de chances'],
              ['diff', 'Pas autant'],
            ],
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.countQ,
                small: T.countSmall,
                id: `at-count-${k}`,
                ev: ['issues', m],
                judge: (v) => {
                  if (v === m) return true;
                  ctx.later(() => missed(v === c.n ? T.countFaces : T.countNo, v === c.n ? 'couleurs' : undefined), 50);
                  return { next: true };
                },
              },
              () => {
                const box = ctx.el('<div class="sj-yesno" data-sj-yesno></div>');
                const yes = ctx.button('oui', `at-equi-${k}-oui`);
                const no = ctx.button('non', `at-equi-${k}-non`);
                box.append(...ctx.shuffle([yes, no]));
                showGesture(ctx, sh, T.equiQ);
                sh.dock.append(box);
                const pick = (said) => {
                  ctx.touch?.();
                  yes.disabled = true;
                  no.disabled = true;
                  ctx.evidence(true, 'issues', even ? 1 : 0, said ? 1 : 0);
                  if (said === even) {
                    (said ? yes : no).classList.add('is-right');
                    run();
                    ctx.sfx.good();
                    ctx.learn.ok('issues', 'predict');
                    ctx.say(T.predOk, 'good');
                    ctx.afterVoice(why, 900);
                    return;
                  }
                  (said ? yes : no).classList.add('is-wrong');
                  if (said) {
                    const e = extremes(c.counts, c.animals);
                    missed(T.equiNo(name(e.most), name(e.least)), 'couleurs');
                  } else missed(T.equiYes);
                };
                yes.onclick = () => pick(true);
                no.onclick = () => pick(false);
              },
            ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'at-why', list: S.predWhy, key: 'issues', form: 'explain' }, () => {
          st.cols = null;
          st.formula = '';
          paint();
          next();
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: a twelve-faced die for four animals — how many faces each ──
    const reverse = (next) => {
      const { n, m } = S.reverse;
      const animals = S.animals4;
      st.n = n;
      st.faces = Array(n).fill(null);
      st.net = true;
      st.fold = 0;
      st.cols = null;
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
              id: 'at-reverse',
              key: 'issues',
              form: 'reverse',
              ev: ['issues', n / m],
              judge: (v) => {
                // HIS number of stickers per animal is stuck on the die, as far as its faces go
                const want = Number.isInteger(v) && v > 0 ? v : 0;
                st.faces = facesOf(Array(m).fill(want), animals).slice(0, n);
                while (st.faces.length < n) st.faces.push(null);
                st.cols = want ? { counts: Array(m).fill(Math.min(want, 6)), animals } : null;
                paint();
                if (m * v === n) return true;
                return m * v < n ? { say: T.reverseBlank(fr(n - m * v)) } : { say: T.reverseOver(fr(m * v)) };
              },
            },
            () => {
              st.formula = `$${Array(m)
                .fill(n / m)
                .join(' + ')} = ${n}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
        300,
      );
    };

    // ── VARIER: the wooden block and the true die, tipped by hand ──
    const trap = (next) => {
      st.net = false;
      st.cols = null;
      st.faces = [];
      st.formula = '';
      const [w, h, d] = S.block;
      st.block = { w, h, d, deg: 0, px: FLOOR.block[0], tipped: false };
      st.cube = { deg: 0, px: FLOOR.cube[0], tipped: false };
      paint();
      ctx.say(T.trap);
      const turn = ctx.button(T.turnBtn, 'at-turn');
      turn.onclick = () => {
        ctx.touch?.();
        if (st.block.busy) return;
        [st.block.w, st.block.d] = [st.block.d, st.block.w];
        st.block.deg = 0;
        ctx.sfx.tap?.();
        paint();
      };
      const ask = () => {
        onTip = null;
        askChoice(ctx, sh, { q: T.trapQ, id: 'at-trap', list: S.trap, key: 'issues', form: 'decide' }, () => {
          // its three kinds of faces, written beside it once he has said it
          st.formula = faceAreas(S.block)
            .map((a) => `$${a}$ cm²`)
            .join(' · ');
          paint();
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(() => {
            st.block = null;
            st.cube = null;
            st.plate = null;
            st.formula = '';
            paint();
            next();
          }, 700);
        });
      };
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.tipQ, T.tipHow);
        sh.dock.append(turn);
        onTip = () => {
          if (st.block.tipped && st.cube.tipped) ctx.afterVoice(ask, 500);
        };
      }, 300);
    };

    // ── VARIER: Noam's BALLON — six tiles, five letters ──
    const noam = (next) => {
      st.noam = true;
      st.tiles = { word: S.word, lit: new Set() };
      paint();
      ctx.say(T.noam);
      // the tiles answer his hand at once, even while Zéro still speaks: a twin tile tapped during the sentence is kept,
      // and the question comes once Noam's claim has been said (it is what the question judges)
      let found = false;
      let claimed = false;
      let asked = false;
      const ask = () => {
        if (asked || !found || !claimed) return;
        asked = true;
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.noamQ, id: 'at-noam', list: S.noamWhy, key: 'issues', form: 'decide' }, () => {
              ctx.say(T.noamOk, 'good');
              ctx.afterVoice(() => {
                st.noam = false;
                st.tiles = null;
                paint();
                next();
              }, 700);
            }),
          400,
        );
      };
      st.tiles.onTap = (c) => {
        if (found || tilesOf(S.word).filter((x) => x === c).length < 2) return;
        found = true;
        ask();
      };
      ctx.afterVoice(() => {
        ctx.say(T.noamSays);
        showGesture(ctx, sh, T.noamHow);
        claimed = true;
        ask();
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('issues', 'write');
        ctx.windowOf('issues', () => ctx.finish());
      });
    };

    paint();
    beats([fair, four, dire, predict, reverse, trap, noam, ecrire]).start();
  },
};
