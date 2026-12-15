import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import i18n, { LANGUAGE } from '../../i18n';
import family from '../../i18n/locales/fr/family.json';
import TodayView from './TodayView';

/**
 * « Aujourd'hui » and the lab's line (ThinkingWeek, the Sunday report's `thinking`): the server's one sentence of
 * counts in « Cette semaine », nothing when the report has no `thinking`, and a week spent only in the lab is never
 * called « Rien n’a été travaillé ».
 */
// `family` arrives with the parent's space in the app: here it is set before rendering, so nothing suspends.
i18n.addResourceBundle(LANGUAGE, 'family', family, true, true);

const LINE = 'Cette semaine au labo des énigmes : 2 énigmes cherchées, 1 trouvée sans aide, 1 carte du mathématicien gagnée.';
const readiness = { summary: { ready: 0, almost: 0, to_work: 0, total: 13 }, units: [], next: null, exam: null };

function report({ activeDays = 2, thinking } = {}) {
  return {
    time: { activeDays, studySeconds: activeDays * 1800 },
    mastered: { count: 0, items: [], lessons: [] },
    headline: { case: 'plain', verdict: 'Lina a travaillé 2 jours cette semaine.', revision: null, planNote: null },
    ...(thinking ? { thinking } : {}),
  };
}

const render = (r) => renderToStaticMarkup(<TodayView name="Lina" report={r} readiness={readiness} />);

describe('TodayView — the lab line', () => {
  it('shows the server’s line, once, in the week card', () => {
    const html = render(report({ thinking: { counts: { worked: 2, solvedAlone: 1, cards: 1 }, line: LINE } }));
    expect(html.split('data-week-thinking').length - 1).toBe(1);
    expect(html).toContain(LINE);
    expect(html).toContain('2 jours de travail');
  });

  it('shows nothing when the report has no lab week', () => {
    const html = render(report());
    expect(html).not.toContain('data-week-thinking');
    expect(html).not.toContain('labo des énigmes');
  });

  it('a week spent only in the lab is not called « nothing »', () => {
    const empty = render(report({ activeDays: 0 }));
    expect(empty).toContain('Rien n’a été travaillé depuis lundi');
    const lab = render(report({ activeDays: 0, thinking: { counts: { worked: 2 }, line: LINE } }));
    expect(lab).toContain(LINE);
    expect(lab).not.toContain('Rien n’a été travaillé depuis lundi');
  });
});
