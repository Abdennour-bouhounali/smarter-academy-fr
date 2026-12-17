import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import HubNotebook from './HubNotebook';
import HubNote, { HubNoteWait } from './HubNote';
import HubReview from './HubReview';
import { pile } from './cahierArt';
import { notebookPaths } from '../practice/notebook/space/noteMeta';
import i18n from '../../i18n/index.js';

/** « Mon cahier », one note and the review, drawn from a known state. */
const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);
const count = (html, mark) => html.split(mark).length - 1;
const tagWith = (html, mark) => html.match(new RegExp(`<[a-z]+\\b[^>]*${mark.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}[^>]*>`))?.[0] ?? '';
const t = (key, opts) => i18n.t(key, opts);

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

  it('nothing scrolls: five notes a page, the first one open on the right page', () => {
    const html = draw(<HubNotebook {...props} />);
    expect(count(html, 'data-note-card=')).toBe(5);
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
    expect(empty).toContain(t('student:notebook.space.empty.errorsBody'));
    expect(count(empty, 'data-nb-new')).toBe(1);
    expect(draw(<HubNotebook {...props} {...none} q="thalès" />)).toContain('data-nb-empty="search"');
    // a notebook with nothing in it: one key, to write the first note
    const first = draw(<HubNotebook {...props} {...none} />);
    expect(count(first, 'data-nb-new')).toBe(1);
    expect(first).toContain('Écris ta première note');
  });

  it('every gesture on the open note is there; an archived note is not « à revoir »', () => {
    const html = draw(<HubNotebook {...props} />);
    for (const mark of ['data-nb-toreview', 'data-nb-archive', 'data-nb-delete', 'data-nb-new', 'data-nb-sort', 'data-nb-search']) expect(html, mark).toContain(mark);
    const archived = draw(<HubNotebook {...props} notes={[note(9, { isArchived: true })]} meta={{ total: 1, hasMore: false }} />);
    expect(archived).not.toContain('data-nb-toreview');
    expect(archived).toContain(t('student:notebook.space.card.unarchive'));
  });

  it('a notebook that did not arrive says so, with its key to try again', () => {
    const html = draw(<HubNotebook {...props} notes={[]} meta={{ total: 0, hasMore: false }} error="x" />);
    expect(html).toContain(t('student:notebook.space.loadError'));
    expect(html).toContain(t('student:notebook.space.retry'));
    expect(html).not.toContain('data-nb-empty');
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
    expect(tagWith(html, 'data-hub-back')).toContain('href="/espace/cahier"');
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
    expect(tagWith(missing, 'data-hub-back')).toContain('href="/espace/cahier"');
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

describe('the pile of cards that wait', () => {
  it('one drawn card per note, six at most, an empty place when none is left', () => {
    expect(count(pile(0, 0, 3), '<rect')).toBe(3);
    expect(count(pile(0, 0, 40), '<rect')).toBe(6);
    expect(pile(0, 0, 0)).toContain('stroke-dasharray');
  });
});
