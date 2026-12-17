import { describe, it, expect, beforeAll } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../../../i18n/index.js';
import Hall from './Hall';
import Lessons from './Lessons';
import Ladder from './Ladder';
import LadderLevel from './LadderLevel';
import Programme from './Programme';

// the lab's sentences are namespaces loaded on demand (i18n/index.js)
beforeAll(() => i18n.loadNamespaces(['thinkingSpace', 'thinking']));

const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);
const RAW_KEY = /\b(hall|archipel|level|lessons|programme|phases|state)\.[a-zA-Z]/;
const esc = (text) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** The opening tags that carry `mark` (an attribute as written), in order. */
const tagsWith = (html, mark) => html.match(new RegExp(`<[a-z]+\\b[^>]*${esc(mark)}[^>]*>`, 'g')) ?? [];
const tagWith = (html, mark) => tagsWith(html, mark)[0] ?? '';
const textOf = (html) => html.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
/** The text from the element marked `mark` to the next element marked with `until` (or the end). */
const textFrom = (html, mark, until) => {
  const at = html.indexOf(mark);
  if (at < 0) return '';
  const end = until ? html.indexOf(until, at + mark.length) : -1;
  return textOf(html.slice(html.lastIndexOf('<', at), end < 0 ? undefined : end));
};
const values = (html, attr) => [...html.matchAll(new RegExp(`${attr}="([^"]*)"`, 'g'))].map((m) => m[1]);

const stone = (number, status = 'open', extra = {}) => ({ id: `c${number}`, number, summit: false, status, voiced: false, world: null, ...extra });
const problem = (id, unit, status = 'open') => ({ id, grade: '3e', unit, title: `Titre ${id}`, tagline: `Ligne ${id}`, status });

/** Today's real content: one stone (124, told aloud), one programme problem, one lesson. */
const ONE = {
  trail: [stone(124, 'open', { voiced: true, level: 1, rank: 1 })],
  open: [],
  next: { id: 'c124', number: 124, summit: false },
  openCount: 0,
  maxOpen: 0,
  programme: [problem('escalade', 'Fonctions linéaires et affines')],
  lessons: [{ id: 'scan', order: 1, letter: 'S', title: 'Scan', tagline: 'Lis tout avant de commencer.', stages: 6, stage: 0, done: false }],
  cards: [],
  totals: { solved: 0, solvedAlone: 0, learned: 0, challenges: 1, programme: 1 },
};

const trying = (number) => ({
  id: `c${number}`,
  number,
  summit: false,
  state: { status: 'trying', attemptsCounted: 1, attemptsToUnlock: 3, thinkHours: 24, canReplay: false, unlockAt: null },
});

/** A full lab: 20 stones (some done, some from elsewhere, a summit), three in progress, ten problems, six lessons, cards. */
const MANY = {
  trail: [
    stone(120, 'solved'),
    stone(121, 'learned'),
    stone(122, 'trying'),
    stone(123, 'postponed'),
    stone(124, 'trying', { voiced: true }),
    stone(125, 'open', { world: { country: 'jp', label: 'Japon' } }),
    ...Array.from({ length: 13 }, (_, i) => stone(126 + i, 'open', i === 2 ? { world: { country: 'sg', label: 'Singapour' } } : {})),
    stone(139, 'open', { summit: true }),
  ],
  open: [trying(122), { ...trying(123), state: { ...trying(123).state, status: 'postponed' } }, trying(124)],
  next: { id: 'c125', number: 125, summit: false },
  openCount: 3,
  maxOpen: 3,
  programme: [
    ...['a', 'b', 'c'].map((id) => problem(id, 'Fonctions', id === 'a' ? 'solved' : 'open')),
    ...['d', 'e', 'f', 'g', 'h'].map((id) => problem(id, 'Thalès', id === 'd' ? 'trying' : 'open')),
    ...['i', 'j'].map((id) => problem(id, 'Probabilités', 'learned')),
  ],
  lessons: ['S', 'M', 'A', 'R', 'T', '👁'].map((letter, i) => ({ id: `l${i}`, order: i + 1, letter, title: `Leçon ${i}`, tagline: 't', stages: 6, stage: i, done: i === 5 })),
  cards: Array.from({ length: 8 }, (_, i) => ({ from: `f${i}`, title: `Carte ${i}`, text: `Texte ${i}` })),
  totals: { solved: 1, solvedAlone: 1, learned: 1, challenges: 20, programme: 10 },
};

