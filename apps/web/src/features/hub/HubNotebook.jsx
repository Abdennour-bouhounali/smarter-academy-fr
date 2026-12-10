/**
 * « MON CAHIER » AS A PLACE (the hub's screen 11; owner, 2026-12-09, the accepted mockup) — an open exercise book on his
 * desk: six tabs on its edge (the notebook's views, with their counts), the list on the left page, the open note on the
 * right page. The page (`features/practice/notebook/space/NotebookSpace`) keeps the search, the counts and every
 * gesture; this screen shows them and hands the gestures back.
 *
 * A note is READ here. Writing in it, printing it and the review session keep their own pages (« Modifier la note »,
 * « Commencer la révision »): the editor draws mathematics and saves drafts, and nothing of that is rebuilt twice.
 * Nothing scrolls: the list turns its pages (and asks the server for the next ones), a long note is cut with its door.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HubStage, { Scene } from './HubStage';
import { roomScene } from './hubArtPages';
import NotebookContent from '../practice/notebook/NotebookContent';
import { NOTE_TYPES, SORTS, VIEWS, contextTrail, formatDate, sourceLinkFor, timeAgo, typeOf } from '../practice/notebook/space/noteMeta';
import './hubPages.css';

const T = { back: '‹ Moi', plain: 'Liste', edit: 'Modifier la note', none: 'Aucune note ouverte', noneLine: 'Choisis une note à gauche, ou écris-en une nouvelle.', page: (k, n) => `${k}/${n}`, pageAria: (k, n) => `Page ${k} sur ${n}`, prev: 'Notes précédentes', next: 'Notes suivantes' };
const TAB_COLOUR = { all: '#eef2ff', review: '#fff3c4', errors: '#fde4ee', questions: '#e6e3fd', pinned: '#fbeed2', archived: '#dff5e6' };
const TYPE_TAG = { erreur: 'hb-c', question: 'hb-p', resume: 'hb-q', rappel: 'hb-s', astuce: 'hb-g' };
const EMPTY = { all: 'all', review: 'review', errors: 'errors', questions: 'questions', pinned: 'pinned', archived: 'archived' };
const PER_PAGE = 4;

const titleOf = (note, fallback) => {
  if (note.title) return note.title;
  const start = String(note.excerpt ?? '').trim();
  const cut = start.split(/[.!?\n]/)[0].trim();
  return (cut.length > 3 ? cut : start).slice(0, 80) || fallback;
};

/**
 * @param {string} backTo  « Moi »
 * @param {string} plainTo  the plain page
 * @param {{ review: string, note: (id) => string }} paths  the notebook's addresses
 * @param {string} base     the reader's space (`/espace`)
 * @param {object|null} counts  notes per view
 * @param {string} view  @param {(view: string) => void} onView
 * @param {string} q     @param {(q: string) => void} onQ
 * @param {string} sort  @param {(sort: string) => void} onSort
 * @param {{ origin: string, type: string }} filters  @param {(next: object) => void} onFilters  @param {() => void} onResetFilters
 * @param {object[]} notes  the notes loaded so far  @param {{ total: number, hasMore: boolean }} meta
 * @param {boolean} loading  @param {boolean} loadingMore  @param {string|null} error  @param {string|null} actionError
 * @param {() => void} onRetry  @param {() => void} onMore  asks the server for the next notes
 * @param {(action: 'pin'|'review'|'archive'|'delete', note: object) => void} onAction
 * @param {() => void} onNew
 * @param {string} closeLabel  « Fermer »
 * @param {{ open: boolean, title: string, body: string, yes: string, no: string, confirm: () => void, cancel: () => void }} ask  the window before a note is deleted
 */
