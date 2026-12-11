/**
 * KIT2D — THE BREVET COPY (GAME_WORLD.md §0 A15, « kit2d »). Born in « Ligne Express » (owner, 2026-12-06: « a game to
 * teach real students who have exams too »; 2026-12-08: « display it automatically without the need to click the
 * button … bigger and centred »).
 *
 * A copy is `{ ask, lines, table? }`: `ask` the situation as an exam question (« 1) … 2) … » split into its parts; a
 * `table` of data is drawn under the given), `lines` his
 * model answer with HOLES — `[[48]]` a number he TYPES, `[[√45]]` a number he types UNDER a √ (an exact value: the
 * radicand is never printed beside the hole, so the line before it is not given away), `[[est|n’est pas|…]]` a word he
 * PICKS (the first is right; they are dealt anew). « Vérifier ma copie ✓ » marks each hole; a wrong one turns red and KEEPS HIS VALUE — the right one is
 * never filled in (§0 A8). All right: `done(firstTry)` once « Copie parfaite » is said.
 *
 *   const brevetCopy = createCopy({ el, tex, on, sfx, say, afterVoice, burstAt, shuffle, typed, prefix: 'k2', rand });
 *   const card = brevetCopy(spec, (firstTry) => …);          // the card (the walk reads `card.<prefix>Holes`)
 *   copyOver(view, card, { draggable, later, prefix });       // over the whole place, centred, the scene veiled
 * The copy opens BY ITSELF once the sentence before it is said: `afterVoice(() => copyOver(…))`.
 */
import { KIT_SAY, copyVoice, wrongSentence } from './feedback';

/** A line of a copy → its parts, PURE: { kind: 'text', text } · { kind: 'num', value, root? } · { kind: 'pick', words }. */
export function parseCopyLine(line) {
  return line
    .split(/(\[\[[^\]]+\]\])/)
    .map((part) => {
      const m = part.match(/^\[\[([^\]]+)\]\]$/);
      if (!m) return part ? { kind: 'text', text: part } : null;
      const words = m[1].split('|');
      if (words.length > 1) return { kind: 'pick', words };
      return m[1].startsWith('√') ? { kind: 'num', value: m[1].slice(1), root: true } : { kind: 'num', value: m[1] };
    })
    .filter(Boolean);
}

/** The question's parts: the given, then « 1) … », « 2) … » — split OUTSIDE the formulas only (« (x - 2) - 3x » is
 * one formula, not a part « 2) »). PURE. */
export function askParts(ask) {
  const parts = [''];
  ask.split(/(\$[^$]*\$)/).forEach((seg, i) => {
    if (i % 2) {
      parts[parts.length - 1] += seg;
      return;
    }
    const [first, ...rest] = seg.split(/ (?=\d\) )/);
    parts[parts.length - 1] += first;
    parts.push(...rest);
  });
  return parts;
}

/** Is a hole right? `part` from `parseCopyLine`, `value` what he typed or picked (null: nothing). PURE. */
export function holeRight(part, value, typed) {
  if (part.kind === 'pick') return value === part.words[0];
  if (part.kind === 'num') return value !== null && value !== undefined && typed(value) === typed(part.value);
  return true;
}

/**
 * A copy's TABLE of data (`spec.table`: { head, rows }, cells in the lesson's own writing — a brevet's table of classes
 * and counts), drawn between the given and its questions; a row's first cell is its name. `tex`: the kit's. PURE.
 */
export const copyTable = (table, tex, prefix = 'k2') =>
  table
    ? `<table class="${prefix}-copy__table" data-${prefix}-copy-table><thead><tr>${table.head
        .map((h) => `<th>${tex(h)}</th>`)
        .join('')}</tr></thead><tbody>${table.rows
        .map((row) => `<tr>${row.map((c, i) => (i ? `<td>${tex(c)}</td>` : `<th>${tex(c)}</th>`)).join('')}</tr>`)
        .join('')}</tbody></table>`
    : '';

/** Every hole of a copy, in order, with its right fill: what a test fills (`[[…]]` → '48' or 'est'). PURE. */
export const holesOf = (spec) =>
  spec.lines.flatMap((line) =>
    parseCopyLine(line)
      .filter((p) => p.kind !== 'text')
      .map((p) => (p.kind === 'pick' ? p.words[0] : p.value)),
  );

