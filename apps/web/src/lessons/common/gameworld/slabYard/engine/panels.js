/**
 * The rounds that are not a hand gesture on slabs: a story, a warm-up quiz, a timed sprint, the rule forge (the student
 * writes HIS rule and the board tests it on a case he has not seen), a written answer, an exam sheet, the revision page.
 * Same contract as `gestures.js`: one call sets up one round and ends with `done()`; each registers a solver.
 * Every sentence of a lesson is shown through `tex()` (its `$…$` typeset); every panel FILLS the board (slabYard.css
 * › « panels »): the formula a round asks about is the biggest thing on its screen.
 */
import { arcade } from './arcade';
import {
  G,
  $,
  html,
  clearStage,
  wait,
  every,
  stopEvery,
  answered,
  paperMode,
  line,
  zero,
  chest,
  good,
  bad,
  done,
  setSolver,
  setStars,
  SFX,
  burst,
  toast,
  wide,
  view,
  keepFree,
  q,
  openPath,
  thenKey,
  keyStep,
} from './core.js';
import { holesOf, holeValues, acceptHoles, holeRight, answerOf, pieceTex, isProseTemplate, proseParts } from './holes';
import { tex } from './tex';

const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((u, w) => u[0] - w[0])
    .map((p) => p[1]);

/** A story told in a few pictures: `art()` draws on the board, the caption speaks; a click goes on. */
export function story(panels) {
  let i = 0;
  const next = () => {
    if (G.busy) return;
    SFX.tick();
    if (++i >= panels.length) return done('', { quiet: true });
    show();
  };
  const show = () => {
    const p = panels[i];
    clearStage();
    p.art?.();
    // the picture is IN the yard: its ground (y = 400) is laid on the yard's ground, its middle on the screen's
    view(180, 102.4, 600, 300, { pad: 0, top: 0, bottom: 0, max: 1.45 });
    if (p.zero) zero(p.zero, p.chest ?? '?');
    line(p.line || '…');
    // a dialogue: who speaks, and what Zéro answers
    const said = [
      `<div class="turn"><span class="who">${p.who || 'ZÉRO'}</span><p>${tex(p.say)}</p></div>`,
      p.zero && p.who && p.who !== 'ZÉRO'
        ? `<div class="turn"><span class="who z">ZÉRO</span><p>${tex(p.zero)}</p></div>`
        : '',
    ].join('');
    html(
      `<div class="caption"><div class="turns">${said}</div><button class="big go" id="snext">${i === panels.length - 1 ? 'C’est parti ▸' : 'Continuer ▸'}</button></div>`,
    );
    $('snext').onclick = next;
  };
  setSolver(async () => {
    while (!G.busy) {
      next();
      await wait(120);
    }
  });
  show();
}

