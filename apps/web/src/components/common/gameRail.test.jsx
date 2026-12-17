import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import GameRail from './GameRail';
import { studentDoors } from '../../data/studentNavigation';

const draw = (lit, props = {}) =>
  renderToString(
    <MemoryRouter>
      <GameRail doors={studentDoors} lit={lit} {...props}>
        <button type="button">outil</button>
      </GameRail>
    </MemoryRouter>,
  );

describe('the student’s rail as a part of the game (owner, 2026-12-09)', () => {
  it('keeps the plain rail’s hooks: an aside, the rail’s mark, the tour’s anchor, one stop per door', () => {
    const html = draw('today');
    expect(html).toMatch(/<aside[^>]*class="sa-workspace-sidebar gr-rail/);
    expect(html).toContain('data-workspace-rail="student"');
    expect(html).toContain('data-rail-look="game"');
    expect(html).toContain('data-tour="workspace.nav"');
    for (const door of studentDoors) {
      expect(html).toContain(`data-door="${door.id}"`);
      // a door with a game screen of its own (« Je m'entraîne », « Moi ») sends the bar there
      expect(html).toContain(`href="${door.hub ?? door.path}"`);
    }
    expect(html.match(/data-door=/g)).toHaveLength(studentDoors.length);
  });

  it('lights the one stop the student is in; a page behind no door lights none', () => {
    const html = draw('train');
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*data-door="train"/);
    expect(html.match(/gr-on/g)).toHaveLength(1);
    expect(draw(null)).not.toMatch(/aria-current|gr-on/);
  });

  it('a chip is pinned only where one is given, and says aloud more than it shows', () => {
    expect(draw('me')).not.toContain('<em');
    expect(draw('me', { chips: { lessons: '3e' } })).toContain('<em>3e</em>');
    const html = draw('me', { chips: { me: { show: 'Niv. 2', say: 'Niveau 2', tone: 'gold' } } });
    expect(html).toContain('class="gr-gold"');
    expect(html).toContain('<span aria-hidden="true">Niv. 2</span>');
    expect(html).toContain('<span class="sr-only">Niveau 2</span>');
  });

  it('draws nothing the app does not know: no level, no stars, no lives', () => {
    const html = draw('today', { chips: { lessons: '3e' } });
    expect(html).not.toMatch(/Niv\.|étoile|\bvies?\b/i); // « viewBox » is not a life
  });
});