describe('the hall', () => {
  it('with one item: three places, honest counts, no card yet', () => {
    const html = draw(<Hall home={ONE} />);
    expect(html).toContain('data-tl-hall');
    expect(values(html, 'data-tl-place')).toEqual(['methode', 'echelle', 'programme']);
    expect(tagWith(html, 'data-tl-place="methode"')).toContain('href="/espace/enigmes/methode"');
    expect(tagWith(html, 'data-tl-place="echelle"')).toContain('href="/espace/enigmes/echelle"');
    expect(tagWith(html, 'data-tl-place="programme"')).toContain('href="/espace/enigmes/programme"');
    const text = textOf(html);
    expect(text).toContain('0 leçon terminée sur 6');
    expect(text).toContain('0 énigme franchie sur 1');
    expect(text).toContain('0 défi résolu sur 1');
    expect(text).toContain('Sophie te montre comment elle a réfléchi');
    expect(text).toContain('0 carte');
    expect(text).not.toMatch(RAW_KEY);
    // both sheets wait, hidden
    expect(html.match(/<div class="pt-veil" hidden="">/g)).toHaveLength(2);
    expect(textFrom(html, 'data-tl-cards-window')).toContain('Aucune carte pour l’instant');
  });

  it('with many: the cards in a window, four a page', () => {
    const html = draw(<Hall home={MANY} />);
    expect(textOf(html)).toContain('8 cartes');
    expect(textOf(html)).toContain('2 énigmes franchies sur 20');
    expect(textOf(html)).toContain('1 leçon terminée sur 6');
    expect(values(html, 'data-tl-card')).toEqual(['f0', 'f1', 'f2', 'f3']);
    expect(values(draw(<Hall home={MANY} cardsPage={1} />), 'data-tl-card')).toEqual(['f4', 'f5', 'f6', 'f7']);
  });
});

describe('the lessons of method', () => {
  it('with one lesson: its door opens, the five others say « Bientôt »', () => {
    const html = draw(<Lessons home={ONE} />);
    expect(html).toContain('data-tl-place="methode"');
    expect(values(html, 'data-tl-door')).toEqual(['S', 'M', 'A', 'R', 'T', 'O']);
    const s = tagWith(html, 'data-tl-door="S"');
    expect(s.startsWith('<a ')).toBe(true);
    expect(s).toContain('href="/espace/enigmes/methode/scan"');
    expect(textFrom(html, 'data-tl-door="S"', 'data-tl-door="M"')).toContain('Commencer');
    expect(textFrom(html, 'data-tl-door="S"', 'data-tl-door="M"')).toContain('Je lis tout');
    expect(s).toMatch(/aria-label="[^"]*Commencer/);
    for (const k of ['M', 'A', 'R', 'T', 'O']) {
      expect(tagWith(html, `data-tl-door="${k}"`).startsWith('<g ')).toBe(true);
    }
    expect(textFrom(html, 'data-tl-door="O"')).toContain('Bientôt');
    expect(textOf(html)).not.toMatch(RAW_KEY);
  });

  it('with six: « Reprendre » and « Revoir » from where he is', () => {
    const html = draw(<Lessons home={MANY} />);
    expect(tagsWith(html, 'data-tl-door=').every((tag) => tag.startsWith('<a '))).toBe(true);
    expect(textFrom(html, 'data-tl-door="A"', 'data-tl-door="R"')).toMatch(/Reprendre\s*l’étape 3 sur 6/);
    expect(textFrom(html, 'data-tl-door="O"')).toContain('Revoir');
    expect(tagWith(html, 'data-tl-door="O"')).toContain('href="/espace/enigmes/methode/l5"');
  });
});