/** Bare questions, one tap each. A wrong option says why and stays struck; the right one must be found. */
export function quiz({ title = 'Échauffement', intro, items, skills = null }) {
  // THE QUESTIONS ARE PLAYED (owner, 2026-12-01: « the student literally moves the robot … and came across the questions
  // and he has to jump … to chose the answer »): each bare question hangs on the sign of Zéro's run, its options on the
  // pallets — he steers Zéro onto the one he chooses. The questions come in the lesson's order, once each.
  const n = items.length;
  let k = 0;
  const firstTry = new Map(); // the question's index → right at the first try?
  // AFTER A MISS, ONE OTHER QUESTION ON THE SAME IDEA (the model's rule, GAME_WORLD.md « The slab yard » › warm-up): it
  // is taken from the skill's `more`, asked next, and counts apart — a miss it saves is « rattrapée » in the report
  const asked = []; // per stretch of the run: { i } a question of the lesson, { of } the second question of question `of`
  const saved = new Map(); // the question's index → its second question right at the first try?
  let second = null;
  // what the sign says under a wrong pallet: what is wrong with HIS choice (`no`, one sentence per answer), else the
  // idea's reminder — never the right answer (owner, 2026-12-02)
  const whyOf = (it, of) => {
    const recall = skills?.[of.skill]?.recall;
    return it.o.map((_, j) => (j === it.a ? null : (it.no?.[j] ?? (recall ? `Rappel : ${recall}` : null))));
  };
  arcade({
    title,
    intro,
    questions: n,
    goals: [Math.ceil(n / 2), Math.max(Math.ceil(n / 2) + 1, n - 1), Math.max(Math.ceil(n / 2) + 2, n)],
    gen: () => {
      if (second) {
        const { it, of } = second;
        second = null;
        asked.push({ of });
        return { q: it.q, o: it.o, a: it.a, why: whyOf(it, items[of]) };
      }
      const i = k++ % n;
      const it = items[i];
      asked.push({ i });
      return { q: it.q, o: it.o, a: it.a, why: whyOf(it, it) };
    },
    slips: false,
    extra: () => asked.filter((a) => a.of !== undefined).length + (second ? 1 : 0),
    onAnswer: (seg, first) => {
      const a = asked[seg];
      if (a?.of !== undefined) {
        saved.set(a.of, first);
        return false; // a second question is not one of the lesson's own: the score keeps to them
      }
      const i = a?.i ?? seg;
      firstTry.set(i, first);
      if (first) return true;
      const pool = (skills?.[items[i].skill]?.more ?? []).filter((m) => m.q !== items[i].q);
      if (pool.length) second = { it: pool[Math.floor(Math.random() * pool.length)], of: i };
      return true;
    },
    // a lesson that names the skill behind each question gets THE REPORT (below) instead of the run's own end
    onEnd: skills ? (end) => report({ title, items, skills, firstTry, saved, end }) : null,
  });
  // the walk and the « Démo »: the run's own solver, then « Continuer » on the report
  const inner = G.solver;
  if (skills && inner)
    setSolver(async () => {
      await inner();
      await wait(700);
      q('[data-sy-report-go]')?.click();
    });
}

/** The nodes of the report on screen. */
const qa2 = (sel) => [...(q('[data-sy-report]')?.querySelectorAll(sel) ?? [])];

/**
 * THE REPORT OF A WARM-UP (owner, 2026-12-01: « a window that shows his result, his weak learning point to the link to
 * those lessons … a quick revision of their lesson optionnaly with some other tests optionnaly »): the score; then one
 * line per skill the lesson rests on — solid, or « à revoir » with three doors, all optional: the rule in twenty
 * seconds, three more questions answered on the spot, the lesson it comes from. It judges nothing and never blocks.
 * `skills`: { [id]: { name, recall, ex, lesson: { title, path }, more: [{ q, o, a, why }] } }; each item names its `skill`.
 */
