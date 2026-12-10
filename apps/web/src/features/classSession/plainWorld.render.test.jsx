import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import LessonBoard, { AskCard, ruleLine } from './LessonBoard';
import { askDealt, askProof, askWords, boardAskOf, situationProof, BRIDGE_WORLD } from './lessonScripts';
import { rng } from '../../lessons/common/gameworld/kit/random';

// the board's layers (pen, pointer) are portals into `document.body`: no DOM here, they draw nothing
vi.mock('react-dom', async (orig) => ({ ...(await orig()), createPortal: () => null }));
globalThis.document ??= { body: null };

/**
 * A board in a world WITHOUT bridges (2026-12-03): the flat worlds (`slab-yard`, `grand-zoom`, `riddle-isle`,
 * `number-gallery`) open on their own real situation, never on the plank bridge of « L’archipel des diviseurs »; an
 * answer card may be a formula, drawn by KaTeX; a rule without examples (`math`, `notes`) is still named and copied.
 */
const noop = () => {};
const board = (steps, world, rules = {}) =>
  renderToString(
    <LessonBoard
      script={{ title: 'Leçon', steps }}
      rules={rules}
      askWorld={world}
      students={[]}
      seating={{}}
      memo={{ step: 0, log: [], readers: [], sealed: false }}
      setMemo={noop}
      onEndTest={noop}
      onExit={noop}
    />,
  );
const sit = {
  id: 's',
  kind: 'situation',
  chapter: 'On découvre',
  title: 'Un terrain carré',
  text: 'Un terrain carré a une aire de $49$ m².',
  facts: ['$49$ m²', '$x^2 = 49$'],
  question: 'Combien mesure son côté ?',
  after: '$7^2 = 49$ : le côté mesure $7$ m.',
  cue: 'Qui propose une longueur ?',
};
const bridged = { ...sit, id: 'b', bridge: { a: 12, b: 5 } };

describe('la séance en classe — the drawing of a board comes from its world', () => {
  it('draws the plank bridge only in its own world, unless the world content says otherwise', () => {
    expect(BRIDGE_WORLD).toBe('divisor-isles');
    expect(boardAskOf({}, 'divisor-isles')).toBe('bridge');
    expect(boardAskOf(null, 'divisor-isles')).toBe('bridge');
    for (const w of ['tunable-world', 'ligne-express', 'talent-show', 'science-stand', 'nile-pyramids', undefined]) {
      expect(boardAskOf({ rules: {} }, w), String(w)).toBe('none');
    }
    expect(boardAskOf({ boardAsk: 'none' }, 'divisor-isles')).toBe('none');
    expect(boardAskOf({ boardAsk: 'bridge' }, 'tunable-world')).toBe('bridge');
    expect(boardAskOf({ boardAsk: 'whatever' }, 'tunable-world')).toBe('none');
  });

  it('a situation builds its bridge only when it has one AND its world draws bridges', () => {
    expect(situationProof(bridged, 'bridge')).toBe('bridge');
    expect(situationProof(bridged, undefined)).toBe('bridge'); // the board's default, every lesson before this rule
    expect(situationProof(bridged, 'none')).toBe('none');
    expect(situationProof(sit, 'bridge')).toBe('none');
    expect(situationProof(sit, undefined)).toBe('none');
  });
});

