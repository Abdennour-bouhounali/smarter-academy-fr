/**
 * The rounds that are not a hand gesture on slabs: a story, a warm-up quiz, a timed sprint, the rule forge (the student
 * writes HIS rule and the board tests it on a case he has not seen), a written answer, an exam sheet, the revision page.
 * Same contract as `gestures.js`: one call sets up one round and ends with `done()`; each registers a solver.
 */
import {
  G,
  $,
  html,
  clearStage,
  wait,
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
} from './core.js';

const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
const minus = (s) => String(s).trim().replace(/−/g, '-').replace(/\s+/g, '').replace(',', '.');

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
    if (p.zero) zero(p.zero, p.chest ?? '?');
    line(p.line || '…');
    html(
      `<div class="caption"><div><b>${p.who || 'ZÉRO'}</b></div><span>${p.say}</span><button class="big go" id="snext">${i === panels.length - 1 ? 'C’est parti ▸' : 'Continuer ▸'}</button></div>`,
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
export function quiz({ title = 'Échauffement', intro, items, bravo = 'Tout est en place pour la suite.' }) {
  let i = 0;
  zero(intro, items.length);
  const show = () => {
    const it = items[i],
      opts = shuffle(it.o.map((t, k) => ({ t, ok: k === it.a })));
    line(it.line || title);
    const L = html(
      `<div class="panel center"><div class="qsmall">${title} · ${i + 1} / ${items.length}</div><div class="qbig">${it.q}</div><div class="opts">${opts.map((o) => `<button class="big" data-ok="${o.ok ? 1 : 0}">${o.t}</button>`).join('')}</div></div>`,
    );
    L.querySelectorAll('.opts .big').forEach(
      (b) =>
        (b.onclick = () => {
          if (G.busy || b.disabled) return;
          if (b.dataset.ok === '1') {
            good();
            SFX.pop();
            b.classList.add('right');
            L.querySelectorAll('.opts .big').forEach((o) => (o.disabled = true));
            chest(items.length - i - 1);
            if (it.yes) zero(it.yes, null);
            setTimeout(() => {
              if (++i >= items.length) done(bravo);
              else show();
            }, 520);
          } else {
            b.classList.add('wrong');
            b.disabled = true;
            bad(it.why || 'Regarde encore : ce n’est pas ce que donne le calcul.');
          }
        }),
    );
  };
  setSolver(async () => {
    while (!G.busy) {
      document.querySelector('#html [data-ok="1"]:not(:disabled)')?.click();
      await wait(650);
    }
  });
  show();
}

/** A timed run of bare calculations made by `gen()`. The stars come from the score, not from the misses. */
export function sprint({ title = 'Le sprint', intro, seconds = 60, gen, goals = [6, 9, 12] }) {
  let score = 0,
    left = seconds,
    timer = 0,
    running = false;
  zero(intro, '0');
  line(`${title} : ${seconds} secondes`);
  const finish = () => {
    clearInterval(timer);
    running = false;
    const stars = score >= goals[2] ? 3 : score >= goals[1] ? 2 : score >= goals[0] ? 1 : 0;
    if (!stars) {
      html(
        `<div class="panel center"><div class="qbig">${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}</div><p>Il en faut ${goals[0]} pour passer. Les mêmes calculs reviennent : tu vas plus vite à chaque essai.</p><button class="big go" id="sgo">Rejouer</button></div>`,
      );
      $('sgo').onclick = start;
      return zero(`Presque : ${score}. Encore un essai ?`, score, 'sad');
    }
    setStars(stars);
    html(
      `<div class="panel center"><div class="qsmall">${title}</div><div class="qbig">${score} bonnes réponses</div><p>${goals[0]} : ★ · ${goals[1]} : ★★ · ${goals[2]} : ★★★</p></div>`,
    );
    done(`${score} calculs justes en ${seconds} secondes.`, { chestText: String(score) });
  };
  const ask = () => {
    const it = gen(),
      opts = shuffle(it.o.map((t, k) => ({ t, ok: k === it.a })));
    const L = html(
      `<div class="panel center"><div class="timer"><i id="tbar" style="width:${(left / seconds) * 100}%"></i></div><div class="score">★ ${score}</div><div class="qbig">${it.q}</div><div class="opts">${opts.map((o) => `<button class="big" data-ok="${o.ok ? 1 : 0}">${o.t}</button>`).join('')}</div></div>`,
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
    timer = setInterval(() => {
      left -= 0.1;
      const b = $('tbar');
      if (b) b.style.width = `${Math.max(0, (left / seconds) * 100)}%`;
      if (left <= 0) finish();
    }, 100);
  };
  html(
    `<div class="panel center"><div class="qsmall">${title}</div><div class="qbig">${seconds} secondes, un calcul à la fois</div><p>Une bonne réponse : +1. Une erreur : −2 secondes. ${goals[0]} pour passer, ${goals[2]} pour les trois étoiles.</p><button class="big go" id="sgo">Partir</button></div>`,
  );
  $('sgo').onclick = start;
  setSolver(async () => {
    if (!running) start();
    score = goals[2];
    chest(score);
    await wait(200);
    finish();
  });
  G.onLeave = () => clearInterval(timer);
}

/**
 * The rule forge: the student reads HIS evidence, writes HIS rule by choosing the words of a sentence, and the board
 * tests it on a case he has not seen. `test(choices)` draws that case and returns { ok, msg, line }.
 * sentence: strings and { id, o: [options], a: the right option }.
 */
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
  idle?.();
  line(lineText);
  const render = () => {
    const rows = evidence
      ? `<table class="ev"><tr>${evidence.head.map((h) => `<th>${h}</th>`).join('')}</tr>${evidence.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`
      : '';
    const words = sentence
      .map((p) =>
        typeof p === 'string'
          ? p
          : `<span class="pick">${p.o.map((o) => `<button class="chip${pick[p.id] === o ? ' on' : ''}" data-id="${p.id}" data-o="${o}">${o}</button>`).join('')}</span>`,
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
    $('fseal').innerHTML = `<div class="seal">Règle scellée : ${seal.name}\n${seal.rule}</div>`;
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

/** Fields of a written answer. template: strings and holes { a: number } or { a: '−', o: ['+', '−'] }. */
function fields(template, id) {
  let n = 0;
  const markup = template
    .map((p) => {
      if (typeof p === 'string') return `<span>${p}</span>`;
      const k = `${id}_${n++}`;
      return p.o
        ? `<button class="chip" id="${k}" data-v="">?</button>`
        : `<input class="num" id="${k}" inputmode="numeric" autocomplete="off" style="width:${p.w || 70}px">`;
    })
    .join('');
  const holes = template.filter((p) => typeof p !== 'string');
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
  const read = (i) => (holes[i].o ? node(i).dataset.v : minus(node(i).value));
  const right = (i) => (holes[i].o ? read(i) === holes[i].a : read(i) !== '' && Number(read(i)) === holes[i].a);
  const check = () => {
    let ok = true;
    holes.forEach((p, i) => {
      const good1 = right(i);
      ok = ok && good1;
      if (!p.o) {
        node(i).classList.toggle('bad', !good1);
        node(i).classList.toggle('good', good1);
      }
    });
    return ok;
  };
  const solve = () =>
    holes.forEach((p, i) => {
      if (p.o) {
        node(i).dataset.v = p.a;
        node(i).textContent = p.a;
      } else node(i).value = String(p.a);
    });
  return { markup, wire, check, solve };
}

/** One written answer, as on paper: the student types the missing numbers. */
export function written({ title = 'À toi, par écrit', intro, prompt, template, help, bravo, lineText }) {
  zero(intro, '?');
  const f = fields(template, 'w');
  html(
    `<div class="panel center"><div class="qsmall">${title}</div><p>${prompt}</p><div class="expr">${f.markup}</div><button class="big go" id="wok">Valider</button><p id="whelp" class="helpt"></p></div>`,
  );
  f.wire();
  const check = () => {
    if (G.busy) return;
    if (f.check()) {
      good();
      return done(bravo || 'Exact, et sans plateau.');
    }
    $('whelp').textContent = help || '';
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

/** An exam-style exercise in several questions; a question opens when the one before is answered. */
export function brevet({ title, source = 'Défi brevet', statement, parts, bravo }) {
  zero('Comme au brevet : tout est dans l’énoncé. Réponds question par question.', parts.length);
  const fs = parts.map((p, i) => fields(p.template, `b${i}`));
  html(`<div class="panel full sheet"><div class="tag">${source.toUpperCase()}</div><h3>${title}</h3><p>${statement}</p>
    ${parts.map((p, i) => `<div class="part${i ? ' locked' : ''}" id="part${i}"><p><b>${i + 1}.</b> ${p.q}</p><div class="expr">${fs[i].markup}<button class="big go" id="bok${i}" style="font-size:.95rem;padding:8px 14px">Valider</button></div><p class="helpt" id="bh${i}"></p></div>`).join('')}</div>`);
  let at = 0;
  const check = (i) => {
    if (G.busy || i !== at) return;
    if (!fs[i].check()) {
      $(`bh${i}`).textContent = parts[i].help || '';
      return bad(parts[i].help || 'Une case ne va pas : reprends ce calcul.');
    }
    good();
    SFX.pop();
    $(`part${i}`).classList.add('won');
    $(`bh${i}`).textContent = parts[i].ok || '✔';
    $(`bh${i}`).style.color = 'var(--ok)';
    at++;
    chest(parts.length - at);
    if (at === parts.length) return done(bravo || 'Exercice complet : chaque réponse est juste.');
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
  });
  line(title);
}

/** The revision page of the lesson: its rules, an example worked out, the traps, the words. */
export function fiche({ rules, example, traps, words }) {
  zero('Ta fiche : tout ce que tu as forgé dans cette leçon, sur un seul écran.', '✓');
  html(`<div class="panel full"><div class="fiche">
    <div class="col"><section style="flex:1"><h4>Les règles forgées</h4>${rules.map((r) => `<div class="r"><b>${r.rule}</b><small>${r.name} — ex. ${r.ex}</small></div>`).join('')}</section>
      <section><h4>Un exemple pas à pas</h4>${example.map((l) => `<p>${l}</p>`).join('')}</section></div>
    <div class="col"><section><h4>Les pièges</h4><ul>${traps.map((t) => `<li>${t}</li>`).join('')}</ul></section>
      <section style="flex:1"><h4>Les mots</h4>${words.map(([w, d]) => `<p><b>${w}</b> : ${d}</p>`).join('')}</section>
      <button class="big go" id="fok">J’ai tout relu ✔</button></div></div></div>`);
  const ok = () =>
    !G.busy && done('Leçon bouclée. La fiche reste ouverte depuis la carte.', { quiet: true, chestText: '✓' });
  $('fok').onclick = ok;
  setSolver(async () => ok());
  line('La fiche de la leçon');
}
