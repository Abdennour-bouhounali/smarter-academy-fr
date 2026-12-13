import { beforeAll, describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import i18n from '../../../i18n';
import ProgressStrip from './ProgressStrip';
import ProgressStops from './ProgressStops';
import RetakeLater from './RetakeLater';
import ParentProgress from './ParentProgress';

const PROGRESS = {
  first: { date: '2026-12-12', ready: 0, almost: 2, toWork: 3, notMeasured: 4 },
  last: { date: '2027-02-10', ready: 4, almost: 3, toWork: 1, notMeasured: 1 },
  units: [
    { code: 'u-a', title: 'Trigonométrie', from: 'to_work', to: 'ready' },
    { code: 'u-b', title: 'Thalès et triangles semblables', from: 'ready', to: 'almost' },
    { code: 'u-c', title: 'Statistiques', from: 'not_seen', to: 'not_measured' },
  ],
};
const STOPS = [
  { code: 'u-a', title: 'Trigonométrie' },
  { code: 'u-b', title: 'Thalès et triangles semblables' },
  { code: 'u-c', title: 'Statistiques' },
];

describe('the before / after of « Ma boussole »', () => {
  beforeAll(() => Promise.all([i18n.loadNamespaces('compass'), i18n.loadNamespaces('family')]));

  it('the student strip shows both sides as counts, and a chapter that went down calmly', () => {
    const html = renderToStaticMarkup(<ProgressStrip progress={PROGRESS} />);
    expect(html).toContain('data-cj-progress');
    expect(html).toContain('Le 12 décembre');
    expect(html).toContain('0 prêt');
    expect(html).toContain('4 prêts');
    expect(html).toContain('3 presque');
    expect(html).toContain('À reprendre\u00a0: Thalès');
    expect(html).not.toMatch(/score|rang|classement|%/i);
  });

  it('melts only the stops that moved between judged states', () => {
    const html = renderToStaticMarkup(<ProgressStops stops={STOPS} progress={PROGRESS} />);
    expect(html).toContain('data-cj-moved="u-a"');
    expect(html).toContain('data-cj-moved="u-b"');
    expect(html).not.toContain('data-cj-moved="u-c"');
  });

  it('shows nothing without a starting point or a move', () => {
    expect(renderToStaticMarkup(<ProgressStrip progress={null} />)).toBe('');
    expect(renderToStaticMarkup(<ProgressStops stops={STOPS} progress={null} />)).toBe('');
    expect(renderToStaticMarkup(<ParentProgress progress={null} />)).toBe('');
    expect(renderToStaticMarkup(<ParentProgress progress={{ ...PROGRESS, units: [PROGRESS.units[2]] }} />)).toBe('');
  });

  it('says when the next check opens', () => {
    expect(renderToStaticMarkup(<RetakeLater retakeOn="2027-01-23" />)).toContain('Prochaine boussole le 23 janvier');
    expect(renderToStaticMarkup(<RetakeLater retakeOn={null} />)).toBe('');
  });

  it('the parent reads the starting point in words, each moved chapter in one line, the one down with its plan', () => {
    const html = renderToStaticMarkup(<ParentProgress progress={PROGRESS} />);
    expect(html).toContain('Depuis le point de départ (12 décembre)');
    expect(html).toContain('0 chapitre prêt → <span class="text-emerald-700">4 chapitres prêts</span>');
    expect(html).toContain('Trigonométrie\u00a0: maintenant «\u00a0prêt\u00a0».');
    expect(html).toContain('Thalès et triangles semblables\u00a0: à reprendre. Ce chapitre fait partie de son plan.');
    expect(html).not.toContain('Statistiques');
    expect(html).not.toMatch(/red-/);
  });
});