describe('la séance en classe — a situation on its plain card', () => {
  it('shows the lesson’s own situation — its words, its data in KaTeX, its question — and no bridge', () => {
    const html = board([sit], 'none');
    expect(html).toContain('data-cs-situation="card"');
    expect(html).toContain('data-cs-sit-facts="2"');
    expect(html).toContain('katex');
    expect(html).toContain('Combien mesure son côté ?');
    expect(html).not.toContain('data-cs-sit-try');
    expect(html).not.toContain('bbar');
    // what the class finds waits for the teacher
    expect(html).toContain('data-cs-sit-reveal');
    expect(html).not.toContain('data-cs-sit-after');
  });

  it('a flat world never gets the bridge, even when the step carries one', () => {
    const html = board([bridged], 'none');
    expect(html).toContain('data-cs-situation="card"');
    expect(html).not.toContain('data-cs-sit-try');
  });

  it('draws its figure as an ask’s, at the inline end', () => {
    const figure = {
      points: { A: [0, 0], B: [7, 0], C: [7, 7], D: [0, 7] },
      segments: [{ from: 'A', to: 'B', label: '?' }, ['B', 'C'], ['C', 'D'], ['D', 'A']],
      ariaLabel: 'Un terrain carré',
    };
    const html = board([{ ...sit, figure }], 'none');
    expect(html).toContain('cs-askstep--figure');
    expect(html).toContain('data-geo-figure');
    expect(html.indexOf('data-cs-figure')).toBeLessThan(html.indexOf('cs-askstep__body'));
  });

  it('keeps the bridge situation of the bridge’s world exactly as it was', () => {
    const before = board([bridged], undefined);
    expect(before).toContain('data-cs-sit-try');
    expect(before).not.toContain('data-cs-situation');
    expect(board([bridged], 'bridge')).toBe(before);
  });
});

describe('la séance en classe — answer cards in KaTeX, dealt anew', () => {
  const ask = {
    id: 'q',
    kind: 'ask',
    chapter: 'On découvre',
    title: 'T',
    text: 'Le carré a une aire de $49$.',
    question: 'Quelle écriture donne $x^2 - 49$ ?',
    options: ['$(x - 7)(x + 7)$', '$(x - 7)^2$', '$(x - 49)(x + 49)$'],
    answer: ['$(x - 7)(x + 7)$'],
    words: { card: 'Écriture', held: 'Convient', fell: 'Ne convient pas' },
    after: '$(x - 7)(x + 7) = x^2 - 49$',
    cue: 'Q',
  };
  it('draws a formula card and a formula question through KaTeX', () => {
    const html = board([ask], 'none');
    expect(html).toContain('data-math=""');
    expect((html.match(/class="katex"/g) ?? []).length).toBeGreaterThanOrEqual(5); // text, question, three cards
    expect(html).not.toContain('>$(x - 7)');
    const card = renderToString(
      <AskCard step={ask} option={ask.options[0]} proof="none" words={askWords(ask)} picked checked onPick={noop} />,
    );
    expect(card).toContain('katex');
    expect(card).toContain('is-held');
  });

  it('keeps a plain number card exactly as before: no KaTeX, no mark', () => {
    const planks = { ...ask, id: 'p', a: 12, options: [3, 5], answer: [3], words: undefined, question: 'Laquelle ?' };
    const card = renderToString(
      <AskCard step={planks} option={5} proof="bridge" words={askWords(planks)} picked={false} checked={false} />,
    );
    expect(card).toContain('<b dir="ltr">5</b>');
  });

  it('deals the cards anew when they are not planks over a bridge, a figure station too', () => {
    const many = { ...ask, options: [1, 2, 3, 4, 5, 6] };
    const proof = askProof(many, 'none');
    const orders = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => askDealt(many, proof, rng(seed)).join()));
    expect(orders.size).toBeGreaterThan(1);
    for (const o of orders) expect(o.split(',').map(Number).sort()).toEqual([1, 2, 3, 4, 5, 6]);
    // a figure station is dealt too (its cards are values, none drawn at a place of the figure)
    const fig = { ...many, figure: {} };
    expect(
      new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => askDealt(fig, proof, rng(seed)).join())).size,
    ).toBeGreaterThan(1);
    // a bridge's planks, and a step that asks for it (`keepOrder`), keep the script's order
    expect(askDealt(many, 'bridge', rng(3))).toBe(many.options);
    expect(askDealt({ ...fig, keepOrder: true }, 'none', rng(3))).toBe(many.options);
  });
});

