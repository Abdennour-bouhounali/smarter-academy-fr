/**
 * « LIGNE EXPRESS » — 5. THE DEPOT, the crossroads before the last round (owner, 2026-12-07: « execute the plan » —
 * `docs/reports/ligne-express-lesson-structure-plan.html`, « Le dépôt »; GAME_WORLD.md « The depot »).
 * Until here each stop told him which idea to use; at the brevet nobody does. Three short jobs, no new knowledge:
 *   1. ONE FUNCTION, FOUR FACES — an order shows one face (a table, a sentence, a point); he sets HIS function (the
 *      round end of his line, or the coefficient he types) and his four faces — formula, table, line, sentence — move
 *      together, one state `a`. The order is checked when he asks, on the order's own face.
 *   2. LINEAR OR NOT — six parcels (two sentences, two lines, two tables) he drags onto two shelves; a parcel on its
 *      shelf asks for the SIGN that told him. Since 2026-12-08 (owner: « very weak in term of user interface … make
 *      them more interesting ») the parcels come ONE AT A TIME on a conveyor belt, big enough to read, between the
 *      two racks; the others wait closed at the top of the belt.
 *   3. A TEAMMATE'S COPY — a brevet answer with one wrong line, drawn from the lesson's mistake families (the one he
 *      met most, when he met one): he is the corrector — he finds the line, then writes the right result.
 * A wrong answer is told what is wrong with IT, never the right one. Nothing is clocked.
 */
import { graph, zeroBody } from '../../kit2d/rideArt';
import * as R from '../rules';
import { enterPlace, placeShell, skyOf } from './shell';

// the graph is the fourth face: a card of its own, level with the three others, above the floor's line
const GX = 124;
const GY = 540;
const GW = 340;
const GH = 340;
const XMAX = 10;
const YMAX = 100;
const HX = 8; // the abscissa where the round end of his line stands
const KEY_OF = { additive: 'lineaire', inverse: 'coefficient', undo: 'modeliser' };

