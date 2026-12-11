/**
 * « La fresque du préau » — place 3, « Le grand pochoir » (P4: in one step, divide top and bottom by their PGCD). THE
 * UNKNOWN: the size of the ONE stencil that finishes the job in a single pose.
 * VIVRE: 40 tiles painted of 72 — he types the size of the adjustable stencil; it is posed: the tiles that do not fit
 * blink, counted, or the wall is regrouped but a stencil still works, or it is finished; what he posed stays until his
 * next pose, which starts from the whole wall. Then 221 of
 * 323: no stencil of the rack works, so Mme Roche unfolds Euclid's sheet — he types its remainders, and the last one
 * that is not zero is the size. DIRE (what the PGCD gives; why 4 is not enough), PRÉVOIR (the size typed, HIS stencil
 * posed; a new wall after a miss), VARIER (187 of 253 read on a filled sheet; 64 of 81, whose only stencil is 1; Tim who
 * divided by 4), ÉCRIRE (a brevet copy), the window.
 */
import {
  CATCH,
  WALL3,
  bigStencilSvg,
  catchOf,
  countOf,
  euclid,
  fracTex,
  gcd,
  misfits,
  preauSvg,
  reduce,
  regroupBy,
  sheetLine,
  sheetSvg,
  stencilOn,
  texN,
  wallStart,
  wallSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  beats,
  carry,
  clearVerdict,
  dropped,
  rackPiece,
  rackSvg,
  scene,
  showGesture,
  stencilOf,
} from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.grand;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: preauSvg() });
    const { sh } = sc;
    /** The place with nothing on its wall: every beat starts from it (`fresh`). */
    const blank = () => ({
      wall: null,
      base: null, // the wall before his stencil: every pose starts from it
      left: [], // the tiles that do not fit his stencil: they blink, counted, until his next pose
      size: null, // the adjustable stencil's size (what he typed)
      tried: new Set(),
      sheet: null, // null | 'folded' | 'open'
      lines: [], // the lines written on the sheet (KaTeX)
      mode: null, // 'rack' | null
      formula: '',
      extra: '',
      onDone: null,
    });
    const st = blank();
    let turn = 0; // the poses so far: a wall that comes back late never replaces a newer one
    /** A beat starts: nothing of the one before stays, then what this one shows. */
    const fresh = (patch = {}) => {
      turn += 1;
      Object.assign(st, blank(), patch);
      sh.setDock();
    };
    sh.view.mwState = () => ({
      ...(st.wall ? countOf(st.wall) : {}),
      mode: st.mode,
      left: st.left.length,
      size: st.size,
      tried: st.tried.size,
      lines: st.lines.length,
    });

    const paint = () => {
      let things = '';
      if (st.wall) things += wallSvg(st.wall, WALL3, { left: st.left });
      things += bigStencilSvg(st.size);
      if (st.sheet) things += sheetSvg(st.sheet === 'open');
      things += who('Mme Roche', 226, 704) + zeroSvg(340, 706);
      if (st.extra) things += who(st.extra, 456, 704);
      sc.set('things', things);
      sc.set('pieces', rackSvg(st.mode === 'rack', { off: [...st.tried] }));
      sc.plate('formula', st.formula, 480, 34, 'mw-formula');
      sc.plate('rule', T.rule, 88, 92, 'mw-rule');
      for (let i = 0; i < 4; i += 1) {
        const [x, y] = sheetLine(i);
        sc.plate(`line${i}`, st.sheet === 'open' ? (st.lines[i] ?? '') : '', x, y, 'mw-sheetline');
      }
    };
    /** A beat on the wall k of n; `by`: a stencil of that size already posed on it. */
    const show = ([k, n], { by = null, ...patch } = {}) => {
      const base = wallStart(n, k, { box: WALL3 });
      fresh({ base, wall: by ? regroupBy(base, by) : base, size: by, formula: `$${fracTex(k, n)}$`, ...patch });
      paint();
    };
    /** « = (k ÷ s)/(n ÷ s) = p/q » added to the line once the one stencil is found. */
    const formulaOne = ([k, n], s) =>
      `$${fracTex(k, n)} = ${`\\dfrac{${texN(k)} \\div ${s}}{${texN(n)} \\div ${s}}`}$ $= ${fracTex(k / s, n / s)}$`;

    /**
     * HIS stencil of s tiles posed on the whole wall → what it does: { ok, finished, a, b, why }. The wall shows it and
     * keeps it until his next pose, which brings the whole wall back first; `line`: the formula line once it is posed.
     */
    const pose = (s, line = null) => {
      turn += 1;
      const mine = turn;
      const w0 = st.base;
      const { n, k } = countOf(w0);
      const w1 = regroupBy(w0, s);
      const draw = () => {
        if (mine !== turn) return;
        st.wall = w1 ?? w0;
        st.left = w1 || s === 1 ? [] : misfits(w0, s);
        if (line) st.formula = line;
        paint();
      };
      const used = st.wall !== w0 || st.left.length > 0;
      st.size = s;
      if (used) {
        st.wall = w0;
        st.left = [];
        paint();
        ctx.later(draw, 600);
      } else draw();
      if (w1) {
        const c = countOf(w1);
        return { ok: true, finished: gcd(c.k, c.n) === 1, a: c.k, b: c.n };
      }
      const why = s === 1 ? T.sizeOne : s > k ? T.sizeBig(s, k) : k % s ? T.badPainted(k, s) : T.badWall(n, s);
      return { ok: false, why };
    };
    /** The judge of a size typed on a wall: right when the one pose finishes. */
    const judgeSize = (kn) => (v) => {
      const r = pose(v, v === gcd(...kn) ? formulaOne(kn, v) : null);
      if (r.finished) return true;
      return r.ok ? { say: T.notDone(r.a, r.b), family: 'pas-fini' } : { say: r.why };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalOne, done: k > 0 },
          { text: T.goalEuclid, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: one pose ──
    const one = (next) => {
      show(S.wall, { sheet: 'folded' });
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        askNumber(
          ctx,
          sh,
          {
            q: T.sizeQ,
            small: T.sizeSmall,
            id: 'gr-size',
            key: KEY,
            form: 'choose',
            ev: [KEY, gcd(...S.wall)],
            judge: judgeSize(S.wall),
          },
          () => {
            ctx.later(() => {
              goals(1);
              ctx.say(T.done8, 'good');
              ctx.afterVoice(next, 1500);
            }, 700);
          },
        );
      }, 300);
    };

    // ── VIVRE: nothing works on the rack, the sheet of Euclid's divisions ──
    const tryRack = (p) => {
      if (st.mode !== 'rack' || st.tried.has(p)) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const { n, k } = countOf(st.wall);
      st.tried.add(p);
      const over = st.tried.size >= 3;
      if (over) st.mode = null;
      st.left = misfits(st.wall, p);
      paint();
      ctx.sfx.bad();
      ctx.say(stencilOn(st.wall, p) === 'wall' ? T.badWall(n, p) : T.badPainted(k, p), 'bad');
      if (over) ctx.later(() => st.onDone?.(), 2600);
      return false; // none of them works here: it glides back to the rack, greyed
    };
    carry(ctx, sc, {
      radius: CATCH,
      piece: (id) => {
        const p = stencilOf(id);
        return p && st.mode === 'rack' && !st.tried.has(p) ? rackPiece(p) : null;
      },
      targets: () => catchOf(WALL3),
      drop: (id) => dropped(sc, id, tryRack(stencilOf(id))),
      click: (id) => stencilOf(id) && tryRack(stencilOf(id)),
    });
    const line = ([a, q, b, r]) => `$${texN(a)} = ${q} \\times ${texN(b)} + ${texN(r)}$`;
    const sheetWork = (next) => {
      const rows = euclid(S.euclid[1], S.euclid[0]);
      const row = (i) => {
        if (i === rows.length) {
          askNumber(
            ctx,
            sh,
            {
              q: T.euclidQ,
              small: T.sizeSmall,
              id: 'gr-euclid',
              key: KEY,
              form: 'choose',
              ev: [KEY, gcd(...S.euclid)],
              judge: judgeSize(S.euclid),
            },
            () => {
              ctx.later(() => {
                goals(2);
                ctx.say(T.euclidDone, 'good');
                ctx.afterVoice(next, 1500);
              }, 700);
            },
          );
          return;
        }
        const [a, q, b, r] = rows[i];
        askNumber(
          ctx,
          sh,
          {
            q: T.restQ(texN(a), q, texN(b)),
            small: T.restSmall,
            id: `gr-rest-${i}`,
            min: 0, // the last remainder is 0
            key: KEY,
            judge: (v) => v === r || { say: v >= b ? T.restBig(v, b) : T.restNo(v) },
          },
          () => {
            st.lines.push(line(rows[i]));
            paint();
            ctx.later(() => row(i + 1), 500);
          },
        );
      };
      row(0);
    };
    const euclidWall = (next) => {
      show(S.euclid, { sheet: 'folded' });
      ctx.say(T.second);
      ctx.afterVoice(() => {
        st.mode = 'rack';
        st.onDone = () => {
          st.onDone = null;
          st.sheet = 'open';
          st.left = []; // the last stencil's tiles « de reste »: Euclid's remainders are asked now
          sh.setDock();
          paint();
          ctx.say(T.sheet);
          ctx.afterVoice(() => sheetWork(next), 300);
        };
        paint();
        showGesture(ctx, sh, T.rackQ, T.rackHow);
      }, 300);
    };

    // ── DIRE: each question over the wall it talks about ──
    const dire = (next) => {
      sh.goals(null);
      const g = gcd(...S.wall);
      show(S.wall, { by: g, formula: formulaOne(S.wall, g) });
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'gr-dire1', list: S.gives, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          show(S.wall, { by: 4, formula: formulaOne(S.wall, 4) });
          askChoice(ctx, sh, { q: T.dire2Q, id: 'gr-dire2', list: S.four, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the size typed, HIS stencil posed ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const g = gcd(...c);
        show(c);
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(`$${fracTex(...c)}$`),
            small: T.sizeSmall,
            id: `gr-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, g],
            judge: (v) => {
              const right = v === g;
              const r = pose(v, right ? formulaOne(c, v) : null);
              if (right) {
                ctx.later(() => ctx.afterVoice(next, 900), 900);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 2400),
                1200,
              );
              if (v === 1 || r.ok) {
                const [a, b] = r.ok ? [r.a, r.b] : c;
                return { say: T.predMore(v, a, b), next: true, family: 'pas-fini' };
              }
              return { say: T.predNo(v), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: a filled sheet read; the stencil of 1; Tim who divided by 3 ──
    const read = (next) => {
      show(S.euclid2, { sheet: 'open', lines: euclid(S.euclid2[1], S.euclid2[0]).map(line) });
      ctx.say(T.euclid2);
      ctx.afterVoice(() => {
        const g = gcd(...S.euclid2);
        askNumber(
          ctx,
          sh,
          {
            q: T.euclid2Q,
            small: T.euclid2Small,
            id: 'gr-read',
            key: KEY,
            form: 'decide',
            ev: [KEY, g],
            judge: (v) => v === g || { say: T.euclid2No(v) },
          },
          () => {
            pose(g, formulaOne(S.euclid2, g));
            ctx.say(T.euclid2Ok, 'good');
            ctx.afterVoice(next, 2500);
          },
        );
      }, 300);
    };
    const oneOnly = (next) => {
      show(S.one);
      ctx.say(T.one);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.oneQ,
            id: 'gr-one',
            key: KEY,
            form: 'decide',
            ev: [KEY, 1],
            judge: (v) => v === 1 || { say: T.oneNo(v) },
          },
          () => {
            st.size = 1;
            paint();
            ctx.say(T.oneOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      }, 300);
    };
    const tim = (next) => {
      const { of, his } = S.timBy;
      show(of, { by: of[0] / his[0], extra: 'Tim', formula: `$${fracTex(...of)} = ${fracTex(...his)}$` });
      ctx.say(T.tim);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.timQ, id: 'gr-tim', list: S.tim, key: KEY, form: 'decide' }, () => {
          pose(gcd(...of), `$${fracTex(...of)} = ${fracTex(...reduce(...of))}$`);
          ctx.say(T.timOk, 'good');
          ctx.afterVoice(next, 1800);
        });
      }, 400);
    };

    const ecrire = () => {
      fresh();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([one, euclidWall, dire, predict, read, oneOnly, tim, ecrire]).start();
  },
};