describe('la séance en classe — a rule whose examples are sentences with formulas', () => {
  // the shape `vault/rules.js › vaultLesson` hands: its lines again as `\text{…}` (holding `$…$`), a note with `$…$`
  const lines = ['pour l’image de $5$ par $g$ : on remplace $x$ par $5$', '$g(5) = 4 \\times 5 + 3 = 23$'];
  const rules = {
    k: {
      title: 'La clé',
      icon: '🔑',
      lines,
      math: [`\\text{${lines[0]}}`, `\\text{${lines[1]}}`, '\\text{sur l’axe $x$, on lit $f(x)$}', 'f(2) = 7'],
      notes: ['Pour l’image de $x$ : on remplace, puis on calcule.'],
    },
  };
  const raw = (html) => html.replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ');
  it('never draws `$` nor `\\text` as text, on the name card and in the copybook', () => {
    const name = board([{ id: 'n', kind: 'name', chapter: 'On nomme', tablet: 'k', cue: 'Q' }], 'none', rules);
    const copy = board(
      [{ id: 't', kind: 'trace', chapter: 'On écrit', title: 'T', tablets: ['k'], cue: 'Q' }],
      'none',
      rules,
    );
    for (const html of [name, copy]) {
      expect(raw(html)).not.toMatch(/\$|\\text|\\displaystyle/);
      expect(html).toContain('katex');
    }
    expect(raw(name)).toContain('on remplace, puis on calcule.');
    expect(raw(name)).toContain('sur l’');
    // a line restated as an example is not written twice
    expect(raw(name).match(/on remplace/g)).toHaveLength(2); // the line, and the note — not the restated example
  });
});

describe('la séance en classe — a rule line written as a bare formula', () => {
  it('is typeset as one formula; a sentence, or a line already marked, stays as written', () => {
    expect(ruleLine('a² − b² = (a + b)(a − b)')).toBe('$a^{2} - b^{2} = (a + b)(a - b)$');
    expect(ruleLine('A × B = 0')).toBe('$A \\times  B = 0$');
    expect(ruleLine('x = √a ou x = −√a')).toBe('x = √a ou x = −√a'); // a French word: the lesson marks it
    expect(ruleLine('f(x) = b : on résout')).toBe('f(x) = b : on résout');
    expect(ruleLine('remplacer $x$, puis calculer')).toBe('remplacer $x$, puis calculer');
    expect(ruleLine('a⁻ⁿ = 1 / aⁿ')).toBe('a⁻ⁿ = 1 / aⁿ'); // a sign KaTeX would not read
  });
});

describe('la séance en classe — a stressed word of a rule', () => {
  it('draws `*un seul*` as emphasis, never its asterisks, in the lines and the notes', () => {
    const rules = {
      k: {
        title: 'La clé',
        icon: '🔑',
        lines: ['à chaque nombre $x$, *un seul* nombre'],
        math: ['f(3) = 15'],
        notes: ['*une seule* image'],
      },
    };
    const name = board([{ id: 'n', kind: 'name', chapter: 'On nomme', tablet: 'k', cue: 'Q' }], 'none', rules);
    const copy = board(
      [{ id: 't', kind: 'trace', chapter: 'On écrit', title: 'T', tablets: ['k'], cue: 'Q' }],
      'none',
      rules,
    );
    expect(name).toContain('<em>un seul</em>');
    expect(name).toContain('<em>une seule</em>');
    expect(copy).toContain('<em>un seul</em>');
    expect(name).not.toMatch(/\*un seul\*|\*une seule\*/);
  });
});

describe('la séance en classe — a rule without examples', () => {
  const rules = { k: { title: 'La clé', icon: '🔑', lines: ['Une ligne avec $a^2 - b^2$.'] } };
  it('is named and copied without crashing, its lines only', () => {
    const name = board([{ id: 'n', kind: 'name', chapter: 'On nomme', tablet: 'k', cue: 'Q' }], 'none', rules);
    expect(name).toContain('data-cs-name="k"');
    expect(name).not.toContain('cs-name__pairs');
    expect(name).not.toContain('cs-name__notes');
    const copy = board(
      [{ id: 't', kind: 'trace', chapter: 'On écrit', title: 'T', tablets: ['k'], cue: 'Q' }],
      'none',
      rules,
    );
    expect(copy).toContain('data-cs-trace="1"');
    expect(copy).toContain('katex');
  });
});
