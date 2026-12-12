/**
 * « Le chantier du préau » — place 1, « Les gabarits » (P1: choose the tool). M. Garnier's workshop: a frame ABC
 * (rectangle en B) on the trestles, four JIGS on the wall — Pythagoras (three clamps, no arc), cosine, sine, tangent (an
 * arc for the angle, two clamps). A jig laid on a frame grips some of its parts: each clamp lights green (known), blue
 * (asked) or red dashes (neither); it LOCKS when every part it grips is known but one, asked. Then the piece asked is
 * cut at HIS value: a montant that leaves a gap or overshoots, a chevron at HIS angle that leaves a wedge of light.
 * VIVRE: the auvent (Pythagoras), the appentis (an angle known), the pignon (an angle asked). DIRE, PRÉVOIR (the jig
 * announced, laid at once; a new frame after a miss), VARIER (labels placed so the tangent locks; two angles and no
 * length; Malo's sine without its angle), ÉCRIRE, the window.
 */
import {
  JIGS,
  JIG_NAME,
  JIG_SLOT,
  ballSvg,
  cornerHits,
  cornerSpot,
  frameAt,
  frameSvg,
  gabDecor,
  isAngle,
  jigSvg,
  jigVerdict,
  laidJigSvg,
  lerpPt,
  locksOf,
  montantFit,
  partHits,
  partSpots,
  relationTex,
  sideSpot,
  solveTri,
  tagSvg,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  askPick,
  beats,
  carry,
  clearVerdict,
  glideValue,
  scene,
  showGesture,
  tap,
  tooFine,
} from './common';

const LETTERS = ['A', 'B', 'C'];
const PEOPLE_Y = 705;