function report({ title, items, skills, firstTry, saved = new Map(), end }) {
  const ids = Object.keys(skills);
  const tally = (id) => {
    const mine = items.map((it, i) => [it, i]).filter(([it]) => it.skill === id);
    // a miss saved by its second question (the same idea, right at the first try) is « rattrapée », not « à revoir »
    return {
      of: mine.length,
      ok: mine.filter(([, i]) => firstTry.get(i) === true).length,
      saved: mine.filter(([, i]) => firstTry.get(i) !== true && saved.get(i) === true).length,
    };
  };
  const weak = ids.filter((id) => tally(id).ok + tally(id).saved < tally(id).of);
  const row = (id) => {
    const sk = skills[id],
      t = tally(id),
      solid = t.ok + t.saved === t.of;
    return `<div class="rsk${solid ? ' ok' : ' weak'}" data-rsk="${id}"><span class="ri">${solid ? '✓' : '!'}</span>
      <div class="rn"><b>${tex(sk.name)}</b><small>${t.ok} / ${t.of} du premier coup${t.saved ? ` · ${t.saved} rattrapée${t.saved > 1 ? 's' : ''}` : ''}${solid ? '' : ' · à revoir'}</small></div>
      ${
        solid
          ? ''
          : `<div class="ract"><button class="rbtn" data-rev="${id}">Revoir en 20 s</button>${sk.more?.length ? `<button class="rbtn" data-more="${id}">${sk.more.length} questions de plus</button>` : ''}${sk.lesson ? `<button class="rbtn link" data-lesson="${id}">${tex(sk.lesson.title)} ↗</button>` : ''}</div>
             <div class="rbox" data-box="${id}" hidden></div>`
      }</div>`;
  };
  end.show(`<div class="arc-card-over report" data-sy-report>
    <h3>${tex(title)} : ton bilan</h3>
    <div class="rscore"><b>${end.right}</b><span> / ${items.length}</span><small>du premier coup · ${end.score} points</small></div>
    <div class="rskills">${ids.map(row).join('')}</div>
    <p class="rnote">${
      weak.length
        ? 'Ces points servent dans la leçon. Un coup d’œil maintenant si tu veux — ou continue : tu pourras y revenir.'
        : 'Tout ce qu’il faut pour la leçon est en place.'
    }</p>
    <button class="big go" data-sy-report-go>Continuer ▶</button></div>`);
  zero(
    weak.length
      ? `Voilà ton bilan : ${weak.length > 1 ? `${weak.length} points` : 'un point'} à revoir, rien de grave. Tout est optionnel.`
      : 'Bilan parfait : tu as tout ce qu’il faut pour la suite.',
    String(end.right),
    weak.length ? '' : 'ok',
  );
  // the walk reads what the report said (development)
  if (G.pilot)
    G.pilot.report = {
      right: end.right,
      of: items.length,
      weak: weak.length,
      saved: ids.reduce((n, id) => n + tally(id).saved, 0),
      links: weak.map((id) => skills[id].lesson?.path ?? null),
    };
  const box = (id) => q(`[data-box="${id}"]`);
  qa2('[data-rev]').forEach(
    (b) =>
      (b.onclick = () => {
        const sk = skills[b.dataset.rev],
          el = box(b.dataset.rev);
        el.hidden = false;
        el.innerHTML = `<p class="rrule">${tex(sk.recall)}</p>${sk.ex ? `<p class="rex">${tex(sk.ex)}</p>` : ''}`;
        SFX.tick();
      }),
  );
  qa2('[data-lesson]').forEach((b) => (b.onclick = () => openPath(skills[b.dataset.lesson].lesson.path)));
  qa2('[data-more]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.more,
          sk = skills[id],
          el = box(id);
        let j = 0;
        const ask = () => {
          if (j >= sk.more.length) {
            el.innerHTML = '<p class="rrule">✓ C’est revu : tu les as toutes trouvées.</p>';
            q(`[data-rsk="${id}"]`)?.classList.add('revised');
            return SFX.wave();
          }
          const it = sk.more[j];
          const opts = shuffle(it.o.map((t, i) => ({ t, ok: i === it.a })));
          el.hidden = false;
          el.innerHTML = `<p class="rq">${tex(it.q)} <span>${tex('$= \\ ?$')}</span></p><div class="ropts">${opts.map((o) => `<button class="rbtn opt" data-ok="${o.ok ? 1 : 0}">${tex(o.t)}</button>`).join('')}</div><p class="rwhy"></p>`;
          el.querySelectorAll('.opt').forEach(
            (o) =>
              (o.onclick = () => {
                if (o.dataset.ok === '1') {
                  SFX.pop();
                  j += 1;
                  ask();
                } else {
                  o.disabled = true;
                  el.querySelector('.rwhy').innerHTML = tex(it.why || 'Regarde encore ce que donne le calcul.');
                  SFX.bad();
                }
              }),
          );
        };
        ask();
      }),
  );
  q('[data-sy-report-go]').onclick = () =>
    end.finish(
      weak.length ? 'Bilan lu. En route : la leçon reprend ces points au passage.' : 'Tout est en place pour la suite.',
    );
}

/**
 * A timed run of bare calculations made by `gen()`. The stars come from the score, not from the misses.
 * KEPT until lessons 2–4 switch to `arcade` (« La course de Zéro », `arcade.js`) — the same arguments, one word to change.
 */
