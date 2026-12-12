/**
 * « La recyclerie du quartier » — place 1, « La grande allée » (P1: choose an unknown, translate a statement). The
 * warehouse's long aisle seen from above: two floor bands along the walls, NO graduation (the lengths are what the
 * people say). The pallet « réserve » holds one dispenser per piece, drawn at scale; the rayonnage's length is unknown —
 * drawn at its true 5 m, never written. Pieces dropped on a band snap END TO END from its start; the writing under the
 * band is written as they snap, in the order laid. VIVRE: the tag « x » on what nobody knows; the north wall
 * (x + x + x + 2, reduced 3x + 2), the south wall (x + 12), the two rows end together: the sign « = » between them;
 * the same motif three times (3(x + 1) = 3x + 3). DIRE, PRÉVOIR (a line's length written BEFORE the world lays it; a
 * new wall after a miss), VARIER (from 2(x + 3) to a line, in two orders; the présentoir needs no second letter; Enzo's
 * 3x + 2), ÉCRIRE, the window.
 */
import {
  BANDS,
  BAND_X0,
  M,
  PALLET,
  PIECES,
  PIECE_H,
  TAG_AT,
  aisleSvg,
  bandSvg,
  fits,
  linTex,
  motif,
  palletAt,
  pieceSvg,
  rowAB,
  rowEnd,
  rowTex,
  rowXs,
  tagSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askButton,
  askChoice,
  askEstimate,
  askExpr,
  beats,
  carry,
  clearVerdict,
  formulaLines,
  scene,
  showGesture,
} from './common';