export default {
  enter(ctx) {
    const T = ctx.story.talk.gabarits;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: gabDecor() });
    const { sh } = sc;
    const st = {
      frame: null, // { data, ask, t (solved), f (layout) }
      jigs: false, // the wall's jigs answer the hand
      picked: null, // a jig clicked, waiting for a corner
      laid: null, // { jig, corner, verdict }
      ghostJig: null, // the demo's jig gliding: [x, y]
      montant: null, // HIS montant (metres)
      angle: null, // HIS chevron's angle (degrees)
      ball: null, // 0..1 along C → A
      tags: null, // { id: part | null } the reverse's labels
      tagsLive: false,
      tagPicked: null,
      twin: false, // the trap's second frame
      formula: '',
      hidden: [], // parts whose value is not shown
      onLay: null,
      onTag: null,
    };
    // what the walk reads (apps/web/e2e/preau-site.mjs)
    sh.view.psState = () => ({
      frame: st.frame && { data: st.frame.data, ask: st.frame.ask },
      jigs: st.jigs,
      picked: st.picked,
      laid: st.laid && [st.laid.jig, st.laid.corner, st.laid.verdict.locks],
      locks: st.frame ? locksOf(Object.keys(st.frame.data), st.frame.ask) : [],
      montant: st.montant,
      angle: st.angle,
      tags: st.tags,
      twin: st.twin,
    });

    const known = () =>
      st.tags
        ? Object.keys(st.tags)
            .filter((k) => k !== 'q')
            .map((k) => st.tags[k])
            .filter(Boolean)
        : Object.keys(st.frame?.data ?? {});
    const askedPart = () => (st.tags ? st.tags.q : st.frame?.ask);
    /** A frame on the trestles from its data. */
    const setFrame = (data, ask, k = 150) => {
      const t = solveTri(data);
      st.frame = { data, ask, t, f: frameAt(t, k) };
      st.laid = null;
      st.montant = null;
      st.angle = null;
      st.ball = null;
      st.picked = null;
      st.hidden = [];
      st.formula = '';
    };
    const valueTex = (p, v) =>
      isAngle(p) ? `$${txtN(v).replace(',', '{,}')}^\\circ$` : `$${txtN(v).replace(',', '{,}')}$ m`;

    const paint = () => {
      let things = '';
      const F = st.frame;
      if (F) {
        const { f } = F;
        things += frameSvg(f, { montant: st.montant, angle: st.angle });
        if (st.twin) {
          const g = frameAt(F.t, 90, { cx: 560, base: 640 });
          things += `<g class="ps-twin">${frameSvg(g, { ghost: true })}</g>`;
        }
        if (st.laid) things += laidJigSvg(f, st.laid.jig, st.laid.corner, st.laid.verdict);
        if (st.ball !== null) things += ballSvg(lerpPt(f.C, f.A, st.ball));
        if (st.jigs || st.picked) things += cornerHits(f, Boolean(st.picked));
        if (st.tags) things += partHits(f, st.tagsLive);
      }
      things +=
        who('M. Garnier', 50, PEOPLE_Y, 0.55) + who('Inès', 125, PEOPLE_Y, 0.55) + who('Tom', 200, PEOPLE_Y, 0.55);
      if (st.malo) things += who('Malo', 275, PEOPLE_Y, 0.55);
      things += zeroSvg(640, PEOPLE_Y, 0.72);
      sc.set('things', things);
      // the wall's jigs, the demo's ghost, the reverse's labels
      let pieces = JIGS.map((j, i) => jigSvg(j, JIG_SLOT(i), { live: st.jigs, piece: st.jigs })).join('');
      if (st.picked) {
        const [x, y] = JIG_SLOT(JIGS.indexOf(st.picked));
        pieces += `<rect class="ps-picked" x="${x - 6}" y="${y - 6}" width="202" height="122" rx="14"/>`;
      }
      if (st.ghostJig)
        pieces += `<g class="ps-ghost-jig">${jigSvg('sin', st.ghostJig, { small: true, piece: false })}</g>`;
      if (st.tags)
        for (const [id, part] of Object.entries(st.tags)) {
          const at = part ? partSpots(F.f)[part] : TAG_HOME[id];
          pieces += tagSvg(`tag-${id}`, id === 'q' ? '?' : 'connu', at, {
            asked: id === 'q',
            piece: st.tagsLive && !part,
          });
        }
      sc.set('pieces', pieces);
      // the frame's letters and values: KaTeX plates
      for (const c of LETTERS) {
        const at = F ? cornerSpot(F.f, c) : null;
        sc.plate(`pt-${c}`, at ? `$${c}$` : '', at?.[0], at?.[1], 'ps-letter');
      }
      for (const p of ['AB', 'BC', 'AC', 'A', 'C']) {
        let html = '';
        let at = null;
        if (F && !st.tags) {
          at = isAngle(p)
            ? p === 'A'
              ? [F.f.A[0] + 62, F.f.A[1] - 18]
              : [F.f.C[0] - 22, F.f.C[1] + 58]
            : sideSpot(F.f, p).at;
          if (F.data[p] !== undefined && !st.hidden.includes(p)) html = valueTex(p, F.data[p]);
          else if (p === F.ask) html = '$?$';
        }
        sc.plate(`v-${p}`, html, at?.[0], at?.[1], `ps-value ${F && p === F.ask ? 'is-asked' : ''}`);
      }
      sc.plate('formula', st.formula, 360, 38, 'ps-formula');
    };
    const TAG_HOME = { k1: [120, 620], k2: [210, 620], q: [300, 620] };

    const rollBall = (done) => {
      st.ball = 0;
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        0,
        1,
        (v) => {
          st.ball = v;
          paint();
        },
        () => {
          ctx.sfx.bonus?.();
          done?.();
        },
        { n: 16, ms: 45 },
      );
    };

    /** The sentence of a jig that does not lock: what is wrong with HIS jig, on the frame. */
    const whyNot = (jig, verdict) => {
      const asked = askedPart();
      if (jig === 'pyth') {
        if (isAngle(asked)) return T.pythAsked;
        if (known().some(isAngle)) return T.pythAngle;
      }
      const hole = verdict.parts.find((x) => x.state === 'neither');
      if (hole) return T[`hole${hole.p}`];
      return T.noAsk;
    };
    /** HIS jig laid on a corner ('*' for Pythagoras): the refusals first, then it stays, judged. */
    const lay = (jig, corner) => {
      if (!st.onLay) return false;
      const c = jig === 'pyth' ? '*' : corner;
      if (jig !== 'pyth' && corner === 'B') {
        ctx.sfx.bad();
        ctx.say(T.atB, 'bad');
        return false;
      }
      if (jig !== 'pyth' && corner === '*') {
        ctx.sfx.bad();
        ctx.say(T.notCorner, 'bad');
        return false;
      }
      const verdict = jigVerdict(jig, c, known(), askedPart());
      st.laid = { jig, corner: c, verdict };
      st.picked = null;
      ctx.sfx.tap?.();
      paint();
      st.onLay(jig, c, verdict);
      return true;
    };

    // ── the jigs: carried from the wall onto a corner (a copy: the wall keeps its jig), or clicked then a corner ──
    carry(ctx, sc, {
      radius: 80,
      copy: () => true,
      piece: (id) => {
        const jig = id.replace('jig-', '');
        if (!st.jigs || !JIGS.includes(jig)) return st.tagsLive && id.startsWith('tag-') ? tagPiece(id) : null;
        // held by its centre: what is dropped on a corner is the jig's middle, under the hand
        const [x0, y0] = JIG_SLOT(JIGS.indexOf(jig));
        return { at: [x0 + 95, y0 + 55], svg: (x, y) => jigSvg(jig, [x - 60, y - 35], { small: true, piece: false }) };
      },
      targets: (id) => {
        if (id.startsWith('tag-')) return Object.entries(partSpots(st.frame.f)).map(([p, c]) => ({ c, p }));
        const { f } = st.frame;
        const mid = [(f.A[0] + f.B[0] + f.C[0]) / 3, (f.A[1] + f.B[1] + f.C[1]) / 3];
        return [
          { c: f.A, p: 'A' },
          { c: f.B, p: 'B' },
          { c: f.C, p: 'C' },
          { c: mid, p: '*' },
        ];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('tag-')) return st.onTag?.(id.replace('tag-', ''), slot.p) ?? false;
        return lay(id.replace('jig-', ''), slot.p);
      },
      click: (id) => {
        if (id.startsWith('tag-')) {
          st.tagPicked = id.replace('tag-', '');
          showGesture(ctx, sh, T.reverseQ, T.reverseHow);
          return;
        }
        st.picked = id.replace('jig-', '');
        paint();
        ctx.say(T.jigPicked);
      },
    });
    const tagPiece = (id) => {
      const k = id.replace('tag-', '');
      if (st.tags[k]) return null;
      return {
        at: TAG_HOME[k],
        svg: (x, y) => tagSvg(`drag-${k}`, k === 'q' ? '?' : 'connu', [x, y], { asked: k === 'q', piece: false }),
      };
    };
    tap(ctx, sc, 'corner', (c) => {
      if (!st.picked) return;
      ctx.touch?.();
      clearVerdict(ctx);
      lay(st.picked, c);
    });
    tap(ctx, sc, 'part', (p) => {
      if (!st.tagsLive || !st.tagPicked) return;
      ctx.touch?.();
      clearVerdict(ctx);
      if (st.onTag?.(st.tagPicked, p)) st.tagPicked = null;
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalAuvent, done: k > 0 },
          { text: T.goalAppentis, done: k > 1 },
          { text: T.goalPignon, done: k > 2 },
        ],
        ctx.place.name,
      );

    /**
     * The jigs tried on the frame until one locks; then the piece asked is cut at HIS value (`o.cut`), → then().
     * `o.angle`: the asked part is an angle (the chevron cut at HIS angle), else the montant (HIS height).
     */
    const trial = (o, then) => {
      st.jigs = true;
      paint();
      showGesture(ctx, sh, T.jigQ, T.jigHow);
      st.onLay = (jig, corner, verdict) => {
        if (!verdict.locks) {
          ctx.sfx.bad();
          ctx.learn.miss('outil-manquant', {});
          ctx.say(whyNot(jig, verdict), 'bad');
          return;
        }
        st.jigs = false;
        st.onLay = null;
        st.formula = `$${relationTex(jig, corner, st.frame.ask)}$`;
        ctx.sfx.good();
        paint();
        ctx.say(T.locked, 'good');
        ctx.afterVoice(() => cut(o, then), 300);
      };
    };
    /** The piece asked, cut at HIS value. */
    const cut = (o, then) => {
      const F = st.frame;
      const real = F.t[F.ask];
      const isA = isAngle(F.ask);
      askNumber(
        ctx,
        sh,
        {
          q: isA ? T.angleQ : T.heightQ,
          small: isA ? T.degSmall : T.tenthSmall,
          id: o.id,
          unit: isA ? '°' : 'm',
          key: KEY,
          form: 'choose',
          ev: [KEY, o.right],
          judge: (v) => {
            if (tooFine(v, isA ? 1 : 0.1)) return { say: isA ? T.degNo : T.tenthNo, family: 'arrondi' };
            if (isA) {
              if (v <= 0 || v >= 90) return { say: T.wedge(v) };
              st.angle = v;
              paint();
              if (v === o.right) return true;
              return { say: T.wedge(v), family: Math.abs(v - (90 - o.right)) < 1.5 ? 'role' : undefined };
            }
            if (v <= 0 || v > 3) return { say: v > real ? T.over(v) : T.gap(v) };
            st.montant = v;
            paint();
            const fit = montantFit(v, real);
            if (fit === 'fits' && v === o.right) return true;
            const pythagore = o.gap !== undefined && (v === o.gap || v === o.root);
            return { say: fit === 'over' ? T.over(v) : T.gap(v), family: pythagore ? 'pythagore' : undefined };
          },
        },
        () => {
          st.montant = null;
          st.angle = null;
          st.hidden = [];
          F.data = { ...F.data, [F.ask]: o.right };
          F.ask = null;
          paint();
          ctx.say(o.ok, 'good');
          rollBall(() => ctx.afterVoice(then, 700));
        },
      );
    };

    // ── VIVRE 1: the words, the demo, the auvent ──
    const live1 = (next) => {
      sh.goals(null);
      setFrame(S.demo, null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          // the demo: a small sine jig glides from the wall onto A, its arc on the angle
          ctx.say(T.demo);
          st.demo = true;
          const to = [st.frame.f.A[0] + 10, st.frame.f.A[1] - 70];
          glideValue(
            ctx,
            0,
            1,
            (v) => {
              if (!st.demo) return;
              st.ghostJig = lerpPt(JIG_SLOT(2), to, v);
              paint();
            },
            null,
            { n: 20, ms: 60 },
          );
          ctx.afterVoice(() => {
            st.demo = false;
            st.ghostJig = null;
            goals(0);
            setFrame(S.auvent.data, S.auvent.ask);
            paint();
            ctx.say(T.auvent);
            ctx.afterVoice(
              () =>
                trial(
                  { id: 'ga-auvent', right: S.auvent.right, gap: S.auvent.gap, root: S.auvent.root, ok: T.auventOk },
                  () => {
                    goals(1);
                    next();
                  },
                ),
              300,
            );
          }, 400);
        }, 300);
      }, 300);
    };
    // ── VIVRE 2: the appentis (an angle known), the pignon (an angle asked) ──
    const live2 = (next) => {
      setFrame(S.appentis.data, S.appentis.ask);
      paint();
      ctx.say(T.appentis);
      ctx.afterVoice(
        () =>
          trial({ id: 'ga-appentis', right: S.appentis.right, ok: T.appentisOk }, () => {
            goals(2);
            setFrame(S.pignon.data, S.pignon.ask, 140);
            paint();
            ctx.say(T.pignon);
            ctx.afterVoice(
              () =>
                trial({ id: 'ga-pignon', right: S.pignon.right, ok: T.pignonOk }, () => {
                  goals(3);
                  next();
                }),
              300,
            );
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      setFrame(S.auvent.data, S.auvent.ask);
      st.formula = '$AC^2 = AB^2 + BC^2$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ga-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          setFrame(S.appentis.data, S.appentis.ask);
          st.formula = '$\\sin \\widehat{A} = \\dfrac{BC}{AC}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ga-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the jig announced (laid at once on its corner), then the value; a new frame after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setFrame(c.data, c.ask, c.k ?? 150);
        paint();
        const lockAt = (jig) => locksOf(Object.keys(c.data), c.ask).find(([j]) => j === jig)?.[1];
        let first = true;
        askPick(ctx, sh, {
          q: T.predQ,
          small: T.predSmall,
          id: `ga-pred-${k}`,
          list: JIGS.map((j) => ({ id: j, label: JIG_NAME[j] })),
          pick: (jig) => {
            const corner = jig === 'pyth' ? '*' : (lockAt(jig) ?? 'A');
            const verdict = jigVerdict(jig, corner, Object.keys(c.data), c.ask);
            st.laid = { jig, corner, verdict };
            paint();
            if (first) ctx.evidence(true, KEY, c.jig, jig);
            first = false;
            if (!verdict.locks) {
              ctx.sfx.bad();
              ctx.learn.miss('outil-manquant', {});
              ctx.say(T.predNo, 'bad');
              ctx.afterVoice(() => {
                k += 1;
                deal();
              }, 1400);
              return true;
            }
            ctx.sfx.good();
            ctx.learn.ok(KEY, 'predict');
            st.formula = `$${relationTex(jig, corner, c.ask)}$`;
            paint();
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(() => value(c, k), 300);
            return true;
          },
        });
      };
      const value = (c, i) => {
        const isA = isAngle(c.ask);
        askNumber(
          ctx,
          sh,
          {
            q: T.valQ,
            small: isA ? T.degSmall : T.tenthSmall,
            id: `ga-val-${i}`,
            unit: isA ? '°' : 'm',
            key: KEY,
            form: 'choose',
            judge: (v) => {
              if (tooFine(v, isA ? 1 : 0.1)) return { say: isA ? T.degNo : T.tenthNo, family: 'arrondi' };
              return v === c.right ? true : { say: T.valNo(v) };
            },
          },
          () => {
            st.frame.data = { ...c.data, [c.ask]: c.right };
            st.frame.ask = null;
            paint();
            ctx.say(T.valOk, 'good');
            rollBall(() => ctx.afterVoice(next, 700));
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — labels placed so the tangent locks in A ──
    const reverse = (next) => {
      setFrame(S.reverse.data, null);
      st.tags = { k1: null, k2: null, q: null };
      st.tagsLive = true;
      // the tangent's clamps stay plain until a label lies on their part
      const idle = () => ({
        jig: 'tan',
        corner: 'A',
        verdict: {
          parts: jigVerdict('tan', 'A', known(), askedPart() ?? '').parts.map((x) =>
            Object.values(st.tags).includes(x.p) ? x : { ...x, state: 'idle' },
          ),
          locks: false,
        },
      });
      st.laid = idle();
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => showGesture(ctx, sh, T.reverseQ, T.reverseHow), 200);
      st.onTag = (id, part) => {
        if (Object.values(st.tags).includes(part)) {
          ctx.sfx.bad();
          ctx.say(T.tagTaken, 'bad');
          return false;
        }
        if (part === 'AC' || part === 'C') {
          ctx.sfx.bad();
          ctx.learn.miss('outil-manquant', {});
          ctx.say(part === 'AC' ? T.tagAC : T.tagC, 'bad');
          return false;
        }
        st.tags[id] = part;
        ctx.sfx.tap?.();
        st.laid = idle();
        paint();
        if (Object.values(st.tags).every(Boolean)) {
          st.tagsLive = false;
          st.laid.verdict = jigVerdict('tan', 'A', known(), askedPart());
          st.formula = `$${relationTex('tan', 'A', st.tags.q)}$`;
          ctx.sfx.good();
          ctx.learn.ok(KEY, 'reverse');
          paint();
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(() => {
            st.tags = null;
            st.onTag = null;
            next();
          }, 900);
        }
        return true;
      };
    };

    // ── VARIER: the trap — two angles, no length ──
    const trap = (next) => {
      setFrame({ A: S.trap.A, C: S.trap.C }, 'AB');
      st.frame.t = solveTri(S.trap.data);
      st.frame.f = frameAt(st.frame.t, 150);
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askPick(ctx, sh, {
            q: T.trapQ,
            small: T.predSmall,
            id: 'ga-trap',
            list: JIGS.map((j) => ({ id: j, label: JIG_NAME[j] })),
            pick: (jig) => {
              const corner = jig === 'pyth' ? '*' : 'A';
              const verdict = jigVerdict(jig, corner, ['A', 'C'], 'AB');
              st.laid = { jig, corner, verdict };
              ctx.sfx.bad();
              ctx.learn.miss('sans-longueur', {});
              paint();
              ctx.say(whyNot(jig, verdict), 'bad');
              ctx.afterVoice(() => {
                st.twin = true;
                paint();
                ctx.say(T.trapSizes);
                ctx.afterVoice(() => {
                  st.twin = false;
                  ctx.learn.ok(KEY, 'decide');
                  next();
                }, 900);
              }, 600);
              return true;
            },
          }),
        300,
      );
    };

    // ── VARIER: Malo's sine with no angle ──
    const malo = (next) => {
      st.malo = true;
      setFrame(S.malo.data, S.malo.ask);
      st.formula = '$BC = 2 \\times \\sin \\widehat{A}$';
      paint();
      ctx.say(T.malo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.maloQ, id: 'ga-malo', list: S.maloList, key: KEY, form: 'decide' }, () => {
            st.laid = { jig: 'sin', corner: 'A', verdict: jigVerdict('sin', 'A', ['AB', 'AC'], 'BC') };
            paint();
            ctx.say(T.maloOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.maloFixQ,
                    small: T.tenthSmall,
                    id: 'ga-malo-fix',
                    unit: 'm',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => {
                      if (tooFine(v, 0.1)) return { say: T.tenthNo, family: 'arrondi' };
                      if (v <= 0 || v > 3) return { say: T.over(v) };
                      st.montant = v;
                      paint();
                      if (v === S.malo.right) return true;
                      return { say: v > S.malo.right ? T.over(v) : T.gap(v), family: 'pythagore' };
                    },
                  },
                  () => {
                    st.montant = null;
                    st.laid = { jig: 'pyth', corner: '*', verdict: jigVerdict('pyth', '*', ['AB', 'AC'], 'BC') };
                    st.formula = '$BC^2 = AC^2 - AB^2$';
                    paint();
                    ctx.say(T.maloFixOk, 'good');
                    rollBall(() => ctx.afterVoice(next, 700));
                  },
                ),
              400,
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
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, malo, ecrire]).start();
  },
};
