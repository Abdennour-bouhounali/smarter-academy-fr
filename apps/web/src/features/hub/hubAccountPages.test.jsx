import { describe, it, expect, beforeAll, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { courseLevels } from '@smarter-academy/core';
import HubProgress from './HubProgress';
import HubClass from './HubClass';
import HubAccount from './HubAccount';
import HubNotebook from './HubNotebook';
import HubNote, { HubNoteWait } from './HubNote';
import HubReview from './HubReview';
import HubAtelier from './HubAtelier';
import { useRailChips } from './useRailChips';
import GameRail from '../../components/common/GameRail';
import { studentDoors } from '../../data/studentNavigation';
import { AuthContext } from '../../context/AuthContext';
import { getStudentActivity } from '../../lessons/common/utils/progress/getStudentActivity';
import { buildProgressionTree } from '../progression/buildProgressionTree';
import { MATH_LAB_TOOLS } from '../mathlab/toolRegistry';
import { commonTools, toolsForScope } from '../mathlab/labScope';
import { notebookPaths } from '../practice/notebook/space/noteMeta';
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

  it('a tab per theme of his grade, and nothing longer than a page of lessons', () => {
    const fields = tree.grades.flatMap((grade) => grade.fields);
    expect(fields.length).toBeGreaterThan(0);
    expect(count(html, 'data-hub-field=')).toBe(fields.length);
    expect(count(html, 'data-hub-lesson=')).toBeGreaterThan(0);
    expect(count(html, 'data-hub-lesson=')).toBeLessThanOrEqual(8);
  });

  it('every lesson shown has its door, the catalogue’s own', () => {
    expect(count(html, 'data-progression-cta')).toBeGreaterThan(0);
    expect(html).not.toMatch(/undefined|NaN/);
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
    expect(empty).toContain('encore 6 caractères');
    expect(empty).toContain(t('student:qism.sharing.intro'));
    const whole = draw(<HubClass {...base} classrooms={[]} join={{ ...join, code: 'MOR3EA' }} />);
    expect(tagWith(whole, 'data-qism-consent-join')).not.toContain('disabled');
    expect(tagWith(whole, 'id="join-code"')).toContain('value="MOR3EA"');
  });

  it('a refusal of the server is said under the code, as an alert', () => {
    const html = draw(<HubClass {...base} classrooms={[]} error="Ce code n’est pas valide." />);
    expect(html).toMatch(/role="alert"[^>]*>Ce code n’est pas valide\./);
  });

  it('a consent still waited for is a card with its two ways out, never a wall', () => {
    const consent = { key: '3', title: 'Classe « 3e A »', body: 'Nous te demandons ton accord.', accept: 'J’accepte', busy: false, classroom: klass, onAccept: () => {} };
    const html = draw(<HubClass {...base} classrooms={[klass]} consent={consent} />);
    expect(html).toContain('data-qism-consent-required="3"');
    expect(html).toContain('data-qism-consent-accept');
    expect(html).toContain('data-qism-current');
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
    expect(tagWith(html, 'data-hub-name="firstName"')).toContain('readonly');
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
    expect(html).toContain('data-parent-link-create');
    expect(html).not.toContain('data-qr');
    expect(tagWith(html, 'data-hub-parent-view')).toContain('href="/espace/profil/parent"');
  });

  it('a parent link: its code to scan, how often it was opened, and how to replace or remove it', () => {
    doubles.parent = { ...link, link: { url: 'https://exemple.test/parent/lien/abc', openCount: 3, lastOpenedAt: '2026-12-08T18:00:00Z', pinSet: true, createdBy: 'student' } };
    doubles.settings = settings;
    const html = draw(<HubAccount {...props} />);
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
});

describe('« Mon cahier » as a place', () => {
  const note = (id, more = {}) => ({
    id,
    title: `Note ${id}`,
    excerpt: '',
    content: `<p>Texte ${id}</p>`,
    noteType: 'note',
    origin: 'personal',
    lessonCode: null,
    isPinned: false,
    isToReview: false,
    isArchived: false,
    createdAt: '2026-12-07T17:00:00Z',
    updatedAt: '2026-12-07T17:00:00Z',
    reviewCount: 0,
    ...more,
  });
  const paths = notebookPaths('/espace');
  const props = {
    backTo: '/espace/moi',
    paths,
    base: '/espace',
    counts: { all: 6, review: 2, errors: 1, questions: 0, pinned: 1, archived: 0 },
    view: 'all',
    onView: () => {},
    q: '',
    onQ: () => {},
    sort: 'newest',
    onSort: () => {},
    filters: { origin: 'all', type: 'all', lessonCode: null },
    onFilters: () => {},
    onResetFilters: () => {},
    notes: [note(1, { isPinned: true }), note(2, { isToReview: true }), note(3), note(4), note(5), note(6)],
    meta: { total: 6, page: 1, hasMore: false },
    loading: false,
    loadingMore: false,
    error: null,
    actionError: null,
    onRetry: () => {},
    onMore: () => {},
    onAction: () => {},
    onNew: () => {},
    closeLabel: 'Fermer',
    ask: { open: false, title: 'Supprimer cette note ?', body: '…', yes: 'Supprimer', no: 'Annuler', confirm: () => {}, cancel: () => {} },
  };

  it('six tabs, each with its count, the current one marked', () => {
    const html = draw(<HubNotebook {...props} />);
    expect(count(html, 'data-nb-view=')).toBe(6);
    expect(tagWith(html, 'data-nb-view="all"')).toContain('aria-selected="true"');
    expect(tagWith(html, 'data-nb-view="review"')).toContain('aria-selected="false"');
    expect(html).toMatch(/data-nb-view="review"[^>]*>[^<]*<i>2<\/i>/);
  });

  it('nothing scrolls: four notes a page, the first one open on the right page', () => {
    const html = draw(<HubNotebook {...props} />);
    expect(count(html, 'data-note-card=')).toBe(4);
    expect(html).toContain('data-hub-pager');
    expect(html).toContain('data-nb-open="1"');
    expect(html).toContain('Texte 1');
    expect(tagWith(html, 'data-nb-edit')).toContain(`href="${paths.note(1)}"`);
    expect(tagWith(html, 'data-nb-pin')).toContain('aria-pressed="true"');
    expect(draw(<HubNotebook {...props} notes={props.notes.slice(0, 3)} meta={{ total: 3, hasMore: false }} />)).not.toContain('data-hub-pager');
  });

  it('the review session is offered only when a note waits for it', () => {
    expect(tagWith(draw(<HubNotebook {...props} />), 'data-nb-review-start')).toContain(`href="${paths.review}"`);
    expect(draw(<HubNotebook {...props} counts={{ ...props.counts, review: 0 }} />)).not.toContain('data-nb-review-start');
  });

  it('an empty view says what to do next, a search that finds nothing says so', () => {
    const none = { notes: [], meta: { total: 0, hasMore: false } };
    const empty = draw(<HubNotebook {...props} {...none} view="errors" />);
    expect(empty).toContain('data-nb-empty="errors"');
    expect(empty).toContain(t('student:notebook.space.empty.errorsTitle'));
    expect(empty).not.toContain('data-nb-open=');
    expect(draw(<HubNotebook {...props} {...none} q="thalès" />)).toContain('data-nb-empty="search"');
  });

  it('deleting asks first', () => {
    expect(draw(<HubNotebook {...props} ask={{ ...props.ask, open: true }} />)).toContain('role="alertdialog"');
    expect(draw(<HubNotebook {...props} />)).not.toContain('role="alertdialog"');
  });
});

describe('one note as a place: the page he writes', () => {
  const note = {
    id: 2, title: 'Le signe oublié', noteType: 'erreur', mistakeType: 'signe', origin: 'exercise', lessonCode: null, exerciseId: null, questionId: null,
    content: '<p>Le signe change pour chaque terme.</p>', isPinned: false, isToReview: true, isArchived: false,
    createdAt: '2026-12-06T10:00:00Z', updatedAt: '2026-12-06T10:00:00Z', reviewCount: 1,
  };
  const props = {
    backTo: '/espace/cahier', base: '/espace', note, title: note.title, onTitle() {}, noteType: 'erreur', onNoteType() {},
    mistakeType: 'signe', onMistakeType() {}, mistakeTypes: [{ id: 'calcul', label: 'Erreur de calcul' }, { id: 'signe', label: 'Signe' }],
    status: 'idle', statusLine: undefined, error: null, saveLabel: 'Enregistrer', saveDisabled: false, onSave() {}, onToggle() {}, onPrint() {}, onDelete() {},
    sheet: <div data-test-sheet="" />, toolbar: <div data-test-tools="" />,
  };
  const html = draw(<HubNote {...props} />);

  it('is the note’s page in the game’s look, with its way back to the notebook', () => {
    expect(html).toContain('data-nb-detail="2"');
    expect(html).toContain('data-nb-look="game"');
    expect(tagWith(html, 'data-nb-back')).toContain('href="/espace/cahier"');
  });

  it('his title is typed, and the paper and the tools are the ones the page mounted — once', () => {
    expect(tagWith(html, 'data-nb-title')).toContain('value="Le signe oublié"');
    expect(tagWith(html, 'data-nb-title')).toContain('<input');
    expect(count(html, 'data-test-sheet')).toBe(1);
    expect(count(html, 'data-test-tools')).toBe(1);
  });

  it('says what the note is: its type, and a kind of mistake only for a note that can have one', () => {
    expect(tagWith(html, 'data-nb-type')).toContain('<select');
    expect(html).toContain('data-nb-mistake');
    const personal = draw(<HubNote {...props} note={{ ...note, origin: 'personal' }} mistakeType={null} />);
    expect(personal).not.toContain('data-nb-mistake');
  });

  it('every gesture of the plain page is there, and shows its state', () => {
    expect(tagWith(html, 'data-nb-pin')).toContain('aria-pressed="false"');
    expect(tagWith(html, 'data-nb-review-toggle')).toContain('aria-pressed="true"');
    for (const mark of ['data-nb-print', 'data-nb-archive', 'data-nb-delete', 'data-nb-save']) expect(html, mark).toContain(mark);
    expect(html).toContain(t('student:notebook.space.card.archive'));
    expect(draw(<HubNote {...props} note={{ ...note, isArchived: true }} />)).toContain(t('student:notebook.space.card.unarchive'));
  });

  it('« Enregistrer » waits when there is nothing to save, and a refusal is said', () => {
    expect(tagWith(html, 'data-nb-save')).not.toContain('disabled');
    expect(tagWith(draw(<HubNote {...props} saveDisabled />), 'data-nb-save')).toContain('disabled');
    expect(html).not.toContain('role="alert"');
    expect(draw(<HubNote {...props} status="error" error="La note est vide." />)).toMatch(/role="alert"[^>]*>La note est vide\./);
  });

  it('while the note arrives the book waits; a note that does not exist says so', () => {
    expect(draw(<HubNoteWait backTo="/espace/cahier" />)).toContain('aria-busy="true"');
    const missing = draw(<HubNoteWait backTo="/espace/cahier" line="Cette note est introuvable." />);
    expect(missing).toContain('data-nb-missing');
    expect(missing).toContain('Cette note est introuvable.');
    expect(tagWith(missing, 'data-nb-back')).toContain('href="/espace/cahier"');
  });
});

describe('the notebook’s review as a place', () => {
  const props = {
    backTo: '/espace/cahier?vue=revoir', doneTo: '/espace/cahier', state: 'ask', progress: { current: 1, total: 2 }, prompt: 'Qu’avais-tu écrit sur « Le signe oublié » ?',
    typeId: 'erreur', trailLine: 'Une leçon', answer: '', onAnswer() {}, revealed: false, onReveal() {}, onSkip() {},
    note: { title: 'Le signe oublié', content: '<p>Le signe change pour chaque terme.</p>' }, busy: false, onKnown() {}, onAgain() {}, doneCount: 0,
  };

  it('Zéro asks, and he answers from memory BEFORE the note may be turned over', () => {
    const html = draw(<HubReview {...props} />);
    expect(html).toContain('Qu’avais-tu écrit sur « Le signe oublié » ?');
    expect(tagWith(html, 'data-nb-review-answer')).toContain('<textarea');
    expect(html).toContain('data-nb-review-reveal');
    expect(html).toContain('data-nb-review-skip');
    expect(html).not.toContain('data-nb-review-note');
    expect(html).not.toContain('Le signe change pour chaque terme.');
    expect(tagWith(html, 'data-nb-review-progress')).toBeTruthy();
    expect(html).toContain(t('student:notebook.space.review.progress', { current: 1, total: 2 }));
  });

  it('turned over: his answer beside his own note, then the two verdicts', () => {
    const html = draw(<HubReview {...props} revealed answer="Le signe change." />);
    expect(html).toContain('data-nb-review-note');
    expect(html).toContain('Le signe change pour chaque terme.');
    expect(html).toContain('Le signe change.');
    expect(html).not.toContain('<textarea');
    expect(html).toContain('data-nb-review-known');
    expect(html).toContain('data-nb-review-again');
    expect(tagWith(draw(<HubReview {...props} revealed busy />), 'data-nb-review-known')).toContain('disabled');
  });

  it('an empty queue and the end of the queue lead back to the notebook', () => {
    const empty = draw(<HubReview {...props} state="empty" progress={null} note={null} />);
    expect(empty).toContain('data-nb-review-empty');
    expect(empty).toContain('href="/espace/cahier"');
    expect(empty).not.toContain('data-nb-review-answer');
    const done = draw(<HubReview {...props} state="done" note={null} doneCount={2} />);
    expect(done).toContain('data-nb-review-done');
    expect(done).toContain(t('student:notebook.space.review.doneBody', { count: 2 }));
    expect(done).not.toContain('data-nb-review-progress');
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
