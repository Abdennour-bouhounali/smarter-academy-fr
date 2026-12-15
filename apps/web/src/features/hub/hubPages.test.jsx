import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HubTrain from './HubTrain';
import HubMe from './HubMe';
import HubGames from './HubGames';
import GameSpaceFrame from '../../components/student/GameSpaceFrame';
import { levelOf } from './hubData';
import * as art from './hubArtPages';
import { gymBar, gymBrain, gymMachine, gymScene, gymZero } from './gymArt';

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
      gymScene(), gymBar(), gymBrain(['games', 'atelier', 'riddles']), ...['games', 'atelier', 'riddles'].map(gymMachine), ...Object.values(gymZero()).flat(),
      ...['orbit', 'defense', 'explorer', 'sniper', 'odd', 'mental', 'a-game-not-drawn-yet'].map(art.gameArt),
      ...['num', 'graph', 'trig', 'compass', 'die', 'board', 'tool'].map(art.pageIco),
      ...['chart', 'book', 'school', 'idc'].map(art.pageSign),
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

describe('« Je m’entraîne » as a place', () => {
  const props = {
    games: { to: '/espace/jeux', hearts: 3, count: 6, best: '1 240' },
    atelier: { to: '/espace/atelier', tools: 9, whiteboard: true },
    extras: [
      { id: 'challenge', to: null },
      { id: 'riddles', to: '/espace/enigmes' },
    ],
  };

  it('a machine per page: links, with what the app knows of each', () => {
    const html = draw(<HubTrain {...props} />);
    expect(isLinkTo(html, 'data-hub-stand="games"', '/espace/jeux')).toBe(true);
    expect(isLinkTo(html, 'data-hub-stand="atelier"', '/espace/atelier')).toBe(true);
    expect(html).toContain('3 vies');
    expect(html).toContain('6 jeux');
    expect(html).toContain('Ton record : 1 240');
    expect(html).toContain('9 outils');
    expect(html).toContain('Tableau blanc');
  });

  it('a page that is not open yet is « Bientôt », never a link; an open one is a link without it', () => {
    const html = draw(<HubTrain {...props} />);
    expect(tagWith(html, 'data-hub-stand="challenge"')).toMatch(/^<div [^>]*data-soon/);
    expect(isLinkTo(html, 'data-hub-stand="riddles"', '/espace/enigmes')).toBe(true);
    expect(html.match(/Bientôt/g)).toHaveLength(1);
  });

  it('a number that has not arrived is not written', () => {
    const html = draw(<HubTrain games={{ to: '/espace/jeux' }} atelier={{ to: '/espace/atelier', tools: 0 }} />);
    expect(html).not.toMatch(/\d vies?\b|\d jeux?\b|record|\d outils?\b/);
    expect(html).toContain('data-hub-stand="games"');
  });

  it('the games, the atelier and the riddles have the same weight: one machine, one part of the brain each (owner, 2026-12-15)', () => {
    const html = draw(<HubTrain {...props} summary={{ to: '/espace/revision/unite/u', title: 'Le chapitre' }} />);
    const card = (id) => tagWith(html, `data-hub-stand="${id}"`).match(/class="([^"]*)"/)[1];
    expect(card('riddles')).toBe(card('games'));
    expect(card('atelier')).toBe(card('games'));
    for (const id of ['games', 'atelier', 'riddles']) expect(html).toContain(`data-lobe="${id}"`);
    expect(isLinkTo(html, 'data-hub-stand="summary"', '/espace/revision/unite/u')).toBe(true);
  });

  it('each calm look takes away more than the one before (owner, 2026-12-15: simpler progressively)', () => {
    const css = readFileSync(new URL('./hubThemes.css', import.meta.url), 'utf8');
    const away = (look) => css.split('\n').find((l) => l.includes(`"${look}"`) && l.includes('.hb-s-entraine .hb-s1') && l.includes('display:none')) ?? '';
    const steps = ['adouci', 'doux', 'encre', 'verre'].map((look) => [1, 2, 3, 4].filter((n) => away(look).includes(`.hb-s${n}`)).length);
    expect(steps).toEqual([1, 2, 3, 4]);
    const html = draw(<HubTrain {...props} />);
    for (const n of [1, 2, 3, 4]) expect(html).toContain(`hb-s${n}`);
  });

  it('a door without the games has no games stand', () => {
    expect(draw(<HubTrain games={null} atelier={props.atelier} />)).not.toContain('data-hub-stand="games"');
  });
});

