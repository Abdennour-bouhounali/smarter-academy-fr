/**
 * « Le jour du déménagement » — place 2, « La rampe » (P2: on sait que, or, donc; a step feeds the next).
 * The street below the old flat, from the side at 3 px a cm (`field.js › rampPts`): the van's floor T above F, the
 * plank from T down to R on the pavement, a chalk cross at D. Top left, Lucien's clipboard « Fiche de chargement »: two
 * rows of slots « On sait que · Or · Donc »; on the right, the tray of strips. VIVRE: the block carried onto the cross
 * (one gesture), row 1 filled strip by strip (a strip in a slot of the wrong role glides back with what is wrong with
 * IT), row 2 fed by row 1's « Donc » carried down (a COPY), Thalès refused while its parallels are not there; row 3
 * typed, « Scier ▸ » saws HIS height. DIRE ×2; PRÉVOIR (Rémi's fiches: where does each break? a new one after a miss);
 * VARIER (the « On sait que » built by tapping the right angles; three true sentences that prove nothing; Rémi's
 * swapped rule and data); ÉCRIRE, the window.
 */
import {
  RAMP,
  SLOTS,
  TRAY,
  blockOf,
  clipSvg,
  lyingBlock,
  rampPts,
  rampSvg,
  slotCentre,
  streetDecor,
  stripSvg,
  trayAt,
  vanWallSvg,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, dock, same, scene, tap } from './common';

const LYING = [450, 674];