export function createCopy(d) {
  const { el, tex, on, sfx, say, afterVoice, burstAt = () => {}, shuffle, typed, prefix = 'k2' } = d;
  const P = prefix;
  return function brevetCopy(spec, done) {
    const card =
      el(`<div class="${P}-copy" data-${P}-copy><div class="${P}-copy__tag">📝 Comme au brevet <small>rédige la réponse</small></div>
      <div class="${P}-copy__ask">${askParts(spec.ask)
        .map(
          (part, k) =>
            `<p class="${k ? `${P}-copy__q` : `${P}-copy__given`}">${tex(part)}</p>${k ? '' : copyTable(spec.table, tex, P)}`,
        )
        .join('')}</div><h4 class="${P}-copy__mine">Ta réponse</h4><div class="${P}-copy__lines"></div></div>`);
    const holes = [];
    const lines = card.querySelector(`.${P}-copy__lines`);
    spec.lines.forEach((line, li) => {
      const row = el(`<div class="${P}-copy__line" data-${P}-line="${li}"></div>`);
      parseCopyLine(line).forEach((part) => {
        if (part.kind === 'text') {
          row.insertAdjacentHTML('beforeend', `<span>${tex(part.text)}</span>`);
          return;
        }
        if (part.kind === 'pick') {
          const pickBox = el(`<span class="${P}-pick"></span>`);
          let chosen = null;
          shuffle(part.words).forEach((wd) => {
            const b = el(
              `<button class="${P}-pick__w" data-${P}-word="${wd.replace(/"/g, '&quot;')}">${tex(wd)}</button>`,
            );
            b.onclick = () => {
              sfx.tap();
              chosen = wd;
              pickBox.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === b));
              pickBox.classList.remove('is-no', 'is-ok');
            };
            pickBox.appendChild(b);
          });
          holes.push({
            node: pickBox,
            line: li,
            ok: () => holeRight(part, chosen, typed),
            filled: () => chosen !== null,
            right: part.words[0],
          });
          row.appendChild(pickBox);
          return;
        }
        const input = el(
          `<input class="${P}-hole" inputmode="decimal" autocomplete="off" maxlength="7" data-${P}-hole/>`,
        );
        on(input, 'input', () => {
          input.value = input.value
            .replace(/[−–]/g, '-')
            .replace(/[^\d,.-]/g, '')
            .replace(/(?!^)-/g, '');
          input.classList.remove('is-no', 'is-ok');
        });
        holes.push({
          node: input,
          line: li,
          ok: () => holeRight(part, input.value, typed),
          filled: () => input.value.trim() !== '',
          right: part.value,
        });
        if (part.root) {
          const under = el(
            `<span class="${P}-hole-root" data-${P}-hole-root><span class="${P}-hole-root__surd">${tex('$\\surd$')}</span></span>`,
          );
          under.appendChild(input);
          row.appendChild(under);
        } else row.appendChild(input);
      });
      lines.appendChild(row);
    });
    const check = el(
      `<button class="${P}-btn ${P}-btn--go" data-${P}-btn="copy-check">${tex('Vérifier ma copie ✓')}</button>`,
    );
    card.appendChild(check);
    // a test's handle: the right fill of each hole, in order
    card[`${P}Holes`] = holes;
    let checks = 0; // a copy right at its FIRST complete check is a first-try success
    check.onclick = () => {
      if (holes.some((h) => !h.filled())) {
        sfx.bad();
        say(KIT_SAY.copyEmpty, 'bad');
        return;
      }
      checks += 1;
      const bad = holes.filter((h) => !h.ok());
      holes.forEach((h) => {
        h.node.classList.toggle('is-ok', h.ok());
        h.node.classList.toggle('is-no', !h.ok());
      });
      if (bad.length) {
        sfx.bad();
        const rows = [...new Set(bad.map((h) => h.line + 1))];
        say(wrongSentence(bad.length, rows), 'bad', { voice: copyVoice(bad.length, rows) });
        return;
      }
      sfx.good();
      burstAt(card, 'Copie parfaite ✍️');
      say(KIT_SAY.copyOk, 'good');
      check.disabled = true;
      card.querySelectorAll(`input, .${P}-pick button`).forEach((x) => (x.disabled = true));
      afterVoice(() => done(checks === 1), 900); // what follows comes once « Copie parfaite » is said
    };
    return card;
  };
}

/**
 * The copy over the place (owner, 2026-12-08: « bigger and centered in the middle »): over the whole place, the scene
 * veiled behind it (`is-copying` on the view), a grip to move it, the first hole takes the caret — unless he is already
 * typing in the copy (never steal his focus). → the card.
 */
export function copyOver(view, card, { draggable, later, prefix = 'k2' }) {
  card.classList.add(`${prefix}-copy--scene`);
  card.insertAdjacentHTML('afterbegin', `<div class="${prefix}-grip" data-${prefix}-grip title="Déplacer">⠿</div>`);
  view.classList.add('is-copying');
  view.appendChild(card);
  draggable(card);
  const first = card.querySelector('input');
  if (first) later(() => !card.contains(document.activeElement) && first.focus(), 80);
  return card;
}
