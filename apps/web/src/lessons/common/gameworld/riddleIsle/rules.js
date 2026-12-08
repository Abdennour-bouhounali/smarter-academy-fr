/**
 * THE ISLAND'S RULES — PURE (tested by `rules.test.js`): where each step stands on the island, what a station's
 * statement says as an equation, and the stars of a step. The engine (`engine.js`) draws and plays what is computed here.
 */

export const GROUND = 560; // the ground Zéro walks on, in the stage's 1366 × 768
const GAP = 440; // an arm of sea: the length of the bridge that is the balance
const STOP = 70; // Zéro stops this far before a gap or an arch
const QSEG = 1000; // the warm-up's stretch for one question
const QBOARDS = [260, 500, 740]; // its three boards, from the start of the stretch (240 apart: a wide answer fits)
const QGATE = 920; // its barrier, closed until the right board is hit (or walked past: the question is then lost)
// Coco's road between two steps: one stretch per quick question, its three answers standing at these places
const VPER = 3;
const VSEG = 1200;
const VOBJ = [420, 720, 1020]; // 300 apart: a jump over a coconut (about 200) lands before the next answer

/** One member of an equation, as LaTeX: « 3x + 2 », « x », « 8 », « 0 ». */
export const member = (x, c) => [x ? `${x > 1 ? x : ''}x` : '', c ? String(c) : ''].filter(Boolean).join(' + ') || '0';

/** The stars of a step from its misses: none → 3, one or two → 2, more → 1. */
export const starsFor = (miss) => (miss === 0 ? 3 : miss <= 2 ? 2 : 1);

/**
 * FRENCH SPACING, SET AT DISPLAY (FRENCH_LANGUAGE_CONTRACT.md › typography): whatever the island writes — a sentence of
 * the engine or of a lesson — gets a no-break space before « : » and inside « », a narrow one before « ; ? ! ». A
 * formula (`$…$`) and a tag (`<…>`) are left as they are.
 */
export const spaced = (text) =>
  String(text ?? '')
    .split(/(\$[^$]+\$|<[^>]+>)/)
    .map((part) =>
      !part || part.startsWith('$') || part.startsWith('<')
        ? part
        : part
            .replace(/ :(?=\s|$)/g, '\u00a0:')
            .replace(/ ([;?!])(?=\s|$|[»*])/g, '\u202f$1')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
    )
    .join('');

/**
 * A station's statement, read as an equation. `station.text` is a list of strings and of marked pieces:
 *   { clue: 'Lx' | 'Lc' | 'Rx' | 'Rc', n, t }   a useful datum: n crates (it multiplies x) or n weights, left or right pan
 *   { clue: null, t }                          a datum that is useless
 *   { who: true | false, t, why? }             a quantity he may name as the unknown (one is right)
 * Returns the station with `eq` { Lx, Lc, Rx, Rc }, its solution `x`, the common `value` of both members for x, and
 * `answer` (the sentence given to the villager). Throws when the statement does not make a station he can solve on the
 * balance: whole positive solution, more crates on one pan and more weights on the other, at most 12 weights a pan.
 */
export function stationOf(station) {
  const eq = { Lx: 0, Lc: 0, Rx: 0, Rc: 0 };
  for (const p of station.text) if (p && typeof p === 'object' && p.clue) eq[p.clue] += p.n;
  const dx = eq.Lx - eq.Rx;
  const dc = eq.Rc - eq.Lc;
  const x = dx === 0 ? NaN : dc / dx;
  const ok =
    Number.isInteger(x) &&
    x > 0 &&
    Object.values(eq).every((n) => Number.isInteger(n) && n >= 0) &&
    eq.Lc <= 12 &&
    eq.Rc <= 12 &&
    eq.Lx <= 6 &&
    eq.Rx <= 6 &&
    station.text.filter((p) => p?.who === true).length === 1;
  if (!ok) throw new Error(`riddle-isle: the station of ${station.who} cannot be played on the balance`);
  return { ...station, eq, x, value: eq.Lx * x + eq.Lc, answer: station.answer(x) };
}

/**
 * Where everything stands, from the lesson's steps. A step with a `station` ends its piece of land with an arm of sea
 * (`gap`); another step is an arch on the path. Returns
 *   { lands: [[from, to]], steps: [{ wall, gap? }], gems: [{ x, y }], end }
 * `wall`: where Zéro is stopped while the step is not done; `after` (every step but the last): Coco the parrot's
 * perch, and with `{ volley: true }` his road `volley` (the fixed places of his answers) before the next step; `end`:
 * the flag after the last step. EVERY place is fixed here: on the island nothing moves but Zéro.
 */
export function layout(steps, { volley = false } = {}) {
  const lands = [];
  const out = [];
  const gems = [];
  let land = -200; // where the current piece of land starts
  let c = 0; // where the current step's stretch starts
  /**
   * After step i (but the last), on the way to the next: Coco's perch (`after`), then — in a lesson that has his
   * questions — his road (`volley`: for each question, the three places where its answers STAND). The next step comes
   * only after it: everything on the road has its place, only Zéro moves.
   */
  const coco = (i, lead) => {
    if (i >= steps.length - 1) return;
    out[i].after = c + lead;
    if (!volley) return;
    const from = c + lead + 100;
    out[i].volley = Array.from({ length: VPER }, (_, k) => VOBJ.map((d) => from + k * VSEG + d));
    c = from + VPER * VSEG;
  };
  steps.forEach((s, i) => {
    let wall;
    if (s.station) {
      const g = c + 900;
      wall = g - STOP;
      out.push({ wall, gap: [g, g + GAP] });
      lands.push([land, g]);
      land = g + GAP;
      gems.push({ x: c + 330, y: GROUND - 130 }, { x: c + 540, y: GROUND - 190 });
      c = land;
      coco(i, 260);
    } else {
      if (s.quiz) {
        // THE WARM-UP IS A ROAD (owner, 2026-12-02: « the user must always click the right arrow, always walking and
        // choosing the right answer; the door of the next step does not appear until all the questions are answered,
        // after a long distance of walking »): one stretch of QSEG per question — its three boards hang over the path,
        // a barrier closes the stretch until the right board is hit — and no door of its own
        const from = c + 300;
        const n = s.quiz.items.length;
        wall = from + n * QSEG;
        out.push({
          wall,
          quiz: {
            from,
            boards: Array.from({ length: n }, (_, k) => QBOARDS.map((d) => from + k * QSEG + d)),
            gates: Array.from({ length: n }, (_, k) => from + k * QSEG + QGATE),
          },
        });
        gems.push({ x: from - 120, y: GROUND - 130 });
        c = wall + 100;
        coco(i, 60);
        return;
      }
      // an arch on the path
      wall = c + 560;
      out.push({ wall });
      gems.push({ x: c + 300, y: GROUND - (i % 2 ? 190 : 130) });
      c = wall + STOP + 300;
      coco(i, 60);
    }
  });
  const end = c + 380;
  lands.push([land, end + 700]);
  return { lands, steps: out, gems, end };
}