describe('« Moi » as a place', () => {
  const props = {
    name: 'Lina Martin',
    classLine: '3e A, avec M. Moreau',
    xp: 130,
    counts: { done: 2, doing: 1, mastered: 5, toWork: 3 },
    medals: [
      { icon: 'party', title: 'Modéliser avec une fonction', done: true },
      { icon: 'express', title: 'Fonction linéaire', done: false },
    ],
    week: { activeDays: 3, time: '1 h 50', days: ['Lun', 'Mar', 'Mer'].map((label, k) => ({ label, worked: k !== 1, ahead: false })) },
    doors: [
      { id: 'progression', to: '/espace/progression', tag: '2 leçons finies sur 48' },
      { id: 'cahier', to: '/espace/cahier' },
      { id: 'classe', to: '/espace/classe', tag: '3e A' },
      { id: 'compte', to: '/espace/profil', tag: 'Troisième' },
    ],
  };

  it('the player’s card says his level and what the level is made of', () => {
    const html = draw(<HubMe {...props} />);
    expect(html).toContain('Lina Martin');
    expect(html).toContain('3e A, avec M. Moreau');
    expect(html).toMatch(/data-hub-level[^>]*>Niveau 4</);
    expect(html).toContain('130 points sur 200');
    expect(html).toContain('pour le niveau 5');
    expect(html).toContain('Les points mesurent ton activité, pas ta maîtrise.');
    expect(html).toMatch(/<b>5<\/b>savoir-faire maîtrisés/);
    expect(html).toMatch(/<b>1<\/b>leçon en cours/);
  });

  it('a medal per lesson, greyed while the lesson is not finished; the app awards no star and none is drawn', () => {
    const html = draw(<HubMe {...props} />);
    expect(html.match(/title="/g)).toHaveLength(2);
    expect(html).toMatch(/class="hb-off" title="Fonction linéaire"/);
    expect(html).not.toMatch(/étoile/i);
  });

  it('a door per page behind « Moi », each with its address', () => {
    const html = draw(<HubMe {...props} />);
    for (const door of props.doors) expect(isLinkTo(html, `data-hub-door="${door.id}"`, door.to)).toBe(true);
    expect(html).toContain('2 leçons finies sur 48');
  });

  it('no week from the server, no « Ma semaine »', () => {
    expect(draw(<HubMe {...props} />)).toContain('3 jours travaillés, 1 h 50');
    expect(draw(<HubMe {...props} week={null} />)).not.toContain('Ma semaine');
  });

  it('the lab off, or its answer not come: no « cartes du mathématicien » block, the bubble where it always was', () => {
    const html = draw(<HubMe {...props} />);
    expect(html).not.toContain('data-hub-lab-cards');
    expect(html).not.toContain('Mes cartes du mathématicien');
    expect(html).not.toContain('hb-b-moi-lab');
  });

  it('the lab on: his cards counted, the last ones named (the newest first), a link to the lab', () => {
    const cards = [
      { from: 'lesson-s', title: 'Lire tout' },
      { from: '9001', title: 'Le tableau de valeurs' },
      { from: 'lesson-m', title: 'Traduire' },
      { from: 'lesson-a', title: 'Viser le but' },
    ];
    const html = draw(<HubMe {...props} cards={cards} />);
    expect(html).toMatch(/data-hub-lab-cards="4"/);
    expect(html).toContain('Mes cartes du mathématicien');
    expect(html).toMatch(/data-hub-lab-count[^>]*>4 cartes</);
    expect(html).toContain('Viser le but · Traduire · Le tableau de valeurs');
    expect(html).not.toContain('Lire tout');
    expect(isLinkTo(html, 'data-hub-lab-link', '/espace/enigmes')).toBe(true);
    expect(html).toContain('hb-b-moi-lab');
  });

  it('the lab on with no card yet: one line on how a card is won, and the link', () => {
    const html = draw(<HubMe {...props} cards={[]} />);
    expect(html).toMatch(/data-hub-lab-count[^>]*>0 carte</);
    expect(html).toMatch(/data-hub-lab-none[^>]*>Finis une leçon de méthode ou un défi : tu gagnes une carte\.</);
    expect(isLinkTo(html, 'data-hub-lab-link', '/espace/enigmes')).toBe(true);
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
