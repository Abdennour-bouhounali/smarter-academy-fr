/**
 * « LIGNE EXPRESS » — 4. THE CRÊPERIE (🗝 modeliser; GAME_WORLD.md « Ligne Express »).
 * THE SCALE IS HIS (owner, 2026-12-06: « more freedom »): a ladle more, a ladle less, empty the bowl, take it off or
 * put it back, TARE at any moment — the scale shows what is on it minus the tare, the notebook and a live graph follow
 * (a new set-up starts a new series). First he pours into Lou's bowl and says whether what the scale shows is
 * proportional to the ladles (it is not: the bowl). Then HE sets the scale so that it is (0 ladle → 0 g), writes m(x),
 * pours HIS number of ladles for Lou's order, writes the brevet copy, reads the window.
 * THE LAYOUT (owner, 2026-12-08: « very weak in term of user interface … make them more interesting »): the counter
 * fills the screen — the scale, the sack and its LADLE he drags to the bowl (a click on the sack pours too); the graph
 * is a slate on the wall; the notebook lies on the counter's front as a table of proportionality (ladles over grams),
 * never over the bowl.
 * THE GRAPH ANSWERS EACH GESTURE (owner, 2026-12-08: « enhance the graph design and how it changes in each
 * manipulation »): a ladle draws its STEP (one ladle to the right, so many grams up, the last one labelled « + 40 g »),
 * the point of now wears a ring, its coordinates and two guides down to the axes; the line of the points is carried,
 * dashed, across the whole graph, so one sees where it meets the axis — at the origin or above it; the point of
 * 0 ladle is named (« 0 louche → 250 g »); and a new set-up (TARE, the bowl) keeps the series before it as a grey
 * ghost, so the two set-ups are compared.
 */
import { graph, zeroBody } from '../../kit2d/rideArt';
import * as R from '../rules';
import { enterPlace, placeShell } from './shell';

// the graph has two scales, the same slope on both: it opens close on the first ladles, then steps back
const NEAR = { xm: 8, ym: 400, xStep: 1, yStep: 50 };
const FAR = { xm: 16, ym: 800, xStep: 2, yStep: 100 };
const MAX_FREE = 15;

