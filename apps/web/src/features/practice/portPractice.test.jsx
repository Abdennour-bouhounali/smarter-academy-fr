import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import '../../i18n';
import PortPracticeHub, { PortPoint } from './PortPracticeHub';
import PortPracticeSummary from './PortPracticeSummary';
import { levelBoat, medalArt, moorings } from './practiceArt';

/** THE EXERCISES OF A LESSON IN THE PORT (founder, 2026-12-17) as HTML. What moves is looked at in a browser. */
vi.mock('../settings/SettingsButton', () => ({ default: () => null }));
const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);
const tagWith = (html, mark) => html.match(new RegExp(`<[a-z]+\\b[^>]*${mark}[^>]*>`))?.[0] ?? '';

beforeEach(() => vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} }));
afterEach(() => vi.unstubAllGlobals());

const level = (n, more = {}) => ({ level: n, unlocked: n < 3, exerciseCount: 10, completedCount: 0, ...more });
const hub = (more = {}) =>
  draw(
    <PortPracticeHub
      lessonCode="C9X"
      lesson={{ title: 'Une leçon' }}
      levels={[level(2), level(1, { completedCount: 10 }), level(3, { reason: 'previous-level' })]}
      recommendedLevel={2}
      openSession={null}
      learningPoints={[]}
      medals={null}
      lessonPath="/lecon"
      coursesPath="/espace/cours"
      onStart={() => {}}
      busyLevel={null}
      error={null}
      {...more}
    />,
  );

describe('the harbour of the exercises', () => {
  it('a boat per level in order; an open one is a key, a shut one is not and says why', () => {
    const html = hub();
    expect([...html.matchAll(/data-practice-level="(\d)"/g)].map((m) => m[1])).toEqual(['1', '2', '3']);
    expect(tagWith(html, 'data-practice-level="2"')).toMatch(/role="button"/);
    const shut = tagWith(html, 'data-practice-level="3"');
    expect(shut).toMatch(/data-locked="true"/);
    expect(shut).toMatch(/data-lock-reason="previous-level"/);
    expect(shut).not.toMatch(/role="button"|tabindex/i);
    expect(shut).toMatch(/palier 2/i);
  });

  it('a session that waits offers « Reprendre » and its address', () => {
    expect(hub()).not.toContain('data-open-session');
    expect(hub({ openSession: { level: 2, sessionId: 41 } })).toContain('href="/espace/pratique/C9X/session/41"');
  });

  it('the medals stand on the quay only for a lesson that has them, and an error is said', () => {
    expect(hub()).not.toContain('data-hub-open="medals"');
    expect(hub({ medals: { total: { gold: 1, silver: 0, bronze: 0, points: 3 }, levels: {} } })).toContain('data-hub-open="medals"');
    expect(hub({ error: 'Panne' })).toMatch(/role="alert"[^>]*>Panne/);
  });

  it('the boats never touch, and no drawing holds an undefined value', () => {
    for (let n = 1; n <= 6; n++) {
      const spots = moorings(n);
      expect(spots).toHaveLength(n);
      for (let k = 1; k < n; k++) expect(spots[k].c - spots[k].w / 2).toBeGreaterThan(spots[k - 1].c + spots[k - 1].w / 2);
      spots.forEach((spot, k) => {
        for (const look of ['next', 'open', 'done', 'locked'])
          expect(levelBoat({ ...spot, k, number: k + 1, name: 'J’applique', look, count: [1, 10], why: 'Fermé', keyWord: 'Go' })).not.toMatch(/undefined|NaN/);
      });
    }
    for (const medal of ['gold', 'silver', 'bronze']) expect(medalArt(medal)).not.toMatch(/undefined|NaN/);
  });
});

describe('the end of a session', () => {
  const summary = { exercisesAttempted: 2, questionsAnswered: 5, correctCount: 3, partialCount: 1, incorrectCount: 1, hintsUsed: 0 };
  const end = (more = {}, medals = null) =>
    draw(<PortPracticeSummary lessonCode="C9X" level={1} lessonTitle="Une leçon" summary={{ ...summary, ...more }} learningPoints={[]} medals={medals} />);

  it('the numbers of the server, the rate only when it gives one', () => {
    const html = end();
    for (const key of ['statCorrect', 'statPartial', 'statIncorrect', 'statExercises', 'statQuestions', 'statHints']) expect(html).toContain(`data-practice-stat="${key}"`);
    expect(html).not.toContain('statSuccessRate');
    expect(end({ successRate: 76.4 })).toMatch(/76\s%/);
  });

  it('what resisted is named in words, and the way on goes back to the exercises', () => {
    expect(end()).not.toContain('pd-resisted');
    const html = end({ misconceptions: { 'MISC-FACT-FACTEUR-COMPOSE': 2 } });
    expect(html).toContain('pd-resisted');
    expect(html).not.toContain('MISC-FACT');
    expect(html).toContain('href="/espace/pratique/C9X"');
  });

  it('his medals, when the request brought them', () => {
    expect(end()).not.toContain('data-summary-medals');
    expect(end({}, { gold: 2, silver: 1, bronze: 0 })).toContain('data-summary-medals');
  });

  it('a savoir-faire lights as many stars as its stage', () => {
    const html = draw(<PortPoint point={{ code: 'P1', title: 'Un point', masteryState: 'mastered' }} />);
    expect(html).toContain('data-learning-point="P1"');
    expect(html.match(/class="pt-lit"/g) ?? []).toHaveLength(Number(html.match(/data-mastery-stage="(\d)"/)[1]));
  });
});
