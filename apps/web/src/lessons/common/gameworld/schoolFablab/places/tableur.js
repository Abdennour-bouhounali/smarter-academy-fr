/**
 * « Le fablab du collège » — place 1, « Le poste du tableur » (P1: simulating an experiment). The fablab's old computer:
 * the formula `=ALEA.ENTRE.BORNES(lo;hi)` set by two brass BRACKETS on a number ribbon (dragged, or typed in the
 * console: one number), F9 pressed for one draw or HELD for many; the piece the formula plays is drawn beside it (a
 * die, a wheel of equal parts, a bag of numbered tokens), each part lit by its number. VIVRE: the die (Bastien's draft
 * 0…6: the 0 lights nothing; 1…5: the 6 stays dark; 1…6: 60 draws), the orange wheel (a threshold marker: the numbers
 * at its left are orange), « simuler » named. DIRE. PRÉVOIR (his formula typed, run 300 times; a new sketch after a
 * miss). VARIER (a program with no sketch: he paints its wheel; Bastien's unequal wheel cut by the scissors; the same
 * wheel in a program). ÉCRIRE, the window `simuler`. A seeded series is DATA (`field.js › drawsOf`, `seriesOf`).
 */
import { fr } from '../../kit2d/num';
import { KIT_SAY } from '../../kit2d/feedback';
import {
  RIB,
  SCISSORS,
  WHEEL,
  between,
  boundsOf,
  corkSvg,
  dieColumnSvg,
  drawsOf,
  keyboardSvg,
  numberedTokensSvg,
  polar,
  potSvg,
  programSvg,
  ribAt,
  ribX,
  ribbonSvg,
  scissorsSvg,
  screenSvg,
  seriesOf,
  sketchSvg,
  tallyOf,
  txt,
  wheelSvg,
  who,
  zeroSvg,
  fablabSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  press,
  questionCard,
  scene,
  showGesture,
  slide,
  tap,
  twin,
} from './common';

const HALF = [0, 180, 270, 360]; // Bastien's wheel: red half, green quarter, yellow quarter
const QUARTERS = [0, 90, 180, 270, 360];