export function sprint({ title = 'Le sprint', intro, seconds = 60, gen, goals = [6, 9, 12] }) {
  let score = 0,
    left = seconds,
    timer = 0,
    running = false;
  zero(intro, '0');
  line(`${title} : ${seconds} secondes`);
  const finish = () => {
    stopEvery(timer);
    running = false;
    const stars = score >= goals[2] ? 3 : score >= goals[1] ? 2 : score >= goals[0] ? 1 : 0;
    if (!stars) {
      html(
        `<div class="panel ask"><div class="qbig">${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}</div><p>Il en faut ${goals[0]} pour passer. Les mêmes calculs reviennent : tu vas plus vite à chaque essai.</p><button class="big go" id="sgo">Rejouer</button></div>`,
      );
      $('sgo').onclick = start;
      return zero(`Presque : ${score}. Encore un essai ?`, score, 'sad');
    }
    setStars(stars);
    html(
      `<div class="panel ask"><div class="qsmall">${title}</div><div class="qbig">${score} bonnes réponses</div><p>${goals[0]} : ★ · ${goals[1]} : ★★ · ${goals[2]} : ★★★</p></div>`,
    );
    done(`${score} calculs justes en ${seconds} secondes.`, { chestText: String(score) });
  };
  const ask = () => {
    const it = gen(),
      opts = shuffle(it.o.map((t, k) => ({ t, ok: k === it.a })));
    const L = html(
      `<div class="panel ask"><div class="timer"><i id="tbar" style="width:${(left / seconds) * 100}%"></i></div><div class="score">★ ${score}</div><div class="qbig">${tex(it.q)}</div><div class="opts">${opts.map((o) => `<button class="big" data-ok="${o.ok ? 1 : 0}">${tex(o.t)}</button>`).join('')}</div></div>`,
    );
    L.querySelectorAll('.opts .big').forEach(
      (b) =>
        (b.onclick = () => {
          if (!running) return;
          if (b.dataset.ok === '1') {
            score++;
            G.combo++;
            SFX.pop();
            chest(score);
          } else {
            G.combo = 0;
            SFX.bad();
            left = Math.max(0, left - 2);
            toast('−2 secondes');
          }
          ask();
        }),
    );
  };
  const start = () => {
    score = 0;
    left = seconds;
    running = true;
    chest(0);
    ask();
    timer = every(() => {
      left -= 0.1;
      const b = $('tbar');
      if (b) b.style.width = `${Math.max(0, (left / seconds) * 100)}%`;
      if (left <= 0) finish();
    }, 100);
  };
  html(
    `<div class="panel ask"><div class="qsmall">${title}</div><div class="qbig">${seconds} secondes, un calcul à la fois</div><p>Une bonne réponse : +1. Une erreur : −2 secondes. ${goals[0]} pour passer, ${goals[2]} pour les trois étoiles.</p><button class="big go" id="sgo">Partir</button></div>`,
  );
  $('sgo').onclick = start;
  setSolver(async () => {
    if (!running) start();
    score = goals[2];
    chest(score);
    await wait(200);
    finish();
  });
  G.onLeave = () => stopEvery(timer);
}

/**
 * The rule forge: the student reads HIS evidence, writes HIS rule by choosing the words of a sentence, and the board
 * tests it on a case he has not seen. `test(choices)` draws that case and returns { ok, msg, line }.
 * sentence: strings and { id, o: [options], a: the right option }.
 */
/** The fixed words between two choices: what closes a sentence (« . », « ; ») stays up, what opens the next goes down. */
const sentenceBreak = (p) => {
  const m = /^(\s*[.;])\s+(\S[\s\S]*)$/.exec(p);
  return m ? [m[1], '\n', m[2]] : [p];
};