export default function HubNotebook({ backTo, plainTo, paths, base, counts, view, onView, q, onQ, sort, onSort, filters, onFilters, onResetFilters, notes, meta, loading, loadingMore, error, actionError, onRetry, onMore, onAction, onNew, ask, closeLabel }) {
  const { t } = useTranslation('student');
  const s = (key, opts) => t(`notebook.space.${key}`, opts);
  const scene = useMemo(() => roomScene(0), []);
  const [page, setPage] = useState(0);
  const [selId, setSelId] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const filtered = filters.origin !== 'all' || filters.type !== 'all';

  // another view, another search: back to the first page
  useEffect(() => setPage(0), [view, q, sort, filters]);
  const pages = Math.max(1, Math.ceil(meta.total / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const shown = notes.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE);
  // the page he turned to is not loaded yet: the server sends the next notes
  const waiting = !loading && shown.length === 0 && notes.length > 0 && meta.hasMore;
  useEffect(() => {
    if (waiting && !loadingMore) onMore();
  }, [waiting, loadingMore, onMore]);
  const open = shown.find((note) => note.id === selId) ?? shown[0] ?? null;

  const closeAsk = ask.cancel;
  useEffect(() => {
    if (!ask.open && !filterOpen) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (ask.open) closeAsk();
      else setFilterOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ask.open, filterOpen, closeAsk]);

  const type = open ? typeOf(open) : null;
  const trail = open ? contextTrail(open, t) : [];
  const source = open ? sourceLinkFor(open, base) : null;
  const emptyKey = EMPTY[view] ?? 'all';

  return (
    <HubStage screen="cahier" data-nb-space>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-hub-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{s('title')}</h1>
        <span className="hb-sp" />
        <Link className="hb-btn" to={plainTo} data-hub-list>
          {T.plain}
        </Link>
        {counts?.review > 0 && (
          <Link className="hb-btn" to={paths.review} data-nb-review-start>
            {s('review.start')}
          </Link>
        )}
        <button type="button" className="hb-btn hb-y" onClick={onNew} data-nb-new>
          {s('newNote')}
        </button>
      </div>

      <div role="tablist" aria-label={s('viewsAria')} data-tour="notebook.tabs">
        {VIEWS.map((v, k) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            className={`hb-nbt${view === v ? ' hb-on' : ''}`}
            style={{ top: 96 + k * 56, '--c': TAB_COLOUR[v] }}
            onClick={() => {
              onView(v);
              if (v === 'review') onSort('review');
            }}
            data-nb-view={v}
          >
            {s(`views.${v}`)}
            {counts && <i>{counts[v] ?? 0}</i>}
          </button>
        ))}
      </div>

      <div className="hb-nb hb-pop" style={{ '--d': 150 }}>
        <div className="hb-nbl" aria-live="polite" aria-busy={loading}>
          <div className="hb-prow" data-tour="notebook.search">
            <input
              type="search"
              className="hb-fld"
              style={{ flex: 1, minWidth: 0 }}
              value={q}
              onChange={(event) => onQ(event.target.value)}
              placeholder={s('searchPlaceholder')}
              aria-label={s('searchAria')}
              autoComplete="off"
              data-nb-search
            />
            <select className="hb-fch" value={sort} onChange={(event) => onSort(event.target.value)} aria-label={s('sortLabel')} data-nb-sort>
              {SORTS.map((o) => (
                <option key={o} value={o}>
                  {s(`sort.${o}`)}
                </option>
              ))}
            </select>
            <button type="button" className={`hb-fch${filtered ? ' hb-on' : ''}`} onClick={() => setFilterOpen(!filterOpen)} aria-expanded={filterOpen} data-nb-filters-open>
              {s('filters')}
            </button>
          </div>
          <div className="hb-head" style={{ marginTop: 8, minHeight: 30 }}>
            <p className="hb-mut" style={{ fontSize: 14.5 }} data-nb-results>
              {loading ? s('loading') : meta.total ? s('results', { count: meta.total }) : s('resultsNone')}
            </p>
            {pages > 1 && (
              <div className="hb-pager hb-short" data-hub-pager>
                <button type="button" className="hb-sb" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label={T.prev}>
                  ‹
                </button>
                <span aria-label={T.pageAria(at + 1, pages)}>{T.page(at + 1, pages)}</span>
                <button type="button" className="hb-sb" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label={T.next}>
                  ›
                </button>
              </div>
            )}
          </div>
          {actionError && (
            <p role="alert" className="hb-err">
              {actionError}
            </p>
          )}
          {error && (
            <p className="hb-nbe">
              <b>{s('loadError')}</b>
              <button type="button" className="hb-sb" style={{ marginTop: 10 }} onClick={onRetry}>
                {s('retry')}
              </button>
            </p>
          )}
          {!error && (loading || waiting) && <p className="hb-nbe hb-mut">{s('loading')}</p>}
          {!error && !loading && notes.length === 0 && (
            <p className="hb-nbe" data-nb-empty={q.trim() ? 'search' : filtered ? 'filtered' : view}>
              <b>{q.trim() ? s('empty.searchTitle', { q: q.trim() }) : filtered ? s('empty.filteredTitle') : s(`empty.${emptyKey}Title`)}</b>
              {q.trim() || filtered ? s('empty.searchBody') : s(`empty.${emptyKey}Body`)}
              {(q.trim() || filtered) && (
                <button
                  type="button"
                  className="hb-sb"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    onQ('');
                    onResetFilters();
                  }}
                >
                  {s('resetFilters')}
                </button>
              )}
            </p>
          )}
          {!error &&
            !loading &&
            shown.map((note) => {
              const kind = typeOf(note);
              const place = contextTrail(note, t)
                .map((step) => step.label)
                .join(' › ');
              return (
                <button key={note.id} type="button" className={`hb-nn${open?.id === note.id ? ' hb-on' : ''}`} onClick={() => setSelId(note.id)} aria-pressed={open?.id === note.id} data-note-card={note.id}>
                  <span className="hb-r">
                    <span className={`hb-tg ${TYPE_TAG[kind.id] ?? ''}`}>{s(`types.${kind.id}`)}</span>
                    {note.isPinned && <span className="hb-tg hb-s">{s('card.pinnedBadge')}</span>}
                    {note.isToReview && !note.isArchived && <span className="hb-tg">{s('card.reviewBadge')}</span>}
                    {note.isArchived && <span className="hb-tg hb-g">{s('card.archivedBadge')}</span>}
                    <time dateTime={note.updatedAt ?? note.createdAt}>{timeAgo(note.updatedAt ?? note.createdAt)}</time>
                  </span>
                  <b>{titleOf(note, s('card.untitled'))}</b>
                  <small>{place || s('detail.originPersonal')}</small>
                </button>
              );
            })}
        </div>

        <div className="hb-nbr" data-nb-open={open?.id}>
          {!open ? (
            <p className="hb-nbe" style={{ marginTop: 150 }}>
              <b>{T.none}</b>
              {T.noneLine}
            </p>
          ) : (
            <>
              <h2 className="hb-one">{titleOf(open, s('card.untitled'))}</h2>
              <div className="hb-meta">
                <span className={`hb-tg ${TYPE_TAG[type.id] ?? ''}`}>{s(`types.${type.id}`)}</span>
                <span className="hb-one" style={{ flex: 1, minWidth: 0 }}>
                  {open.origin === 'exercise' ? s('detail.originExercise') : open.lessonCode ? s('detail.originLesson') : s('detail.originPersonal')}
                  {trail.length > 0 && ` : ${trail.map((step) => step.label).join(' › ')}`}
                </span>
              </div>
              <div className="hb-meta">
                {s('detail.created', { date: formatDate(open.createdAt) })}. {open.reviewCount ? s('detail.reviewed', { count: open.reviewCount }) : s('detail.reviewedNever')}.
              </div>
              <div className="hb-txt">
                <NotebookContent content={open.content} />
              </div>
              <div className="hb-acts">
                <Link className="hb-sb hb-y" to={paths.note(open.id)} data-nb-edit>
                  {T.edit}
                </Link>
                <button type="button" className={`hb-sb${open.isPinned ? ' hb-act' : ''}`} aria-pressed={!!open.isPinned} onClick={() => onAction('pin', open)} title={s(open.isPinned ? 'card.unpin' : 'card.pin')} data-nb-pin>
                  {s('card.pinnedBadge')}
                  {open.isPinned ? ' ✓' : ''}
                </button>
                {!open.isArchived && (
                  <button type="button" className={`hb-sb${open.isToReview ? ' hb-act' : ''}`} aria-pressed={!!open.isToReview} onClick={() => onAction('review', open)} title={s(open.isToReview ? 'card.removeReview' : 'card.toReview')} data-nb-toreview>
                    {s('card.reviewBadge')}
                    {open.isToReview ? ' ✓' : ''}
                  </button>
                )}
                <button type="button" className="hb-sb" onClick={() => onAction('archive', open)} data-nb-archive>
                  {s(open.isArchived ? 'card.unarchive' : 'card.archive')}
                </button>
                {source && (
                  <Link className="hb-sb" to={source.to}>
                    {s(source.kind === 'exercise' ? 'card.viewExercise' : 'card.viewLesson')}
                  </Link>
                )}
                <button type="button" className="hb-sb hb-r" onClick={() => onAction('delete', open)} data-nb-delete>
                  {s('card.delete')}
                </button>
              </div>
            </>
          )}
        </div>

        {filterOpen && (
          <div className="hb-card hb-nbf" role="dialog" aria-label={s('filtersTitle')} data-nb-filters>
            <h3 style={{ fontSize: 18 }}>{s('filtersTitle')}</h3>
            <p className="hb-mut" style={{ fontSize: 14, marginTop: 6 }}>
              {s('origin')}
            </p>
            {['all', 'lesson', 'exercise'].map((o) => (
              <label key={o}>
                <input type="radio" name="hb-nb-origin" value={o} checked={filters.origin === o} onChange={() => onFilters({ ...filters, origin: o })} />
                {s(o === 'all' ? 'originAll' : o === 'lesson' ? 'originLesson' : 'originExercise')}
              </label>
            ))}
            <p className="hb-mut" style={{ fontSize: 14, marginTop: 8 }}>
              {s('typeLabel')}
            </p>
            <select className="hb-fld" style={{ width: '100%', marginTop: 4 }} value={filters.type} onChange={(event) => onFilters({ ...filters, type: event.target.value })} aria-label={s('typeLabel')}>
              <option value="all">{s('typeAll')}</option>
              {NOTE_TYPES.map((kind) => (
                <option key={kind.id} value={kind.id}>
                  {s(`types.${kind.id}`)}
                </option>
              ))}
            </select>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <button type="button" className="hb-sb" onClick={onResetFilters}>
                {s('resetFilters')}
              </button>
              <button type="button" className="hb-sb hb-y" onClick={() => setFilterOpen(false)}>
                {closeLabel}
              </button>
            </div>
          </div>
        )}
      </div>

      {ask.open && (
        <div className="hb-veil hb-on" onClick={ask.cancel}>
          <div className="hb-pane hb-ask" role="alertdialog" aria-modal="true" aria-labelledby="hb-nb-ask" onClick={(event) => event.stopPropagation()}>
            <h3 id="hb-nb-ask">{ask.title}</h3>
            <p>{ask.body}</p>
            <div className="hb-row">
              <button type="button" className="hb-sb hb-r" onClick={ask.confirm} data-nb-delete-confirm>
                {ask.yes}
              </button>
              <button type="button" className="hb-sb" onClick={ask.cancel} autoFocus>
                {ask.no}
              </button>
            </div>
          </div>
        </div>
      )}
    </HubStage>
  );
}