export default {
  enter(ctx) {
    const T = ctx.story.talk.tableur;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: fablabSvg() });
    const { sh } = sc;
    const st = {
      lo: S.die.draft[0],
      hi: S.die.draft[1],
      cut: null, // the threshold marker (numbers up to it play the colour)
      color: 'orange',
      live: false, // the brackets answer the hand
      cutLive: false,
      piece: { kind: 'die' },
      sketch: { die: true },
      draws: [], // the numbers drawn with the bounds as they are now
      shown: '', // what the cell « Tirage » prints
      lit: null, // the part the last draw lit (index)
      f9: false, // F9 held down
      f9live: false,
      person: 'Maëlle',
      screen: 'ribbon',
      program: null,
      counts: '', // the line of counts under the ribbon, beside what it counts
      pot: false,
      scissorsOn: true,
      formula: '',
    };
    let run = null; // { list, i, cb }: the series of the bounds as they are now (DATA)
    let auto = 0; // a held F9's batch, numbered: a new batch stops the old one
    let onDraw = null; // what a draw tells (per beat)
    let onSet = null; // a handle has moved (per beat)
    let writeLo = null;
    let writeHi = null;
    let writeCut = null;
    // what the walk reads (apps/web/e2e/school-fablab.mjs)
    sh.view.fbState = () => ({
      lo: st.lo,
      hi: st.hi,
      cut: st.cut,
      n: st.draws.length,
      tally: st.piece.kind === 'die' ? tallyOf(st.draws, 6) : null,
      shown: st.shown,
      piece: st.piece.kind,
      parts: st.piece.parts ?? null,
      painted: st.piece.colors ? st.piece.colors.filter(Boolean).length : 0,
      counts: st.counts,
      auto: Boolean(run?.going),
    });

    const parts = () => (st.piece.kind === 'die' ? 6 : st.piece.kind === 'bag' ? st.piece.n : st.piece.parts);
    /** The part a number lights: number n plays part n − 1 (null: none). */
    const partOf = (n) => (n >= 1 && n <= parts() ? n - 1 : null);
    const painted = () => {
      const p = st.piece;
      if (p.fixed) return p.colors;
      return Array.from({ length: p.parts }, (_, i) =>
        st.cut !== null && i + 1 >= st.lo && i + 1 <= st.hi && i + 1 <= st.cut ? st.color : '',
      );
    };
    const pieceSvg = () => {
      const p = st.piece;
      const B = boundsOf(st.lo, st.hi, parts());
      if (p.kind === 'die')
        return dieColumnSvg({ tally: tallyOf(st.draws, 6), lit: st.lit === null ? null : st.lit + 1, dark: B.dark });
      if (p.kind === 'bag')
        return `${txt(840, 94, `Le sac : ${p.n} jetons`, { size: 15, cls: 'fb-caption' })}${numberedTokensSvg(p.n, p.k, p.color, st.lit, st.hi)}`;
      const nums = Array.from({ length: p.parts }, (_, i) => (i + 1 >= st.lo && i + 1 <= st.hi ? i + 1 : null));
      return `${wheelSvg({
        parts: p.parts,
        colors: p.colors && (p.fixed || p.paint) ? p.colors : painted(),
        nums: p.blank ? Array(p.parts).fill(undefined) : nums,
        lit: st.lit,
        tap: Boolean(p.paint),
        angles: p.angles ?? null,
        cutLine: p.cutLine ?? false,
      })}${p.line ? txt(840, 380, p.line, { size: 15, cls: 'fb-caption' }) : ''}${p.line2 ? txt(840, 404, p.line2, { size: 15, cls: 'fb-caption' }) : ''}`;
    };
    const historySvg = () => {
      if (st.screen !== 'ribbon') return '';
      const last = st.draws.slice(-12);
      let s = txt(246, 404, 'derniers tirages', { size: 13, cls: 'fb-caption', anchor: 'start' });
      last.forEach((d, i) => {
        const none = partOf(d) === null;
        s += `<rect x="${360 + i * 28}" y="386" width="24" height="24" rx="4" class="fb-hist${none ? ' is-none' : ''}"/>${txt(372 + i * 28, 403, d, { size: 13, cls: `fb-histnum${none ? ' is-none' : ''}` })}`;
      });
      const extra = boundsOf(st.lo, st.hi, parts()).extra;
      if (extra.length)
        s += txt(246, 436, `sans part : ${extra.slice(0, 8).join(' ; ')}${extra.length > 8 ? ' …' : ''}`, {
          size: 14,
          cls: 'fb-float',
          anchor: 'start',
        });
      if (st.counts) s += txt(696, 436, st.counts, { size: 15, cls: 'fb-countline', anchor: 'end' });
      return s;
    };

    const paint = () => {
      let things = corkSvg(sketchSvg(st.sketch));
      things += screenSvg({
        lo: st.lo,
        hi: st.hi,
        shown: st.shown,
        mode: st.screen,
        grey: st.shown !== '' && partOf(Number(st.shown)) === null,
      });
      if (st.screen === 'ribbon')
        things += ribbonSvg({
          lo: st.lo,
          hi: st.hi,
          cut: st.cut,
          color: st.color,
          live: st.live,
          lit: st.shown === '' ? null : Number(st.shown),
        });
      else things += programSvg(st.program.lines, st.program.counter);
      things += historySvg();
      things += keyboardSvg(st.f9);
      things += `<rect x="736" y="72" width="208" height="398" rx="14" fill="#ffffff" stroke="#cfd5e2" stroke-width="2"/>${pieceSvg()}`;
      if (st.pot) things += potSvg();
      things += who(st.person, 160, 704) + zeroSvg(72, 704, 0.95);
      sc.set('things', things);
      sc.set('pieces', st.pot && st.scissorsOn ? scissorsSvg(SCISSORS[0], SCISSORS[1] - 30, 'scissors') : '');
      sc.plate('formula', st.formula, 480, 30, 'fb-formula');
    };
    const formulaOf = () =>
      `$${st.lo} \\leqslant n \\leqslant ${st.hi}$${st.cut !== null ? `$\\qquad \\text{${st.color} si } n \\leqslant ${st.cut}$` : ''}`;

    // ── one draw: the cell prints it, its part lights and clicks ──
    const drawOne = () => {
      let d;
      if (run && run.i < run.list.length) {
        d = run.list[run.i];
        run.i += 1;
      } else d = between(st.lo, st.hi, ctx.rand);
      st.draws.push(d);
      st.shown = String(d);
      st.lit = partOf(d);
      ctx.sfx.tap?.();
      paint();
      onDraw?.(d);
    };
    /** A held F9: the draws run on by themselves, faster and faster, until `upTo` draws (the batch of the beat). */
    const runOn = (upTo) => {
      auto += 1;
      const mine = auto;
      if (run) run.going = true;
      let k = 0;
      const step = () => {
        if (mine !== auto) return;
        if (st.draws.length >= upTo()) {
          if (run) run.going = false;
          st.f9 = false;
          paint();
          return;
        }
        const many = k < 12 ? 1 : k < 40 ? 2 : 5;
        for (let j = 0; j < many && st.draws.length < upTo() && mine === auto; j += 1) drawOne();
        k += 1;
        ctx.later(step, k < 12 ? 150 : 60);
      };
      step();
    };
    let batch = () => st.draws.length + 20;
    press(ctx, sc, 'key', {
      down: () => {
        if (!st.f9live) return;
        clearVerdict(ctx);
        st.f9 = true;
        drawOne();
      },
      held: () => {
        if (!st.f9live) return;
        runOn(batch);
      },
      up: () => {
        if (!run?.going) {
          st.f9 = false;
          paint();
        }
      },
    });

    // ── the brackets and the threshold marker: dragged along the ribbon (the nearer one is taken) ──
    const setBounds = (lo, hi, from = null) => {
      const L = Math.max(0, Math.min(lo, hi));
      const Hh = Math.max(L, hi);
      if (L === st.lo && Hh === st.hi) return false;
      st.lo = L;
      st.hi = Hh;
      auto += 1;
      st.draws = [];
      st.shown = '';
      st.lit = null;
      st.formula = formulaOf();
      if (from !== 'lo') writeLo?.(st.lo);
      if (from !== 'hi') writeHi?.(st.hi);
      paint();
      onSet?.('bounds');
      return true;
    };
    slide(ctx, sc, {
      live: (id) => (id === 'cut' ? st.cutLive : st.live && (id === 'lo' || id === 'hi')),
      zone: (at) => {
        if (st.screen !== 'ribbon' || Math.abs(at[1] - (RIB.y - 20)) > 60) return null;
        if (st.cutLive && at[1] > RIB.y + 14) return 'cut';
        if (!st.live) return null;
        const dl = Math.abs(at[0] - ribX(st.lo));
        const dh = Math.abs(at[0] - ribX(st.hi));
        return Math.min(dl, dh) <= 24 ? (dl <= dh ? 'lo' : 'hi') : null;
      },
      move: (id, at) => {
        // the marker stands on the right edge of its number's cell: half a step to take off
        const v = ribAt(id === 'cut' ? at[0] - RIB.step / 2 : at[0]);
        if (id === 'cut') {
          const c = Math.max(0, Math.min(v, RIB.max));
          if (c === st.cut) return;
          st.cut = c;
          st.formula = formulaOf();
          writeCut?.(c);
          paint();
          return;
        }
        // the order is kept: a bracket never passes the other one
        if (id === 'lo') setBounds(Math.min(v, st.hi), st.hi);
        else setBounds(st.lo, Math.max(v, st.lo));
      },
      end: (id) => onSet?.(id === 'cut' ? 'cut' : 'release'),
    });
    /** The console of the bounds: one field per bracket (and the marker), twinned with the ribbon. */
    const boundsDock = (q, how, { cut = false } = {}) => {
      const fLo = ctx.field('borne du bas', '', 'ta-lo', { before: '' });
      const fHi = ctx.field('borne du haut', '', 'ta-hi');
      const nodes = [questionCard(ctx, q, how), fLo.node, fHi.node];
      writeLo = twin(
        ctx,
        fLo,
        (v) => Number.isInteger(v) && v >= 0 && v <= RIB.max,
        (v) => {
          setBounds(v, Math.max(v, st.hi), 'lo');
          onSet?.('release');
        },
      );
      writeHi = twin(
        ctx,
        fHi,
        (v) => Number.isInteger(v) && v >= 0 && v <= RIB.max,
        (v) => {
          setBounds(Math.min(st.lo, v), v, 'hi');
          onSet?.('release');
        },
      );
      writeLo(st.lo);
      writeHi(st.hi);
      if (cut) {
        const fCut = ctx.field(`${st.color} si $n \\leqslant$`, '', 'ta-cut');
        nodes.push(fCut.node);
        writeCut = twin(
          ctx,
          fCut,
          (v) => Number.isInteger(v) && v >= 0 && v <= RIB.max,
          (v) => {
            st.cut = v;
            st.formula = formulaOf();
            paint();
            onSet?.('cut');
          },
        );
        if (st.cut !== null) writeCut(st.cut);
      } else writeCut = null;
      const row = ctx.el('<div class="fb-fieldrow"></div>');
      row.append(...nodes.slice(1));
      sh.setDock(nodes[0], row);
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDie, done: k > 0 },
          { text: T.goalWheel, done: k > 1 },
        ],
        ctx.place.name,
      );
    const once = new Set();
    const sayOnce = (key, text, tone = 'bad') => {
      if (once.has(key)) return;
      once.add(key);
      ctx.say(text, tone);
    };

    // ── VIVRE, goal 1: the die ──
    const dieGoal = (next) => {
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.live = true;
        st.f9live = true;
        st.formula = formulaOf();
        paint();
        ctx.say(T.first);
        boundsDock(T.dieQ, T.dieHow);
        const right = () => st.lo === 1 && st.hi === S.die.faces;
        const arm = () => {
          once.clear();
          if (right()) {
            run = { list: drawsOf(S.die.tally, ctx.rand).map((i) => i + 1), i: 0 };
            batch = () => run.list.length;
          } else {
            run = st.lo === 0 && st.hi === 6 ? { list: [...S.die.firstDraws], i: 0 } : null;
            batch = () => st.draws.length + S.die.short;
          }
        };
        arm();
        onSet = (why) => {
          if (why === 'bounds') arm();
        };
        let finished = false;
        onDraw = (d) => {
          if (d < 1 || d > 6) sayOnce(`none-${st.lo}-${st.hi}`, d === 0 ? T.zero : T.noFace);
          const dark = boundsOf(st.lo, st.hi, 6).dark;
          if (dark.length && st.draws.length >= S.die.short)
            sayOnce(`dark-${st.lo}-${st.hi}`, dark.includes(6) ? T.noSix : T.dark);
          if (right()) {
            if (st.draws.length === 1) sayOnce('hold', T.hold, '');
            if (!finished && st.draws.length >= S.die.tally.reduce((a, b) => a + b)) {
              finished = true;
              st.live = false;
              st.f9live = false;
              onDraw = null;
              onSet = null;
              sh.setDock();
              goals(1);
              ctx.say(T.dieOk, 'good');
              ctx.learn.ok('simuler', 'build');
              ctx.afterVoice(next, 900);
            }
          }
        };
      }, 300);
    };

    // ── VIVRE, goal 2: the orange wheel ──
    const wheelGoal = (next) => {
      st.sketch = {
        parts: 12,
        colors: Array.from({ length: 12 }, (_, i) => (i < 5 ? 'orange' : '')),
        label: '5 orange sur 12',
      };
      st.piece = { kind: 'wheel', parts: S.wheel.parts };
      st.cut = 0;
      st.color = S.wheel.color;
      st.draws = [];
      st.shown = '';
      st.lit = null;
      st.live = true;
      st.cutLive = true;
      st.f9live = true;
      st.formula = formulaOf();
      paint();
      ctx.say(T.wheel);
      const right = () => st.lo === 1 && st.hi === S.wheel.parts && st.cut === S.wheel.k;
      const arm = () => {
        if (right()) {
          const yes = seriesOf(S.wheel.draws, S.wheel.hits, ctx.rand);
          run = { list: yes.map((o) => (o ? between(1, 5, ctx.rand) : between(6, 12, ctx.rand))), i: 0 };
          batch = () => run.list.length;
        } else {
          run = null;
          batch = () => st.draws.length + 20;
        }
        st.counts = '';
      };
      ctx.afterVoice(() => {
        boundsDock(T.wheelQ, T.wheelHow, { cut: true });
        arm();
        let done = false;
        const judge = () => {
          const B = boundsOf(st.lo, st.hi, 12);
          if (B.dark.length) return ctx.say(T.partNone, 'bad');
          if (B.extra.length) return ctx.say(T.noFace, 'bad');
          if (st.cut === S.wheel.k) {
            ctx.say(T.cutOk, 'good');
            ctx.afterVoice(() => ctx.say(T.wheelHold), 300);
          } else if (st.cut > 0) {
            ctx.say(T.cutOff(fr(Math.min(st.cut, 12))), 'bad');
            ctx.learn.miss('seuil', {});
          }
          return null;
        };
        onSet = (why) => {
          if (why === 'bounds') return arm();
          arm();
          judge();
          return null;
        };
        onDraw = () => {
          const orange = st.draws.filter((d) => d >= 1 && d <= Math.min(st.cut ?? 0, 12) && d >= st.lo).length;
          st.counts = `orange : ${orange} sur ${st.draws.length}`;
          paint();
          if (right() && !done && st.draws.length >= S.wheel.draws) {
            done = true;
            st.live = false;
            st.cutLive = false;
            st.f9live = false;
            onDraw = null;
            onSet = null;
            sh.setDock();
            goals(2);
            st.person = 'M. Lemaire';
            paint();
            ctx.say(T.simuler, 'good');
            ctx.afterVoice(next, 900);
          }
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.person = 'Maëlle';
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ta-dire1', list: S.dire1, key: 'simuler', form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ta-dire2', list: S.dire2, key: 'simuler', form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: a new sketch; his formula typed BEFORE it is run 300 times ──
    const predict = (next) => {
      let k = 0;
      let first = true;
      const show = (c) => {
        st.sketch = c.bag
          ? null
          : {
              parts: c.parts,
              colors: Array.from({ length: c.parts }, (_, i) => (i < c.k ? c.color : '')),
              label: `${c.k} sur ${c.parts}`,
            };
        st.piece = c.bag
          ? { kind: 'bag', n: c.parts, k: c.k, color: c.color }
          : {
              kind: 'wheel',
              parts: c.parts,
              fixed: true,
              colors: Array.from({ length: c.parts }, (_, i) => (i < c.k ? c.color : '')),
            };
        st.lo = 1;
        st.hi = c.parts;
        st.cut = null;
        st.draws = [];
        st.shown = '';
        st.lit = null;
        st.counts = '';
        st.formula = '';
        paint();
      };
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        show(c);
        st.piece.blank = true; // no number before his formula
        paint();
        const fHi = ctx.field('borne du haut', '', `ta-pred-hi-${k}`, { before: '' });
        const fK = ctx.field(`${c.color} si $n \\leqslant$`, '', `ta-pred-k-${k}`);
        const go = ctx.button(T.predBtn, `ta-pred-${k}-ok`, 'k2-btn--go');
        const row = ctx.el('<div class="fb-fieldrow"></div>');
        row.append(fHi.node, fK.node);
        sh.setDock(questionCard(ctx, T.predQ(c), T.predHow), row, go);
        fHi.focus();
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          const hi = fHi.value();
          const kk = fK.value();
          if (!Number.isInteger(hi) || !Number.isInteger(kk) || hi < 1 || hi > 30 || kk < 0 || kk > 30) {
            ctx.sfx.bad();
            ctx.say(KIT_SAY.typeNumber, 'bad');
            return;
          }
          clearVerdict(ctx);
          go.disabled = true;
          fHi.lock(true);
          fK.lock(true);
          const ok = hi === c.parts && kk === c.k;
          if (first) ctx.evidence(true, 'simuler', c.parts, hi);
          // HIS formula is drawn and run: his bounds on the ribbon, his numbers on the parts
          st.piece.blank = false;
          st.hi = hi;
          st.cut = kk;
          st.color = c.color;
          st.formula = formulaOf();
          const list = ok
            ? seriesOf(c.draws, c.hits, ctx.rand).map((y) =>
                y ? between(1, c.k, ctx.rand) : between(c.k + 1, c.parts, ctx.rand),
              )
            : Array.from({ length: c.draws }, () => between(1, hi, ctx.rand));
          let i = 0;
          const tick = () => {
            const to = Math.min(c.draws, i + 25);
            for (; i < to; i += 1) st.draws.push(list[i]);
            st.shown = String(list[i - 1]);
            const hits = st.draws.filter((d) => d <= kk).length;
            st.counts = `${c.color} : ${hits} sur ${st.draws.length}`;
            paint();
            if (i < c.draws) {
              ctx.later(tick, 70);
              return;
            }
            if (ok) {
              ctx.sfx.good();
              if (first) ctx.learn.ok('simuler', 'predict');
              ctx.say(T.predOk(c.hits), 'good');
              ctx.afterVoice(why, 900);
              return;
            }
            ctx.sfx.bad();
            first = false;
            ctx.learn.miss(hi !== c.parts ? (hi < c.parts ? 'borne-courte' : undefined) : 'seuil', {});
            ctx.say(hi !== c.parts ? T.predHi(hi, c.parts) : T.predK(kk, c.color, c.k), 'bad');
            ctx.afterVoice(() => {
              k += 1;
              deal();
            }, 1600);
          };
          tick();
        };
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ta-why', list: S.predWhy, key: 'simuler', form: 'explain' }, () => {
          st.counts = '';
          next();
        });
      ctx.say(T.predict);
      st.sketch = { parts: 18, colors: Array.from({ length: 18 }, (_, i) => (i < 7 ? 'vert' : '')), label: '7 sur 18' };
      paint();
      ctx.afterVoice(
        () =>
          askEstimate(ctx, sh, { q: T.estQ, choices: S.estimate, id: 'ta-est' }, () => {
            deal();
          }),
        300,
      );
    };

    // ── VARIER: a program with no sketch; he paints the wheel it plays ──
    const reverse = (next) => {
      st.screen = 'program';
      st.program = {
        lines: [
          ['n prend un nombre aléatoire entre 1 et 9', 0, 'op'],
          ['si n ≤ 4 alors', 0, 'if'],
          ['afficher « vert »', 1, 'op'],
        ],
        counter: null,
      };
      st.sketch = null;
      st.piece = { kind: 'wheel', parts: 9, paint: true, blank: true, colors: Array(9).fill('') };
      st.lo = 1;
      st.hi = 9;
      st.cut = null;
      st.formula = '';
      st.lit = null;
      paint();
      ctx.say(T.reverse);
      tap(ctx, sc, 'part', (i) => {
        if (!st.piece.paint) return;
        const c = st.piece.colors;
        c[Number(i)] = c[Number(i)] ? '' : 'vert';
        st.piece.line = `${c.filter(Boolean).length} parts vertes sur 9`;
        st.piece.line2 = '';
        paint();
      });
      const go = ctx.button(T.reverseBtn, 'ta-rev-ok', 'k2-btn--go');
      sh.setDock(questionCard(ctx, T.reverseQ, T.reverseHow), go);
      let first = true;
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        const k = st.piece.colors.filter(Boolean).length;
        if (!k) {
          ctx.sfx.bad();
          ctx.say(T.reverse, 'bad');
          return;
        }
        clearVerdict(ctx);
        st.program.counter = { name: 'programme : vert', value: `${S.program.hits} sur ${S.program.draws}` };
        st.piece.line = `ta roue : vert ${S.wheel9[k]} sur ${S.program.draws}`;
        paint();
        if (k === S.program.k) {
          go.disabled = true;
          st.piece.paint = false;
          ctx.sfx.good();
          if (first) ctx.learn.ok('simuler', 'reverse');
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 900);
          return;
        }
        first = false;
        ctx.sfx.bad();
        ctx.learn.miss('seuil', {});
        ctx.say(k > S.program.k ? T.revMore(k) : T.revLess(k), 'bad');
      };
    };

    // ── VARIER, the trap: Bastien's unequal wheel; then the scissors ──
    const trap = (next) => {
      st.screen = 'ribbon';
      st.program = null;
      st.person = 'Bastien';
      st.sketch = { parts: 3, angles: HALF, colors: ['rouge', 'vert', 'jaune'], label: 'la roue de Bastien' };
      st.piece = {
        kind: 'wheel',
        parts: 3,
        fixed: true,
        angles: HALF,
        colors: ['rouge', 'vert', 'jaune'],
        cutLine: 90,
      };
      st.lo = 1;
      st.hi = 3;
      st.cut = null;
      st.draws = [];
      st.shown = '';
      st.formula = formulaOf();
      st.live = false;
      paint();
      ctx.say(T.trap);
      // his formula run 280 times: one colour per number
      const list = drawsOf(S.trap.bastien, ctx.rand).map((i) => i + 1);
      let i = 0;
      const tick = () => {
        const to = Math.min(list.length, i + 20);
        for (; i < to; i += 1) st.draws.push(list[i]);
        const t = tallyOf(st.draws, 3);
        st.counts = `rouge ${t[0]} · vert ${t[1]} · jaune ${t[2]} sur ${st.draws.length}`;
        st.shown = String(list[i - 1]);
        paint();
        if (i < list.length) ctx.later(tick, 70);
      };
      ctx.afterVoice(() => {
        tick();
        askChoice(ctx, sh, { q: T.trapQ, id: 'ta-trap', list: S.trapWhy, key: 'simuler', form: 'decide' }, () => {
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(cut, 500);
        });
      }, 300);
      const cut = () => {
        st.pot = true;
        st.scissorsOn = true;
        paint();
        showGesture(ctx, sh, T.cutQ, T.cutHow);
        const target = polar(WHEEL.cx, WHEEL.cy, WHEEL.r * 0.5, 90);
        carry(ctx, sc, {
          radius: 110,
          piece: (id) =>
            id === 'scissors' && st.scissorsOn
              ? { at: [SCISSORS[0], SCISSORS[1] - 30], svg: (x, y) => scissorsSvg(x, y) }
              : null,
          targets: () => [{ c: target }],
          miss: () => ctx.say(T.cutMiss, 'bad'),
          drop: () => {
            cutDone();
            return true;
          },
          click: () => cutDone(),
        });
      };
      const cutDone = () => {
        if (!st.scissorsOn) return;
        st.scissorsOn = false;
        st.pot = false;
        ctx.sfx.tap?.();
        st.piece = {
          kind: 'wheel',
          parts: 4,
          fixed: true,
          angles: QUARTERS,
          colors: ['rouge', 'rouge', 'vert', 'jaune'],
        };
        st.sketch = { parts: 4, angles: QUARTERS, colors: ['rouge', 'rouge', 'vert', 'jaune'], label: 'coupée en 4' };
        st.lo = 1;
        st.hi = 4;
        st.cut = 1;
        st.color = 'rouge';
        st.draws = [];
        st.counts = '';
        st.shown = '';
        st.cutLive = true;
        st.formula = formulaOf();
        paint();
        ctx.say(T.cut);
        const f = ctx.field('rouge si $n \\leqslant$', '', 'ta-cutmark');
        sh.setDock(questionCard(ctx, T.cutMarkQ, T.cutMarkHow), f.node);
        writeCut = twin(
          ctx,
          f,
          (v) => Number.isInteger(v) && v >= 0 && v <= 4,
          (v) => {
            st.cut = v;
            st.formula = formulaOf();
            paint();
            onSet?.('cut');
          },
        );
        writeCut(st.cut);
        let first = true;
        onSet = (why) => {
          if (why !== 'cut' || !st.cutLive) return;
          clearVerdict(ctx);
          if (st.cut !== 2) {
            if (st.cut > 0) {
              first = false;
              ctx.sfx.bad();
              ctx.learn.miss('seuil', {});
              ctx.say(T.cutMark(st.cut), 'bad');
            }
            return;
          }
          st.cutLive = false;
          f.lock(true);
          onSet = null;
          if (first) ctx.learn.ok('simuler', 'repair');
          const list2 = drawsOf(S.trap.cut, ctx.rand).map((x) => (x === 0 ? between(1, 2, ctx.rand) : x + 2));
          let j = 0;
          const tick2 = () => {
            const to = Math.min(list2.length, j + 20);
            for (; j < to; j += 1) st.draws.push(list2[j]);
            const red = st.draws.filter((d) => d <= 2).length;
            st.counts = `rouge ${red} · vert ${st.draws.filter((d) => d === 3).length} · jaune ${st.draws.filter((d) => d === 4).length}`;
            st.shown = String(list2[j - 1]);
            paint();
            if (j < list2.length) {
              ctx.later(tick2, 70);
              return;
            }
            ctx.sfx.good();
            ctx.say(T.cutDone, 'good');
            ctx.afterVoice(next, 900);
          };
          tick2();
        };
      };
    };

    // ── VARIER: the same wheel in a program ──
    const loop = (next) => {
      st.person = 'Maëlle';
      st.screen = 'program';
      st.counts = '';
      st.formula = '';
      st.program = {
        lines: [
          [`répéter ${S.loop.reps} fois`, 0, 'loop'],
          [`n prend un nombre aléatoire entre 1 et ${S.loop.parts}`, 1, 'op'],
          [`si n ≤ ${S.loop.k} alors`, 1, 'if'],
          ['ajouter 1 à « rouges »', 2, 'op'],
        ],
        counter: { name: 'rouges', value: '0' },
      };
      paint();
      ctx.say(T.loop);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.loopQ,
              small: T.loopSmall,
              unit: '%',
              id: 'ta-loop',
              key: 'simuler',
              form: 'apply',
              ev: ['simuler', 50],
              judge: (v) => (v === 50 ? true : { say: T.loopNo(fr(v)), family: v === 2 ? 'seuil' : undefined }),
            },
            () => {
              let c = 0;
              const tick = () => {
                c = Math.min(S.loop.counter, c + 22);
                st.program.counter.value = String(c);
                paint();
                if (c < S.loop.counter) {
                  ctx.later(tick, 50);
                  return;
                }
                ctx.say(T.loopOk, 'good');
                ctx.afterVoice(next, 900);
              };
              tick();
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
        if (first) ctx.learn.ok('simuler', 'write');
        ctx.windowOf('simuler', () => ctx.finish());
      });
    };

    paint();
    beats([dieGoal, wheelGoal, dire, predict, reverse, trap, loop, ecrire]).start();
  },
};