export default {
  enter(ctx) {
    const T = ctx.story.talk.rampe;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const STR = S.strips;
    const sc = scene(ctx, { id: ctx.place.id, art: streetDecor() });
    const { sh } = sc;
    const st = {
      view: 'street',
      block: 'lying',
      blockLive: false,
      sag: true,
      his: null,
      cut: null,
      rows: 0,
      slots: {}, // slot id → strip id
      tray: [],
      blink: '',
      copyLive: false,
      par: false, // the two ∥ arrows of row 1, played
      fiche: null, // { title, lines, hot }
      marks: [],
      formula: '',
      who: 'Lucien',
    };
    // what the walk reads (apps/web/e2e/moving-day.mjs)
    sh.view.mvState = () => ({
      view: st.view,
      block: st.block,
      rows: st.rows,
      slots: { ...st.slots },
      tray: [...st.tray],
      his: st.his,
      cut: st.cut,
      marks: [...st.marks],
    });

    const paint = () => {
      let things = '';
      let pieces = '';
      let front = '';
      const plates = [];
      if (st.view === 'wall') things += vanWallSvg(st.marks);
      else {
        things += rampSvg(S, { block: st.block, sag: st.sag, his: st.his, cut: st.cut });
        if (st.par) {
          const { D, F } = rampPts(S);
          front += `<path d="M${D[0] - 22} ${RAMP.floor - 70}l8 -12l8 12M${F[0] - 22} ${RAMP.floor - 100}l8 -12l8 12" class="mv-pararrow"/>`;
        }
        if (st.block === 'lying') pieces += lyingBlock(...LYING, { id: 'block' });
        // the figure's points and its data, written on the street (the fiche speaks of them)
        const { R, D, F, T } = rampPts(S);
        const Cy = RAMP.floor - RAMP.s * (st.block === 'standing' ? 66 : blockOf(S.TF, S.RF, S.RD));
        plates.push(['m-R', '$R$', R[0] - 4, RAMP.floor - 24, 'mv-pt']);
        plates.push(['m-D', '$D$', D[0] - 32, RAMP.floor - 22, 'mv-pt']);
        plates.push(['m-F', '$F$', F[0] - 18, RAMP.floor - 22, 'mv-pt']);
        plates.push(['m-T', '$T$', T[0] - 22, T[1] - 18, 'mv-pt']);
        if (st.block !== 'lying') plates.push(['m-C', '$C$', D[0] - 34, Cy - 10, 'mv-pt']);
        plates.push(['m-TF', `$TF = ${S.TF}$ cm`, F[0] + 52, T[1] - 30, 'mv-measure']);
        plates.push(['m-RF', `$RF = ${S.RF}$ cm`, (R[0] + F[0]) / 2 + 120, RAMP.floor + 10, 'mv-measure']);
        plates.push(['m-RD', `$RD = ${S.RD}$ cm`, (R[0] + D[0]) / 2, RAMP.floor - 34, 'mv-measure']);
      }
      if (st.rows || st.fiche) things += clipSvg(st.fiche ? 0 : st.rows, st.blink);
      for (const [slot, id] of Object.entries(st.slots)) {
        const [x, y] = slotCentre(slot);
        const live = id === 'par' && slot === 'd1' && st.copyLive;
        (live ? (s) => (pieces += s) : (s) => (things += s))(
          stripSvg(x, y, SLOTS[slot].w, { id: live ? 'copy:par' : '', cls: 'is-in' }),
        );
        plates.push([`strip-in-${slot}`, STR[id].text, x, y, `mv-striptext ${SLOTS[slot].w < 300 ? 'is-half' : ''}`]);
      }
      st.tray.forEach((id, i) => {
        const [x, y] = trayAt(i);
        pieces += stripSvg(x, y, TRAY.w, { id: `strip:${id}` });
        plates.push([`strip-${id}`, STR[id].text, x, y, 'mv-striptext']);
      });
      if (st.fiche) {
        plates.push(['fiche-title', st.fiche.title, 308, 100, 'mv-fichetitle']);
        st.fiche.lines.forEach((l, i) =>
          plates.push([`fiche-${i}`, l, 308, 160 + i * 80, `mv-fichetext ${st.fiche.hot === i ? 'is-hot' : ''}`]),
        );
      }
      front += who(st.who, 210, 704, 0.62) + zeroSvg(90, 704, 0.62);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.set('front', front);
      for (const k of sc.sh.scene.querySelectorAll('[data-mv-plate]'))
        if (/^(strip|fiche|m-)/.test(k.dataset.mvPlate)) k.remove();
      for (const p of plates) sc.plate(...p);
      sc.plate('formula', st.formula, 480, 42, 'mv-formula');
    };

    // ── the carry: the block onto the cross; a strip into a slot; row 1's « Donc » down into row 2 ──
    let onSlot = () => false;
    let onBlock = () => {};
    const freeSlots = () =>
      Object.entries(SLOTS)
        .filter(([id, sl]) => sl.row <= st.rows && !st.slots[id])
        .map(([id]) => ({ id, c: slotCentre(id) }));
    carry(ctx, sc, {
      piece: (pid) => {
        if (pid === 'block') return st.blockLive ? { at: LYING, svg: (x, y) => lyingBlock(x, y) } : null;
        if (pid === 'copy:par')
          return st.copyLive
            ? { at: slotCentre('d1'), svg: (x, y) => stripSvg(x, y, 224, { ghost: '(CD) ∥ (TF)' }) }
            : null;
        const id = pid.slice(6);
        const i = st.tray.indexOf(id);
        if (i < 0) return null;
        return {
          at: trayAt(i),
          svg: (x, y) => stripSvg(x, y, TRAY.w, { ghost: STR[id].text.replace(/\$|\\[a-z]+/g, '') }),
        };
      },
      copy: (pid) => pid === 'copy:par',
      targets: (pid) => (pid === 'block' ? [{ id: 'D', c: [rampPts(S).D[0], RAMP.floor - 30] }] : freeSlots()),
      drop: (pid, slot) => {
        if (pid === 'block') {
          onBlock();
          return true;
        }
        return onSlot(pid === 'copy:par' ? 'par' : pid.slice(6), slot.id, pid === 'copy:par');
      },
      click: (pid) => pid === 'block' && st.blockLive && onBlock(),
      miss: () => clearVerdict(ctx),
      radius: 110,
    });

    /** A strip dropped in a slot: kept when its role fits, else it glides back with what is wrong with IT. */
    const place = (id, slot, rules) => {
      const role = SLOTS[slot].role;
      const verdict = rules(id, role, slot);
      if (verdict === true) {
        clearVerdict(ctx);
        st.slots[slot] = id;
        st.tray = st.tray.filter((x) => x !== id);
        ctx.sfx.tap?.();
        paint();
        return true;
      }
      ctx.sfx.bad();
      if (verdict.family) ctx.learn.miss(verdict.family, {});
      ctx.say(verdict.say, 'bad');
      return false;
    };
    /** What is wrong with a strip in a slot of another role (the same for both rows). */
    const roleSay = (id, role) => {
      const r = STR[id].role;
      if (role === 'sait') return r === 'prop' ? { say: T.propInSait, family: 'role' } : { say: T.concInSait };
      if (role === 'or') return { say: T.dataInOr, family: 'role' };
      return r === 'prop' ? { say: T.propInDonc } : { say: T.dataInDonc };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCale, done: k > 0 },
          { text: T.goalHeight, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the block on the cross, then row 1 of the fiche ──
    const cale = (next) => {
      paint();
      goals(0);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.sag);
        ctx.afterVoice(() => {
          ctx.say(T.cale);
          st.blockLive = true;
          dock(ctx, sh, T.caleQ, T.caleHow);
        }, 300);
      }, 300);
      onBlock = () => {
        st.blockLive = false;
        st.block = 'standing';
        ctx.sfx.tap?.();
        paint();
        ctx.say(T.caleDone, 'good');
        ctx.afterVoice(() => {
          st.rows = 1;
          st.tray = ctx.shuffle(['sait1', 'perp', 'par', 'rf', 'rot']);
          paint();
          ctx.say(T.row1);
          let tries = 0;
          onSlot = (id, slot) =>
            place(id, slot, (sid, role) => {
              tries += 1;
              if (sid === 'rf') return role === 'sait' ? { say: T.rfInSait } : roleSay(sid, role);
              if (sid === 'rot') return role === 'or' ? { say: T.rotInOr, family: 'lien' } : roleSay(sid, role);
              const want = { sait1: 'sait', perp: 'or', par: 'donc' }[sid];
              if (role !== want) return roleSay(sid, role);
              ctx.later(() => {
                if (['s1', 'o1', 'd1'].every((s) => st.slots[s])) {
                  st.tray = [];
                  st.par = true;
                  st.formula = '$(CD) \\parallel (TF)$';
                  paint();
                  ctx.sfx.good();
                  if (tries === 3) ctx.learn.ok(KEY, 'choose');
                  ctx.say(T.row1Done, 'good');
                  ctx.afterVoice(() => {
                    goals(1);
                    next();
                  }, 600);
                }
              }, 200);
              return true;
            });
          ctx.afterVoice(() => dock(ctx, sh, T.row1Q, T.rowHow), 300);
        }, 500);
      };
    };

    // ── VIVRE 2: row 2 fed by row 1's « Donc »; row 3 typed and sawn ──
    const height = (next) => {
      st.rows = 2;
      st.copyLive = true;
      st.tray = ctx.shuffle(['al', 'thales', 'recip', 'hom', 'quot']);
      paint();
      sh.setDock();
      ctx.say(T.row2);
      let tries = 0;
      onSlot = (id, slot, isCopy) =>
        place(id, slot, (sid, role) => {
          tries += 1;
          if (isCopy) {
            if (SLOTS[slot].row !== 2 || role !== 'sait') return { say: T.notHere };
            ctx.later(check2, 200);
            st.blink = '';
            return true;
          }
          if (sid === 'thales' && role === 'or') {
            if (!['s2a', 's2b'].some((s) => st.slots[s] === 'par')) {
              st.blink = 'd1';
              paint();
              return { say: T.saut, family: 'saut' };
            }
            ctx.later(check2, 200);
            return true;
          }
          if (sid === 'recip' && role === 'or') return { say: T.recipInOr };
          if (sid === 'hom' && role === 'or') return { say: T.homInOr };
          const want = { al: 'sait', quot: 'donc' }[sid];
          if (role !== want) return roleSay(sid, role);
          ctx.later(check2, 200);
          return true;
        });
      const check2 = () => {
        const sait = [st.slots.s2a, st.slots.s2b].sort().join();
        if (sait !== 'al,par' || st.slots.o2 !== 'thales' || st.slots.d2 !== 'quot') return;
        st.copyLive = false;
        st.tray = [];
        st.formula = `$\\dfrac{${S.RD}}{${S.RF}} = \\dfrac{CD}{${S.TF}}$`;
        paint();
        ctx.sfx.good();
        if (tries === 4) ctx.learn.ok(KEY, 'choose');
        ctx.say(T.row2Done, 'good');
        ctx.afterVoice(saw, 500);
      };
      const right = blockOf(S.TF, S.RF, S.RD);
      const saw = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.heightQ,
            small: T.heightSmall,
            id: 'ra-cd',
            unit: 'cm',
            go: T.sawGo,
            key: KEY,
            form: 'write',
            ev: [KEY, right],
            judge: (v) => {
              ctx.sfx.whoosh?.();
              if (same(v, right)) {
                st.his = null;
                st.cut = v;
                st.block = 'cut';
                st.sag = false;
                paint();
                return true;
              }
              st.his = v > 0 && v < 200 ? v : null;
              paint();
              if (v < right) return { say: T.low(v, right - v) };
              if (v < S.TF) return { say: T.high(v, v - right) };
              return {
                say: T.over(v),
                family: same(Math.round(v * 10) / 10, Math.round(((S.TF * S.RF) / S.RD) * 10) / 10)
                  ? 'inverse'
                  : undefined,
              };
            },
          },
          () => {
            st.formula = `$CD = ${S.TF} \\times ${S.RD} \\div ${S.RF} = ${right}$ cm`;
            paint();
            ctx.say(T.sawOk, 'good');
            ctx.afterVoice(() => {
              goals(2);
              next();
            }, 800);
          },
        );
      ctx.afterVoice(() => dock(ctx, sh, T.row2Q, T.rowHow), 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ra-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ra-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          600,
        );
      });
    };

    // ── PRÉVOIR: Rémi's fiches, one at a time; where does each break? ──
    const predict = (next) => {
      st.rows = 0;
      st.slots = {};
      st.who = 'Rémi';
      let n = 0;
      const one = () => {
        const f = S.fiches[n % S.fiches.length];
        st.fiche = { title: f.title, lines: f.lines, hot: -1 };
        st.formula = '';
        paint();
        const list = S.breakList.map(([id, text]) =>
          id === f.breaks
            ? { text, right: true }
            : { text, why: S.breakWhy[id], family: id === 'sait' ? 'circulaire' : 'saut' },
        );
        askChoice(ctx, sh, { q: T.predQ, id: `ra-pred-${n}`, list }, (first) => {
          st.fiche.hot = { aucune: -1, sait: 0, or: 1 }[f.breaks];
          paint();
          if (first) {
            ctx.learn.ok(KEY, 'predict');
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(next, 800);
            return;
          }
          ctx.afterVoice(() => {
            ctx.say(T.predNext);
            n += 1;
            ctx.afterVoice(one, 500);
          }, 600);
        });
      };
      sh.setDock();
      ctx.say(T.predict);
      ctx.afterVoice(one, 300);
    };

    // ── VARIER: the reverse — the « On sait que » built on the van's side wall ──
    const reverse = (next) => {
      st.fiche = null;
      st.view = 'wall';
      st.marks = [];
      st.who = 'Lucien';
      st.formula = 'Or deux droites perpendiculaires à une même droite sont parallèles. Donc $(UV) \\parallel (XY)$.';
      paint();
      sh.setDock();
      ctx.say(T.reverse);
      let wrong = false;
      st.onMark = (id) => {
        if (st.marks.includes(id) || st.marks.includes('u') + st.marks.includes('x') === 2) return;
        clearVerdict(ctx);
        if (id === 'f') {
          wrong = true;
          ctx.sfx.bad();
          ctx.say(T.revOther, 'bad');
          return;
        }
        st.marks = [...st.marks, id];
        ctx.sfx.tap?.();
        paint();
        if (st.marks.includes('u') && st.marks.includes('x')) {
          ctx.sfx.good();
          if (!wrong) ctx.learn.ok(KEY, 'reverse');
          st.formula = 'On sait que $(UV) \\perp (M)$ et $(XY) \\perp (M)$. Donc $(UV) \\parallel (XY)$.';
          paint();
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 800);
        }
      };
      ctx.afterVoice(() => dock(ctx, sh, T.reverseQ, T.reverseHow), 300);
    };
    tap(
      ctx,
      sc,
      'mark',
      (id) => st.onMark?.(id),
      () => st.view === 'wall',
    );

    // ── VARIER: the trap — three true sentences; Rémi's swapped fiche ──
    const fiche = (title, ids) => ({
      title,
      lines: [`On sait que ${STR[ids[0]].text}.`, `Or ${STR[ids[1]].text}.`, `Donc ${STR[ids[2]].text}.`],
      hot: -1,
    });
    const trap = (next) => {
      st.view = 'street';
      st.fiche = fiche('La fiche de Rémi', ['sait1', 'rot', 'par']);
      st.who = 'Rémi';
      st.formula = '';
      paint();
      sh.setDock();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'ra-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.fiche.hot = 1;
            paint();
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };
    const remi = (next) => {
      st.fiche = {
        title: 'Une autre fiche de Rémi',
        lines: [`On sait que ${STR.perp.text}.`, `Or ${STR.sait1.text}.`, `Donc ${STR.par.text}.`],
        hot: -1,
      };
      paint();
      sh.setDock();
      ctx.say(T.remi);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.remiQ, id: 'ra-remi', list: S.remiList, key: KEY, form: 'decide' }, () => {
            st.fiche = fiche('La fiche réparée', ['sait1', 'perp', 'par']);
            paint();
            ctx.say(T.remiOk, 'good');
            ctx.afterVoice(next, 800);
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
    beats([cale, height, dire, predict, reverse, trap, remi, ecrire]).start();
  },
};