export function forge({
  title = 'Écris ta règle',
  intro,
  evidence,
  sentence,
  test,
  seal,
  idle,
  lineText = 'ta règle = ?',
}) {
  const pick = {};
  zero(intro, '?');
  keepFree(0.49);
  idle?.();
  line(lineText);
  const render = () => {
    const rows = evidence
      ? `<table class="ev"><tr>${evidence.head.map((h) => `<th>${tex(h)}</th>`).join('')}</tr>${evidence.rows.map((r) => `<tr>${r.map((c) => `<td>${tex(c)}</td>`).join('')}</tr>`).join('')}</table>`
      : '';
    const words = sentence
      .map((p) =>
        typeof p === 'string'
          ? // a new sentence of HIS rule starts on its own line (owner, 2026-12-01): « … . L’opposé de … », « … ; a − (b − c) … »
            sentenceBreak(p)
              .map((t) => (t === '\n' ? '<br>' : `<span>${tex(t)}</span>`))
              .join('')
          : `<span class="pick">${p.o.map((o) => `<button class="chip${pick[p.id] === o ? ' on' : ''}" data-id="${p.id}" data-o="${o}">${tex(o)}</button>`).join('')}</span>`,
      )
      .join('');
    const L = html(
      `<div class="panel right"><h3>${title}</h3>${evidence ? '<p>Ce que le plateau t’a montré :</p>' : ''}${rows}<div class="sentence">${words}</div><button class="big go" id="ftest">Tester ma règle</button><div id="fseal"></div></div>`,
    );
    L.querySelectorAll('.chip').forEach(
      (c) =>
        (c.onclick = () => {
          if (G.busy) return;
          pick[c.dataset.id] = c.dataset.o;
          SFX.tick();
          render();
        }),
    );
    $('ftest').onclick = run;
  };
  const run = () => {
    if (G.busy) return;
    const holes = sentence.filter((p) => typeof p !== 'string');
    if (holes.some((p) => !pick[p.id]))
      return zero('Ta règle a encore un trou : choisis un mot pour chaque case.', null);
    const r = test ? test(pick) : { ok: holes.every((p) => pick[p.id] === p.a) };
    if (r.line) line(r.line);
    if (!r.ok) return bad(r.msg || 'Sur ce cas, ta règle ne donne pas ce que montre le plateau.');
    good();
    SFX.win();
    burst(300, 260, 'var(--unit)', 20);
    $('fseal').innerHTML =
      `<div class="seal"><b>Règle scellée : ${tex(seal.name)}</b><span>${tex(seal.rule)}</span></div>`;
    done(r.msg || `Ta règle tient sur un cas que tu n’avais jamais vu. Elle a un nom : ${seal.name}.`);
  };
  setSolver(async () => {
    sentence.filter((p) => typeof p !== 'string').forEach((p) => (pick[p.id] = p.a));
    render();
    await wait(300);
    run();
  });
  render();
}

/**
 * Fields of a written answer. template: strings and holes { a: number } or { a: '−', o: ['+', '−'] } (holes.js).
 * `prose`: a SENTENCE template (`isProseTemplate`) is laid as running text — its spaces kept, wrapping between words
 * inside its card, a box held to the word before it (`proseParts`; `.expr.prose` in slabYard.css).
 */
function fields(template, id, { prose = false } = {}) {
  let n = 0;
  const box = (p) => {
    const k = `${id}_${n++}`;
    return p.o
      ? `<button class="chip sign" id="${k}" data-v="" aria-label="le signe">?</button>`
      : `<input class="num" id="${k}" inputmode="numeric" autocomplete="off" aria-label="un nombre" style="--w:${p.w || 92}px">`;
  };
  const holesIn = template.filter((p) => typeof p !== 'string');
  const markup = prose
    ? proseParts(template)
        .map((t) =>
          'hole' in t
            ? box(holesIn[t.hole])
            : `${t.lead}${t.body ? `<span class="tp">${tex(pieceTex(t.body))}</span>` : ''}${t.trail}`,
        )
        .join('')
    : template
        .map((p) => (typeof p === 'string' ? (p.trim() ? `<span class="tp">${tex(pieceTex(p))}</span>` : '') : box(p)))
        .join('');
  const holes = holesOf(template);
  const node = (i) => $(`${id}_${i}`);
  const wire = () =>
    holes.forEach((p, i) => {
      if (p.o)
        node(i).onclick = () => {
          const e = node(i),
            at = p.o.indexOf(e.dataset.v);
          e.dataset.v = p.o[(at + 1) % p.o.length];
          e.textContent = e.dataset.v;
          e.classList.add('on');
          SFX.tick();
        };
    });
  /** What the boxes hold, as values (holes.js › holeValues). */
  const values = () =>
    holeValues(
      template,
      holes.map((p, i) => (p.o ? node(i).dataset.v : node(i).value)),
    );
  /** Marks each typed box and says whether the round accepts the answer. */
  const check = (v) => {
    holes.forEach((p, i) => {
      if (p.o) return;
      const ok = holeRight(p, v[i]);
      node(i).classList.toggle('bad', !ok);
      node(i).classList.toggle('good', ok);
    });
    return acceptHoles(template, v);
  };
  const solve = () =>
    answerOf(template).forEach((a, i) => {
      if (holes[i].o) {
        node(i).dataset.v = a;
        node(i).textContent = a;
      } else node(i).value = String(a);
    });
  return { markup, wire, values, check, solve };
}