export function depotScene(ctx) {
  const { X, tex, say, ask, sfx, on, later, afterVoice, rand, burstAt, learn } = ctx;
  const D = X.depot;
  const MATE = X.rivals.list[1] ?? X.rivals.list[0];
  const gr = graph({
    gx: GX,
    gy: GY,
    w: GW,
    h: GH,
    xMax: XMAX,
    yMax: YMAX,
    xStep: 2,
    yStep: 20,
    xLabel: 'temps (s)',
    yLabel: 'distance (m)',
    id: 'd',
  });
  const art = `
    <rect x="-960" y="0" width="2880" height="600" fill="#eef1fb"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<rect x="${-200 + k * 190}" y="150" width="6" height="450" fill="#e1e6f6"/>`).join('')}
    <rect x="-960" y="600" width="2880" height="168" fill="#dfe4f3"/>
    <rect x="-960" y="600" width="2880" height="8" fill="#cdd4ea"/>
    <g data-lx-depot-graph style="display:none"><rect x="${GX - 62}" y="${GY - GH - 46}" width="${GW + 96}" height="${GH + 104}" rx="22" class="lx-fcard"/><text x="${GX + GW + 18}" y="${GY - GH - 20}" text-anchor="end" class="lx-fcard__title">Ton graphique</text>${Array.from({ length: 10 }, (_, i) => `<line x1="${gr.px(i + 1)}" y1="${GY}" x2="${gr.px(i + 1)}" y2="${GY - GH}" class="lx-fminor"/><line x1="${GX}" y1="${gr.py((i + 1) * 10)}" x2="${GX + GW}" y2="${gr.py((i + 1) * 10)}" class="lx-fminor"/>`).join('')}<g>${gr.svg}</g><g data-lx-order-mark></g><g data-lx-mine></g></g>
    <g transform="translate(64 748)">${zeroBody('', { legs: true })}</g>`;
  const over = '<div class="lx-depot" data-lx-depot></div>';
  const P = placeShell(ctx, { id: 'depot', bg: skyOf(5, 150, '#eef1fb 150px 600px, #dfe4f3 600px'), art, over });
  const { view } = P;
  const box = view.querySelector('[data-lx-depot]');
  const graphG = view.querySelector('[data-lx-depot-graph]');
  const mine = view.querySelector('[data-lx-mine]');
  const mark = view.querySelector('[data-lx-order-mark]');
  const showGraph = (yes) => (graphG.style.display = yes ? '' : 'none');

  let phase = 'faces';
  let job = 0; // 0 faces, 1 sort, 2 copy
  const done = [false, false, false];
  const paintGoals = () =>
    P.goals(
      [
        { text: 'Une fonction, quatre visages', done: done[0] },
        { text: 'Linéaire ou pas ?', done: done[1] },
        { text: `La copie ${R.de(MATE.name)}`, done: done[2] },
      ],
      'Les trois missions du dépôt',
    );

  // ── 1. ONE FUNCTION, FOUR FACES ──
  let a = null; // HIS coefficient: the one state his four faces are drawn from
  let orderK = 0;
  let firstFace = true;
  let linked = false;
  const drawMine = () => {
    const ok = Number.isFinite(a);
    if (!mine.querySelector('[data-lx-handle]')) {
      mine.innerHTML = `<g data-lx-under></g><line data-lx-draft class="lx-race is-me lx-fline"/><g data-lx-fdots></g><circle data-lx-handle r="16" class="lx-handle" tabindex="0" role="slider" aria-label="Le coefficient de ta droite" aria-valuemin="1" aria-valuemax="10"/><text data-lx-draft-label class="lx-mylabel"></text>`;
      const h = mine.querySelector('[data-lx-handle]');
      let drag = false;
      on(h, 'pointerdown', (e) => {
        drag = true;
        h.setPointerCapture?.(e.pointerId);
        sfx.tap();
      });
      on(h, 'pointermove', (e) => {
        if (!drag || phase !== 'faces') return;
        const [, y] = P.toSvg(e);
        const k = Math.max(1, Math.min(10, Math.round((((GY - y) / GH) * YMAX) / HX)));
        if (k === a) return;
        sfx.tick();
        setA(k);
      });
      const stop = () => (drag = false);
      on(h, 'pointerup', stop);
      on(h, 'pointercancel', stop);
      on(h, 'keydown', (e) => {
        if (phase !== 'faces' || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        setA(Math.max(1, Math.min(10, (a ?? 0) + (e.key === 'ArrowUp' ? 1 : -1))));
      });
    }
    const line = mine.querySelector('[data-lx-draft]');
    line.style.display = ok ? '' : 'none';
    line.setAttribute('x1', gr.px(0));
    line.setAttribute('y1', gr.py(0));
    line.setAttribute('x2', gr.px(XMAX));
    line.setAttribute('y2', gr.py(ok ? a * XMAX : 0));
    const h = mine.querySelector('[data-lx-handle]');
    h.setAttribute('cx', gr.px(HX));
    h.setAttribute('cy', gr.py(ok ? a * HX : 0));
    h.setAttribute('aria-valuenow', ok ? a : 0);
    const label = mine.querySelector('[data-lx-draft-label]');
    label.setAttribute('x', gr.px(HX) - 20);
    label.setAttribute('y', gr.py(ok ? a * HX : 0) - 24);
    label.setAttribute('text-anchor', 'end');
    label.textContent = ok ? `(${HX} ; ${R.fr(a * HX)})` : '↕ tire-moi';
    // what the line says, drawn from the same « a »: the table's points on it, one second's step, the reading of its round end
    const sy = Math.min(gr.py(a * 4) + 19, GY - 7);
    mine.querySelector('[data-lx-under]').innerHTML = ok
      ? `<path d="M${gr.px(0)} ${gr.py(a * HX)} H${gr.px(HX)} V${gr.py(0)}" class="lx-gguide"/>
        <path d="M${gr.px(4)} ${gr.py(a * 4)} H${gr.px(5)} V${gr.py(a * 5)}" class="lx-step"/>
        <text x="${gr.px(5) + 9}" y="${sy}" class="lx-glabel is-step">+ 1 s → + ${R.fr(a)} m</text>`
      : '';
    mine.querySelector('[data-lx-fdots]').innerHTML = ok
      ? D.xs
          .map((x) => `<circle cx="${gr.px(x)}" cy="${gr.py(a * x)}" r="7" class="lx-fdot" data-lx-fdot="${x}"/>`)
          .join('')
      : '';
    mine.classList.remove('is-set');
    if (ok) {
      mine.getBoundingClientRect();
      mine.classList.add('is-set');
    }
  };
  const paintFaces = () => {
    const v = (x) => (Number.isFinite(a) ? R.fr(a * x) : '?');
    const A = Number.isFinite(a) ? a : '?';
    box.querySelector('[data-lx-face="formula"]').innerHTML = tex(
      `<small>Ta formule</small><b>$f(x) = ${Number.isFinite(a) ? `${a}x` : '\\,?\\,x'}$</b>`,
    );
    box.querySelector('[data-lx-face="table"]').innerHTML =
      `<small>Ton tableau</small><table><tbody><tr><th>temps (s)</th>${D.xs.map((x) => `<td>${x}</td>`).join('')}</tr><tr><th>distance (m)</th>${D.xs.map((x) => `<td data-lx-cell="${x}">${v(x)}</td>`).join('')}</tr></tbody></table>`;
    box.querySelector('[data-lx-face="phrase"]').innerHTML =
      `<small>Ta phrase</small><p>« Le tapis avance de <b data-lx-phrase-a>${A}</b> mètre${a === 1 ? '' : 's'} chaque seconde. »</p>`;
    drawMine();
  };
  function setA(k) {
    a = k;
    paintFaces();
  }
  const facesJob = () => {
    phase = 'faces';
    job = 0;
    paintGoals();
    showGraph(true);
    box.innerHTML = `<div class="lx-views4">
      <div class="lx-view4 lx-view4--order" data-lx-face="order"></div>
      <div class="lx-view4" data-lx-face="formula"></div>
      <div class="lx-view4" data-lx-face="table"></div>
      <div class="lx-view4" data-lx-face="phrase"></div></div>`;
    if (!linked) {
      // a column of the table and its point on the line light up together
      linked = true;
      const hot = (x, yes) => {
        mine.querySelector(`[data-lx-fdot="${x}"]`)?.classList.toggle('is-hot', yes);
        box.querySelector(`[data-lx-cell="${x}"]`)?.classList.toggle('is-hot', yes);
      };
      for (const [ev, yes] of [
        ['pointerover', true],
        ['pointerout', false],
      ]) {
        on(box, ev, (e) => {
          const x = e.target.closest?.('[data-lx-cell]')?.dataset.lxCell;
          if (x) hot(x, yes);
        });
        on(mine, ev, (e) => {
          const x = e.target.dataset?.lxFdot;
          if (x) hot(x, yes);
        });
      }
    }
    dealOrder();
  };
  function dealOrder() {
    const o = D.faces[orderK];
    a = null;
    firstFace = true;
    box.querySelector('[data-lx-face="order"]').innerHTML = tex(
      `<small>📦 Commande ${orderK + 1} / ${D.faces.length}</small><p>${o.order}</p>`,
    );
    mark.innerHTML =
      o.face === 'point'
        ? `<circle cx="${gr.px(o.x)}" cy="${gr.py(o.a * o.x)}" r="9" style="fill:#e0607e;stroke:#16203d;stroke-width:3"/><text x="${gr.px(o.x) + 14}" y="${gr.py(o.a * o.x) + 5}" class="lx-mylabel">(${o.x} ; ${o.a * o.x})</text>`
        : '';
    paintFaces();
    ask('Une fonction, quatre visages', 'Règle TA fonction : ses quatre visages doivent dire la commande.');
    say(
      orderK === 0
        ? 'Au dépôt, chaque commande montre un seul visage d’une fonction. Tire le bout rond de ta droite, ou tape ton coefficient : tes quatre visages bougent ensemble.'
        : 'Commande suivante : un autre visage. Règle ta fonction.',
    );
    const f = ctx.field('Ton coefficient : $a =$', '', 'depot-a');
    const set = ctx.button('Régler ▶', 'depot-set');
    const go = ctx.button('Valider la commande ✓', 'depot-order-go', 'lx-btn--go');
    P.setDock(f.node, set, go);
    set.onclick = () => {
      const v = f.value();
      if (v === null || !Number.isInteger(v) || v < 1 || v > 10) {
        say('Tape un coefficient entier, de 1 à 10.', 'bad');
        f.focus();
        return;
      }
      sfx.tap();
      setA(v);
    };
    on(f.input, 'keydown', (e) => e.key === 'Enter' && set.click());
    go.onclick = () => {
      if (!Number.isFinite(a)) {
        say('Règle d’abord ta fonction : tire le bout rond de ta droite, ou tape ton coefficient.', 'bad');
        return;
      }
      if (a !== o.a) {
        firstFace = false;
        sfx.bad();
        say(
          o.face === 'table'
            ? `Avec ta fonction, ${o.x} s donnent ${R.fr(a * o.x)} m : ce n’est pas ce que dit la commande.`
            : o.face === 'point'
              ? `Ta droite passe par le point (${o.x} ; ${R.fr(a * o.x)}) : elle manque le point de la commande.`
              : `Ta phrase dit ${a} mètre${a === 1 ? '' : 's'} chaque seconde : relis la commande.`,
          'bad',
        );
        return;
      }
      sfx.great();
      burstAt(box.querySelector('[data-lx-face="order"]'), '✓');
      if (firstFace) learn.ok(o.key, 'read');
      ctx.gain(2);
      orderK += 1;
      P.setDock();
      if (orderK < D.faces.length) {
        say('Commande prête : formule, tableau, droite et phrase disent la même chose.', 'good');
        afterVoice(dealOrder, 1200);
      } else {
        done[0] = true;
        say('Trois commandes prêtes. Une même fonction : quatre façons de la dire.', 'good');
        afterVoice(sortJob, 1400);
      }
    };
  }

  // ── 2. LINEAR OR NOT: six parcels, two shelves, the sign ──
  let left = 0;
  const miniGraph = ({ a: k, b }) => {
    const px = (x) => 14 + x * 13;
    const py = (y) => 76 - y * 5.2;
    return `<svg viewBox="0 0 110 86" class="lx-crate__graph" aria-hidden="true"><path d="M14 6 V76 H104" fill="none" stroke="#16203d" stroke-width="2"/>
      <line x1="${px(0)}" y1="${py(b)}" x2="${px(6.5)}" y2="${py(k * 6.5 + b)}" stroke="#3b6cf6" stroke-width="3.5" stroke-linecap="round"/><text x="3" y="85" font-size="12" font-weight="800" fill="#5c6689">0</text></svg>`;
  };
  const miniTable = (rows) =>
    `<table class="lx-crate__table"><tbody><tr><th>$x$</th>${rows.map(([x]) => `<td>${x}</td>`).join('')}</tr><tr><th>$f(x)$</th>${rows.map(([, y]) => `<td>${y}</td>`).join('')}</tr></tbody></table>`;
  function sortJob() {
    phase = 'sort';
    job = 1;
    paintGoals();
    showGraph(false);
    const list = ctx.shuffle(D.sort);
    left = list.length;
    box.innerHTML = `<div class="lx-sort">
      <div class="lx-shelf lx-shelf--yes" data-lx-shelf="yes"><h3>Étagère « linéaire »</h3><div data-lx-shelf-box></div></div>
      <div class="lx-sort__belt" data-lx-belt>${list
        .map(
          (p) =>
            `<button class="lx-crate" data-lx-crate="${p.id}"><small>📦 ${p.label}</small>${p.graph ? miniGraph(p.graph) : p.table ? tex(miniTable(p.table)) : ''}</button>`,
        )
        .join('')}</div>
      <div class="lx-shelf lx-shelf--no" data-lx-shelf="no"><h3>Étagère « pas linéaire »</h3><div data-lx-shelf-box></div></div>
      </div>`;
    // one parcel at a time: the first not yet on a shelf is open on the belt, the others wait closed
    const crates = [...box.querySelectorAll('[data-lx-crate]')];
    const nextCrate = () => {
      const cur = crates.find((n) => !n.classList.contains('is-shelved'));
      crates.forEach((n) => {
        n.classList.toggle('is-current', n === cur);
        n.classList.toggle('is-waiting', n !== cur && !n.classList.contains('is-shelved'));
      });
      if (cur) sfx.whoosh();
    };
    nextCrate();
    ask('Linéaire ou pas ?', 'Glisse chaque colis sur son étagère.');
    say(
      'Six colis à ranger. Glisse chacun sur son étagère : fonction linéaire, ou pas. Puis dis-moi le signe qui te l’a montré.',
    );
    P.setDock();
    let picked = null;
    let waiting = false; // a parcel is on its shelf and waits for its sign
    const shelves = [...box.querySelectorAll('[data-lx-shelf]')];
    const drop = (node, shelf) => {
      const p = D.sort.find((q) => q.id === node.dataset.lxCrate);
      node.style.translate = '';
      node.classList.remove('is-picked', 'is-dragging');
      picked = null;
      if (!shelf || waiting) return;
      if ((shelf.dataset.lxShelf === 'yes') !== p.linear) {
        node.dataset.missed = '1';
        sfx.bad();
        ctx.shake(node);
        say(p.linear ? D.hintNot : D.hintLinear, 'bad');
        return;
      }
      sfx.good();
      waiting = true;
      shelf.querySelector('[data-lx-shelf-box]').appendChild(node);
      node.classList.remove('is-current');
      node.classList.add('is-shelved');
      node.disabled = true;
      ask('Quel signe te l’a montré ?', p.linear ? 'Ce colis est linéaire.' : 'Ce colis n’est pas linéaire.');
      P.setDock(
        P.reasons(p.signs, `sign-${p.id}`, (firstTry) => {
          if (firstTry && !node.dataset.missed)
            learn.ok(p.graph ? 'droite' : p.table ? 'coefficient' : p.linear ? 'lineaire' : 'modeliser', 'decide');
          node.classList.add('is-signed');
          waiting = false;
          left -= 1;
          P.setDock();
          nextCrate();
          if (left) {
            ask('Linéaire ou pas ?', `Encore ${left} colis à ranger.`);
            return;
          }
          done[1] = true;
          ctx.gain(3);
          say('Six colis rangés. Deux signes à retenir : zéro donne zéro, et le quotient ne change pas.', 'good');
          afterVoice(copyJob, 1400);
        }),
      );
    };
    box.querySelectorAll('[data-lx-crate]').forEach((node) => {
      let start = null;
      on(node, 'pointerdown', (e) => {
        if (node.disabled || waiting || !node.classList.contains('is-current')) return;
        start = { x: e.clientX, y: e.clientY, moved: false };
        node.setPointerCapture?.(e.pointerId);
      });
      on(node, 'pointermove', (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) < 6) return;
        start.moved = true;
        node.classList.add('is-dragging');
        // the scene may be scaled: the parcel follows the pointer in the scene's own units
        const s = P.scene.getBoundingClientRect().width / 960;
        node.style.translate = `${dx / s}px ${dy / s}px`;
      });
      on(node, 'pointerup', (e) => {
        if (!start) return;
        const moved = start.moved;
        start = null;
        if (!moved) return; // a plain click: the choice below
        const hit = shelves.find((sh) => {
          const r = sh.getBoundingClientRect();
          return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        });
        drop(node, hit);
      });
      on(node, 'pointercancel', () => {
        start = null;
        drop(node, null);
      });
      // without dragging: a click picks the parcel, a click on a shelf puts it there
      on(node, 'click', () => {
        if (node.disabled || waiting || node.classList.contains('is-dragging')) return;
        if (!node.classList.contains('is-current')) return;
        sfx.tap();
        const now = picked === node ? null : node;
        box.querySelectorAll('[data-lx-crate]').forEach((q) => q.classList.toggle('is-picked', q === now));
        picked = now;
      });
    });
    shelves.forEach((sh) => on(sh, 'click', () => picked && drop(picked, sh)));
  }

  // ── 3. A TEAMMATE'S COPY TO CORRECT ──
  let copy = null;
  function copyJob() {
    phase = 'copy';
    job = 2;
    paintGoals();
    showGraph(false);
    // the family he met most this evening, when a copy carries it; else one at random
    const met = D.copies.map((c) => [c, ctx.S.learn.families[c.family]?.met ?? 0]).sort((p, q) => q[1] - p[1]);
    copy = met[0][1] > 0 ? met[0][0] : R.pick(D.copies, rand);
    let firstTry = true;
    box.innerHTML = `<div class="lx-paper" data-lx-paper>
      <div class="lx-paper__tag">📝 La copie ${R.de(MATE.name)}</div>
      <p class="lx-paper__ask">${tex(copy.ask)}</p>
      <div class="lx-paper__lines">${copy.lines
        .map(
          (l, i) =>
            `<button class="lx-paper__line" data-lx-paper-line="${i}"><i>${i + 1}</i><span>${tex(l)}</span></button>`,
        )
        .join('')}</div></div>`;
    ask(`La copie ${R.de(MATE.name)}`, 'Une ligne est fausse : clique dessus.');
    say(
      `${MATE.name} a rédigé cette réponse, et une ligne est fausse. Tu es le correcteur : clique sur la ligne fausse.`,
    );
    P.setDock();
    box.querySelectorAll('[data-lx-paper-line]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.lxPaperLine);
        if (i !== copy.wrong) {
          // a line after the wrong one only repeats its result: the mistake is born higher
          firstTry = false;
          sfx.bad();
          b.classList.add('is-fine');
          b.disabled = true;
          say(i > copy.wrong ? 'Cette ligne recopie un résultat : l’erreur est née plus haut.' : D.lineRight, 'bad');
          return;
        }
        sfx.good();
        box.querySelectorAll('[data-lx-paper-line]').forEach((q) => (q.disabled = true));
        b.classList.add('is-found');
        say(copy.said, 'good');
        const f = ctx.field(`Ligne ${i + 1} corrigée : ${copy.fix.label}`, copy.fix.unit, 'depot-fix');
        const go = ctx.button('Corriger ✓', 'depot-fix-go', 'lx-btn--go');
        P.setDock(f.node, go);
        f.focus();
        on(f.input, 'keydown', (e) => e.key === 'Enter' && go.click());
        go.onclick = () => {
          const v = f.value();
          if (v === null) {
            say('Tape le résultat corrigé : un nombre.', 'bad');
            f.focus();
            return;
          }
          if (v !== copy.fix.answer) {
            firstTry = false;
            sfx.bad();
            say(`${R.fr(v)} ne respecte pas encore la fonction : refais le calcul de cette ligne.`, 'bad');
            learn.miss(copy.family, { a: 4, x: 15 });
            f.clear();
            f.focus();
            return;
          }
          f.lock(true);
          go.disabled = true;
          sfx.great();
          b.classList.remove('is-found');
          b.classList.add('is-fixed');
          b.querySelector('span').innerHTML = tex(`${copy.fix.label} ${R.fr(copy.fix.answer)}`);
          burstAt(b, '✓');
          if (firstTry) learn.ok(KEY_OF[copy.family] ?? 'lineaire', 'explain');
          done[2] = true;
          paintGoals();
          ctx.gain(3);
          ctx.badge('correcteur');
          say(
            `Copie corrigée : ${MATE.name} te remercie. Le dépôt est en ordre : place à la dernière tournée.`,
            'good',
          );
          const next = ctx.button('La dernière tournée ▶', 'depot-done', 'lx-btn--go');
          P.setDock(next);
          next.onclick = () => ctx.advance('depot');
        };
      };
    });
  }

  return {
    id: 'depot',
    // a test's handle (`e2e/ligne-express.mjs`)
    station: () => ({
      phase,
      job,
      a,
      order: D.faces[Math.min(orderK, D.faces.length - 1)],
      orderK,
      left,
      copy: copy && { wrong: copy.wrong, answer: copy.fix.answer, family: copy.family },
      handleAt: (k) => {
        const r = P.svg.getBoundingClientRect();
        return [r.left + (gr.px(HX) / 960) * r.width, r.top + (gr.py(k * HX) / 768) * r.height];
      },
    }),
    enter() {
      enterPlace(ctx, 'depot', view);
      later(facesJob, 0);
    },
  };
}
