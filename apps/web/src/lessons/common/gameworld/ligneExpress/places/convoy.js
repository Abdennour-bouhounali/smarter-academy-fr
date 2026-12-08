/**
 * « LIGNE EXPRESS » — 3. THE CONVOY (🗝 coefficient; GAME_WORLD.md « Ligne Express »).
 * A RELAY between teammates (owner, 2026-12-07, decision 8: teammates, not rivals; the race mechanic stays): a courier
 * of the team passes her checkpoint at (t s ; d m), always at the same speed, and hands him a parcel on the way — he
 * sets his cruise control `a` (m/s) to ride side by side with her.
 * FIVE BEATS (the plan of 2026-12-07):
 *   1. VIVRE — the first teammate is free play (owner, 2026-12-06): he drags the round end of his own line on the graph
 *      (or types `a`), sees his line against her point, and rides as often as he likes.
 *   2. DIRE — how he found his speed: three writings on HER point, a wrong one refused with what it would have done.
 *   3. PRÉVOIR — the test: `a` typed, no line to drag, the first typed try counts; then « pourquoi ? »: what the
 *      coefficient MEANS (the distance of one second).
 *   4. VARIER — the point of abscissa 1 on her line (its ordinate IS the coefficient); the TRAP: a teammate with two
 *      checkpoints whose quotients differ — he drags his line through one, then the other, never both; a TEAMMATE'S
 *      MISTAKE: a quotient written upside down, that he names then corrects.
 *   5. ÉCRIRE — the brevet copy, the window.
 * THE LAYOUT (owner, 2026-12-08: « very weak in term of user interface … make them more interesting »): the teammate's
 * card stands BESIDE the graph, never over it; under it a live strip runs the relay — the stopwatch, her metres, his
 * metres, the gap that grows with time; she carries the parcel over her head and hands it over when they ride side by
 * side.
 * THE ROAD IS THE GRAPH'S AXIS OF DISTANCES, as at the GPS (owner, 2026-12-08: « fix your thinking »): it stands at
 * the left of the graph on the same scale, drawn in perspective, the two riders seen from behind; a rider at d metres
 * is at the height of d on the graph, and her checkpoint's flag is joined to her point by a horizontal line.
 */
import { graph, riderBack, zeroBikeBack } from '../../kit2d/rideArt';
import * as R from '../rules';
import { enterPlace, placeShell } from './shell';

const GX = 262;
const GY = 704;
const GW = 400;
const GH = 470;
const XMAX = 70;
const YMAX = 700;
const HX = 56; // the seconds where the round end of his line stands
// the road: at the left of the graph, on the scale of its axis of distances, drawn as going away from us
const RC = 100;
const HW = (y) => 30 + ((y - 150) / 618) * 34;
const SCALE = (y) => 0.22 + (0.4 * HW(y)) / 64;