/**
 * One written answer, as on paper: the student types the missing numbers. `evidence(values)` (optional): the claim the
 * answer makes — sent on the FIRST try only, never from the solver (core.js › answered, rules.js › roundEvidence).
 */
export function written({ title = 'À toi, par écrit', intro, prompt, template, help, bravo, lineText, evidence }) {
  zero(intro, '?');
  if (evidence) paperMode();
  const prose = isProseTemplate(template);
  const f = fields(template, 'w', { prose });
  html(
    `<div class="panel written"><div class="qsmall">${title}</div><p class="prompt">${tex(prompt)}</p><div class="expr${prose ? ' prose' : ''}">${f.markup}</div><button class="big go" id="wok" data-sy-check>Valider</button><p id="whelp" class="helpt"></p></div>`,
  );
  f.wire();
  const check = () => {
    if (G.busy) return;
    const v = f.values();
    const ok = f.check(v);
    answered({ spec: { evidence }, values: v, ok, context: 'trainer' });
    if (ok) {
      good();
      return done(bravo || 'Exact, et sans plateau.');
    }
    $('whelp').innerHTML = tex(help || '');
    bad(help || 'Une case ne va pas : refais le calcul terme par terme.');
  };
  $('wok').onclick = check;
  setSolver(async () => {
    f.solve();
    await wait(300);
    check();
  });
  line(lineText || prompt.replace(/<[^>]+>/g, ''));
}

/**
 * An exam-style exercise in several questions; a question opens when the one before is answered. A part may declare
 * `evidence(values)`: the first try of THAT question counts (context « case »: an exercise of the brevet).
 * The sheet takes the whole board, the side column folded (`wide`).
 */