/** Today's ladder (2026-12-15): twelve challenges on three levels, some done, one in progress, three from elsewhere. */
const TODAY = {
  ...ONE,
  trail: [
    stone(121, 'open', { level: 1, rank: 2 }),
    stone(122, 'open', { level: 1, rank: 3 }),
    stone(123, 'open', { level: 2, rank: 7, world: { country: 'sg', label: 'Singapour' } }),
    stone(124, 'solved', { level: 1, rank: 1, voiced: true }),
    stone(126, 'trying', { level: 1, rank: 4 }),
    stone(127, 'postponed', { level: 2, rank: 8, world: { country: 'jp', label: 'Japon' } }),
    stone(128, 'open', { level: 2, rank: 9 }),
    stone(129, 'open', { level: 1, rank: 5 }),
    stone(130, 'open', { level: 3, rank: 12, world: { country: 'cn', label: 'Chine' } }),
    stone(131, 'learned', { level: 2, rank: 6 }),
    stone(132, 'open', { level: 2, rank: 10 }),
    stone(133, 'open', { level: 2, rank: 11 }),
  ],
};

describe('the archipelago', () => {
  it('with one challenge: one island, Zéro on it, and the misty island after it', () => {
    const html = draw(<Ladder home={ONE} />);
    expect(html).toContain('data-tl-place="echelle"');
    expect(html).toContain('data-tl-archipel');
    expect(values(html, 'data-tl-level')).toEqual(['1']);
    const isle = tagWith(html, 'data-tl-level="1"');
    expect(isle.startsWith('<a ')).toBe(true);
    expect(isle).toContain('href="/espace/enigmes/echelle/niveau/1"');
    expect(textFrom(html, 'data-tl-level="1"', 'data-tl-more')).toMatch(/1[\s\S]*Facile[\s\S]*0 résolue sur 1/);
    expect(isle).toMatch(/aria-label="Niveau 1, Facile\s: 1 énigme, 0 résolue"/);
    expect(isle).toContain('aria-current="true"');
    expect(tagWith(html, 'data-tl-land="1"')).toContain('href="/espace/enigmes/echelle/niveau/1"');
    expect(textFrom(html, 'data-tl-more')).toContain('D’autres énigmes arrivent');
    expect(html).not.toContain('data-tl-resume');
    expect(html).not.toContain('data-tl-stone');
    expect(textOf(html)).toContain('L’archipel des');
    expect(textOf(html)).not.toMatch(RAW_KEY);
  });

  it('today: three islands from easy to hard, their counts, their countries, Zéro on the first, a chip to resume', () => {
    const html = draw(<Ladder home={TODAY} />);
    expect(values(html, 'data-tl-level')).toEqual(['1', '2', '3']);
    expect(values(html, 'data-tl-level-done')).toEqual(['1/5', '1/6', '0/1']);
    expect(textFrom(html, 'data-tl-level="2"', 'data-tl-level="3"')).toMatch(/Moyen[\s\S]*1 résolue sur 6/);
    expect(textFrom(html, 'data-tl-level="2"', 'data-tl-level="3"')).toMatch(/Venues d’ailleurs\s: Singapour, Japon/);
    expect(textFrom(html, 'data-tl-level="3"', 'data-tl-more')).toMatch(/Difficile[\s\S]*Chine/);
    expect(tagsWith(html, 'data-tl-level=').map((tag) => tag.includes('aria-current="true"'))).toEqual([true, false, false]);
    expect(tagWith(html, 'data-tl-land')).toContain('data-tl-land="1"');
    expect(tagWith(html, 'data-tl-resume="126"')).toContain('href="/espace/enigmes/c126"');
    expect(textOf(html)).toContain('Reprendre l’énigme 126');
    expect(values(html, 'data-tl-arrow')).toEqual(['left', 'right']);
    expect(textOf(html)).not.toMatch(RAW_KEY);
  });
});