export function convoyScene(ctx) {
  const { X, say, ask, sfx, on, later, rand, burstAt, evidence, windowOf, afterVoice, learn } = ctx;
  const C = X.rivals;
  const gr = graph({
    gx: GX,
    gy: GY,
    w: GW,
    h: GH,
    xMax: XMAX,
    yMax: YMAX,
    xStep: 10,
    yStep: 100,
    xLabel: 'temps (s)',
    yLabel: 'distance (m)',
    id: 'c',
  });
  const RY = (m) => gr.py(Math.max(0, Math.min(YMAX, m)));
  let dashes = '';
  for (let y = 768; y > 152; ) {
    const k = HW(y) / 64;
    dashes += `<rect x="${(RC - 3 * k).toFixed(1)}" y="${(y - 34 * k).toFixed(1)}" width="${(6 * k).toFixed(1)}" height="${(34 * k).toFixed(1)}" rx="2" fill="#fff"/>`;
    y -= 62 * k;
  }
  const marks = Array.from({ length: 8 }, (_, k) => k * 100)
    .map((m) => `<path d="M${RC - HW(RY(m))} ${RY(m)} H${RC + HW(RY(m))}" stroke="#fff" stroke-width="2"/>`)
    .join('');
  const art = `
    <defs><linearGradient id="lxRoadFadeC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f1fa" stop-opacity=".95"/><stop offset="1" stop-color="#f1f1fa" stop-opacity="0"/></linearGradient></defs>
    <rect x="16" y="150" width="${RC * 2 - 32}" height="618" fill="#e6f0e6"/>
    <path d="M${RC - HW(150)} 150 H${RC + HW(150)} L${RC + HW(768)} 768 H${RC - HW(768)} Z" fill="#d6dbea"/>
    ${dashes}
    ${marks}
    <path d="M${RC - HW(RY(0))} ${RY(0)} H${RC + HW(RY(0))}" stroke="#16203d" stroke-width="4" stroke-dasharray="8 6"/>
    <rect x="16" y="150" width="${RC * 2 - 32}" height="150" fill="url(#lxRoadFadeC)"/>
    <g data-lx-track></g>
    <g>${gr.svg}</g>
    <g data-lx-lines></g>
    <g data-lx-mine></g>
    <g data-lx-rv></g>
    <g data-lx-me>${zeroBikeBack(ctx.S.look)}</g>`;
  const over = `<div class="lx-board lx-panel" data-lx-board></div>
    <div class="lx-live" data-lx-live>
      <div class="lx-live__t">⏱ <b data-lx-live-t>0</b> s</div>
      <div class="lx-live__row" data-lx-live-her><span data-lx-live-name></span><b data-lx-live-r>0 m</b></div>
      <div class="lx-live__row is-me"><span>Toi</span><b data-lx-live-m>0 m</b></div>
      <div class="lx-live__gap" data-lx-live-gap>au départ</div>
    </div>`;
  const P = placeShell(ctx, {
    id: 'convoi',
    bg: '#f1f1fa',
    art,
    over,
  });
  const { view } = P;
  const track = view.querySelector('[data-lx-track]');
  const lines = view.querySelector('[data-lx-lines]');
  const mine = view.querySelector('[data-lx-mine]');
  const rvG = view.querySelector('[data-lx-rv]');
  const meG = view.querySelector('[data-lx-me]');
  const board = view.querySelector('[data-lx-board]');
  const live = view.querySelector('[data-lx-live]');
  const liveSet = (s, mR, mMe) => {
    live.querySelector('[data-lx-live-t]').textContent = String(Math.floor(s));
    live.querySelector('[data-lx-live-r]').textContent = `${R.fr(Math.round(mR))} m`;
    live.querySelector('[data-lx-live-m]').textContent = `${R.fr(Math.round(mMe))} m`;
    const gap = Math.round(mMe - mR);
    const g = live.querySelector('[data-lx-live-gap]');
    g.textContent =
      s === 0 ? 'au départ' : gap === 0 ? 'côte à côte' : `${R.fr(Math.abs(gap))} m ${gap > 0 ? 'devant' : 'derrière'}`;
    g.classList.toggle('is-side', s > 0 && gap === 0);
  };

  let phase = 'relay';
  let turn = 0; // 0: the practice teammate; 1, 2…: the test
  let wins = 0;
  let first = true;
  let race = null;
  let field = null;
  let lineOn = false; // his own line can be dragged (the practice relay, the trap)
  let mineA = null; // the slope of his dragged line
  let onLine = () => {}; // what a new slope does
  let onDrop = () => {}; // what the line does where he lets it go
  let hits = [false, false]; // the trap: his line passed through her first / second point
  let mate = null; // { t, d, a } of the teammate's wrong calculation
  const MATE = C.list[1] ?? C.list[0];
  const deal = () => {
    const r = C.list[turn % C.list.length];
    const [t, a] = R.pick(r.pairs, rand);
    return { ...r, t, a, d: t * a };
  };
  let rv = deal();
  const nums = () => ({ a: rv.a, x: rv.t });
  /** Her in the left-hand lane, him in the right-hand one, each at the height of the metres ridden. */
  const place = (mR, mMe) => {
    const at = (m, side) => {
      const y = RY(m);
      return `translate(${(RC + side * HW(y) * 0.45).toFixed(1)} ${y.toFixed(1)}) scale(${SCALE(y).toFixed(3)})`;
    };
    rvG.setAttribute('transform', at(mR, -1));
    meG.setAttribute('transform', at(mMe, 1));
  };
  const goals = () =>
    P.goals(
      [
        { text: `Entraînement : un relais avec ${C.list[0].name}`, done: turn > 0 },
        { text: 'Le test : un relais au régulateur', done: wins >= 1 },
      ],
      'Le convoi',
    );
  const pin = (t, d, tint, label) =>
    `<circle cx="${gr.px(t)}" cy="${gr.py(d)}" r="10" class="lx-pin" style="fill:${tint}"/><text x="${gr.px(t)}" y="${gr.py(d) - 18}" class="lx-pin-label" text-anchor="middle">${label} (${t} ; ${d})</text>`;

  /** His line on the graph, of slope `a` (while `lineOn`): from the origin, its round end at HX s. */
  const drawMine = (a) => {
    if (!lineOn || race) {
      mine.innerHTML = '';
      return;
    }
    if (!mine.querySelector('[data-lx-handle]')) {
      mine.innerHTML = `<line data-lx-draft class="lx-race is-me is-draft"/>
        <circle data-lx-handle r="16" class="lx-handle"/><text data-lx-draft-label class="lx-mylabel"></text>`;
      const h = mine.querySelector('[data-lx-handle]');
      let drag = false;
      on(h, 'pointerdown', (e) => {
        drag = true;
        h.setPointerCapture?.(e.pointerId);
        sfx.tap();
      });
      on(h, 'pointermove', (e) => {
        if (!drag) return;
        const [, y] = P.toSvg(e);
        const k = Math.max(1, Math.min(12, Math.round((((GY - y) / GH) * YMAX) / HX)));
        if (k === mineA) return;
        sfx.tick();
        drawMine(k);
        onLine(k);
      });
      const stop = () => {
        if (drag) onDrop(mineA);
        drag = false;
      };
      on(h, 'pointerup', stop);
      on(h, 'pointercancel', stop);
    }
    const ok = Number.isFinite(a) && a > 0;
    mineA = ok ? a : null;
    const xEnd = ok ? Math.min(XMAX, YMAX / a) : XMAX;
    const hy = ok ? Math.min(YMAX, a * HX) : 0;
    const line = mine.querySelector('[data-lx-draft]');
    line.style.display = ok ? '' : 'none';
    line.setAttribute('x1', gr.px(0));
    line.setAttribute('y1', gr.py(0));
    line.setAttribute('x2', gr.px(xEnd));
    line.setAttribute('y2', gr.py(Math.min(YMAX, ok ? a * xEnd : 0)));
    const h = mine.querySelector('[data-lx-handle]');
    h.setAttribute('cx', gr.px(HX));
    h.setAttribute('cy', gr.py(hy));
    const label = mine.querySelector('[data-lx-draft-label]');
    label.setAttribute('x', gr.px(HX) + 22);
    label.setAttribute('y', gr.py(hy) + 6);
    label.textContent = ok ? `a = ${R.fr(a)}` : '↕ tire-moi';
  };

  // ── 1. VIVRE (turn 0) and 3. PRÉVOIR (turn 1…): a relay ──
  const setup = () => {
    phase = 'relay';
    goals();
    ctx.fresh();
    // her checkpoint: a flag on the road at d metres, joined to her point on the graph by a horizontal line
    lines.innerHTML = `<line x1="${RC + HW(RY(rv.d))}" y1="${RY(rv.d)}" x2="${gr.px(rv.t)}" y2="${RY(rv.d)}" class="lx-guide"/>${pin(rv.t, rv.d, rv.tint, rv.name)}`;
    rvG.innerHTML = `${riderBack(rv.tint)}<text data-lx-parcel x="38" y="-66" text-anchor="middle" font-size="40">📦</text>`;
    meG.querySelector('[data-lx-got]')?.remove();
    track.querySelector('[data-lx-flag]')?.remove();
    track.insertAdjacentHTML(
      'beforeend',
      `<g data-lx-flag transform="translate(${RC + HW(RY(rv.d)) + 3} ${RY(rv.d)})"><rect x="-2" y="-40" width="4" height="40" fill="#16203d"/><path d="M2 -40 h28 l-7 9 l7 9 h-28 z" fill="${rv.tint}"/></g>`,
    );
    place(0, 0);
    live.hidden = false;
    live.querySelector('[data-lx-live-name]').textContent = rv.name;
    live.querySelector('[data-lx-live-her]').style.setProperty('--tint', rv.tint);
    liveSet(0, 0, 0);
    board.innerHTML = `<div class="lx-board__who" style="--tint:${rv.tint}">${rv.name} <small>en ${rv.ride}</small></div>
      <div class="lx-board__cp">🚩 Point de passage · 📦 relais</div>
      <div class="lx-board__nums"><b>${rv.t} s</b><span>→</span><b>${rv.d} m</b></div>
      <div class="lx-board__note">${turn === 0 ? 'Entraînement : tire le bout rond de ta droite, ou tape ta vitesse.' : 'Le test : ta vitesse au clavier.'}</div>`;
    ask(
      `Relais : roule exactement à la vitesse de ${rv.name}`,
      'Ton régulateur : ta distance sera $d(x) = a \\times x$.',
    );
    say(
      turn === 0
        ? `${rv.name}, de notre équipe, va te passer un colis en roulant. Règle ton régulateur sur SA vitesse : tire le bout rond de ta droite, regarde s’il passe par son point, essaie autant de fois que tu veux.`
        : `Relais avec ${rv.name}. Cette fois, pas de droite à tirer : calcule ta vitesse, tape-la, pars.`,
    );
    field = ctx.field('Mon régulateur : $a =$', 'm/s', 'convoi');
    const go = ctx.button('Partir ▶', 'convoi-go', 'lx-btn--go');
    P.setDock(field.node, go);
    lineOn = turn === 0;
    onLine = (k) => {
      field.input.value = String(k);
      field.node.classList.add('has-value');
    };
    if (turn === 0) on(field.input, 'input', () => drawMine(R.typed(field.input.value)));
    drawMine(null);
    field.focus();
    go.onclick = () => {
      const a = field.value();
      const v = R.convoyVerdict(rv.name, rv.t, rv.d, a);
      if (a === null) {
        say(v.msg, 'bad');
        field.focus();
        return;
      }
      const was = turn > 0 && first;
      if (turn > 0) {
        evidence('convoi', first, C.key, rv.a, a);
        first = false;
      }
      field.lock(true);
      go.disabled = true;
      sfx.whoosh();
      race = { s: 0, a, v, was };
      view.classList.add('is-riding');
      mine.innerHTML = '';
      lines.insertAdjacentHTML(
        'beforeend',
        `<line data-lx-line="rv" x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(0)}" y2="${gr.py(0)}" class="lx-race" style="stroke:${rv.tint}"/><line data-lx-line="me" x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(0)}" y2="${gr.py(0)}" class="lx-race is-me"/>`,
      );
    };
  };
  const endRace = () => {
    const { v, a, was } = race;
    race = null;
    view.classList.remove('is-riding');
    if (v.ok) {
      sfx.great();
      burstAt(rvG, 'RELAIS ! 📦🤝');
      // the parcel changes hands: off her head, onto his bike
      rvG.querySelector('[data-lx-parcel]')?.remove();
      meG.insertAdjacentHTML(
        'beforeend',
        '<text data-lx-got class="lx-got" x="52" y="-96" text-anchor="middle" font-size="42">📦</text>',
      );
      if (turn === 0) {
        say(
          `Côte à côte : ${rv.name} te passe le colis. Vos deux droites n’en font qu’une. Comment as-tu trouvé ta vitesse ?`,
          'good',
        );
        rulePhase();
        return;
      }
      wins += 1;
      goals();
      if (was) learn.ok(C.key, 'predict');
      say(
        `Côte à côte : ${rv.name} te passe le colis. Ta vitesse était la bonne. Mais que veut dire ce nombre ?`,
        'good',
      );
      becausePhase();
    } else {
      sfx.bad();
      say(v.msg, 'bad');
      if (turn > 0) learn.miss(R.familyOf('coefficient', { x: rv.t, y: rv.d }, a), nums());
      const again = ctx.button(turn === 0 ? 'Réessayer ▶' : 'Nouvel essai ▶', 'convoi-again');
      P.setDock(again);
      again.onclick = () => {
        if (turn > 0) {
          turn += 1;
          rv = deal();
        }
        setup();
      };
    }
  };

  // ── 2. DIRE: how he found his speed ──
  const rulePhase = () => {
    phase = 'rule';
    ask(`${rv.name} : ${rv.t} s → ${rv.d} m`, 'Comment trouve-t-on la vitesse $a$ ?');
    P.setDock(
      P.reasons(
        C.rule(rv.name, rv.t, rv.d),
        'rule',
        (firstTry) => {
          if (firstTry) learn.ok(C.key, 'choose');
          say(
            'Oui : le coefficient, c’est la distance divisée par le temps. Maintenant le test, sans droite à tirer.',
            'good',
          );
          afterVoice(() => {
            turn = 1;
            rv = deal();
            setup();
          }, 1400);
        },
        nums,
      ),
    );
  };
  /** « Parce que »: what the coefficient means. */
  const becausePhase = () => {
    phase = 'because';
    P.goals(null);
    ask(`$a = ${rv.a}$ : que veut dire ce nombre ?`, 'Choisis ce que dit ton régulateur.');
    P.setDock(
      P.reasons(
        C.because(rv.name, rv.t, rv.d, rv.a),
        'because',
        (firstTry) => {
          if (firstTry) {
            learn.ok(C.key, 'explain');
            ctx.badge('parceque');
            ctx.gain(1);
          }
          say('Oui : le coefficient, c’est ce que la fonction donne pour 1.', 'good');
          afterVoice(unitPhase, 1400);
        },
        nums,
      ),
    );
  };

  // ── 4. VARIER: the point of abscissa 1, the trap, a teammate's mistake ──
  /** Her whole line, and its point of abscissa 1: its ordinate IS the coefficient. */
  const unitPhase = () => {
    phase = 'unit';
    live.hidden = true;
    ctx.fresh();
    const xEnd = Math.min(XMAX, YMAX / rv.a);
    lines.innerHTML = `<line x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(xEnd)}" y2="${gr.py(rv.a * xEnd)}" class="lx-race" style="stroke:${rv.tint}"/>${pin(rv.t, rv.d, rv.tint, rv.name)}
      <g data-lx-unit><line x1="${gr.px(1)}" y1="${GY}" x2="${gr.px(1)}" y2="${GY - GH}" class="lx-guide"/><path d="M${gr.px(1)} ${gr.py(rv.a)} L ${gr.px(14)} ${gr.py(330)}" class="lx-guide"/>
      <circle cx="${gr.px(14)}" cy="${gr.py(380)}" r="46" class="lx-loupe"/><text x="${gr.px(14)}" y="${gr.py(380) - 6}" text-anchor="middle" class="lx-mylabel">x = 1</text><text x="${gr.px(14)}" y="${gr.py(380) + 18}" text-anchor="middle" class="lx-mylabel" data-lx-unit-label>(1 ; ?)</text></g>`;
    board.innerHTML = ctx.tex(`<div class="lx-board__who" style="--tint:${rv.tint}">${rv.name}</div>
      <div class="lx-board__cp">Sa droite</div><div class="lx-board__nums"><b>$d(x) = ${rv.a}x$</b></div>
      <div class="lx-board__note">La loupe montre son point d’abscisse 1.</div>`);
    ask(`$d(x) = ${rv.a}x$`, `La droite ${R.de(rv.name)} : son point d’abscisse 1.`);
    say(`Voici toute la droite ${R.de(rv.name)}. Quelle est l’ordonnée de son point d’abscisse 1 ?`);
    const f = ctx.field('Point d’abscisse 1 : ordonnée', 'm', 'convoi-unit');
    const go = ctx.button('Placer le point ▶', 'convoi-unit-go', 'lx-btn--go');
    P.setDock(f.node, go);
    f.focus();
    let firstUnit = true;
    go.onclick = () => {
      const y = f.value();
      if (y === null) {
        say('Tape l’ordonnée du point : un nombre de mètres.', 'bad');
        f.focus();
        return;
      }
      view.querySelector('[data-lx-unit-label]').textContent = `(1 ; ${R.fr(y)})`;
      if (y !== rv.a) {
        firstUnit = false;
        sfx.bad();
        say(`En 1 seconde, ${rv.name} ne parcourt pas ${R.fr(y)} m : relis ce que veut dire son coefficient.`, 'bad');
        learn.miss(R.familyOf('image', { a: rv.a, x: 1 }, y), nums());
        f.clear();
        f.focus();
        return;
      }
      f.lock(true);
      go.disabled = true;
      sfx.great();
      burstAt(view.querySelector('[data-lx-unit-label]'), '✓');
      if (firstUnit) learn.ok(C.key, 'read');
      say(
        `Oui : le point $(1\\,;${rv.a})$. L’image de 1, c’est le coefficient : on le lit sur la droite à l’abscisse 1.`,
        'good',
      );
      const next = ctx.button('Un relais bizarre ▶', 'convoi-trap', 'lx-btn--go');
      P.setDock(next);
      next.onclick = () => {
        sfx.tap();
        trapPhase();
      };
    };
  };
  /** The trap: two checkpoints whose quotients differ — his line takes one, then the other, never both. */
  const trapPhase = () => {
    phase = 'trap';
    const who = C.list.find((r) => r.name !== rv.name && r !== MATE) ?? C.list[0];
    const [p1, p2] = C.trap;
    hits = [false, false];
    live.hidden = true;
    meG.querySelector('[data-lx-got]')?.remove();
    lines.innerHTML = pin(p1[0], p1[1], who.tint, '1') + pin(p2[0], p2[1], who.tint, '2');
    rvG.innerHTML = riderBack(who.tint);
    track.querySelector('[data-lx-flag]')?.remove();
    place(0, 0);
    board.innerHTML = `<div class="lx-board__who" style="--tint:${who.tint}">${who.name} <small>en ${who.ride}</small></div>
      <div class="lx-board__cp">🚩 Deux points de passage</div>
      <div class="lx-board__nums"><b>${p1[0]} s</b><span>→</span><b>${p1[1]} m</b></div>
      <div class="lx-board__nums"><b>${p2[0]} s</b><span>→</span><b>${p2[1]} m</b></div>`;
    const paint = () =>
      P.goals(
        [
          { text: 'Ta droite par son point 1', done: hits[0] },
          { text: 'Ta droite par son point 2', done: hits[1] },
        ],
        'Un relais bizarre',
      );
    paint();
    ask(`${who.name} : deux points de passage`, 'Tire ta droite : par le premier, puis par le second.');
    say(
      `${who.name} a noté deux points de passage. Tire le bout rond de ta droite : fais-la passer par le premier, puis par le second.`,
    );
    P.setDock();
    lineOn = true;
    // a point counts where he LETS the line go: passing over it on the way up is not an answer
    onLine = () => {};
    onDrop = (k) => {
      const was = hits.join();
      if (k * p1[0] === p1[1]) hits[0] = true;
      if (k * p2[0] === p2[1]) hits[1] = true;
      if (hits.join() !== was) {
        sfx.good();
        paint();
      }
      if (hits[0] && hits[1] && phase === 'trap') {
        phase = 'decide';
        later(() => trapAsk(who), 700);
      }
    };
    drawMine(null);
  };
  const trapAsk = (who) => {
    const [p1, p2] = C.trap;
    onDrop = () => {};
    lineOn = false;
    drawMine(null);
    P.goals(null);
    // the two lines he found, side by side: one per point
    lines.insertAdjacentHTML(
      'beforeend',
      [p1, p2]
        .map(([t, d]) => {
          const a = d / t;
          const xEnd = Math.min(XMAX, YMAX / a);
          return `<line x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(xEnd)}" y2="${gr.py(a * xEnd)}" class="lx-race is-draft" style="stroke:${who.tint}"/>`;
        })
        .join(''),
    );
    ask(`Le trajet ${R.de(who.name)} : linéaire ou pas ?`, 'Une seule droite par l’origine pour ses deux points ?');
    say(
      `Deux points, deux droites différentes. Alors : la distance ${R.de(who.name)} est-elle une fonction linéaire du temps ?`,
    );
    P.setDock(
      P.reasons(
        C.trapChoices(C.trap),
        'trap',
        (firstTry) => {
          if (firstTry) {
            learn.ok(C.key, 'decide');
            ctx.badge('piege');
            ctx.gain(1);
          }
          say('Exact : pas de quotient constant, pas de coefficient. Sa vitesse a changé en route.', 'good');
          afterVoice(matePhase, 1400);
        },
        nums,
      ),
    );
  };
  /** A teammate's calculation, the quotient upside down: he names the mistake, then types the right coefficient. */
  const matePhase = () => {
    phase = 'mate';
    const [t, a] = R.pick(MATE.pairs, rand);
    mate = { t, a, d: t * a };
    lines.innerHTML = pin(mate.t, mate.d, MATE.tint, MATE.name);
    rvG.innerHTML = riderBack(MATE.tint);
    place(0, 0);
    const calc = (fixed) =>
      (board.innerHTML =
        ctx.tex(`<div class="lx-board__who" style="--tint:${MATE.tint}">${MATE.name} <small>son calcul</small></div>
      <div class="lx-board__cp">🚩 ${mate.t} s → ${mate.d} m</div>
      <div class="lx-board__nums ${fixed ? 'is-fixed' : 'is-hand'}" data-lx-mate-calc><b>${fixed ? `$a = ${mate.d} \\div ${mate.t} = ${mate.a}$ ✓` : `$a = ${mate.t} \\div ${mate.d}$`}</b></div>
      <div class="lx-board__note">${fixed ? 'Corrigé.' : 'Écrit à la main… avec une erreur.'}</div>`));
    calc(false);
    ask(`Le calcul ${R.de(MATE.name)}`, `Son point de passage : ${mate.t} s → ${mate.d} m.`);
    say(`${MATE.name} a calculé son coefficient à la main, et il s’est trompé. Qu’a-t-il fait ?`);
    P.setDock(
      P.reasons(
        C.mate(mate.t),
        'mate',
        () => {
          phase = 'fix';
          say('Oui : il a divisé à l’envers. Écris le bon coefficient.', 'good');
          const f = ctx.field('Le bon coefficient : $a =$', 'm/s', 'convoi-fix');
          const go = ctx.button('Corriger ✓', 'convoi-fix-go', 'lx-btn--go');
          P.setDock(f.node, go);
          f.focus();
          go.onclick = () => {
            const v = f.value();
            if (v === null) {
              say('Tape le coefficient : un nombre de mètres par seconde.', 'bad');
              f.focus();
              return;
            }
            if (v !== mate.a) {
              sfx.bad();
              say(`À ${R.fr(v)} m/s, en ${mate.t} s on parcourt ${R.fr(v * mate.t)} m : pas ${mate.d} m.`, 'bad');
              learn.miss(R.familyOf('coefficient', { x: mate.t, y: mate.d }, v), { a: mate.a, x: mate.t });
              f.clear();
              f.focus();
              return;
            }
            phase = 'fixed';
            f.lock(true);
            go.disabled = true;
            calc(true);
            sfx.great();
            burstAt(board, 'Corrigé ✓');
            say(`Calcul corrigé : ${MATE.name} te remercie. Maintenant, rédige-le comme au brevet.`, 'good');
            // owner, 2026-12-08: the copy comes by itself once this sentence is said — no button to click
            P.setDock();
            afterVoice(copyPhase, 1200);
          };
        },
        () => ({ a: mate.a, x: mate.t }),
      ),
    );
  };

  // ── 5. ÉCRIRE ──
  const copyPhase = () => {
    phase = 'copy';
    ask('Comme au brevet', 'Le coefficient d’une fonction linéaire, rédigé.');
    P.setDock();
    P.goals(null);
    say('Au brevet : on écrit l’égalité, on divise, on vérifie. Complète la copie.');
    P.copy(C.brevet(R.pick(C.brevetPairs, rand)), (firstTry) => {
      if (firstTry) learn.ok(C.key, 'write');
      windowOf(C.key, () => ctx.finish('convoi'));
    });
  };

  return {
    id: 'convoi',
    // a test's handle (`e2e/ligne-express.mjs`): the step he is at, the numbers drawn, where his line's end goes
    station: () => ({
      phase,
      turn,
      wins,
      rv: { name: rv.name, t: rv.t, d: rv.d, a: rv.a },
      hits: [...hits],
      mate,
      mineA,
      trap: C.trap,
      handleAt: (a) => {
        const r = P.svg.getBoundingClientRect();
        return [r.left + (gr.px(HX) / 960) * r.width, r.top + (gr.py(a * HX) / 768) * r.height];
      },
    }),
    enter() {
      enterPlace(ctx, 'convoi', view);
      learn.seen(C.key);
      setup();
    },
    update(dt) {
      if (!race) return;
      race.s = Math.min(XMAX, race.s + dt * 18);
      const s = race.s;
      const mR = rv.a * s;
      const mMe = Math.max(0, race.a) * s;
      place(Math.min(mR, YMAX), Math.min(mMe, YMAX));
      liveSet(s, mR, mMe);
      const set = (id, a) => {
        const l = lines.querySelector(`[data-lx-line="${id}"]`);
        const xs = Math.min(s, a > 0 ? YMAX / a : s);
        l.setAttribute('x2', gr.px(xs));
        l.setAttribute('y2', gr.py(Math.min(YMAX, a * xs)));
      };
      set('rv', rv.a);
      set('me', Math.max(0, race.a));
      if (s >= XMAX || (mR >= YMAX && mMe >= YMAX)) endRace();
    },
  };
}
