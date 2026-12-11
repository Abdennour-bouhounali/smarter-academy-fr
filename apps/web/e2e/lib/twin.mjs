// THE TWIN OF A WALK (`E2E_RESUME=1`): does the student come back EXACTLY where he left, inside the stage? (founder,
// 2026-12-11; gameworld/kit2d/resume.js). At every screenshot taken inside a stage of a flat world, the save of that very
// moment is given to a second browser, which opens the lesson and presses « Reprendre »: its stage must be the same, node
// by node — the drawing, the question, the typed numbers, the buttons, the window open, what Zéro's card says.
// It costs one page load per screenshot: run it on a world after a change of the kit or of its places.

/** What the stage shows, one line per node: what the student sees and what he has typed; never what only moves by itself. */
const signature = (P) => {
  const skip = new Set([
    'is-now',
    'is-pop',
    'is-happy',
    'is-oops',
    'is-new',
    'is-next',
    'is-playing',
    'is-paused',
    'is-speaking',
    'has-voice',
    'has-value',
  ]);
  const out = [];
  // a style as « prop: value » pairs in order, however it was written (by hand or by the CSSOM), its fitted size left out
  const styleOf = (v) =>
    v
      .split(';')
      .map((d) => d.split(':').map((x) => x.trim().replace(/\s+/g, ' ')))
      .filter(([k, x]) => k && x !== undefined && k !== 'font-size')
      .map(([k, ...x]) => `${k}: ${x.join(':')}`)
      .sort()
      .join('; ');
  const num = (v) => v.replace(/-?\d+\.\d+(e-?\d+)?/g, (x) => String(Math.round(Number(x))));
  const walk = (n, depth) => {
    if (n.nodeType === 3) {
      const t = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (t) out.push(`${depth} « ${t} »`);
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.matches(`.${P}-say__voice, [data-${P}-play]`)) return;
    if (n.matches('.katex')) {
      out.push(`${depth} tex ${n.querySelector('annotation')?.textContent ?? n.textContent}`);
      return;
    }
    const word = n.tagName === 'SPAN' && n.classList.contains(`${P}-w`);
    // a text the voice is reading is cut in words (its highlight): the same text. Made of text, words and formulas
    // only, it is ONE line, each formula written by its source, cut in words or not (a replay is silent)
    // (the voice cuts words inside inline formatting too: <b>, <em>…, read through)
    const flat = (m) =>
      [...m.childNodes].every(
        (c) =>
          c.nodeType === 3 ||
          (c.nodeType === 1 && (c.matches('.katex') || (c.matches(`.${P}-w, b, i, em, strong, sup, sub`) && flat(c)))),
      );
    const text = (m) =>
      [...m.childNodes]
        .map((c) =>
          c.nodeType === 3
            ? c.nodeValue
            : c.matches('.katex')
              ? ` ⟦${c.querySelector('annotation')?.textContent ?? c.textContent}⟧ `
              : text(c),
        )
        .join('');
    if (
      n.childNodes.length &&
      [...n.childNodes].some((c) => c.nodeType === 3 || c.matches(`.${P}-w, .katex`)) &&
      flat(n)
    ) {
      const t = text(n)
        .replace(/\s+/g, ' ')
        .replace(/ ?(⟦|⟧) ?/g, '$1')
        .trim();
      out.push(`${depth} ${n.tagName} « ${t} »`);
      return;
    }
    if (!word) {
      const cls = [...n.classList]
        .filter((c) => !skip.has(c))
        .sort()
        .join('.');
      const at = [...n.attributes]
        .filter((a) => !/^(class|id|data-k2-tok|data-lx-tok|data-k2-read|data-lx-read|title)$/.test(a.name))
        // an emptied style draws nothing; a size fitted to its box (fitWidth, fitText) is layout, not his state
        .map((a) => (a.name === 'style' ? { name: a.name, value: styleOf(a.value) } : a))
        .filter((a) => a.name !== 'style' || a.value)
        .map((a) => `${a.name}=${num(a.value)}`)
        .sort()
        .join(' ');
      out.push(
        `${depth} ${n.tagName}.${cls} ${at}${n.value !== undefined && n.tagName === 'INPUT' ? ` [${n.value}]` : ''}${n.disabled ? ' off' : ''}`,
      );
    }
    // inside a node of mixed children, a run of text, words and formulas is ONE line too (cut in words or not)
    const inRun = (c) =>
      c.nodeType === 3 || (c.nodeType === 1 && (c.matches('.katex') || (c.matches(`.${P}-w`) && flat(c))));
    let run = [];
    const close = () => {
      const t = run
        .map((c) =>
          c.nodeType === 3
            ? c.nodeValue
            : c.matches('.katex')
              ? ` ⟦${c.querySelector('annotation')?.textContent ?? c.textContent}⟧ `
              : text(c),
        )
        .join('')
        .replace(/\s+/g, ' ')
        .replace(/ ?(⟦|⟧) ?/g, '$1')
        .trim();
      if (t) out.push(`${word ? depth : depth + 1} « ${t} »`);
      run = [];
    };
    n.childNodes.forEach((c) => {
      if (inRun(c)) run.push(c);
      else {
        close();
        walk(c, word ? depth : depth + 1);
      }
    });
    close();
  };
  for (const part of ['stage', 'modal']) {
    const box = document.querySelector(`[data-${P}-${part}]`);
    out.push(`== ${part} ${box.classList.contains('is-on') ? 'on' : ''}`);
    box.childNodes.forEach((c) => walk(c, 0));
  }
  return out;
};

