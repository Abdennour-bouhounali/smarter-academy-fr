import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../../../i18n/index.js';
import TeacherVoicedScript from './TeacherVoicedScript';
import TeacherLessonScript from './TeacherLessonScript';

beforeAll(() => i18n.loadNamespaces(['thinking']));

const root = path.resolve(__dirname, '../../../../../../content/thinking-lab');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(root, ...p), 'utf8'));
const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);
const RAW_KEY = /\b(teacherScript|teacher)\.[a-zA-Z]/;
const textOf = (html) => html.replace(/<[^>]+>/g, '');

/** The teacher's payload, built here as the API builds it (TeacherScript::challenge) — numbers left as templates. */
function payload(c) {
  const v = c.voiced;
  const thoughts = [];
  let cur = null;
  for (const b of v.after.session) {
    if ('thought' in b) {
      if (cur) thoughts.push(cur);
      cur = { index: b.thought, label: v.after.thoughts[b.thought], beats: [] };
    } else {
      cur ??= { index: null, label: null, beats: [] };
      cur.beats.push(b);
    }
  }
  if (cur) thoughts.push(cur);
  return {
    ...c,
    answer: { kind: 'integer', value: '8' },
    mistakes: c.mistakes.map((m) => ({ value: '10', outside: null, reply: m.reply })),
    tuple: { index: 0, count: 3, values: { h: 10 } },
    script: {
      scene: v.scene.family,
      lines: { ...v.lines, ...v.after.lines },
      presentation: v.presentation,
      search: { prompt: v.search.prompt, sandbox: v.search.sandbox ?? null, copy: v.search.copy ?? [], last: v.search.last ?? null, replies: v.search.replies },
      session: { solved: v.after.solved, thoughts, card: v.after.card },
      gate: { tries: 3, hours: 24 },
    },
  };
}

describe('the teacher reads a voiced challenge as a document', () => {
  it('shows the three moments, the gate in one line, every sentence and the card', () => {
    const c = read('challenges', '0124-snail-in-well.json');
    const html = draw(<TeacherVoicedScript challenge={payload(c)} onTuple={() => {}} />);
    expect(html.match(/data-teacher-moment="([a-z]+)"/g)).toEqual(['data-teacher-moment="tell"', 'data-teacher-moment="search"', 'data-teacher-moment="session"']);
    const text = textOf(html);
    expect(text).toContain('Zéro raconte');
    expect(text).toContain('L’élève cherche seul');
    expect(text).toContain('La séance guidée de Sophie');
    expect(text).toContain('après 3 essais sincères et un jour de réflexion');
    expect(text).toContain('Sophie');
    expect(text).toContain('il tape un nombre');
    expect(text).toContain(c.voiced.after.card.title);
    expect(html).toContain('data-teacher-script-statement');
    expect(html).toContain('katex'); // the notebook's formulas are typeset
    expect(html).not.toMatch(RAW_KEY);
  });

  it('draws a programme problem with its chapter and its copy questions', () => {
    const c = read('challenges', '9001-climbing-gym.json');
    const html = draw(<TeacherVoicedScript challenge={payload(c)} onTuple={() => {}} />);
    const text = textOf(html);
    expect(text).toContain(`${c.track.grade} · ${c.track.unit}`);
    expect(html).toContain('data-teacher-script-part="copy-0"');
    expect(html).toContain('data-teacher-script-part="copy-1"');
    expect(html).not.toMatch(RAW_KEY);
  });
});

describe('the teacher reads a lesson of method as a document', () => {
  it('shows every stage, its sheets and rule windows, the card, no gate', () => {
    for (const f of fs.readdirSync(path.join(root, 'lessons')).filter((n) => n.endsWith('.json'))) {
      const l = read('lessons', f);
      const html = draw(<TeacherLessonScript lesson={{ ...l, stages: l.stages }} />);
      expect(html.match(/data-teacher-stage="/g)).toHaveLength(l.stages.length);
      expect(html).toContain('data-teacher-lesson-nogate');
      expect(html).toContain('data-teacher-card');
      if (l.stages.some((s) => s.beats.some((b) => b.rule))) expect(html).toContain('data-teacher-script-rule');
      expect(html).not.toMatch(RAW_KEY);
    }
  });
});
