/**
 * THE SCRIPT AS A TEACHER READS IT (THINKING_LAB.md §8bis, phase 5 of the integration plan) — PURE: no React.
 *
 * The teacher's API serves a voiced challenge's beats and a lesson of method's stages as the content files hold them
 * (filled with one version of the numbers). This turns a list of beats into READABLE ROWS, in order:
 *
 *   { kind: 'say', who: 'z' | 's', text }              a sentence (`with` beats beside it add their own sentences)
 *   { kind: 'statement' } · { kind: 'search' }          the statement appears · the search opens (presentation)
 *   { kind: 'jot', text, tone } · { kind: 'strike', text }   the notebook: a line written · a line struck
 *   { kind: 'press', label }                            he presses a button
 *   { kind: 'choose', options: [{ text, ok, reply }] }  he chooses (the student sees them shuffled)
 *   { kind: 'type', label, answer, right, wrong, wrongs: [{ is, reply }] }   he types a number
 *   { kind: 'act', name, hint, replies: [{ who, text, ok }] }                 he acts on the scene
 *   { kind: 'rule', title, items }                      the rule window (a lesson)
 *   { kind: 'sheet', title, statement, questions }      the exercise sheet a lesson's stage puts on the table
 *   { kind: 'card' }                                    the tool card he wins
 *
 * A reply is `{ who, text }` read from `lines`, or null when the line is unknown. Pauses, scene moves, « next » and a
 * rule's `reveal` carry no words and give no row.
 */

/** `[[id|words]]` → words, `!!words!!` → words: the sheet's markup, for a plain reading. */
export function plainSheetText(text) {
  return String(text ?? '')
    .replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, '$1')
    .replace(/!!(.*?)!!/g, '$1');
}

/** A line id → `{ who, text }` or null. */
export function lineOf(lines, id) {
  const l = typeof id === 'string' ? lines?.[id] : null;
  return l && typeof l.text === 'string' ? { who: l.who, text: l.text } : null;
}

const REPLY_KEYS = ['right', 'equal', 'low', 'high', 'wrong'];

/**
 * What Zéro answers to the student's gesture on the scene: the `say` map of an act's args (a gesture's id → a line)
 * and the named replies (`right`, `low`, `high`…). `ok` marks the reply to the expected gesture (`answer`, `good`,
 * `right`) — the teacher sees which is the right one; the student never does before he finds it.
 */
export function actReplies(args, lines) {
  const a = args ?? {};
  const good = new Set([].concat(a.good ?? [], a.answer ?? []).map(String));
  const out = [];
  const seen = new Set();
  const push = (id, ok) => {
    const l = lineOf(lines, id);
    if (!l || seen.has(id)) return;
    seen.add(id);
    out.push({ ...l, ok });
  };
  for (const k of REPLY_KEYS) if (typeof a[k] === 'string') push(a[k], k === 'right');
  if (typeof a.say === 'string') push(a.say, false);
  else if (a.say && typeof a.say === 'object') {
    for (const [gesture, id] of Object.entries(a.say)) if (typeof id === 'string') push(id, good.has(gesture) || gesture === 'done');
  }
  return out;
}

/**
 * Beats → readable rows.
 * @param {Array<object>} beats
 * @param {Record<string, {who: string, text: string}>} lines
 * @param {{ sheets?: Record<string, object> }} [options]  a lesson's sheets (`scene.props.sheets`), so a stage's sheet is shown
 */
export function beatsToRows(beats, lines, { sheets } = {}) {
  const rows = [];
  const jots = {};
  const walk = (list) => {
    for (const b of list ?? []) {
      if (!b || typeof b !== 'object') continue;
      if ('say' in b) {
        const l = lineOf(lines, b.say);
        if (l) rows.push({ kind: 'say', ...l });
        if (Array.isArray(b.with)) walk(b.with);
      } else if ('statement' in b) rows.push({ kind: 'statement' });
      else if ('search' in b) rows.push({ kind: 'search' });
      else if ('jot' in b) {
        if (b.as) jots[b.as] = b.jot;
        rows.push({ kind: 'jot', text: b.jot, tone: b.tone ?? null });
      } else if ('strike' in b) rows.push({ kind: 'strike', text: jots[b.strike] ?? null });
      else if ('press' in b) rows.push({ kind: 'press', label: b.press });
      else if ('choose' in b) {
        rows.push({
          kind: 'choose',
          options: (b.choose ?? []).map((o) => ({ text: o.text, ok: o.ok === true, reply: lineOf(lines, o.say) })),
        });
      } else if ('type' in b) {
        const s = b.type ?? {};
        rows.push({
          kind: 'type',
          label: s.label ?? '',
          answer: s.answer == null ? '' : String(s.answer),
          right: lineOf(lines, s.right),
          wrong: lineOf(lines, s.wrong),
          wrongs: (s.wrongs ?? []).map((w) => ({ is: String(w.is), reply: lineOf(lines, w.say) })),
        });
      } else if ('act' in b) {
        rows.push({ kind: 'act', name: b.act, hint: b.args?.hint ?? null, replies: actReplies(b.args, lines) });
      } else if ('rule' in b) {
        if (b.rule) rows.push({ kind: 'rule', title: b.rule.title ?? '', items: b.rule.items ?? [] });
      } else if ('card' in b) rows.push({ kind: 'card' });
      else if ('scene' in b && typeof b.args?.sheet === 'string' && sheets?.[b.args.sheet]) {
        const sh = sheets[b.args.sheet];
        const last = rows[rows.length - 1];
        if (!(last?.kind === 'sheet' && last.id === b.args.sheet)) {
          rows.push({
            kind: 'sheet',
            id: b.args.sheet,
            title: sh.title ?? '',
            statement: plainSheetText(sh.statement),
            questions: (sh.questions ?? []).map(plainSheetText),
          });
        }
      }
    }
  };
  walk(beats);
  return rows;
}

/**
 * The gate in one sentence: its i18n key and values (`thinking:teacherScript.gate*`). A day = 24 h; the primary band
 * opens with no wait.
 * @param {{ tries: number, hours: number }} gate
 */
export function gateSentence(gate) {
  if (gate.hours <= 0) return ['teacherScript.gateNow', { tries: gate.tries }];
  if (gate.hours === 24) return ['teacherScript.gateDay', { tries: gate.tries }];
  return ['teacherScript.gateHours', { tries: gate.tries, hours: gate.hours }];
}

/**
 * The teacher's list in the lab's three places: the ladder (numbered stones) and the programme problems by chapter.
 * @param {Array<object>} challenges  the teacher's list (`track` null on the ladder)
 * @returns {{ ladder: Array<object>, programme: Array<{ grade: string, unit: string, challenges: Array<object> }> }}
 */
export function groupChallenges(challenges) {
  const ladder = [];
  const chapters = new Map();
  for (const c of challenges ?? []) {
    if (c.track?.kind === 'programme') {
      const key = `${c.track.grade}|${c.track.unit}`;
      if (!chapters.has(key)) chapters.set(key, { grade: c.track.grade, unit: c.track.unit, challenges: [] });
      chapters.get(key).challenges.push(c);
    } else ladder.push(c);
  }
  return { ladder, programme: [...chapters.values()] };
}
