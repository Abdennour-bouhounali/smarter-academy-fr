import { describe, it, expect, beforeAll } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HubGames from './HubGames';
import GameSpaceFrame from '../../components/student/GameSpaceFrame';
import { levelOf } from './hubData';
import * as art from './hubArtPages';

import i18n from '../../i18n/index.js';
import { formatScore } from '../madar/madarModel';

const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);
/** The opening tag that carries `mark` (an attribute as written), whatever the order of its attributes. */
const tagWith = (html, mark) => html.match(new RegExp(`<[a-z]+\\b[^>]*${mark.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}[^>]*>`))?.[0] ?? '';
const isLinkTo = (html, mark, to) => {
  const tag = tagWith(html, mark);
  return tag.startsWith('<a ') && tag.includes(`href="${to}"`);
};
// the games' sentences are a namespace loaded on demand (i18n/index.js)
beforeAll(() => i18n.loadNamespaces('madar'));

describe('the drawings of the game pages', () => {
  it('every builder returns a whole drawing: no hole, no broken number', () => {
    const drawings = [
      art.heart(), art.heart(false), art.rocket(0, 0), art.shipArt('#e86fa3'), art.spaceScene(), art.roomScene(), art.roomScene(980),
      art.workshopScene(), art.whiteboardArt(), art.pennantArt('3e A'),
      ...['orbit', 'defense', 'explorer', 'sniper', 'odd', 'mental', 'a-game-not-drawn-yet'].map(art.gameArt),
      ...['num', 'graph', 'trig', 'compass', 'die', 'board', 'tool'].map(art.pageIco),
    ];
    for (const drawing of drawings) {
      expect(typeof drawing).toBe('string');
      expect(drawing.length).toBeGreaterThan(40);
      expect(drawing).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('the player’s level, from his experience points alone', () => {
  it('level n starts at 10 × n × (n − 1) points', () => {
    expect(levelOf(0)).toEqual({ level: 1, from: 0, next: 20, frac: 0 });
    expect(levelOf(19).level).toBe(1);
    expect(levelOf(20)).toEqual({ level: 2, from: 20, next: 60, frac: 0 });
    expect(levelOf(120)).toEqual({ level: 4, from: 120, next: 200, frac: 0 });
    expect(levelOf(160)).toEqual({ level: 4, from: 120, next: 200, frac: 0.5 });
    expect(levelOf(199).level).toBe(4);
    expect(levelOf(200).level).toBe(5);
  });

  it('a missing or broken count is no point at all', () => {
    for (const xp of [undefined, null, 'x', -5, NaN]) expect(levelOf(xp).level).toBe(1);
  });
});

describe('« Espace jeux » as a place', () => {
  const state = {
    available: true,
    reason: null,
    hearts: 3,
    maxHearts: 5,
    runsToday: 2,
    dailyRunCap: 10,
    best: 1240,
    ship: 'sahm',
    ships: [
      { id: 'sahm', unlocked: true, rule: null },
      { id: 'saqr', unlocked: true, rule: { kind: 'best', threshold: 800, progress: 1240 } },
      { id: 'nayzak', unlocked: false, rule: { kind: 'best', threshold: 2500, progress: 1240 } },
    ],
    scope: { classroom: { id: 3, name: '3e A' } },
    competition: {
      participants: 11,
      me: { rank: 2, best: 980 },
      top: [
        { rank: 1, name: 'Noé B.', best: 1310, isMe: false, isTeacher: false },
        { rank: 2, name: 'Lina M.', best: 980, isMe: true, isTeacher: false },
      ],
    },
    games: [
      { id: 'orbit', category: 'fun', enabled: true, free: false },
      { id: 'explorer', category: 'fun', enabled: false, closedBy: 'class', free: false },
      { id: 'sniper', category: 'math', enabled: true, free: true },
    ],
    defense: { bestWave: 6 },
    explorer: { totalStars: 9, maxStars: 36 },
    sniper: { level: 7 },
  };
  const room = (over = {}, props = {}) =>
    draw(<HubGames state={{ ...state, ...over }} backTo="/espace/entrainement" gameTo={(id) => `/espace/jeux/${id}`} onRefuel={() => {}} onShip={() => {}} {...props} />);

  it('the maths first, then the games of skill; an open game is a link to its page', () => {
    const html = room();
    expect(html.indexOf('data-games-category="math"')).toBeLessThan(html.indexOf('data-games-category="fun"'));
    expect(isLinkTo(html, 'data-hub-game="sniper"', '/espace/jeux/sniper')).toBe(true);
    expect(isLinkTo(html, 'data-hub-game="orbit"', '/espace/jeux/orbit')).toBe(true);
    expect(html).toContain('Palier 7 sur 50');
    expect(html).toContain(`Record : ${formatScore(1240)}`);
  });

  it('a game the teacher closed stays on its shelf, locked: no link, and the reason', () => {
    const html = room();
    expect(tagWith(html, 'data-hub-game="explorer"')).toMatch(/^<div [^>]*data-closed-by="class"/);
    expect(html).not.toContain('href="/espace/jeux/explorer"');
    expect(html).toContain('Ton professeur a fermé ce jeu');
  });

  it('lives and runs are the server’s; the station is offered only while a life is missing', () => {
    expect(room()).toContain('3 vies sur 5');
    expect(room()).toContain('Parties du jour : 2 sur 10');
    expect(room()).toContain('data-hub-refuel');
    expect(room({ hearts: 5 })).not.toContain('data-hub-refuel');
    expect(room({ available: false, reason: 'disabled_by_teacher' })).not.toContain('data-hub-refuel');
  });

  it('the week’s ranking of his class, himself marked; no class, no ranking', () => {
    const html = room();
    expect(html).toMatch(/class="hb-me"[^>]*><i>2<\/i>Lina M\./);
    expect(html).toContain('11 joueurs cette semaine.');
    expect(room({ competition: null })).toContain('Le classement de la semaine se joue dans une classe');
  });

  it('the hangar: his ship is marked, a locked one says what opens it and cannot be chosen', () => {
    const html = room();
    const ship = (id) => tagWith(html, `data-ship="${id}"`);
    expect(ship('sahm')).toContain('class="hb-sel"');
    expect(ship('sahm')).toContain('aria-pressed="true"');
    expect(ship('saqr')).toContain('aria-pressed="false"');
    expect(ship('saqr')).not.toContain('disabled');
    expect(ship('nayzak')).toContain('class="hb-lock"');
    expect(ship('nayzak')).toContain('disabled');
    expect(html).toContain(`Record de ${formatScore(2500)}`);
  });

  it('a room closed by the teacher says so and opens no game', () => {
    const html = room({ available: false, reason: 'disabled_by_teacher' });
    expect(html).toContain('Ton professeur a fermé le jeu dans cette classe pour le moment.');
    expect(html).not.toContain('href="/espace/jeux/orbit"');
  });

  it('before the server answers, the room shows no number; the full-screen key is the student’s', () => {
    const html = draw(<HubGames state={null} backTo="/espace/entrainement" gameTo={() => '/'} onFull={() => {}} />);
    expect(html).not.toMatch(/\bvies?\b|Parties du jour/);
    expect(tagWith(html, 'data-game-full-toggle')).toContain('aria-pressed="false"');
    expect(tagWith(html, 'data-game-full-toggle')).toContain('aria-label="Plein écran"');
    const pressed = tagWith(room({}, { onFull: () => {}, full: true }), 'data-game-full-toggle');
    expect(pressed).toContain('aria-pressed="true"');
    expect(pressed).toContain('aria-label="Quitter le plein écran"');
  });
});

describe('the frame of the student’s games (owner, 2026-12-09: beside the nav bar, full screen on his click only)', () => {
  it('opens NOT full: the frame carries no full mark, and its key is not pressed', () => {
    const html = renderToString(
      <MemoryRouter initialEntries={['/espace/jeux/orbit']}>
        <Routes>
          <Route element={<GameSpaceFrame />}>
            <Route path="/espace/jeux/:game" element={<p>jeu</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(tagWith(html, 'data-game-space')).toContain('class="gs-frame"');
    expect(html).not.toContain('data-full');
    expect(tagWith(html, 'data-game-full-toggle')).toContain('aria-pressed="false"');
    expect(tagWith(html, 'data-game-full-toggle')).toContain('aria-label="Plein écran"');
    expect(html).toContain('<p>jeu</p>');
  });
});
