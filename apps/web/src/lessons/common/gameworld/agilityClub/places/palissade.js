/**
 * « Le club d'agility » — place 2, « La palissade » (P2: the quotient of two sides that stays the same under the same
 * board — then its name: cosinus, sinus, tangente). One face of the A-frame seen from the side, exact at 3 px a cm (200 cm
 * of ground, 150 cm high, a board of 250 cm). He takes a PROP from the stack and SLIDES it along the ground's ruler (every
 * 10 cm); released, it extends until its head touches the board: g on the ruler, h on the prop, b on the board's tape.
 * VIVRE: three props → Mme Roche's notebook, the quotients typed (his value stays, red, multiplied back against the
 * scene); the wedge of the workshop slid under the board's foot (flush on its 80 cm side, sticking out on its 60 cm
 * side); the plates « cosinus », « sinus », « tangente » hung on the columns, then the fractions written with the side
 * names carried into their slots. DIRE, PRÉVOIR (a prop of HIS height; then the world's), VARIER (the reverse: where a prop
 * of 105 cm stands; the trap: the top doubled, zoomed out to 2 px a cm; Noé's sine upside down, swapped by hand), ÉCRIRE.
 */
import {
  PAL,
  STACK,
  arcSvg,
  centroid,
  outside,
  palDecor,
  palPts,
  palissadeSvg,
  propAt,
  propSnap,
  propSvg,
  scaleBar,
  squareSvg,
  stackSvg,
  txt,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  dockButton,
  glideValue,
  scene,
  showGesture,
  slide,
} from './common';

/** The notebook's columns: their quotient, where they stand, their title on two lines. */
const COLS = {
  hg: { x: 760, t: ['hauteur', '÷ planche'], q: (r) => r.h / r.b },
  gb: { x: 834, t: ['sol', '÷ planche'], q: (r) => r.g / r.b },
  hs: { x: 906, t: ['hauteur', '÷ sol'], q: (r) => r.h / r.g },
};
/** Which column each name belongs to. */
const NAME_COL = { cos: 'gb', sin: 'hg', tan: 'hs' };
const NAME_WORD = { cos: 'cosinus', sin: 'sinus', tan: 'tangente' };
const ROW_Y = [240, 306, 372];
const PLATE_AT = { cos: [760, 532], sin: [834, 532], tan: [906, 532] };
/** The fraction rows of the letters (goal 3), their slots: [x, y] of the top and the bottom. */
const FRAC_Y = { cos: 250, sin: 330, tan: 410, sinC: 490 };
const SLOT_X = 900;
const same = (a, b) => Math.abs(a - b) < 1e-9;
const f1 = (x) => Math.round(x * 10) / 10;