export function crepeScene(ctx) {
  const { X, el, say, ask, sfx, later, afterVoice, on, rand, burstAt, evidence, windowOf, learn } = ctx;
  const K = X.crepe;
  const axes = (sc) =>
    graph({
      gx: 688,
      gy: 560,
      w: 236,
      h: 330,
      xMax: sc.xm,
      yMax: sc.ym,
      xStep: sc.xStep,
      yStep: sc.yStep,
      xLabel: 'louches',
      yLabel: 'balance (g)',
      id: 'k',
    });
  let scale = NEAR;
  let gr = axes(scale);
  const art = `
    <rect width="960" height="768" fill="#fbf4ec"/>
    ${Array.from({ length: 17 }, (_, i) => Array.from({ length: 9 }, (_, j) => `<rect x="${i * 58}" y="${j * 58 + 140}" width="56" height="56" fill="${(i + j) % 2 ? '#fff' : '#f4e9dc'}"/>`).join('')).join('')}
    <rect y="644" width="960" height="124" fill="#e7cfb4"/><rect y="632" width="960" height="20" rx="4" fill="#cfa985"/>
    <g opacity=".85">
      <rect x="40" y="330" width="400" height="10" rx="5" fill="#cfa985"/>
      ${[
        [80, 54, '#f6d9c9'],
        [150, 70, '#dfe9ff'],
        [222, 46, '#f3e6b8'],
        [290, 62, '#dff0e4'],
        [366, 50, '#f1dcf0'],
      ]
        .map(
          ([x, h, c]) =>
            `<rect x="${x - 22}" y="${330 - h}" width="44" height="${h}" rx="8" fill="${c}" stroke="#d8c4a8" stroke-width="3"/><rect x="${x - 16}" y="${322 - h}" width="32" height="10" rx="4" fill="#cfa985"/>`,
        )
        .join('')}
    </g>
    <g transform="translate(70 632)">${zeroBody('g')}</g>
    <g transform="translate(280 632)">
      <rect x="-170" y="-50" width="340" height="50" rx="14" fill="#fff" stroke="#16203d" stroke-width="4"/>
      <rect x="-140" y="-64" width="280" height="16" rx="6" fill="#c7cede" stroke="#16203d" stroke-width="3"/>
      <g data-lx-bowl class="lx-bowl" transform="translate(0 -64)">
        <path d="M-110 -96 Q-104 -4 0 -4 Q104 -4 110 -96 Z" fill="#dfe9ff" stroke="#16203d" stroke-width="4"/>
        <path data-lx-flour d="" fill="#fffaf0" stroke="#e3d5ba" stroke-width="2"/>
        <path d="M-118 -96 h236" stroke="#16203d" stroke-width="6" stroke-linecap="round"/>
      </g>
    </g>
    <g transform="translate(530 632)" data-lx-sack class="lx-sack">
      <path d="M-70 0 Q-86 -150 -52 -190 H52 Q86 -150 70 0 Z" fill="#f1e2c6" stroke="#16203d" stroke-width="4"/>
      <path d="M-52 -190 Q0 -170 52 -190" fill="none" stroke="#16203d" stroke-width="4"/>
      <text y="-80" text-anchor="middle" class="lx-sack-label">FARINE</text>
      <text y="-56" text-anchor="middle" class="lx-sack-sub">1 louche = ? g</text>
    </g>
    <g transform="translate(530 414)"><g data-lx-ladle class="lx-ladle"><circle cx="-62" cy="-26" r="58" fill="transparent"/><path d="M0 0 L-90 -40" stroke="#8a6a4a" stroke-width="9" stroke-linecap="round"/><ellipse cx="-100" cy="-38" rx="26" ry="16" fill="#c8ccd6" stroke="#16203d" stroke-width="3"/></g></g>
    <rect x="622" y="170" width="332" height="446" rx="14" fill="#cfa985"/>
    <rect x="632" y="180" width="312" height="426" rx="8" fill="#fff"/>
    <g data-lx-axes>${gr.svg}</g>
    <g data-lx-series></g>`;
  const over = `
    <div class="lx-scale" data-lx-scale><b data-lx-display>0</b><span>g</span></div>
    <button class="lx-tare" data-lx-btn="tare" title="La balance affiche 0 avec ce qui est posé dessus">TARE</button>
    <div class="lx-note lx-note--row" data-lx-note><h3>📒 Carnet</h3><table><tbody></tbody></table></div>`;
  const P = placeShell(ctx, {
    id: 'crepe',
    bg: 'linear-gradient(#fbf4ec 632px, #cfa985 632px 652px, #e7cfb4 652px)',
    art,
    over,
  });
  const { view } = P;
  const display = view.querySelector('[data-lx-display]');
  const flour = view.querySelector('[data-lx-flour]');
  const bowlG = view.querySelector('[data-lx-bowl]');
  const ladleG = view.querySelector('[data-lx-ladle]');
  const note = view.querySelector('tbody');
  const tareBtn = view.querySelector('[data-lx-btn="tare"]');
  const seriesG = view.querySelector('[data-lx-series]');

  let ladles = 0;
  let bowlIn = true;
  let tare = 0;
  let series = []; // [[ladles, shown]] of the set-up on the scale now
  let ghost = []; // the series of the set-up before this one
  let phase = 'pour';
  let perKnown = false; // the grams of one ladle are written on the step only once he has found them
  let busy = false;
  let first = true;
  let need = R.pick(K.needs, rand);
  let estimate = null;
  let poured = R.pick(K.pours, rand); // the ladles of the direct question
  let firstMass = true;
  let nx = 0; // the ladles of Lou's mis-weighed note
  let wrongAsk = false;
  const shown = () => R.scaleShows(K, ladles, bowlIn, tare);
  const proportional = () => R.scaleIsProportional(K, bowlIn, tare);

  const paint = () => {
    display.textContent = R.fr(shown());
    display.parentElement.classList.toggle('is-neg', shown() < 0);
    const L = Math.min(86, ladles * 5.2);
    const half = 24 + L * 0.98;
    const top = -8 - L;
    flour.setAttribute(
      'd',
      ladles
        ? `M${-half} ${top} Q0 ${top - 10 - Math.min(14, ladles)} ${half} ${top} Q${half * 0.7} -8 0 -8 Q${-half * 0.7} -8 ${-half} ${top} Z`
        : '',
    );
    bowlG.classList.toggle('is-off', !bowlIn);
    view.querySelector('.lx-chest').textContent = R.fr(shown());
  };
  /** The notebook and the graph: the series of the set-up now (a new set-up, a new series). */
  const log = () => {
    const s = shown();
    const i = series.findIndex(([x]) => x === ladles);
    if (i >= 0) series[i] = [ladles, s];
    else series.push([ladles, s]);
    series.sort((a, b) => a[0] - b[0]);
    // a table of proportionality — or not: the ladles over what the scale shows
    const last = series.slice(-9);
    const cls = (x) => (x === ladles ? ' class="is-new"' : '');
    note.innerHTML = `<tr><th>Louches</th>${last.map(([x]) => `<td${cls(x)}>${x}</td>`).join('')}</tr>
      <tr><th>Balance (g)</th>${last.map(([x, g]) => `<td${cls(x)}><b>${R.fr(g)}</b></td>`).join('')}</tr>`;
    // the scale follows the points: close on the first ladles, wide as soon as one of them leaves the frame
    const wide = [...series, ...ghost].some(([x, g]) => x > NEAR.xm || g > NEAR.ym);
    if ((wide ? FAR : NEAR) !== scale) {
      scale = wide ? FAR : NEAR;
      gr = axes(scale);
      const axesG = view.querySelector('[data-lx-axes]');
      axesG.innerHTML = gr.svg;
      for (const g of [axesG, seriesG]) {
        g.classList.remove('is-rescaled');
        g.getBoundingClientRect();
        g.classList.add('is-rescaled');
      }
    }
    const XM = scale.xm;
    const YM = scale.ym;
    const inside = ([, g]) => g >= 0 && g <= YM;
    const at = ([x, g]) => `${gr.px(x).toFixed(1)},${gr.py(g).toFixed(1)}`;
    const pts = series.filter(inside);
    const old = ghost.filter(inside);
    let out = '';
    // the set-up before: a grey ghost
    if (old.length > 1) out += `<polyline points="${old.map(at).join(' ')}" class="lx-series is-ghost"/>`;
    out += old.map(([x, g]) => `<circle cx="${gr.px(x)}" cy="${gr.py(g)}" r="4" class="lx-gdot is-ghost"/>`).join('');
    // the line of the points, carried across the graph: where does it meet the axis?
    if (pts.length > 1) {
      const [x0, g0] = pts[0];
      const [x1, g1] = pts[pts.length - 1];
      const k = (g1 - g0) / (x1 - x0);
      const yAt = (x) => g0 + k * (x - x0);
      const xEnd = k > 0 ? Math.min(XM, x0 + (YM - g0) / k) : XM;
      const xStart = k > 0 ? Math.max(0, x0 - g0 / k) : 0;
      out += `<line x1="${gr.px(xStart)}" y1="${gr.py(yAt(xStart))}" x2="${gr.px(xEnd)}" y2="${gr.py(yAt(xEnd))}" class="lx-series-ext"/>`;
    }
    // one ladle = one step: a ladle to the right, so many grams up
    let step = null;
    for (let i = 1; i < pts.length; i += 1) {
      const [xa, ga] = pts[i - 1];
      const [xb, gb] = pts[i];
      if (xb - xa !== 1) continue;
      // on the wide scale a step is small: only the last one is drawn
      if (scale === NEAR || i === pts.length - 1)
        out += `<path d="M${gr.px(xa)} ${gr.py(ga)} H${gr.px(xb)} V${gr.py(gb)}" class="lx-step"/>`;
      step = [xb, ga, gb];
    }
    if (pts.length > 1) out += `<polyline points="${pts.map(at).join(' ')}" class="lx-series"/>`;
    out += pts
      .map(
        ([x, g]) =>
          `<circle cx="${gr.px(x)}" cy="${gr.py(g)}" r="6" class="lx-dot lx-dot--small ${x === 0 ? 'is-zero' : ''}"/>`,
      )
      .join('');
    if (step) {
      const [xb, ga, gb] = step;
      out += `<text x="${gr.px(xb) + 9}" y="${(gr.py(ga) + gr.py(gb)) / 2 + 9}" class="lx-glabel is-step">+ ${perKnown ? R.fr(gb - ga) : '?'} g</text>
        ${scale === NEAR ? `<text x="${gr.px(xb - 0.5)}" y="${gr.py(ga) + 16}" text-anchor="middle" class="lx-glabel is-step">+ 1</text>` : ''}`;
    }
    // the point of 0 ladle says what the scale shows with nothing poured
    const zero = pts.find(([x]) => x === 0);
    if (zero && ladles !== 0)
      out +=
        zero[1] === 0
          ? `<text x="${gr.px(0) - 6}" y="${gr.py(0) + 43}" class="lx-glabel is-origin">0 louche → 0 g</text>`
          : `<text x="${gr.px(0) + 10}" y="${gr.py(zero[1]) + 22}" class="lx-glabel is-off">0 louche → ${R.fr(zero[1])} g</text>`;
    // the point of now: a ring, its guides down to the axes, its coordinates
    const now = pts.find(([x]) => x === ladles);
    if (now) {
      const [x, g] = now;
      const cx = gr.px(x);
      const cy = gr.py(g);
      const tx = Math.min(Math.max(cx, gr.px(0) + 44), gr.px(XM) - 40);
      out += `<path d="M${gr.px(0)} ${cy} H${cx} V${gr.py(0)}" class="lx-gguide"/>
        <circle cx="${cx}" cy="${cy}" r="12" class="lx-gring"/>
        <text x="${tx}" y="${Math.max(cy - 20, gr.py(YM) + 2)}" text-anchor="middle" class="lx-glabel is-now">(${x} ; ${R.fr(g)})</text>`;
    }
    seriesG.innerHTML = `${out}<circle cx="${gr.px(0)}" cy="${gr.py(0)}" r="5" class="lx-origin lx-origin--small"/>`;
  };
  const newSeries = () => {
    // a new set-up: the series before it stays on the graph as a ghost
    if (series.filter(([x]) => x > 0).length) ghost = series.slice();
    series = [];
    log();
  };
  const goalsNow = () => {
    if (phase === 'pour') {
      const n = series.filter(([x]) => x > 0).length;
      P.goals(
        [{ text: `Verse au moins 3 louches dans le bol de Lou (${Math.min(3, n)}/3)`, done: n >= 3 }],
        'La crêperie',
      );
    } else if (phase === 'fixnote') {
      P.goals(
        [
          {
            text: `La farine seule : ${nx} louches sur une balance bien réglée`,
            done: proportional() && ladles === nx,
          },
        ],
        'Le carnet de Lou',
      );
    } else if (phase === 'setup') {
      const n = proportional() ? series.filter(([x]) => x > 0).length : 0;
      P.goals(
        [
          { text: 'Règle la balance : 0 louche → 0 g', done: proportional() && series.some(([x]) => x === 0) },
          { text: `Puis verse 3 louches (${Math.min(3, n)}/3)`, done: n >= 3 },
        ],
        'À toi de régler',
      );
    }
  };
  const after = () => {
    log();
    goalsNow();
    if (phase === 'pour' && bowlIn && tare === 0 && series.filter(([x]) => x > 0).length >= 3) askPhase();
    else if (
      phase === 'setup' &&
      proportional() &&
      series.some(([x]) => x === 0) &&
      series.filter(([x]) => x > 0).length >= 3
    )
      afterVoice(modelPhase, 600); // never over what Zéro is saying
    else if (phase === 'fixnote' && proportional() && ladles === nx) noteFixed();
  };

  // ── the hand on the kitchen (every piece answers: the sack, the bowl, TARE) ──
  const pourOne = (then) => {
    ladleG.classList.remove('is-pour');
    void ladleG.getBoundingClientRect();
    ladleG.classList.add('is-pour');
    sfx.pour();
    later(() => {
      ladles += 1;
      paint();
      then?.();
    }, 260);
  };
  const free = () => phase === 'pour' || phase === 'setup' || phase === 'ask' || phase === 'fixnote';
  const plus = () => {
    if (!free() || busy) return;
    if (!bowlIn) return say('Pose d’abord le bol : la farine ne se verse pas sur le plateau.', 'bad');
    if (ladles >= MAX_FREE) return say('Le bol est plein : vide-le ou retire une louche.', 'bad');
    busy = true;
    pourOne(() => {
      busy = false;
      after();
    });
  };
  const minus = () => {
    if (!free() || busy || ladles === 0) return;
    ladles -= 1;
    sfx.tap();
    paint();
    after();
  };
  const empty = () => {
    if (!free() || busy || ladles === 0) return;
    ladles = 0;
    sfx.pour();
    paint();
    after();
  };
  const bowl = () => {
    if (!free() || busy) return;
    bowlIn = !bowlIn;
    ladles = 0; // the bowl leaves with its flour, and comes back empty
    sfx.tap();
    paint();
    newSeries();
    goalsNow();
    const b = P.dock.querySelector('[data-lx-btn="bowl"]');
    if (b) b.textContent = bowlIn ? '🥣 Retirer le bol' : '🥣 Poser le bol';
    if (phase === 'setup')
      say(
        bowlIn
          ? 'Le bol est revenu, vide. Que montre la balance ?'
          : 'Sans bol, pas de farine à verser… La balance n’a plus que son plateau : regarde ce qu’elle affiche.',
      );
  };
  const tareNow = () => {
    if (!free() || busy) return;
    if (phase !== 'setup' && phase !== 'fixnote') {
      sfx.tap();
      say('La TARE servira tout à l’heure : pour l’instant, Lou pèse avec son bol.', '');
      return;
    }
    tare = (bowlIn ? K.bowl : 0) + ladles * K.per;
    tareBtn.classList.remove('is-call');
    sfx.good();
    paint();
    newSeries();
    goalsNow();
    say(
      proportional()
        ? 'La balance affiche 0 avec le bol vide. Verse des louches et regarde le graphique.'
        : `La balance affiche 0… mais il y a déjà ${ladles} louche${ladles > 1 ? 's' : ''} dans le bol : avec 0 louche, elle n’afficherait pas 0.`,
      proportional() ? 'good' : 'bad',
    );
  };
  const controls = () => {
    const row = el('<div class="lx-ctrl"></div>');
    const add = ctx.button('🥄 + 1 louche', 'ladle', 'lx-btn--go');
    const sub = ctx.button('− 1 louche', 'unladle');
    const emp = ctx.button('🫗 Vider le bol', 'empty');
    const bwl = ctx.button(bowlIn ? '🥣 Retirer le bol' : '🥣 Poser le bol', 'bowl');
    add.onclick = plus;
    sub.onclick = minus;
    emp.onclick = empty;
    bwl.onclick = bowl;
    row.append(add, sub, emp, bwl);
    return row;
  };

  // ── 1. Lou's bowl on the scale ──
  const pourPhase = () => {
    phase = 'pour';
    ask('Livre la farine à la crêperie', 'Le bol de Lou est déjà sur la balance.');
    say(
      'Lou pèse sa farine dans un bol posé sur la balance. Verse des louches : glisse la louche jusqu’au bol, ou touche le sac. Le carnet et le graphique suivent la balance.',
    );
    P.setDock(controls());
    goalsNow();
  };
  const askPhase = () => {
    phase = 'ask';
    ask('La masse affichée est-elle proportionnelle au nombre de louches ?', 'Regarde ton carnet et ton graphique.');
    say('Lou veut savoir : ce que la balance affiche est-il proportionnel au nombre de louches ?');
    P.goals(null);
    const box = el('<div class="lx-tiles lx-tiles--one" data-lx-tiles></div>');
    R.shuffle([true, false], rand).forEach((yes) => {
      const b = el(
        `<button class="lx-tile" data-lx-yes="${yes}">${yes ? 'Oui, proportionnelle' : 'Non, pas proportionnelle'}</button>`,
      );
      b.onclick = () => {
        const v = R.bowlVerdict(K.bowl, yes);
        if (!v.ok) {
          sfx.bad();
          wrongAsk = true;
          learn.miss('grows', { a: K.per, x: ladles });
          b.disabled = true;
          b.classList.add('is-wrong');
          say(v.msg, 'bad');
          return;
        }
        sfx.good();
        burstAt(b, '✓');
        if (!wrongAsk) {
          learn.ok(K.key, 'decide');
          ctx.badge('piege');
        }
        say(
          `${wrongAsk ? 'Voilà.' : 'Exact.'} Avec 0 louche, la balance affichait déjà le bol. À toi de régler la balance pour que 0 louche donne 0 g — le bol, la TARE, tout est à toi.`,
          'good',
        );
        phase = 'setup';
        tareBtn.classList.add('is-call');
        P.setDock(controls());
        goalsNow();
        ask('Règle la balance : 0 louche → 0 g', 'Puis verse 3 louches.');
      };
      box.appendChild(b);
    });
    P.setDock(box);
  };

  // ── 2. m(x), then Lou's order (the evidence): HIS ladles poured ──
  const modelPhase = () => {
    if (phase !== 'setup') return;
    phase = 'model';
    P.goals(null);
    burstAt(display, '0 → 0 ✓');
    ask('Écris la fonction qui donne la masse de farine', 'Pour $x$ louches, $m(x)$ grammes.');
    say(
      'Ta balance est réglée : 0 louche donne 0 g, et les points du graphique sont alignés avec l’origine. Écris la fonction $m$.',
      'good',
    );
    const f = ctx.field('$m(x) =$', '$x$', 'model');
    const go = ctx.button('Valider ▶', 'model-go', 'lx-btn--go');
    P.setDock(f.node, go);
    f.focus();
    go.onclick = () => {
      const v = R.modelVerdict(
        K.per,
        f.value(),
        series.filter(([x]) => x > 0),
      );
      if (!v.ok) {
        sfx.bad();
        say(v.msg, 'bad');
        f.clear();
        f.focus();
        return;
      }
      sfx.good();
      burstAt(go, '✓');
      view.querySelector('.lx-sack-sub').textContent = `1 louche = ${K.per} g`;
      perKnown = true;
      log();
      orderPhase();
    };
  };
  /** `n` ladles poured one by one (the notebook follows), then `done`. */
  const pourMany = (n, done) => {
    let k = 0;
    const one = () => {
      if (k >= n) {
        later(done, 300);
        return;
      }
      k += 1;
      pourOne(() => {
        log();
        later(one, 70);
      });
    };
    one();
  };
  /** The scale as it is once set: the bowl on, tared empty. */
  const resetScale = () => {
    bowlIn = true;
    ladles = 0;
    tare = K.bowl;
    paint();
    newSeries();
  };
  const nums = () => ({ a: K.per, x: need / K.per });

  // ── 3. PRÉVOIR (the evidence): Lou's order — an estimate, HIS ladles poured, then « pourquoi ? » ──
  const orderPhase = () => {
    phase = 'order';
    ctx.fresh();
    resetScale();
    estimate = null;
    ask(`$m(x) = ${K.per}x$`, `Lou veut ${R.fr(need)} g de farine.`);
    P.setDock(
      P.estimate(
        `À vue d’œil : pour ${R.fr(need)} g, il faudra…`,
        [
          ['less', 'moins de 14 louches'],
          ['more', '14 louches ou plus'],
        ],
        'crepe-est',
        (id) => {
          estimate = id;
          orderStep();
        },
      ),
    );
    say(
      `Lou a besoin de ${R.fr(need)} grammes de farine. Avant de calculer : faudra-t-il moins de 14 louches, ou 14 et plus ?`,
    );
  };
  const orderStep = () => {
    say(`Lou : « Il me faut ${R.fr(need)} g de farine pour la pâte. Combien de louches ? » Calcule avant de verser.`);
    const f = ctx.field('Nombre de louches : $x =$', '', 'crepe');
    const go = ctx.button('Verser ▶', 'crepe-go', 'lx-btn--go');
    P.setDock(f.node, go);
    f.focus();
    go.onclick = () => {
      const n = f.value();
      const v = R.ladlesVerdict(K.per, need, n);
      if (n === null || !Number.isInteger(n) || n <= 0 || n > R.MAX_LADLES) {
        say(v.msg, 'bad');
        f.focus();
        return;
      }
      evidence('crepe', first, K.key, need / K.per, n);
      const was = first;
      first = false;
      f.lock(true);
      go.disabled = true;
      // HIS ladles, poured one by one: the scale shows what they weigh
      pourMany(n, () => {
        if (v.ok) {
          sfx.great();
          burstAt(display, 'PARFAIT ! 🥞');
          if (was) learn.ok(K.key, 'reverse');
          if (n >= 14 === (estimate === 'more')) {
            ctx.gain(1);
            later(() => burstAt(display, 'Bonne estimation +1 ⚡'), 900);
          }
          say(`${n} louches : ${R.fr(need)} g pile. Lou lance les crêpes ! Dis-moi comment tu as trouvé.`, 'good');
          becausePhase();
        } else {
          sfx.bad();
          say(v.msg, 'bad');
          learn.miss(R.familyOf('antecedent', { a: K.per, c: need }, n), nums());
          const again = ctx.button('Nouvelle commande ▶', 'crepe-again');
          P.setDock(again);
          again.onclick = () => {
            need = R.pick(K.needs, rand, need);
            orderPhase();
          };
        }
      });
    };
  };
  const becausePhase = () => {
    phase = 'because';
    ask(`${R.fr(need)} g : pourquoi ${need / K.per} louches ?`, 'Choisis la raison qui explique ton calcul.');
    P.setDock(
      P.reasons(
        K.because(K.per, need),
        'because',
        (firstTry) => {
          if (firstTry) {
            learn.ok(K.key, 'explain');
            ctx.badge('parceque');
            ctx.gain(1);
          }
          say('Oui : on connaît la masse, on cherche le nombre de louches. On résout une équation.', 'good');
          afterVoice(massPhase, 1400);
        },
        nums,
      ),
    );
  };

  // ── 4. VARIER: the direct question (ladles → mass), then Lou's mis-weighed note ──
  const massPhase = () => {
    phase = 'mass';
    ctx.fresh();
    resetScale();
    ask(`$m(x) = ${K.per}x$`, `Lou verse ${poured} louches d’un coup.`);
    say(
      `Dans l’autre sens : Lou verse ${poured} louches d’un coup. Quelle masse la balance affichera-t-elle ? Calcule, puis verse.`,
    );
    const f = ctx.field(`${poured} louches : la balance affichera`, 'g', 'crepe-mass');
    const go = ctx.button('Verser ▶', 'crepe-mass-go', 'lx-btn--go');
    P.setDock(f.node, go);
    f.focus();
    go.onclick = () => {
      const g = f.value();
      if (g === null || g <= 0) {
        say('Tape la masse que tu prévois : un nombre de grammes.', 'bad');
        f.focus();
        return;
      }
      const was = firstMass;
      firstMass = false;
      f.lock(true);
      go.disabled = true;
      pourMany(poured, () => {
        if (g === K.per * poured) {
          sfx.great();
          burstAt(display, 'PILE ! ⚖️');
          if (was) learn.ok(K.key, 'predict');
          say(`${poured} louches : ${R.fr(g)} g. Tu viens de calculer $m(${poured})$, l’image de ${poured}.`, 'good');
          const next = ctx.button('Le carnet de Lou ▶', 'crepe-note', 'lx-btn--go');
          P.setDock(next);
          next.onclick = () => {
            sfx.tap();
            notePhase();
          };
        } else {
          sfx.bad();
          say(`Tu avais prévu ${R.fr(g)} g : regarde ce que la balance affiche vraiment.`, 'bad');
          learn.miss(R.familyOf('image', { a: K.per, x: poured }, g), { a: K.per, x: poured });
          const again = ctx.button('Autre versement ▶', 'crepe-mass-again');
          P.setDock(again);
          again.onclick = () => {
            poured = R.pick(K.pours, rand, poured);
            massPhase();
          };
        }
      });
    };
  };
  /** Lou's note, the bowl weighed with the flour: he names the mistake, then weighs again — the scale is his. */
  const notePhase = () => {
    phase = 'note';
    nx = R.pick(K.notes, rand);
    bowlIn = true;
    tare = 0;
    ladles = nx;
    paint();
    newSeries();
    tareBtn.classList.remove('is-call');
    ask('Le carnet de Lou', `Elle a noté : ${nx} louches → ${R.fr(shown())} g de farine.`);
    say(
      `Lou a noté dans son carnet : ${nx} louches, ${R.fr(shown())} grammes de farine. Regarde sa balance : qu’a-t-elle fait ?`,
    );
    P.setDock(
      P.reasons(
        K.note(K.per),
        'note',
        () => {
          phase = 'fixnote';
          tareBtn.classList.add('is-call');
          ask('Refais la pesée de Lou', `${nx} louches de farine, sans le bol.`);
          say(
            `Oui : le bol était compté avec la farine. Refais sa pesée : la balance doit afficher la farine seule, pour ${nx} louches.`,
            'good',
          );
          P.setDock(controls());
          goalsNow();
        },
        () => ({ a: K.per, x: nx }),
      ),
    );
  };
  const noteFixed = () => {
    phase = 'fixed';
    P.goals(null);
    tareBtn.classList.remove('is-call');
    sfx.great();
    burstAt(display, 'Corrigé ✓');
    say(
      `${nx} louches : ${R.fr(shown())} g de farine. Le carnet de Lou est corrigé. Maintenant, rédige-le comme au brevet.`,
      'good',
    );
    // owner, 2026-12-08: the copy comes by itself once this sentence is said — no button to click
    P.setDock();
    afterVoice(copyPhase, 1200);
  };

  // ── 5. ÉCRIRE ──
  const copyPhase = () => {
    phase = 'copy';
    ask('Comme au brevet', 'Modéliser, résoudre, répondre par une phrase.');
    P.setDock();
    say('Au brevet : « Soit $x$… », l’équation, la phrase de réponse. Complète la copie.');
    P.copy(K.brevet(R.pick(K.brevetNeeds, rand)), (firstTry) => {
      if (firstTry) learn.ok(K.key, 'write');
      windowOf(K.key, () => ctx.finish('crepe'));
    });
  };

  return {
    id: 'crepe',
    // a test's handle (`e2e/ligne-express.mjs`)
    station: () => ({ phase, ladles, bowlIn, tare, need, poured, nx, shown: shown() }),
    enter() {
      enterPlace(ctx, 'crepe', view);
      learn.seen(K.key);
      on(tareBtn, 'click', tareNow);
      on(view.querySelector('[data-lx-sack]'), 'click', plus);
      on(bowlG, 'click', bowl);
      // the ladle in his hand: dragged and let go over the bowl, it pours (a plain click pours too)
      let grab = null;
      on(ladleG, 'pointerdown', (e) => {
        if (!free() || busy) return;
        grab = { x: e.clientX, y: e.clientY, moved: false };
        ladleG.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      });
      on(ladleG, 'pointermove', (e) => {
        if (!grab) return;
        const s = P.scene.getBoundingClientRect().width / 960;
        const dx = (e.clientX - grab.x) / s;
        const dy = (e.clientY - grab.y) / s;
        if (!grab.moved && Math.hypot(dx, dy) < 6) return;
        grab.moved = true;
        ladleG.style.translate = `${dx}px ${dy}px`;
      });
      on(ladleG, 'pointerup', (e) => {
        if (!grab) return;
        const { moved } = grab;
        grab = null;
        ladleG.style.translate = '';
        const r = bowlG.getBoundingClientRect();
        const over =
          e.clientX >= r.left - 40 &&
          e.clientX <= r.right + 40 &&
          e.clientY >= r.top - 110 &&
          e.clientY <= r.bottom + 20;
        if (!moved || over) plus();
      });
      on(ladleG, 'pointercancel', () => {
        grab = null;
        ladleG.style.translate = '';
      });
      paint();
      log();
      pourPhase();
    },
  };
}