export function brevet({ title, source = 'Défi brevet', statement, parts, bravo }) {
  wide();
  zero('Comme au brevet : tout est dans l’énoncé. Réponds question par question.', parts.length);
  if (parts.some((p) => p.evidence)) paperMode();
  const fs = parts.map((p, i) => fields(p.template, `b${i}`));
  html(`<div class="panel full sheet"><div class="tag">${source.toUpperCase()}</div><h3>${tex(title)}</h3><p class="stmt">${tex(statement)}</p>
    ${parts.map((p, i) => `<div class="part${i ? ' locked' : ''}" id="part${i}"><p class="pq"><b>${i + 1}.</b> ${tex(p.q)}</p><div class="expr">${fs[i].markup}<button class="big go small" id="bok${i}" data-sy-check="${i}">Valider</button><span class="helpt" id="bh${i}"></span></div></div>`).join('')}</div>`);
  /**
   * THE REPORT OF THE LESSON (owner, 2026-12-01): the sheet finished, one line per KEY its questions used (`part.key`) —
   * solid, or to play again, with the way back to that key's step. It never blocks: « Continuer » ends the step.
   */
  const ending = () => {
    const say = bravo || 'Exercice complet : chaque réponse est juste.';
    const keys = [...new Set(parts.map((p) => p.key).filter(Boolean))].filter((k) => keyStep(k));
    if (!keys.length) return done(say);
    const tally = (k) => {
      const mine = parts.map((p, i) => [p, i]).filter(([p]) => p.key === k);
      return { of: mine.length, ok: mine.filter(([, i]) => firstTry[i] === true).length };
    };
    const weak = keys.filter((k) => tally(k).ok < tally(k).of);
    html(`<div class="panel full center"><div class="report inpanel" data-sy-report>
      <h3>${tex(title)} : ton bilan</h3>
      <div class="rscore"><b>${firstTry.filter((v) => v === true).length}</b><span> / ${parts.length}</span><small>du premier coup</small></div>
      <div class="rskills">${keys
        .map((k) => {
          const st = keyStep(k),
            t = tally(k),
            solid = t.ok === t.of;
          return `<div class="rsk${solid ? ' ok' : ' weak'}"><span class="ri">${solid ? '✓' : '!'}</span>
            <div class="rn"><b>${st.icon} ${tex(st.key.name)}</b><small>${t.ok} / ${t.of} du premier coup${solid ? '' : ' · à rejouer'}</small></div>
            ${solid ? '' : `<div class="ract"><button class="rbtn" data-replay="${k}">Rejouer cette clé ▶</button></div>`}</div>`;
        })
        .join('')}</div>
      <p class="rnote">${
        weak.length
          ? 'Une clé à rejouer n’est pas un échec : c’est exactement ce qu’il te reste à consolider avant le brevet.'
          : 'Toutes les clés de la leçon tiennent, même sur un exercice de brevet.'
      }</p>
      <button class="big go" data-sy-report-go>Continuer ▶</button></div></div>`);
    zero(
      weak.length ? 'Voilà ton bilan : tu sais exactement quelle clé rejouer.' : 'Bilan parfait : la leçon est à toi.',
      '✓',
      weak.length ? '' : 'ok',
    );
    q('[data-sy-report-go]').onclick = () => done(say);
    q('[data-sy-report]')
      .querySelectorAll('[data-replay]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            thenKey(b.dataset.replay);
            done(`${say} Ensuite : on rejoue la clé choisie.`);
          }),
      );
  };
  let at = 0;
  const firstTry = parts.map(() => null); // each question: right at its first check?
  const check = (i) => {
    if (G.busy || i !== at) return;
    const v = fs[i].values();
    const ok = fs[i].check(v);
    if (firstTry[i] === null) firstTry[i] = ok;
    answered({ spec: parts[i], values: v, ok, context: 'case', part: i });
    if (!ok) {
      $(`bh${i}`).innerHTML = tex(parts[i].help || '');
      return bad(parts[i].help || 'Une case ne va pas : reprends ce calcul.');
    }
    good();
    SFX.pop();
    $(`part${i}`).classList.add('won');
    $(`bh${i}`).innerHTML = tex(parts[i].ok || '✔');
    $(`bh${i}`).classList.add('okt');
    at++;
    chest(parts.length - at);
    if (at === parts.length) return ending();
    $(`part${at}`).classList.remove('locked');
  };
  fs.forEach((f, i) => {
    f.wire();
    $(`bok${i}`).onclick = () => check(i);
  });
  setSolver(async () => {
    while (at < parts.length && !G.busy) {
      fs[at].solve();
      await wait(250);
      check(at);
      await wait(250);
    }
    await wait(500);
    q('[data-sy-report-go]')?.click();
  });
  line(title);
}

/** The revision page of the lesson: its rules, an example worked out, the traps, the words. The whole board. */
export function fiche({ rules, example, traps, words }) {
  wide();
  zero('Ta fiche : tout ce que tu as forgé dans cette leçon, sur un seul écran.', '✓');
  html(`<div class="panel full"><div class="fiche">
    <div class="col"><section class="grow"><h4>Les règles forgées</h4>${rules.map((r) => `<div class="r"><b>${tex(r.rule)}</b><small>${tex(r.name)} — ex. ${tex(r.ex)}</small></div>`).join('')}</section>
      <section><h4>Un exemple pas à pas</h4>${example.map((l) => `<p class="ex">${tex(l)}</p>`).join('')}</section></div>
    <div class="col"><section><h4>Les pièges</h4><ul>${traps.map((t) => `<li>${tex(t)}</li>`).join('')}</ul></section>
      <section class="grow"><h4>Les mots</h4>${words.map(([w, d]) => `<p><b>${tex(w)}</b> : ${tex(d)}</p>`).join('')}</section>
      <button class="big go" id="fok">J’ai tout relu ✔</button></div></div></div>`);
  const ok = () =>
    !G.busy && done('Leçon bouclée. La fiche reste ouverte depuis la carte.', { quiet: true, chestText: '✓' });
  $('fok').onclick = ok;
  setSolver(async () => ok());
  line('La fiche de la leçon');
}