export default {
  enter(ctx) {
    const T = ctx.story.talk.palissade;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: palDecor() });
    const { sh } = sc;
    const st = {
      geo: PAL,
      props: [], // { g, h, state, id }
      carried: null, // g of the prop in his hand
      propLive: false,
      liveProp: null, // index of the prop he may slide again
      lift: 0,
      rows: [], // { g, h, b, cells: { hg, gb, hs } }
      names: {}, // column → name hung on it
      plates: [], // names still on the bench, live
      wedge: null, // { theta, at: [x, y] | null } (null at: on the scene's left, to carry)
      wedgeLive: false,
      letters: false,
      frac: null, // { cos: [top, bottom, state], … }
      tags: false,
      noe: null, // { top, bottom, live }
      formula: '',
      people: ['Mme Roche'],
      notebook: true,
      onProp: null,
      onDrop: null,
    };
    const pts = () => palPts(st.geo);
    sh.view.agState = () => ({
      props: st.props.map((p) => [p.g, p.h, p.state ?? '']),
      rows: st.rows.map((r) => [r.g, ...Object.values(r.cells).map((c) => (c ? `${c.v}:${c.state}` : ''))]),
      names: { ...st.names },
      plates: [...st.plates],
      wedge: st.wedge && { theta: st.wedge.theta, placed: Boolean(st.wedge.at) },
      frac: st.frac && Object.fromEntries(Object.entries(st.frac).map(([k, v]) => [k, v.slice()])),
      propLive: st.propLive,
      liveProp: st.liveProp,
      lift: st.lift,
      noe: st.noe && [st.noe.top, st.noe.bottom],
      zoom: st.geo.k,
    });

    // ── the drawings of the place ──
    const wedgeSvgAt = (theta) => {
      const { A } = pts();
      const k = st.geo.k;
      const [base, up] = theta ? [60, 80] : [80, 60];
      const B = [A[0] + base * k, A[1]];
      const C = [B[0], A[1] - up * k];
      const G = centroid({ A, B, C });
      const lab = (P, Q, t, d = 22) => {
        const p = outside(P, Q, G, d);
        return `<text class="ag-label ag-label--small" x="${f1(p[0])}" y="${f1(p[1] + 5)}" text-anchor="middle">${t}</text>`;
      };
      return `<g class="ag-minwedge" data-ag-minwedge><polygon class="ag-wood" points="${A.join(',')} ${B.join(',')} ${C.join(',')}"/>${squareSvg(B, A, C, 14)}${arcSvg(A, B, C, 34, 'ag-arc ag-arc--small')}${lab(A, B, `${base} cm`)}${lab(B, C, `${up} cm`)}</g>`;
    };
    const notebookSvg = () => {
      let out = '<g class="ag-notebook" data-ag-notebook>';
      out += `<text class="ag-nb-title" x="830" y="118" text-anchor="middle">Carnet de Mme Roche</text>`;
      if (!st.letters) {
        for (const [id, c] of Object.entries(COLS)) {
          out += `<text class="ag-nb-col" x="${c.x}" y="178" text-anchor="middle">${c.t[0]}</text><text class="ag-nb-col" x="${c.x}" y="196" text-anchor="middle">${c.t[1]}</text>`;
          out += `<rect class="ag-col-hit" x="${c.x - 36}" y="140" width="72" height="250" data-ag-col="${id}"/>`;
        }
        st.rows.forEach((r, i) => {
          const y = ROW_Y[i];
          out += `<text class="ag-nb-row" x="722" y="${y - 6}">étai à ${txt(r.g)} cm : h ${txt(r.h, 1)}, b ${txt(r.b, 1)}</text>`;
          for (const [id, c] of Object.entries(COLS)) {
            const cell = r.cells[id];
            out += `<rect class="ag-cell ${cell ? `is-${cell.state}` : ''}" x="${c.x - 32}" y="${y + 4}" width="64" height="34" rx="7"/>`;
            if (cell)
              out += `<text class="ag-cell__t" x="${c.x}" y="${y + 28}" text-anchor="middle">${txt(cell.v, 3)}</text>`;
          }
        });
      }
      return `${out}</g>`;
    };
    const plateSvg = (name, [x, y], live, state = '') =>
      `<g class="ag-nameplate ${live ? 'is-live' : ''} ${state ? `is-${state}` : ''}" transform="translate(${x} ${y})" ${live ? `data-ag-piece="name-${name}"` : ''}><rect x="-36" y="-16" width="72" height="32" rx="8"/><text x="0" y="5" text-anchor="middle">${NAME_WORD[name]}</text></g>`;
    /** The side names the fractions take: a chip by each side of the lettered palissade. */
    const tagAt = (side) => {
      const P = pts();
      if (side === 'AB') return [390, 612];
      if (side === 'BC') return [646, 440];
      return outside(P.A, P.C, centroid(P), 36);
    };
    const sideTagSvg = (side, p, live) =>
      `<g class="ag-sidetag ${live ? 'is-live' : ''}" transform="translate(${f1(p[0])} ${f1(p[1])})" ${live ? `data-ag-piece="side-${side}"` : ''}><rect x="-30" y="-17" width="60" height="34" rx="9"/><text x="0" y="6" text-anchor="middle">${side}</text></g>`;
    const fracSvg = () => {
      if (!st.frac) return '';
      let out = '';
      for (const [k, [top, bottom, state]] of Object.entries(st.frac)) {
        const y = FRAC_Y[k];
        out += `<g class="ag-frac ${state ? `is-${state}` : ''}" data-ag-frac="${k}"><rect class="ag-slot" x="${SLOT_X - 32}" y="${y - 40}" width="64" height="32" rx="7"/><path class="ag-fracbar" d="M${SLOT_X - 38} ${y}h76"/><rect class="ag-slot" x="${SLOT_X - 32}" y="${y + 6}" width="64" height="32" rx="7"/>`;
        if (top) out += `<text class="ag-slot__t" x="${SLOT_X}" y="${y - 18}" text-anchor="middle">${top}</text>`;
        if (bottom) out += `<text class="ag-slot__t" x="${SLOT_X}" y="${y + 28}" text-anchor="middle">${bottom}</text>`;
        out += '</g>';
      }
      return out;
    };
    const noeSvg = () => {
      if (!st.noe) return '';
      const { top, bottom, live } = st.noe;
      const chip = (v, y, id) =>
        `<g class="ag-numchip ${live ? 'is-live' : ''}" transform="translate(860 ${y})" ${live ? `data-ag-piece="${id}"` : ''}><rect x="-40" y="-22" width="80" height="44" rx="10"/><text x="0" y="9" text-anchor="middle">${v}</text></g>`;
      return `${chip(top, 300, 'num-top')}<path class="ag-fracbar" d="M812 332h96"/>${chip(bottom, 364, 'num-bottom')}`;
    };

    const paint = () => {
      const P = pts();
      let things = palissadeSvg({ geo: st.geo, lift: st.lift, letters: st.letters });
      if (st.geo.k !== PAL.k) things += scaleBar(560, 600, st.geo.k);
      if (st.wedge?.at) things += wedgeSvgAt(st.wedge.theta);
      st.props.forEach((p, i) => {
        things += propSvg(p.g, p.h, { geo: st.geo, state: p.state, id: `${i}`, read: p.read !== false });
        if (st.liveProp === i)
          things += `<rect class="ag-hit" x="${P.A[0] + p.g * st.geo.k - 22}" y="${P.A[1] - p.h * st.geo.k}" width="44" height="${p.h * st.geo.k}" data-ag-handle="prop"/>`;
      });
      if (st.carried !== null) things += propSvg(st.carried, 12, { geo: st.geo, read: false, state: 'carried' });
      if (st.notebook) things += notebookSvg();
      things += fracSvg() + noeSvg();
      things += who('Mme Roche', 770, 706, 0.5) + zeroSvg(840, 706, 0.66);
      if (st.people.includes('Noé')) things += who('Noé', 908, 706, 0.5);
      sc.set('things', things);
      let pieces = st.propLive && st.carried === null ? stackSvg(true) : stackSvg(false);
      for (const n of ['cos', 'sin', 'tan'])
        if (st.plates.includes(n)) pieces += plateSvg(n, PLATE_AT[n], st.platesLive?.includes(n));
      for (const [col, n] of Object.entries(st.names)) pieces += plateSvg(n, [COLS[col].x, 142], false, 'hung');
      if (st.tags) for (const s of ['AB', 'BC', 'AC']) pieces += sideTagSvg(s, tagAt(s), true);
      if (st.wedge && !st.wedge.at)
        pieces += `<g data-ag-piece="wedge" class="ag-carrywedge is-live" transform="translate(250 120)"><rect class="ag-hit" x="-10" y="-20" width="270" height="200"/><g transform="translate(-90 -460)">${wedgeSvgAt(0)}</g></g>`;
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'ag-formula');
      const frac = st.frac ?? {};
      for (const k of ['cos', 'sin', 'tan', 'sinC'])
        sc.plate(
          `f-${k}`,
          frac[k] ? `$${k === 'sinC' ? '\\sin \\widehat{ACB}' : `\\${k} \\widehat{BAC}`} =$` : '',
          790,
          FRAC_Y[k],
          'ag-fraclabel',
        );
      sc.plate('noe', st.noe ? '$\\sin \\widehat{BAC} =$' : '', 760, 332, 'ag-fraclabel');
    };

    // ── a prop: taken from the stack, slid along the ruler, released → it extends to the board ──
    const extend = (i, to, done) => {
      const p = st.props[i];
      ctx.sfx.up?.();
      glideValue(
        ctx,
        0,
        to,
        (v) => {
          p.h = v;
          paint();
        },
        () => {
          p.h = to;
          ctx.sfx.tap?.();
          paint();
          done?.();
        },
        { n: 10, ms: 34 },
      );
    };
    slide(ctx, sc, {
      live: (id) => (id === 'stack' && st.propLive) || (id === 'prop' && st.liveProp !== null),
      zone: (at) =>
        st.propLive && Math.abs(at[0] - STACK[0]) < 72 && Math.abs(at[1] - STACK[1]) < 52 ? 'stack' : null,
      move: (id, at) => {
        const g = propSnap(at[0], st.geo);
        if (id === 'prop') {
          const p = st.props[st.liveProp];
          p.g = g;
          p.h = 8;
          p.read = false;
          p.state = 'carried';
        } else st.carried = g;
        paint();
      },
      end: (id) => {
        clearVerdict(ctx);
        if (id === 'prop') {
          const p = st.props[st.liveProp];
          p.read = true;
          p.state = '';
          st.onProp?.(st.liveProp, p.g);
          return;
        }
        if (st.carried === null) return;
        const g = st.carried;
        st.carried = null;
        st.props.push({ g, h: 0, state: '' });
        st.onProp?.(st.props.length - 1, g);
      },
    });

    // ── the carry: name plates onto a column, side names into a slot, the wedge to the foot, Noé's numbers swapped ──
    carry(ctx, sc, {
      radius: 60,
      copy: (id) => id.startsWith('side-'),
      piece: (id) => {
        if (id.startsWith('name-')) {
          const n = id.slice(5);
          return st.platesLive?.includes(n) ? { at: PLATE_AT[n], svg: (x, y) => plateSvg(n, [x, y], true) } : null;
        }
        if (id.startsWith('side-')) {
          const s = id.slice(5);
          return st.tags ? { at: tagAt(s), svg: (x, y) => sideTagSvg(s, [x, y], true) } : null;
        }
        if (id === 'wedge' && st.wedgeLive)
          return {
            at: [250, 120],
            svg: (x, y) => `<g transform="translate(${x - 90} ${y - 460})">${wedgeSvgAt(0)}</g>`,
          };
        if (id.startsWith('num-') && st.noe?.live) {
          const y = id === 'num-top' ? 300 : 364;
          const v = id === 'num-top' ? st.noe.top : st.noe.bottom;
          return {
            at: [860, y],
            svg: (x, yy) =>
              `<g class="ag-numchip is-live" transform="translate(${x} ${yy})"><rect x="-40" y="-22" width="80" height="44" rx="10"/><text x="0" y="9" text-anchor="middle">${v}</text></g>`,
          };
        }
        return null;
      },
      targets: (id) => {
        if (id.startsWith('name-')) return Object.entries(COLS).map(([col, c]) => ({ c: [c.x, 250], col }));
        if (id.startsWith('side-'))
          return Object.entries(st.frac ?? {}).flatMap(([k]) => [
            { c: [SLOT_X, FRAC_Y[k] - 24], frac: k, at: 0 },
            { c: [SLOT_X, FRAC_Y[k] + 22], frac: k, at: 1 },
          ]);
        if (id === 'wedge')
          return [
            [90, 460],
            [150, 460],
            [90, 400],
            [150, 400],
            [210, 460],
            [210, 400],
          ].map((c) => ({ c, foot: true }));
        if (id === 'num-top') return [{ c: [860, 364] }];
        if (id === 'num-bottom') return [{ c: [860, 300] }];
        return [];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return st.onDrop?.(id, slot) ?? false;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalProps, done: k > 0 },
          { text: T.goalWedge, done: k > 1 },
          { text: T.goalNames, done: k > 2 },
        ],
        ctx.place.name,
      );

    /** Props asked at the positions `at`, one after the other; each extends, its reading is a row. */
    const propsAt = (list, then) => {
      let k = 0;
      const ask = () => {
        st.propLive = true;
        st.liveProp = null;
        paint();
        showGesture(ctx, sh, T.propQ(list[k]), T.propHow);
        st.onProp = (i, g) => {
          st.propLive = false;
          extend(i, propAt(g, st.geo).h, () => {
            if (g !== list[k]) {
              st.liveProp = i;
              paint();
              ctx.say(T.propWhere(g, list[k]), 'bad');
              return;
            }
            st.liveProp = null;
            const r = propAt(g, st.geo);
            st.rows.push({ ...r, cells: { hg: null, gb: null, hs: null } });
            paint();
            k += 1;
            if (k < list.length) ask();
            else then();
          });
        };
      };
      ask();
    };
    /** A quotient typed into a cell of the notebook: HIS value stays there; wrong, it is multiplied back. */
    const cell = (row, col, then) => {
      const r = st.rows[row];
      const right = Math.round(COLS[col].q(r) * 1000) / 1000;
      const [num, den] = col === 'hg' ? [r.h, r.b] : col === 'gb' ? [r.g, r.b] : [r.h, r.g];
      askNumber(
        ctx,
        sh,
        {
          q: T.cellQ(COLS[col].t.join(' '), r.g),
          small: T.cellSmall,
          id: `pa-cell-${row}-${col}`,
          key: KEY,
          form: 'apply',
          judge: (v) => {
            r.cells[col] = { v, state: same(v, right) ? 'ok' : 'no' };
            paint();
            if (same(v, right)) return true;
            return { say: T.cellNo(den, v, num, col === 'gb'), family: v > 1 && col !== 'hs' ? 'envers' : undefined };
          },
        },
        then,
      );
    };

    // ── VIVRE 1: three props, the notebook, the quotients ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.three);
        ctx.afterVoice(
          () =>
            propsAt(S.props, () => {
              ctx.say(T.compute);
              ctx.afterVoice(
                () =>
                  cell(0, 'hg', () =>
                    cell(1, 'hg', () =>
                      cell(2, 'hg', () => {
                        ctx.say(T.sameCol, 'good');
                        ctx.afterVoice(
                          () =>
                            cell(0, 'gb', () => {
                              for (const r of st.rows.slice(1)) r.cells.gb = { v: r.g / r.b, state: 'auto' };
                              paint();
                              ctx.say(T.filled, 'good');
                              ctx.afterVoice(
                                () =>
                                  cell(0, 'hs', () => {
                                    for (const r of st.rows.slice(1)) r.cells.hs = { v: r.h / r.g, state: 'auto' };
                                    paint();
                                    ctx.say(T.filled2, 'good');
                                    goals(1);
                                    ctx.afterVoice(next, 900);
                                  }),
                                300,
                              );
                            }),
                          300,
                        );
                      }),
                    ),
                  ),
                300,
              );
            }),
          300,
        );
      }, 300);
    };

    // ── VIVRE 2: the wedge of the workshop under the board's foot; tipped, it sticks out ──
    const quotientsOf = (theta) =>
      theta
        ? ['$\\dfrac{80}{100} = 0{,}8$', '$\\dfrac{60}{100} = 0{,}6$', '$\\dfrac{80}{60} \\approx 1{,}33$']
        : ['$\\dfrac{60}{100} = 0{,}6$', '$\\dfrac{80}{100} = 0{,}8$', '$\\dfrac{60}{80} = 0{,}75$'];
    const showQuotients = (theta) => {
      const q = theta === null ? ['', '', ''] : quotientsOf(theta);
      sc.plate('wq0', q[0], 330, 170, 'ag-wq');
      sc.plate('wq1', q[1], 450, 170, 'ag-wq');
      sc.plate('wq2', q[2], 570, 170, 'ag-wq');
    };
    const live2 = (next) => {
      st.props = [];
      st.wedge = { theta: 0, at: null };
      st.wedgeLive = true;
      paint();
      ctx.say(T.wedge);
      showGesture(ctx, sh, T.wedgeQ, T.wedgeHow);
      st.onDrop = (id) => {
        if (id !== 'wedge') return false;
        st.wedgeLive = false;
        st.wedge.at = [0, 0];
        ctx.sfx.good();
        paint();
        showQuotients(0);
        ctx.say(T.flush, 'good');
        ctx.afterVoice(() => {
          ctx.say(T.tipIt);
          dockButton(ctx, sh, T.tipQ, '', [
            [
              T.tipBtn,
              'pa-tip',
              (b) => {
                b.disabled = true;
                st.wedge.theta = 90;
                ctx.sfx.bump?.();
                paint();
                showQuotients(90);
                ctx.say(T.sticks, 'good');
                ctx.afterVoice(() => {
                  ctx.say(T.sameAngle, 'good');
                  goals(2);
                  ctx.afterVoice(() => {
                    showQuotients(null);
                    next();
                  }, 900);
                }, 400);
              },
              'k2-btn--go',
            ],
          ]);
        }, 300);
        return true;
      };
    };

    // ── VIVRE 3: the names hung on the columns, then the fractions with letters ──
    const live3 = (next) => {
      st.wedge = null;
      st.props = S.props.map((g) => ({ g, h: propAt(g).h, state: 'old' }));
      st.plates = ['cos', 'sin', 'tan'];
      st.platesLive = [];
      paint();
      ctx.say(T.names);
      const hang = (name, say, then) => {
        st.platesLive = [name];
        paint();
        ctx.say(say);
        showGesture(ctx, sh, T.hangQ(NAME_WORD[name]), T.hangHow);
        st.onDrop = (id, slot) => {
          if (id !== `name-${name}`) return false;
          if (slot.col !== NAME_COL[name]) {
            ctx.sfx.bad();
            ctx.learn.miss('envers', {});
            ctx.say(T[`hangNo${name}`], 'bad');
            return false;
          }
          st.names[slot.col] = name;
          st.plates = st.plates.filter((n) => n !== name);
          st.platesLive = [];
          ctx.sfx.good();
          paint();
          then();
          return true;
        };
      };
      ctx.afterVoice(
        () =>
          hang('cos', T.cosName, () =>
            hang('sin', T.sinName, () =>
              hang('tan', T.tanName, () => {
                ctx.say(T.hungAll, 'good');
                ctx.afterVoice(() => letters(next), 600);
              }),
            ),
          ),
        300,
      );
    };
    /** The palissade's letters; the fractions written by carrying the side names. */
    const RIGHT = { cos: ['AB', 'AC'], sin: ['BC', 'AC'], tan: ['BC', 'AB'], sinC: ['AB', 'AC'] };
    const fracWhy = (k, [top, bottom]) => {
      if (top === bottom) return T.fracSame;
      if (k === 'tan' && (top === 'AC' || bottom === 'AC')) return T.fracTanHyp;
      if (k !== 'tan' && top === 'AC') return k === 'cos' ? T.fracCosOver : T.fracSinOver;
      if (k === 'cos' && (top === 'BC' || bottom === 'BC')) return T.fracCosBC;
      if (k === 'sin' && (top === 'AB' || bottom === 'AB')) return T.fracSinAB;
      if (k === 'tan') return T.fracTanUp;
      if (k === 'sinC') return top === 'BC' || bottom === 'BC' ? T.fracSinCBC : T.fracSinCOver;
      return T.fracSame;
    };
    const letters = (next) => {
      st.letters = true;
      st.notebook = false;
      st.names = {};
      st.plates = [];
      st.props = [];
      st.frac = { cos: ['', '', ''], sin: ['', '', ''], tan: ['', '', ''] };
      st.tags = true;
      st.formula = '';
      paint();
      ctx.say(T.letters);
      showGesture(ctx, sh, T.fracQ, T.fracHow);
      st.onDrop = (id, slot) => {
        if (!id.startsWith('side-') || !st.frac?.[slot.frac]) return false;
        const f = st.frac[slot.frac];
        if (f[2] === 'ok') return false;
        f[slot.at] = id.slice(5);
        f[2] = '';
        if (f[0] && f[1]) {
          const ok = f[0] === RIGHT[slot.frac][0] && f[1] === RIGHT[slot.frac][1];
          f[2] = ok ? 'ok' : 'no';
          if (ok) ctx.sfx.good();
          else {
            ctx.sfx.bad();
            ctx.learn.miss(slot.frac === 'tan' ? 'tangente-hyp' : 'envers', {});
            ctx.say(fracWhy(slot.frac, f), 'bad');
          }
        }
        paint();
        const done = Object.values(st.frac).every((x) => x[2] === 'ok');
        if (done && !st.frac.sinC) {
          ctx.learn.ok(KEY, 'name');
          st.formula = '$\\cos \\widehat{BAC} = \\dfrac{AB}{AC}$';
          paint();
          ctx.say(T.fracOk, 'good');
          ctx.afterVoice(() => {
            st.frac.sinC = ['', '', ''];
            st.formula = '';
            paint();
            ctx.say(T.topAngle);
            showGesture(ctx, sh, T.fracCQ, T.fracHow);
          }, 400);
        } else if (done) {
          st.formula = '$\\sin \\widehat{ACB} = \\dfrac{AB}{AC}$';
          st.tags = false;
          paint();
          ctx.say(T.fracCOk, 'good');
          goals(3);
          ctx.afterVoice(next, 900);
        }
        return true;
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.onDrop = null;
      st.frac = null;
      st.letters = false;
      st.notebook = false;
      st.formula = '';
      st.props = S.props.map((g) => ({ g, h: propAt(g).h, state: 'old' }));
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pa-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.props = [];
          st.wedge = { theta: 90, at: [0, 0] };
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pa-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 400);
      });
    };

    // ── PRÉVOIR: a prop of HIS height (or at HIS place); then the world's ──
    // a callback, never a Promise: its `.then` would run after the replay of the tape looked for the step it plans
    const standProp = (g, h, mine, done) => {
      const touch = propAt(g, st.geo).h;
      st.props.push({ g, h, state: mine ? (same(h, touch) ? 'ok' : h < touch ? 'short' : 'tall') : 'world' });
      const i = st.props.length - 1;
      const to = h;
      st.props[i].h = 0;
      extend(i, to, () => {
        if (mine && h > touch + 1e-9) {
          // too tall: it lifts the board, which creaks
          st.lift = ((h - touch) * st.geo.ground) / g;
          ctx.sfx.bump?.();
          paint();
        }
        done?.();
      });
    };
    const predict = (next) => {
      let k = 0;
      st.wedge = null;
      const cases = S.predict;
      const deal = () => {
        const c = cases[k];
        st.props = [];
        st.lift = 0;
        st.formula = c.ask === 'g' ? `$b = ${c.b}$` : c.b ? `$b = ${c.b}$` : `$g = ${c.g}$`;
        paint();
        const go = () =>
          askNumber(
            ctx,
            sh,
            {
              q: T[`pred${k}Q`],
              small: T.predSmall,
              id: `pa-pred-${k}`,
              unit: 'cm',
              key: KEY,
              form: 'predict',
              ...(k === 0 && Number.isInteger(c.right) ? { ev: [KEY, c.right] } : {}),
              judge: (v) => {
                if (v <= 0 || v > (c.ask === 'g' ? 200 : 300))
                  return { say: c.ask === 'g' ? T.predRangeG : T.predRange };
                const ok = same(v, c.right);
                const then = (f) => (c.ask === 'g' ? standProp(v, c.h, true, f) : standProp(c.g, v, true, f));
                then(() =>
                  ctx.later(() => {
                    if (!ok) {
                      // the world's own prop, beside his
                      st.props.push({ g: c.g, h: 0, state: 'world' });
                      extend(st.props.length - 1, propAt(c.g).h, () =>
                        ctx.afterVoice(() => {
                          k += 1;
                          if (k < cases.length) deal();
                          else next();
                        }, 1400),
                      );
                    }
                  }, 500),
                );
                if (ok) {
                  ctx.later(() => ctx.afterVoice(next, 900), 900);
                  return true;
                }
                const say = c.ask === 'g' ? T.predNoG(v, v < c.right) : v < c.right ? T.predShort(v) : T.predTall(v);
                return { say, next: true };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          );
        if (k === 0) askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: 'pa-est' }, go);
        else go();
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — where the prop of 105 cm stands ──
    const reverse = (next) => {
      st.props = [];
      st.lift = 0;
      st.formula = `$h = ${S.reverse.h}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        let q = null;
        const place = (g, after) => {
          st.props = [];
          st.lift = 0;
          paint();
          standProp(g, S.reverse.h, true, () => {
            st.liveProp = 0;
            paint();
            after?.();
          });
        };
        const judge = (g) => {
          if (same(g, S.reverse.g)) return true;
          return { say: g < S.reverse.g ? T.reverseNear(g) : T.reverseFar(g) };
        };
        st.onProp = (i, g) => {
          q.field.input.value = String(g);
          const v = judge(g);
          place(g, () => {
            if (v === true) {
              st.liveProp = null;
              q.field.lock?.(true);
              q.go.disabled = true;
              ctx.sfx.good();
              done();
            } else {
              ctx.sfx.bad();
              ctx.say(v.say, 'bad');
            }
          });
        };
        const done = () => {
          st.liveProp = null;
          paint();
          ctx.learn.ok(KEY, 'reverse');
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 900);
        };
        q = askNumber(
          ctx,
          sh,
          {
            q: T.reverseQ,
            small: T.reverseSmall,
            id: 'pa-reverse',
            unit: 'cm',
            label: T.reverseField,
            key: KEY,
            form: 'reverse',
            judge: (g) => {
              if (g < 10 || g > 190) return { say: T.reverseRange };
              place(g);
              return judge(g);
            },
          },
          () => done(),
        );
      }, 300);
    };

    // ── VARIER: the trap — the top doubled ──
    const trap = (next) => {
      st.geo = { ...PAL, k: 2, A: [90, 650], height: 300 };
      st.props = [];
      st.lift = 0;
      st.formula = '';
      st.people = ['Mme Roche', 'Noé'];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        st.wedge = { theta: 0, at: [0, 0] };
        st.props = [{ g: S.trap.prop, h: 0, state: '' }];
        extend(0, propAt(S.trap.prop, st.geo).h, () => {
          ctx.say(T.trapLook);
          ctx.afterVoice(
            () =>
              askChoice(ctx, sh, { q: T.trapQ, id: 'pa-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
                ctx.say(T.trapOk, 'good');
                ctx.afterVoice(next, 900);
              }),
            300,
          );
        });
      }, 300);
    };

    // ── VARIER: Noé's sine upside down, swapped by hand ──
    const noe = (next) => {
      st.geo = PAL;
      st.wedge = null;
      st.props = [];
      st.letters = true;
      st.noe = { top: 250, bottom: 150, live: false };
      paint();
      ctx.say(T.noe);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.noeQ, id: 'pa-noe', list: S.noeList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.noeOk, 'good');
            ctx.afterVoice(() => {
              st.noe.live = true;
              paint();
              showGesture(ctx, sh, T.swapQ, T.swapHow);
              st.onDrop = (id) => {
                if (!id.startsWith('num-')) return false;
                st.noe = { top: 150, bottom: 250, live: false };
                st.formula = '$\\sin \\widehat{BAC} = \\dfrac{150}{250} = 0{,}6$';
                ctx.sfx.good();
                paint();
                ctx.say(T.swapped, 'good');
                ctx.afterVoice(next, 900);
                return true;
              };
            }, 300);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.onDrop = null;
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, live3, dire, predict, reverse, trap, noe, ecrire]).start();
  },
};
