import { describe, it, expect, beforeAll, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { courseLevels } from '@smarter-academy/core';
import HubProgress from './HubProgress';
import { GARDEN_MAX, SIGN, bedsLayout } from './gardenArt';
import HubIsles from './HubIsles';
import HubClass from './HubClass';
import HubAccount from './HubAccount';
import HubAtelier from './HubAtelier';
import { useRailChips } from './useRailChips';
import GameRail from '../../components/common/GameRail';
import { studentDoors } from '../../data/studentNavigation';
import { AuthContext } from '../../context/AuthContext';
import { getStudentActivity } from '../../lessons/common/utils/progress/getStudentActivity';
import { buildProgressionTree } from '../progression/buildProgressionTree';
import { MATH_LAB_TOOLS } from '../mathlab/toolRegistry';
import { commonTools, toolsForScope } from '../mathlab/labScope';
import { scopedStorage } from '../../utils/storage';
import i18n from '../../i18n/index.js';

// what the server holds is doubled: a screen is judged on what it draws of a known state
const doubles = vi.hoisted(() => ({ parent: {}, settings: {}, games: { state: null, reload: () => {} } }));
vi.mock('../family/useParentLink', () => ({ useParentLink: () => doubles.parent }));
vi.mock('../settings/useStudentSettings', () => ({ useStudentSettings: () => doubles.settings }));
vi.mock('./useGamesState', () => ({ useGamesState: () => doubles.games }));

const user = { id: 7, firstName: 'Lina', lastName: 'Martin', email: 'eleve@example.test', grade: '3e' };
const draw = (node) =>
  renderToString(
    <MemoryRouter>
      <AuthContext.Provider value={{ user, token: 't', updateProfile: async () => {} }}>{node}</AuthContext.Provider>
    </MemoryRouter>,
  );
const count = (html, mark) => html.split(mark).length - 1;
const tagWith = (html, mark) => html.match(new RegExp(`<[a-z]+\\b[^>]*${mark.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}[^>]*>`))?.[0] ?? '';
const t = (key, opts) => i18n.t(key, opts);
// sentences loaded on demand (i18n/index.js)
beforeAll(() => i18n.loadNamespaces(['family', 'mathlab']));

describe('« Ma progression » as a place', () => {
  const activity = getStudentActivity(courseLevels, { gradeId: '3e' });
  const tree = buildProgressionTree(courseLevels, activity, [], { gradeId: '3e', getModulePath: () => '/lecon', getFirstModuleNumber: () => 1 });
  const html = draw(<HubProgress gradeLabel="Troisième" activity={activity} tree={tree} backTo="/espace/moi" />);

  it('is the progression page’s screen, with its way back and NO way to the plain list (owner, 2026-12-10)', () => {
    expect(html).toContain('data-progression-page');
    expect(tagWith(html, 'data-hub-back')).toContain('href="/espace/moi"');
    expect(html).not.toContain('data-hub-list');
    expect(html).not.toContain('vue=classique');
  });

  it('a bed per chapter of his year, in order, a key per theme, and nothing longer than a page of lessons', () => {
    const fields = tree.grades.flatMap((grade) => grade.fields);
    const units = fields.flatMap((field) => field.groups).sort((a, b) => a.number - b.number);
    expect(fields.length).toBeGreaterThan(0);
    expect(count(html, 'data-hub-field=')).toBe(fields.length);
    expect([...html.matchAll(/data-hub-unit="([^"]+)"/g)].map((m) => m[1])).toEqual(units.map((unit) => unit.id));
    expect(count(html, 'data-hub-lesson=')).toBeGreaterThan(0);
    expect(count(html, 'data-hub-lesson=')).toBeLessThanOrEqual(6);
  });

  it('one thing to do now, and a savoir-faire to work again is told in words, on its bed and on the sign', () => {
    expect(tagWith(html, 'data-hub-next')).toContain('href=');
    const id = tree.grades[0].fields[0].groups[0].lessons[0].id;
    const code = tree.grades[0].fields[0].groups[0].lessons[0].points[0].code;
    const mastery = [{ grade: '3e', lessons: [{ lesson: id, learningPoints: [{ code, status: 'gap', confidence: 0.2, attempts: 4 }] }] }];
    const weak = buildProgressionTree(courseLevels, activity, mastery, { gradeId: '3e', getModulePath: () => '/lecon', getFirstModuleNumber: () => 1 });
    const page = draw(<HubProgress gradeLabel="Troisième" activity={activity} tree={weak} backTo="/espace/moi" />);
    expect(page).toContain('1 savoir-faire en difficulté');
    expect(page).toContain('Voir le savoir-faire');
    expect(page).toMatch(/aria-label="Chapitre \d+, [^"]*1 à travailler"/);
  });

  it('the beds of a year never meet: each has its place beside the sign, up to a page of them', () => {
    for (let n = 1; n <= GARDEN_MAX; n += 1) {
      const spots = bedsLayout(n);
      expect(spots).toHaveLength(n);
      expect(new Set(spots.map((at) => `${at.x},${at.y}`)).size).toBe(n);
      for (const at of spots) if (at.y > spots[0].y) expect(at.x + at.w / 2).toBeLessThan(SIGN.x);
    }
  });

  it('every lesson shown has its door, the catalogue’s own', () => {
    expect(count(html, 'data-progression-cta')).toBeGreaterThan(0);
    expect(html).not.toMatch(/undefined|NaN/);
  });
});

describe('« Autres classes » as the sea of the classes', () => {
  const grades = [
    { id: '5e', name: 'Cinquième', lessonCount: 0 },
    { id: '4e', name: 'Quatrième', lessonCount: 12 },
    { id: '3e', name: 'Troisième', lessonCount: 47 },
  ];
  const props = { grades, mapTo: (id) => `/explorer?classe=${id}`, myMapTo: '/cours' };

  it('an island per class, each saying what is true of it; his own leads to his lessons, and so does the way back', () => {
    const html = draw(<HubIsles {...props} myGradeId="3e" doneByGrade={{ '3e': 6 }} />);
    expect(count(html, 'data-hub-isle=')).toBe(3);
    expect(tagWith(html, 'data-hub-isle="5e"')).toContain('aria-label="Cinquième, Bientôt"');
    expect(tagWith(html, 'data-hub-isle="4e"')).toContain('aria-label="Quatrième, 12 leçons à explorer"');
    expect(tagWith(html, 'data-hub-isle="4e"')).toContain('href="/explorer?classe=4e"');
    expect(tagWith(html, 'data-hub-isle="3e"')).toContain('aria-label="Troisième, ta classe, 6 leçons finies sur 47"');
    expect(tagWith(html, 'data-hub-isle="3e"')).toContain('href="/cours"');
    expect(tagWith(html, 'data-hub-my-map')).toContain('href="/cours"');
    expect(html).not.toMatch(/undefined|NaN/);
  });

  it('without a class there is no boat and no way back', () => {
    const html = draw(<HubIsles {...props} myGradeId={null} />);
    expect(html).not.toContain('data-hub-my-map');
    expect(html).not.toContain('pt-ship');
  });
});

describe('« Ma classe » as a place', () => {
  const leave = { classroom: null, busy: false, ask: () => {}, cancel: () => {}, confirm: () => {} };
  const join = { code: '', onCode: () => {}, onJoin: () => {}, pending: false };
  const klass = { id: 3, name: '3e A', teacherName: 'M. Moreau', gradeName: 'Troisième', joinedOn: '8 septembre 2026' };
  const advice = [
    { id: 1, kind: 'recommend_lesson', lesson: { title: 'Notion de fonction' }, message: 'Reprends le tableau.', lessonPath: '/lecon/a' },
    { id: 2, kind: 'recommend_practice', learningPoint: { title: 'Calculer le coefficient' }, lessonPath: null },
    { id: 3, kind: 'review_prerequisite', lesson: { title: 'Lire une fonction' }, lessonPath: '/lecon/c' },
  ];
  const base = { backTo: '/espace/moi', openLine: 'Toutes les leçons te sont ouvertes.', join, leave };
  const shared = ['progress', 'mastery', 'answers', 'notebook'].map((item) => t(`student:qism.sharing.items.${item}`));

  it('in a class: its name, his teacher, what stays open, and no code to type', () => {
    const html = draw(<HubClass {...base} classrooms={[klass]} recommendations={advice} />);
    expect(html).toContain('data-qism-current');
    for (const word of ['3e A', 'M. Moreau', 'Troisième', '8 septembre 2026', 'Toutes les leçons te sont ouvertes.']) expect(html).toContain(word);
    expect(html).toContain('data-qism-leave');
    expect(html).not.toContain('data-qism-join');
    expect(html).not.toContain('data-qism-consent-join');
  });

  it('what his teacher sees is always written, in the page’s own sentences', () => {
    for (const classrooms of [[klass], []]) {
      const html = draw(<HubClass {...base} classrooms={classrooms} />);
      for (const sentence of shared) expect(html).toContain(sentence.replace(/"/g, '&quot;'));
      expect(html).toContain(t('student:qism.sharing.email'));
    }
  });

  it('his teacher’s advice two at a time; a lesson opens only when the catalogue knows it', () => {
    const html = draw(<HubClass {...base} classrooms={[klass]} recommendations={advice} />);
    expect(count(html, 'data-qism-recommendation=')).toBe(2);
    expect(html).toContain('data-hub-pager');
    expect(html).toContain('href="/lecon/a"');
    expect(count(html, 'href="/lecon/')).toBe(1);
    expect(draw(<HubClass {...base} classrooms={[klass]} recommendations={advice.slice(0, 2)} />)).not.toContain('data-hub-pager');
  });

  it('alone: the code is typed, and « J’accepte et je rejoins la classe » waits for its six characters', () => {
    const empty = draw(<HubClass {...base} classrooms={[]} />);
    expect(empty).toContain('data-qism-join');
    expect(empty).toContain('data-tour="qism.join"');
    expect(empty).not.toContain('data-qism-current');
    expect(tagWith(empty, 'data-qism-consent-join')).toContain('disabled');
    expect(empty).toContain('Encore 6 caractères');
    expect(empty).toContain(t('student:qism.sharing.intro'));
    const whole = draw(<HubClass {...base} classrooms={[]} join={{ ...join, code: 'MOR3EA' }} />);
    expect(tagWith(whole, 'data-qism-consent-join')).not.toContain('disabled');
    expect(tagWith(whole, 'id="join-code"')).toContain('value="MOR3EA"');
  });

  it('a refusal of the server is said under the code, as an alert', () => {
    const html = draw(<HubClass {...base} classrooms={[]} error="Ce code n’est pas valide." />);
    expect(html).toMatch(/role="alert"[^>]*>Ce code n’est pas valide\./);
  });

  it('a consent still waited for is asked at the door with its two ways out, beside the whole text, never a wall', () => {
    const consent = { key: '3', title: 'Classe « 3e A »', body: 'Nous te demandons ton accord.', accept: 'J’accepte', busy: false, classroom: klass, onAccept: () => {} };
    const html = draw(<HubClass {...base} classrooms={[klass]} consent={consent} />);
    expect(html).toContain('data-qism-consent-required="3"');
    expect(html).toContain('data-qism-consent-accept');
    expect(count(html, t('student:qism.leave'))).toBe(1);
    expect(html).toContain('data-qism-current');
    expect(html).toContain('data-hub-back');
    // the text he accepts is on the wall, not in a closed sheet
    expect(html.slice(0, html.indexOf('data-qism-sharing'))).not.toContain('role="dialog"');
    for (const sentence of shared) expect(count(html, sentence)).toBe(1);
  });

  it('alone, the whole text is on the wall beside the key, never behind a click', () => {
    const html = draw(<HubClass {...base} classrooms={[]} />);
    expect(html.indexOf('data-qism-sharing')).toBeGreaterThan(0);
    expect(html.slice(0, html.indexOf('data-qism-sharing'))).not.toContain('role="dialog"');
    for (const key of ['teacherNotes', 'leave', 'schoolFuture']) expect(html).toContain(t(`student:qism.sharing.${key}`));
  });

  it('the six tiles show the code he types, and only one of them waits', () => {
    const html = draw(<HubClass {...base} classrooms={[]} join={{ ...join, code: 'MOR' }} />);
    expect(count(html, 'pt-typed')).toBe(3);
    expect(html).toContain('Encore 3 caractères');
  });

  it('a refusal in class is said as an alert, even over the welcome of a class just joined', () => {
    const html = draw(<HubClass {...base} classrooms={[klass]} joined="Tu as rejoint la classe." error="Réessaie." />);
    expect(html).toMatch(/role="alert"[^>]*>Réessaie\./);
    expect(html).not.toContain('data-qism-joined');
  });

  it('leaving asks first, naming the class', () => {
    const html = draw(<HubClass {...base} classrooms={[klass]} leave={{ ...leave, classroom: klass }} />);
    expect(html).toContain('role="alertdialog"');
    expect(html).toContain(t('student:qism.leaveConfirmTitle', { name: '3e A' }));
    expect(html).toContain('data-qism-leave-confirm');
    expect(draw(<HubClass {...base} classrooms={[klass]} />)).not.toContain('role="alertdialog"');
  });
});

describe('« Mon compte » as a place', () => {
  const grades = ['6e', '5e', '4e', '3e'].map((id) => ({ id, name: id }));
  const props = {
    backTo: '/espace/moi',
    viewTo: '/espace/profil/parent',
    user,
    grades,
    onGrade: () => {},
    gradeBusy: false,
    gradeSaved: false,
    plan: { free: true, premium: false, title: 'La plateforme est gratuite pour l’instant.', detail: null },
    onLogout: () => {},
  };
  const link = { link: null, busy: false, error: null, copied: false, create: () => {}, revoke: async () => {}, copy: () => {}, share: () => {} };
  const settings = { state: {}, saving: false, error: null, saved: false, toggle: () => {}, open: false, managed: false, validation: 'self', soundOn: false, toggleSound: () => {} };

  it('who he is: his name read (not yet typed), his grade among the four, the way out', () => {
    doubles.parent = link;
    doubles.settings = settings;
    const html = draw(<HubAccount {...props} />);
    expect(html).toContain('Lina Martin');
    expect(html).toContain('eleve@example.test');
    expect(html).toContain('data-hub-name-edit');
    expect(html).not.toContain('data-hub-name=');
    expect(count(html, 'data-hub-grade=')).toBe(4);
    expect(tagWith(html, 'data-hub-grade="3e"')).toContain('aria-pressed="true"');
    expect(tagWith(html, 'data-hub-grade="4e"')).toContain('aria-pressed="false"');
    expect(html).toContain('data-hub-logout');
    expect(html).toContain('La plateforme est gratuite pour l’instant.');
  });

  it('no parent link yet: what his parent will and will never see, then the one gesture that creates it', () => {
    doubles.parent = link;
    doubles.settings = settings;
    const html = draw(<HubAccount {...props} />);
    const sentences = [t('family:student.sees1'), t('family:student.sees2'), t('family:student.sees3'), t('family:student.never1'), t('family:student.never2')];
    for (const sentence of sentences) expect(html).toContain(sentence.replace(/"/g, '&quot;'));
    expect(html).toContain('Pas encore de lien');
    expect(html).toContain('data-parent-link-create');
    expect(html).not.toContain('data-qr');
    expect(tagWith(html, 'data-hub-parent-view')).toContain('href="/espace/profil/parent"');
  });

  it('a parent link: its code to scan, how often it was opened, and how to replace or remove it', () => {
    doubles.parent = { ...link, link: { url: 'https://exemple.test/parent/lien/abc', openCount: 3, lastOpenedAt: '2026-12-08T18:00:00Z', pinSet: true, createdBy: 'student' } };
    doubles.settings = settings;
    const html = draw(<HubAccount {...props} />);
    expect(html).toContain('Lien actif, ouvert 3 fois');
    expect(html).toContain('data-qr');
    expect(html).toContain(t('family:parentLink.stats', { count: 3 }));
    expect(html).toContain(t('family:parentLink.pinSet'));
    expect(html).toContain('data-parent-link-renew');
    expect(html).toContain('data-parent-link-revoke');
    expect(html).not.toContain('data-parent-link-create');
  });

  it('settings a teacher decides are read, not changed, and say who corrects', () => {
    doubles.parent = link;
    doubles.settings = { ...settings, managed: true, validation: 'teacher' };
    const html = draw(<HubAccount {...props} />);
    expect(tagWith(html, 'data-setting="practiceLevelsOpen"')).toContain('disabled');
    expect(tagWith(html, 'data-setting="sound"')).not.toContain('disabled');
    expect(html).toContain('data-settings-validation="teacher"');
    expect(html).toContain('data-settings-managed');
    doubles.settings = settings;
    const free = draw(<HubAccount {...props} />);
    expect(tagWith(free, 'data-setting="practiceLevelsOpen"')).not.toContain('disabled');
    expect(free).not.toContain('data-settings-validation');
  });

  it('the looks of the space are withdrawn: none is offered here', () => {
    doubles.parent = link;
    doubles.settings = settings;
    expect(draw(<HubAccount {...props} />)).not.toContain('L’allure de ton espace');
  });
});

describe('« L’atelier » as a place', () => {
  const tools = toolsForScope(MATH_LAB_TOOLS, 'moyen');
  const whiteboard = commonTools(MATH_LAB_TOOLS)[0];
  const work = (id, tool) => ({ id, tool, title: `Travail ${id}`, updatedAt: '2026-12-08T16:00:00Z' });
  const props = {
    backTo: '/espace/entrainement',
    plainTo: '/espace/atelier?vue=classique',
    labRoot: '/espace/atelier',
    scope: 'moyen',
    whiteboard,
    tools,
    works: { status: 'ready', works: [work(1, tools[0]), work(2, tools[1]), work(3, whiteboard), work(4, tools[2])] },
  };

  it('every tool of his lab hangs on the wall and opens a new work in that lab', () => {
    const html = draw(<HubAtelier {...props} />);
    expect(tools.length).toBeGreaterThan(0);
    for (const tool of tools) {
      const tag = tagWith(html, `data-ml-tool-card="${tool.id}"`);
      expect(tag.startsWith('<a ')).toBe(true);
      expect(tag).toContain(`/espace/atelier/${tool.slug}`);
      expect(tag).toContain('lab=moyen');
    }
    expect(html).toContain(`${tools.length} outil`);
    expect(tagWith(html, `data-ml-tool-card="${whiteboard.id}"`)).toContain(`href="/espace/atelier/${whiteboard.slug}"`);
  });

  it('a tool closed to him stays on the wall, marked', () => {
    const html = draw(<HubAtelier {...props} isLocked={(tool) => tool.id === tools[0].id} />);
    expect(tagWith(html, `data-ml-tool-card="${tools[0].id}"`)).toContain('data-ml-tool-locked="true"');
    expect(tagWith(html, `data-ml-tool-card="${tools[1].id}"`)).not.toContain('data-ml-tool-locked');
  });

  it('the whiteboard closed to him says so on its own button', () => {
    const html = draw(<HubAtelier {...props} isLocked={(tool) => tool.id === whiteboard.id} />);
    expect(tagWith(html, `data-ml-tool-card="${whiteboard.id}"`)).toContain('data-ml-tool-locked="true"');
    expect(html).toContain('accès complet');
    expect(html).not.toContain('Nouveau tableau');
  });

  it('his three latest works, each with its door; the others behind « Tous mes travaux »', () => {
    const html = draw(<HubAtelier {...props} />);
    expect(count(html, 'data-hub-work=')).toBe(3);
    expect(html).toContain(`href="/espace/atelier/${tools[0].slug}/1"`);
    expect(html).not.toContain('Travail 4');
    expect(tagWith(html, 'data-hub-list')).toContain('href="/espace/atelier?vue=classique"');
  });

  it('no work yet, or none loaded: a sentence, never an empty frame', () => {
    expect(draw(<HubAtelier {...props} works={{ status: 'ready', works: [] }} />)).toContain('Aucun travail pour l’instant');
    expect(draw(<HubAtelier {...props} works={{ status: 'error', works: [] }} />)).toContain('role="alert"');
  });
});

describe('what the game bar pins on its stops', () => {
  const Probe = () => <code>{JSON.stringify(useRailChips())}</code>;
  const chips = () => JSON.parse(draw(<Probe />).replace(/<\/?code>/g, '').replace(/&quot;/g, '"'));

  it('his level from his points, his lives from the server; no answer, no number', () => {
    // the points live in the browser's storage: a small one stands in for it here
    const kept = new Map();
    vi.stubGlobal('localStorage', { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) });
    scopedStorage.setItem('smarter_global_xp', '130');
    doubles.games = { state: { available: true, hearts: 2 }, reload: () => {} };
    expect(chips()).toEqual({ me: { show: 'Niv. 4', say: 'niveau 4' }, train: { show: '♥ 2', say: '2 vies', tone: 'life' } });
    doubles.games = { state: null, reload: () => {} };
    expect(chips().train).toBeUndefined();
    doubles.games = { state: { available: false, hearts: 3 }, reload: () => {} };
    expect(chips().train).toBeUndefined();
    scopedStorage.removeItem('smarter_global_xp');
    expect(chips().me.show).toBe('Niv. 1');
    vi.unstubAllGlobals();
  });

  it('a chip drawn with a sign is read aloud in words', () => {
    const html = renderToString(
      <MemoryRouter>
        <GameRail doors={studentDoors} lit="today" identity={{ initials: 'LM' }} chips={{ train: { show: '♥ 2', say: '2 vies', tone: 'life' }, lessons: '3e' }} />
      </MemoryRouter>,
    );
    expect(html).toContain('<em class="gr-life"><span aria-hidden="true">♥ 2</span><span class="sr-only">2 vies</span></em>');
    expect(html).toContain('<em>3e</em>');
  });
});