/** How long the world takes to lay one piece when it plays alone. */
const LAY = 380;
/** The French name of a kind with its count, for HIS row (« trois rayonnages »). */
const WORDS = ['aucun', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'];
const countOf = (row, k) => row.filter((p) => p === k).length;
const sameBag = (a, b) => [...a].sort().join() === [...b].sort().join();
const PLAN_NAMES = { ray: 'rayonnage', eta: 'établi', cai: 'caisse', tab: 'table', cpt: 'comptoir' };
const FEM = ['cai', 'tab'];
const DE = { ray: 'd’un rayonnage', eta: 'd’un établi', cai: 'd’une caisse', tab: 'd’une table', cpt: 'd’un comptoir' };

export default {
  enter(ctx) {
    const T = ctx.story.talk.allee;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: aisleSvg() });
    const { sh } = sc;
    const st = {
      mode: null, // 'tag' | 'lay' | 'eq' | 'trap' | null
      rows: { n: [], s: [] },
      live: [], // the bands that take a piece now
      kinds: ['ray', 'eta', 'cai', 'tab'], // the dispensers on the pallet's first row
      big: null, // the piece alone on the pallet's second row: 'cpt' | 'pre' | null
      tagged: false,
      yTag: false,
      eqTag: false,
      eq: false,
      aligned: false,
      his: { n: '', s: '' }, // HIS reduced writing beside a row
      plan: '', // what the plan says, shown over the bands
      lines: [],
      onRow: null,
      beat: '',
    };
    // what the walk reads (apps/web/e2e/reuse-workshop.mjs)
    sh.view.rwState = () => ({
      beat: st.beat,
      mode: st.mode,
      n: [...st.rows.n],
      s: [...st.rows.s],
      tagged: st.tagged,
      eq: st.eq,
      lines: [...st.lines],
    });

    const writing = (b) => {
      const row = st.rows[b];
      if (!row.length) return '';
      const [a, k] = rowAB(row);
      const reduced = st.his[b] || (row.length > 1 && st.aligned ? linTex(a, k) : '');
      return `$${rowTex(row)}${reduced && reduced !== rowTex(row) ? ` = ${reduced}` : ''}$`;
    };
    const rowSvg = (b, live) => {
      const row = st.rows[b];
      const xs = rowXs(row);
      return row
        .map((k, i) =>
          pieceSvg(k, xs[i], BANDS[b].y + (BANDS[b].h - PIECE_H) / 2, {
            tag: PIECES[k].x && st.tagged ? 'x m' : '',
            id: live ? `r:${b}:${i}` : '',
            cls: 'is-laid',
          }),
        )
        .join('');
    };
    const paint = () => {
      let things = `${bandSvg('n')}${bandSvg('s')}`;
      things += `<rect class="rw-pallet" x="50" y="516" width="580" height="180" rx="12"/><text x="64" y="534" class="rw-caption">réserve</text>`;
      if (st.aligned) {
        const x = rowEnd(st.rows.n);
        things += `<path class="rw-align" d="M${x} ${BANDS.n.y - 14}V${BANDS.s.y + BANDS.s.h + 14}"/>`;
      }
      things += who('Nora', 830, 702, 0.66) + zeroSvg(905, 704, 0.84);
      sc.set('things', things);
      // the pieces he handles: the rows (taken back while laying), the dispensers, the tags
      const laying = st.mode === 'lay' || st.mode === 'trap';
      let pieces = `${rowSvg('n', laying && st.live.includes('n'))}${rowSvg('s', laying && st.live.includes('s'))}`;
      for (const k of st.kinds)
        pieces += pieceSvg(k, PALLET[k].x, PALLET[k].y, {
          tag: PIECES[k].x && st.tagged ? 'x m' : '',
          id: st.mode ? `d:${k}` : '',
          cls: 'is-dispenser',
        });
      if (st.big)
        pieces += pieceSvg(st.big, PALLET[st.big].x, PALLET[st.big].y, {
          tag: st.big === 'pre' ? '' : '',
          id: st.mode ? `d:${st.big}` : '',
          cls: 'is-dispenser',
        });
      if (!st.tagged && st.mode === 'tag') pieces += tagSvg('tag:x', 'x', ...TAG_AT.x);
      if (st.yTag) pieces += tagSvg('tag:y', 'y', ...TAG_AT.y, 'is-y');
      if (st.eqTag && !st.eq) pieces += tagSvg('eq', '=', ...TAG_AT.eq, 'is-eq');
      sc.set('pieces', pieces);
      sc.plate('wn', writing('n'), 480, BANDS.n.writeY, 'rw-writing');
      sc.plate('ws', writing('s'), 480, BANDS.s.writeY, 'rw-writing');
      sc.plate('eq', st.eq ? '$=$' : '', 480, 308, 'rw-writing rw-writing--eq');
      sc.plate('plan', st.plan, 480, 112, 'rw-plan');
      formulaLines(sc, st.lines);
    };

    // ── the carry: a piece from the pallet onto a band, a laid piece back, a tag onto a piece, the sign between ──
    const bandTargets = () =>
      st.live.flatMap((b) =>
        Array.from({ length: 13 }, (_, i) => ({ c: [BAND_X0 + 10 + i * 68, BANDS[b].y + BANDS[b].h / 2], band: b })),
      );
    const palletTargets = () =>
      Array.from({ length: 16 }, (_, i) => ({ c: [80 + (i % 8) * 70, i < 8 ? 563 : 643], back: true }));
    const lay = (b, k) => {
      if (!fits(st.rows[b], k)) {
        ctx.sfx.bad();
        ctx.say(T.wall, 'bad');
        return false;
      }
      clearVerdict(ctx);
      st.rows[b] = [...st.rows[b], k];
      ctx.sfx.tap?.();
      paint();
      st.onRow?.(b);
      return true;
    };
    const takeBack = (b, i) => {
      st.rows[b] = st.rows[b].filter((_, j) => j !== i);
      st.his[b] = '';
      ctx.sfx.tap?.();
      paint();
      st.onRow?.(b);
    };
    const tagOn = (k) => {
      if (k === 'ray') {
        st.tagged = true;
        ctx.sfx.good();
        paint();
        st.onTag?.();
        return true;
      }
      ctx.sfx.bad();
      ctx.say({ eta: T.tagEta, cai: T.tagCai, tab: T.tagTab }[k] ?? T.tagEta, 'bad');
      return false;
    };
    carry(ctx, sc, {
      piece: (id) => {
        if (id.startsWith('d:')) {
          const k = id.slice(2);
          const at = palletAt(k);
          const w = PIECES[k].m * M;
          // while the tag is the handle, a dispenser does not move: a press on it puts the tag there
          if (st.mode === 'tag' || st.mode === 'eq') return { at, svg: () => '' };
          return {
            at,
            svg: (x, y) => pieceSvg(k, x - w / 2, y - PIECE_H / 2, { tag: PIECES[k].x && st.tagged ? 'x m' : '' }),
          };
        }
        if (id.startsWith('r:')) {
          const [, b, i] = id.split(':');
          const k = st.rows[b][Number(i)];
          const x = rowXs(st.rows[b])[Number(i)];
          const w = PIECES[k].m * M;
          return {
            at: [x + w / 2, BANDS[b].y + BANDS[b].h / 2],
            svg: (px, py) => pieceSvg(k, px - w / 2, py - PIECE_H / 2, { tag: PIECES[k].x && st.tagged ? 'x m' : '' }),
          };
        }
        if (id === 'tag:x') return { at: TAG_AT.x, svg: (x, y) => tagSvg('', 'x', x, y) };
        if (id === 'tag:y') return { at: TAG_AT.y, svg: (x, y) => tagSvg('', 'y', x, y, 'is-y') };
        if (id === 'eq') return { at: TAG_AT.eq, svg: (x, y) => tagSvg('', '=', x, y, 'is-eq') };
        return null;
      },
      copy: (id) => id.startsWith('d:'),
      targets: (id) => {
        if (id.startsWith('d:')) return st.mode === 'lay' || st.mode === 'trap' ? bandTargets() : [];
        if (id.startsWith('r:')) return palletTargets();
        if (id === 'tag:x' || id === 'tag:y')
          return [...st.kinds, ...(st.big ? [st.big] : [])].map((k) => ({ c: palletAt(k), kind: k }));
        if (id === 'eq') return Array.from({ length: 10 }, (_, i) => ({ c: [BAND_X0 + 40 + i * 84, 308] }));
        return [];
      },
      radius: 70,
      drop: (id, slot) => {
        ctx.touch?.();
        if (id.startsWith('d:')) return lay(slot.band, id.slice(2));
        if (id.startsWith('r:')) {
          const [, b, i] = id.split(':');
          takeBack(b, Number(i));
          return true;
        }
        if (id === 'tag:x') return tagOn(slot.kind);
        if (id === 'tag:y') {
          ctx.sfx.bad();
          ctx.say(T.trapY, 'bad');
          return false;
        }
        if (id === 'eq') {
          st.eq = true;
          paint();
          st.onEq?.();
          return true;
        }
        return false;
      },
      click: (id) => {
        ctx.touch?.();
        if (id.startsWith('d:')) {
          const k = id.slice(2);
          if (st.mode === 'tag') return tagOn(k);
          if (st.live.length) lay(st.live[0], k);
          return;
        }
        if (id.startsWith('r:')) {
          const [, b, i] = id.split(':');
          takeBack(b, Number(i));
          return;
        }
        if (id === 'eq') {
          st.eq = true;
          paint();
          st.onEq?.();
        }
        if (id === 'tag:y') {
          ctx.sfx.bad();
          ctx.say(T.trapY, 'bad');
        }
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalName, done: k > 0 },
          { text: T.goalLay, done: k > 1 },
          { text: T.goalMotif, done: k > 2 },
        ],
        ctx.place.name,
      );
    const clear = () => {
      st.rows = { n: [], s: [] };
      st.his = { n: '', s: '' };
      st.aligned = false;
      st.eq = false;
      st.plan = '';
    };
    const stop = () => {
      st.mode = null;
      st.live = [];
      st.onRow = null;
      sh.setDock();
      paint();
    };
    /** A row's verdict against a plan of counts { kind: n }: null when it holds them, else HIS row told. */
    const offPlan = (row, plan) => {
      for (const [k, n] of Object.entries(plan)) {
        const has = countOf(row, k);
        const fem = FEM.includes(k);
        if (has !== n)
          return T.rowOff(
            `${n === 1 && fem ? 'une' : WORDS[n]} ${PLAN_NAMES[k]}${n > 1 ? 's' : ''}`,
            has,
            PLAN_NAMES[k],
            fem,
          );
      }
      const extra = row.find((k) => !(k in plan));
      return extra ? T.rowExtra(DE[extra] ?? 'de cette pièce') : null;
    };
    /** The world lays a row by itself, one piece at a time → `then()`. */
    const playRow = (b, row, then) => {
      st.rows[b] = [];
      paint();
      row.forEach((k, i) =>
        ctx.later(
          () => {
            st.rows[b] = [...st.rows[b], k];
            ctx.sfx.tap?.();
            paint();
            if (i === row.length - 1) then?.();
          },
          (i + 1) * LAY,
        ),
      );
    };

    // ── VIVRE 1: the tag on what nobody knows ──
    const name = (next) => {
      st.beat = 'tag';
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.yanis);
        st.mode = 'tag';
        paint();
        showGesture(ctx, sh, T.tagQ, T.tagHow);
        st.onTag = () => {
          st.onTag = null;
          st.mode = null;
          sh.setDock();
          paint();
          ctx.say(T.tagged, 'good');
          goals(1);
          ctx.afterVoice(next, 600);
        };
      }, 300);
    };

    /** He lays a row on `band`, then presses « C’est fini ✓ »: `check(row)` → null (done) or what is wrong with HIS. */
    const layRow = ({ band, q, check, id, beat }, done) => {
      st.beat = beat;
      st.mode = 'lay';
      st.live = [band];
      paint();
      askButton(ctx, sh, { q, small: T.layHow, id, label: T.doneBtn }, () => {
        const why = check(st.rows[band]);
        if (why) {
          ctx.sfx.bad();
          ctx.say(why.say ?? why, 'bad');
          if (why.family) ctx.learn.miss(why.family, {});
          return;
        }
        ctx.sfx.good();
        stop();
        done();
      });
    };

    // ── VIVRE 2: the north wall, its writing reduced; the south wall; the sign « = » ──
    const north = (next) => {
      ctx.say(T.nora);
      ctx.afterVoice(() => {
        layRow(
          {
            band: 'n',
            q: T.layQ,
            id: 'al-north-done',
            beat: 'north',
            check: (row) => offPlan(row, { ray: 3, eta: 1 }),
          },
          () =>
            askExpr(
              ctx,
              sh,
              {
                q: T.reduceQ,
                small: T.reduceSmall,
                id: 'al-reduce',
                key: KEY,
                form: 'write',
                ev: [KEY, '3x + 2'],
                judge: ([a, b]) => {
                  if (a === 3 && b === 2) return true;
                  if (a === 5 && b === 0) return { say: T.melange, family: 'melange' };
                  return { say: T.reduceOff(a, b) };
                },
              },
              () => {
                st.his.n = linTex(3, 2);
                paint();
                ctx.say(T.reduced, 'good');
                ctx.afterVoice(next, 600);
              },
            ),
        );
      }, 300);
    };
    const south = (next) => {
      sh.setDock();
      st.big = 'cpt';
      paint();
      ctx.say(T.south);
      ctx.afterVoice(() => {
        layRow(
          {
            band: 's',
            q: T.laySouthQ,
            id: 'al-south-done',
            beat: 'south',
            check: (row) => offPlan(row, { ray: 1, cpt: 1 }),
          },
          () => {
            st.aligned = true;
            st.his.s = linTex(1, 12);
            paint();
            ctx.say(T.aligned, 'good');
            ctx.afterVoice(() => {
              st.beat = 'eq';
              st.mode = 'eq';
              st.eqTag = true;
              paint();
              showGesture(ctx, sh, T.eqQ, T.eqHow);
              st.onEq = () => {
                st.onEq = null;
                st.mode = null;
                st.eqTag = false;
                sh.setDock();
                st.lines = [...st.lines, '3x + 2 = x + 12'];
                paint();
                ctx.sfx.good();
                ctx.say(T.equation, 'good');
                goals(2);
                ctx.afterVoice(next, 900);
              };
            }, 400);
          },
        );
      }, 300);
    };

    // ── VIVRE 3: the same motif three times ──
    const motifs = (next) => {
      clear();
      st.big = null;
      st.kinds = ['ray', 'cai'];
      paint();
      ctx.say(T.motif);
      ctx.afterVoice(() => {
        layRow(
          {
            band: 'n',
            q: T.motifQ,
            id: 'al-motif-done',
            beat: 'motif',
            check: (row) => {
              if (countOf(row, 'ray') === 3 && countOf(row, 'cai') === 1)
                return { say: T.motifOne, family: 'parentheses' };
              return offPlan(row, { ray: 3, cai: 3 });
            },
          },
          () =>
            askChoice(ctx, sh, { q: T.writeQ, id: 'al-write', list: S.motifWriting, key: KEY, form: 'write' }, () =>
              askExpr(
                ctx,
                sh,
                {
                  q: T.reduce3Q,
                  small: T.reduceSmall,
                  id: 'al-reduce3',
                  judge: ([a, b]) => {
                    if (a === 3 && b === 3) return true;
                    if (a === 3 && b === 1) return { say: T.motifOne, family: 'parentheses' };
                    if (a + b === 6 && b === 0) return { say: T.reduce3Off(a, b), family: 'melange' };
                    return { say: T.reduce3Off(a, b) };
                  },
                },
                () => {
                  st.his.n = '3(x + 1) = 3x + 3';
                  st.lines = [...st.lines, '3(x + 1) = 3x + 3'];
                  paint();
                  ctx.say(T.reduced3, 'good');
                  goals(3);
                  ctx.afterVoice(next, 700);
                },
              ),
            ),
        );
      }, 300);
    };

    // ── DIRE: why x, why not 5x ──
    const dire = (next) => {
      st.beat = 'dire';
      sh.goals(null);
      clear();
      st.kinds = ['ray', 'eta', 'cai', 'tab'];
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'al-dire1', list: S.why1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'al-dire2', list: S.why5x, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          300,
        );
      });
    };

    // ── PRÉVOIR: the length written BEFORE the world lays the pieces; a new wall after a miss ──
    const predict = (next) => {
      st.beat = 'predict';
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        clear();
        paint();
        askExpr(
          ctx,
          sh,
          {
            q: T.predictQ(c.say),
            small: T.predictSmall,
            id: `al-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, linTex(...c.ab)],
            judge: ([a, b]) => {
              st.his.n = '';
              playRow('n', c.pieces, () => {
                st.his.n = linTex(...rowAB(c.pieces));
                st.plan = `ta ligne : $${linTex(a, b)}$`;
                paint();
              });
              const ms = (c.pieces.length + 1) * LAY;
              if (a === c.ab[0] && b === c.ab[1]) {
                ctx.later(() => ctx.afterVoice(next, 900), ms + 300);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1400),
                ms + 400,
              );
              return {
                say: T.predNo(a, b),
                next: true,
                family: a === c.ab[0] + c.ab[1] && b === 0 ? 'melange' : undefined,
              };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      clear();
      paint();
      ctx.say(T.predict);
      ctx.afterVoice(
        () =>
          askEstimate(
            ctx,
            sh,
            {
              q: T.estQ,
              choices: [
                ['longer', 'Plus longue'],
                ['shorter', 'Plus courte'],
              ],
              id: 'al-est',
            },
            deal,
          ),
        300,
      );
    };

    // ── VARIER 1: from the writing 2(x + 3) to a line, in two orders ──
    const reverse = (next) => {
      clear();
      st.kinds = ['ray', 'eta', 'cai', 'tab'];
      st.plan = '$2(x + 3)$';
      paint();
      ctx.say(T.reverse);
      const want = motif(S.reverse.motif, S.reverse.times);
      ctx.afterVoice(
        () =>
          layRow(
            {
              band: 's',
              q: T.reverseQ,
              id: 'al-rev-s',
              beat: 'reverse',
              check: (row) => (sameBag(row, want) ? null : { say: T.reverseOff(...rowAB(row)), family: 'parentheses' }),
            },
            () =>
              layRow(
                {
                  band: 'n',
                  q: T.reverse2Q,
                  id: 'al-rev-n',
                  beat: 'reverse2',
                  check: (row) =>
                    !sameBag(row, want)
                      ? { say: T.reverseOff(...rowAB(row)) }
                      : row.join() === st.rows.s.join()
                        ? T.reverseSame
                        : null,
                },
                () => {
                  st.his = { n: linTex(2, 6), s: linTex(2, 6) };
                  st.aligned = true;
                  st.lines = [...st.lines, '2(x + 3) = 2x + 6'];
                  paint();
                  ctx.say(T.reverseOk, 'good');
                  ctx.afterVoice(next, 800);
                },
              ),
          ),
        300,
      );
    };

    // ── VARIER 2: the trap — the présentoir needs no second letter ──
    const trap = (next) => {
      clear();
      st.big = 'pre';
      st.yTag = true;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        st.beat = 'trap';
        st.mode = 'trap';
        st.live = ['n'];
        paint();
        askButton(ctx, sh, { q: T.trapQ, small: T.trapHow, id: 'al-trap-done', label: T.doneBtn }, () => {
          const [a, b] = rowAB(st.rows.n);
          if (a !== 1 || b !== 3) {
            ctx.sfx.bad();
            ctx.say(T.trapOff(a, b), 'bad');
            return;
          }
          stop();
          st.yTag = false;
          st.big = null;
          st.his.n = linTex(1, 3);
          playRow('s', ['pre'], () => {
            st.aligned = true;
            st.lines = [...st.lines, 'x + 3'];
            paint();
            ctx.sfx.good();
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 800);
          });
        });
      }, 300);
    };

    // ── VARIER 3: Enzo's 3x + 2 for three motifs ──
    const enzo = (next) => {
      st.beat = 'enzo';
      clear();
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 'al-enzo', list: S.enzoWhy, key: KEY, form: 'decide' }, () => {
            sh.setDock();
            st.plan = 'Enzo : $3x + 2$ · Yanis : $3(x + 2)$';
            playRow('n', S.enzo.his, () =>
              playRow('s', motif(S.enzo.motif, S.enzo.times), () => {
                st.his = { n: linTex(3, 2), s: '3(x + 2) = 3x + 6' };
                paint();
                ctx.say(T.enzoOk, 'good');
                ctx.afterVoice(next, 900);
              }),
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.beat = 'copy';
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([name, north, south, motifs, dire, predict, reverse, trap, enzo, ecrire]).start();
  },
};