/** `open(page)`: a second signed-in browser of the same student, on a still page of the site (its storage can be filled). */
export function createTwin({ open, check }) {
  const twins = new Map();
  return async function compare(page, name) {
    const here = await page.evaluate((src) => {
      const P = window.__lx ? 'lx' : window.__k2 ? 'k2' : null;
      const tape = P && window[`__${P}`].tape?.();
      if (!tape || window[`__${P}`].state().lab) return null;
      // the map and the pause are not the stage: he comes back under them
      if (document.querySelector(`.${P}-map, .${P}-pause`)) return null;
      window.dispatchEvent(new Event('pagehide')); // what a closed page does: his last gesture is saved
      const sign = new Function(`return (${src})`)();
      return {
        P,
        lines: sign(P),
        tokens: tape.l.length,
        size: JSON.stringify(tape).length,
        store: { ...localStorage },
        url: location.href,
      };
    }, signature.toString());
    if (!here) return;
    if (!twins.has(page)) twins.set(page, await open(page));
    const { page: twin, still } = twins.get(page);
    await twin.goto(still);
    await twin.evaluate((store) => {
      localStorage.clear();
      for (const [k, v] of Object.entries(store)) localStorage.setItem(k, v);
    }, here.store);
    await twin.goto(here.url, { waitUntil: 'domcontentloaded' });
    const start = twin.locator(`[data-${here.P}-btn="start"]`);
    await start.waitFor({ timeout: 60000 });
    const back = await twin.evaluate(
      ([P, src]) => {
        const t0 = performance.now();
        document.querySelector(`[data-${P}-btn="start"]`).click();
        const ms = Math.round(performance.now() - t0);
        return { ms, lines: new Function(`return (${src})`)()(P), tokens: window[`__${P}`].tape()?.l.length ?? -1 };
      },
      [here.P, signature.toString()],
    );
    const at = here.lines.findIndex((l, i) => l !== back.lines[i]);
    const same = at < 0 && here.lines.length === back.lines.length;
    check(
      same,
      `${name}: he comes back exactly there (${here.tokens} steps, ${(here.size / 1024).toFixed(1)} KB, ${back.ms} ms)${
        same
          ? ''
          : ` — played ${back.tokens}; first difference: left « ${here.lines[at] ?? '(end)'} », found « ${back.lines[at] ?? '(end)'} »`
      }`,
    );
  };
}
