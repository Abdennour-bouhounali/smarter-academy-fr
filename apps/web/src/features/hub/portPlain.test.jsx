import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import '../../i18n';
import { DocHead, DocSea, DocTrouble, portDoc } from './PortDoc';
import { PortGate, PortLargeScreen } from './PortNotices';
import PortWelcome from './PortWelcome';
import StudentWaiting from './StudentWaiting';
import { AuthContext } from '../../context/AuthContext';
import CompleteName from '../../pages/onboarding/CompleteName';

/** THE PAGES THAT SCROLL AND THE SHORT STOPS OF THE PORT (founder, 2026-12-17) as HTML. */
const screen = vi.hoisted(() => ({ wide: true }));
vi.mock('./HubStage', async (load) => ({ ...(await load()), useHubScreen: () => screen.wide }));
const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);

beforeEach(() => {
  screen.wide = true;
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

describe('a page of the port that is read', () => {
  it('its head, its way back, its sea hidden from a screen reader', () => {
    expect(portDoc('x')).toBe('pd pd-x');
    const html = draw(<><DocHead title="Titre" back={{ to: '/espace', label: 'Retour' }} /><DocSea /></>);
    expect(html).toMatch(/<h1>Titre<\/h1>/);
    expect(html).toContain('href="/espace"');
    expect(html).toMatch(/pd-sea" aria-hidden="true"/);
    expect(html).not.toMatch(/undefined|NaN/);
  });

  it('a page that could not open says why and gives one way on', () => {
    const html = draw(<DocTrouble name="x" text="Panne" to="/espace">Retour</DocTrouble>);
    expect(html).toMatch(/role="alert"[^>]*>Panne/);
    expect(html.match(/<a /g)).toHaveLength(1);
  });
});

describe('the short stops', () => {
  const gate = () => draw(<PortGate feature="games" back="/espace" label="Retour" plain={<i>simple</i>}>fermé</PortGate>);
  it('a closed page is drawn on a wide window, plain on a narrow one', () => {
    expect(gate()).toContain('data-feature-gate="games"');
    expect(gate()).toContain('fermé');
    screen.wide = false;
    expect(gate()).toBe('<i>simple</i>');
  });

  it('« an ordinary screen is needed » is an alert with the way back', () => {
    const html = draw(<PortLargeScreen title="Titre" body="Corps" back="Retour" />);
    expect(html).toContain('role="alert"');
    expect(html).toContain('href="/espace"');
  });

  it('the wait keeps the handles the opening screen reads', () => {
    const html = draw(<StudentWaiting fill="main" />);
    for (const mark of ['data-student-waiting', 'data-boot-wait', 'data-fill="main"', 'aria-busy="true"']) expect(html).toContain(mark);
  });
});

describe('« Bienvenue »', () => {
  const grades = ['6e', '5e', '4e', '3e'].map((id) => ({ id, badge: id, name: id, soon: id !== '3e', lessonCount: id === '3e' ? 47 : 0 }));
  const welcome = (more = {}) =>
    draw(<PortWelcome name="Léa" levelTitle="Collège" grades={grades} selecting={null} error={null} onSelect={() => {}} onEnter={() => {}} {...more} />);

  it('an island per class, every one can be chosen, « Bientôt » said where it is', () => {
    const html = welcome();
    expect([...html.matchAll(/data-grade="(\w+)"/g)].map((m) => m[1])).toEqual(['6e', '5e', '4e', '3e']);
    expect(html).not.toMatch(/<button[^>]* disabled/);
    expect(html.match(/<em>Bientôt/g)).toHaveLength(3);
    expect(html).toContain('47');
  });

  it('while a class is being saved, none answers; an error is said; with no class, one way in', () => {
    expect(welcome({ selecting: '3e' }).match(/<button[^>]* disabled/g)).toHaveLength(4);
    expect(welcome({ error: 'Panne' })).toMatch(/role="alert"[^>]*>Panne/);
    expect(welcome({ grades: [] }).match(/<button/g)).toHaveLength(1);
  });
});

describe('« Prénom et nom »', () => {
  const name = (role) => draw(<AuthContext.Provider value={{ user: { role, nameComplete: false }, updateProfile: () => {} }}><CompleteName /></AuthContext.Provider>);
  it('is in the port for a student on a wide window; a parent, a teacher and a narrow window keep the plain page', () => {
    expect(name('student')).toContain('pd-name');
    for (const role of ['parent', 'teacher', 'school_admin']) expect(name(role)).not.toContain('pd-name');
    screen.wide = false;
    expect(name('student')).not.toContain('pd-name');
  });
});