describe('a level’s island', () => {
  it('lists its challenges from the easiest to the hardest, each one a link with its state', () => {
    const html = draw(<LadderLevel home={TODAY} level="2" />);
    expect(html).toContain('data-tl-place="niveau"');
    expect(values(html, 'data-tl-stone')).toEqual(['c131', 'c123', 'c127', 'c128', 'c132', 'c133']);
    expect(values(html, 'data-tl-state')).toEqual(['learned', 'open', 'postponed', 'open', 'open', 'open']);
    expect(tagWith(html, 'data-tl-stone="c123"')).toContain('href="/espace/enigmes/c123"');
    expect(tagWith(html, 'data-tl-stone="c127"')).toContain('aria-label="Énigme 127, reportée, Japon"');
    expect(textFrom(html, 'data-tl-stone="c131"', 'data-tl-stone="c123"')).toMatch(/131[\s\S]*apprise/);
    expect(textFrom(html, 'data-tl-stone="c127"', 'data-tl-stone="c128"')).toMatch(/127[\s\S]*reportée[\s\S]*Japon/);
    expect(textOf(html)).toContain('Ses 6 énigmes vont de la plus facile à la plus difficile.');
    expect(textOf(html)).toMatch(/Niveau 2[\s\S]*Moyen/);
    expect(tagWith(html, 'data-hub-back')).toContain('href="/espace/enigmes/echelle"');
    expect(textFrom(html, 'data-hub-back', '</a>')).toContain('L’archipel des énigmes');
    expect(textOf(html)).not.toMatch(RAW_KEY);
  });

  it('marks a challenge told aloud with a speaker only, and puts Zéro at the one to open now', () => {
    const html = draw(<LadderLevel home={TODAY} level="1" />);
    expect(values(html, 'data-tl-stone')).toEqual(['c124', 'c121', 'c122', 'c126', 'c129']);
    expect(tagsWith(html, 'data-tl-voiced')).toHaveLength(1);
    expect(textOf(html)).not.toContain('racontée à voix haute');
    expect(tagWith(html, 'data-tl-stone="c124"')).toContain('voix haute'); // in its label, not on the screen
    expect(values(html, 'data-tl-state')[3]).toBe('trying');
    expect(html).toContain('data-tl-zero');
    const behind = { ...TODAY, trail: TODAY.trail.map((s) => ({ ...s, status: 'solved' })) };
    expect(draw(<LadderLevel home={behind} level="1" />)).not.toContain('data-tl-zero');
  });

  it('a level with no challenge never shows', () => {
    const html = draw(<LadderLevel home={TODAY} level="7" />);
    expect(html).not.toContain('data-tl-stone');
    expect(html).not.toContain('data-tl-place="niveau"');
  });
});

describe('the programme’s challenges', () => {
  it('with one problem: one card under its chapter, and « D’autres défis arrivent »', () => {
    const html = draw(<Programme home={ONE} />);
    expect(html).toContain('data-tl-place="programme"');
    expect(values(html, 'data-tl-problem')).toEqual(['escalade']);
    expect(tagWith(html, 'data-tl-problem="escalade"')).toContain('href="/espace/enigmes/escalade"');
    expect(textFrom(html, 'data-tl-problem="escalade"', 'data-tl-more')).toContain('À résoudre');
    expect(textOf(html)).toContain('Fonctions linéaires et affines');
    expect(textFrom(html, 'data-tl-more')).toContain('D’autres défis arrivent');
    expect(html).not.toContain('data-hub-pager');
    expect(textOf(html)).not.toMatch(RAW_KEY);
  });

  it('with many: grouped by chapter, eight a page, their state in words', () => {
    const html = draw(<Programme home={MANY} />);
    expect(values(html, 'data-tl-problem')).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    expect(textFrom(html, 'data-tl-problem="a"', 'data-tl-problem="b"')).toContain('Résolu');
    expect(textFrom(html, 'data-tl-problem="d"', 'data-tl-problem="e"')).toContain('En cours');
    expect(textOf(html)).toContain('Thalès');
    expect(html).toContain('data-hub-pager');
    const next = draw(<Programme home={MANY} firstPage={1} />);
    expect(values(next, 'data-tl-problem')).toEqual(['i', 'j']);
    expect(textFrom(next, 'data-tl-problem="i"', 'data-tl-problem="j"')).toContain('Appris grâce à la solution');
  });
});
