/**
 * « MON CAHIER »: THE NOTEBOOK OPEN ON THE DESK (founder, 2026-12-17: « redesign all the remaining pages ») — a ring
 * notebook as large as the stage: six index tabs on its edge (the notebook's views, with their counts), the notes written
 * on the lines of the left page, the open note on the right page. The cards that wait for a review lie on the desk. The
 * page (`features/practice/notebook/space/NotebookSpace`) keeps the search, the counts and every gesture; this screen
 * shows them and hands the gestures back.
 *
 * A note is READ here. Writing in it, printing it and the review session keep their own pages (« Modifier la note »,
 * the cards): the editor draws mathematics and saves drafts, and nothing of that is rebuilt twice.
 * Nothing scrolls: the list turns its pages (and asks the server for the next ones), a long note is cut with its door.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Archive, ArchiveRestore, RotateCcw, Star, Trash2 } from 'lucide-react';
import { fx } from '../../sound/service';
import NotebookContent from '../practice/notebook/NotebookContent';
import { NOTE_TYPES, SORTS, VIEWS, contextTrail, formatDate, sourceLinkFor, timeAgo, typeOf } from '../practice/notebook/space/noteMeta';
import PortStage, { Draw, Icon, Scene, ZeroArt } from './PortStage';
import { Ask, Pager, PortHead, Sheet } from './PortKit';
import { TYPE_HUE, deskPencil, deskTop, notebook, pencilKey, pile } from './cahierArt';
import { useHat } from './useHat';
import './portCahier.css';

const T = {
  back: 'Moi',
  edit: 'Modifier la note',
  more: 'Lire la suite',
  first: 'Écris ta première note',
  pinned: 'Marque une note comme « Importante » pour la retrouver ici.',
  toReview: 'à revoir',
  review: 'Réviser',
  pages: 'Les pages du cahier',
};
const TAB_HUE = { all: 'color-mix(in srgb,var(--c4) 45%,var(--card))', review: 'var(--c2)', errors: 'var(--c3)', questions: 'var(--c5)', pinned: 'var(--c6)', archived: 'var(--c1)' };
const PER_PAGE = 5;
const BOOK = { x1: 214, x: 714, x2: 1206 };

const titleOf = (note, fallback) => {
  if (note.title) return note.title;
  const start = String(note.excerpt ?? '').trim();
  const cut = start.split(/[.!?\n]/)[0].trim();
  return (cut.length > 3 ? cut : start).slice(0, 80) || fallback;
};

/**
 * How much of the foot of `box` (in its own px) to hide so that no line is cut in two: a formula is taller than a line,
 * so the last line does not always end with the page.
 */
function halfLine(box) {
  const frame = box.getBoundingClientRect();
  const scale = frame.height / box.clientHeight || 1;
  const range = document.createRange();
  range.selectNodeContents(box);
  const rows = [...range.getClientRects()].filter((r) => r.height > 4 && r.height < 140 * scale);
  let end = frame.bottom;
  for (let k = 0; k < 4; k += 1) {
    const over = rows.filter((r) => r.top < end - 2 * scale && r.bottom > end + 2 * scale);
    if (over.length === 0) break;
    end = Math.min(...over.map((r) => r.top));
  }
  return Math.max(0, Math.round((frame.bottom - end) / scale));
}

/** The words of the open note, cut at the last line of its page; a longer note shows the door to the rest. */
function OpenText({ content, to }) {
  const box = useRef(null);
  const [cut, setCut] = useState(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => setCut(el.scrollHeight > el.clientHeight + 4 ? halfLine(el) : null);
    measure();
    // the letters and the formulas arrive after the first drawing
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => observer?.disconnect();
  }, [content]);
  return (
    <>
      <div className="pt-nbtext" ref={box} style={cut ? { clipPath: `inset(0 0 ${cut}px 0)` } : undefined}>
        <NotebookContent content={content} />
      </div>
      {cut !== null && (
        <Link className="pt-link pt-nbmore" to={to}>
          {T.more}
        </Link>
      )}
    </>
  );
}

/**
 * @param {string} backTo  « Moi »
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
export default function HubNotebook({ backTo, paths, base, counts, view, onView, q, onQ, sort, onSort, filters, onFilters, onResetFilters, notes, meta, loading, loadingMore, error, actionError, onRetry, onMore, onAction, onNew, ask, closeLabel }) {
  const { t } = useTranslation('student');
  const s = (key, opts) => t(`notebook.space.${key}`, opts);
  const [hat] = useHat();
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

  // before a note is deleted the keyboard is on « Annuler »
  const no = useRef(null);
  useEffect(() => {
    if (!ask.open) return undefined;
    const timer = setTimeout(() => no.current?.focus({ preventScroll: true }), 0);
    return () => clearTimeout(timer);
  }, [ask.open]);

  const type = open ? typeOf(open) : null;
  const trail = open ? contextTrail(open, t) : [];
  const source = open ? sourceLinkFor(open, base) : null;
  const searching = q.trim() !== '';
  const empty = !error && !loading && notes.length === 0;
  const blank = empty && view === 'all' && !searching && !filtered;
  const emptyKey = VIEWS.includes(view) ? view : 'all';
  const waits = counts?.review ?? 0;
  const tool = (event) => () => {
    fx('press');
    event();
  };
  const closeFilters = () => {
    fx('close');
    setFilterOpen(false);
  };

  return (
    <PortStage screen="cahier" data-nb-space>
      <Scene aria-hidden="true">
        <Draw html={deskTop() + notebook({ ...BOOK, left: 246, right: 146 }) + (waits > 0 ? '' : deskPencil())} />
      </Scene>
      <PortHead back={{ to: backTo, label: T.back }} title={s('title')}>
        {!blank && (
          <button type="button" className="pt-knob" onClick={onNew} data-nb-new>
            <svg className="pt-nbpen" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pencilKey() }} />
            {s('newNote')}
          </button>
        )}
      </PortHead>

      <div className="pt-nbtabs" role="tablist" aria-label={s('viewsAria')} data-tour="notebook.tabs">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            style={{ '--c': TAB_HUE[v] }}
            onClick={tool(() => {
              onView(v);
              if (v === 'review') onSort('review');
            })}
            data-nb-view={v}
          >
            {s(`views.${v}`)}
            {counts && <i>{counts[v] ?? 0}</i>}
          </button>
        ))}
      </div>
      {waits > 0 && (
        <Link className="pt-nbpile" to={paths.review} aria-label={`${s('review.start')} : ${waits} ${T.toReview}`} onClick={() => fx('open')} data-nb-review-start>
          <svg viewBox="0 0 164 106" aria-hidden="true">
            <Draw html={pile(82, 48, Math.min(waits, 4), { w: 124, h: 78, lined: false })} />
          </svg>
          <span>
            <b>{waits}</b> {T.toReview}
          </span>
          <em className="pt-key pt-main">{T.review}</em>
        </Link>
      )}

      <section className="pt-nbl" aria-live="polite" aria-busy={loading}>
        <div className="pt-nbsearch" hidden={blank} data-tour="notebook.search">
          <label className="pt-find">
            <Icon id="find" />
            <input type="search" value={q} onChange={(event) => onQ(event.target.value)} placeholder={s('searchPlaceholder')} aria-label={s('searchAria')} autoComplete="off" data-nb-search />
          </label>
          <button type="button" className={`pt-knob${filtered ? ' pt-on' : ''}`} onClick={() => setFilterOpen(true)} aria-expanded={filterOpen} data-nb-filters-open>
            {s('filters')}
          </button>
        </div>
        <div className="pt-nbsort" hidden={blank}>
          <p data-nb-results>{loading ? s('loading') : meta.total ? s('results', { count: meta.total }) : s('resultsNone')}</p>
          <select value={sort} onChange={(event) => onSort(event.target.value)} aria-label={s('sortLabel')} data-nb-sort>
            {SORTS.map((o) => (
              <option key={o} value={o}>
                {s(`sort.${o}`)}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <div className="pt-nbempty" role="alert">
            <h2>{s('loadError')}</h2>
            <button type="button" className="pt-key" onClick={onRetry}>
              {s('retry')}
            </button>
          </div>
        )}
        {!error && waiting && <p className="pt-nbempty pt-mut">{s('loading')}</p>}
        {empty && (
          <div className="pt-nbempty" data-nb-empty={searching ? 'search' : filtered ? 'filtered' : view}>
            <h2>
              {searching ? s('empty.searchTitle', { q: q.trim() }) : filtered ? s('empty.filteredTitle') : emptyKey === 'review' ? s('review.nothingTitle') : s(`empty.${emptyKey}Title`)}
            </h2>
            <p>{searching || filtered ? s('empty.searchBody') : emptyKey === 'pinned' ? T.pinned : s(`empty.${emptyKey}Body`)}</p>
            {(searching || filtered) && (
              <button
                type="button"
                className="pt-key"
                onClick={() => {
                  onQ('');
                  onResetFilters();
                }}
              >
                {s('resetFilters')}
              </button>
            )}
          </div>
        )}
        {!error && !loading && shown.length > 0 && (
          <div className="pt-nblist">
            {shown.map((note) => {
              const kind = typeOf(note);
              const place = contextTrail(note, t)
                .map((step) => step.label)
                .join(' › ');
              const when = note.updatedAt ?? note.createdAt;
              return (
                <button key={note.id} type="button" onClick={tool(() => setSelId(note.id))} aria-pressed={open?.id === note.id} data-note-card={note.id}>
                  <i style={{ background: TYPE_HUE[kind.id] }} />
                  <b>
                    <span className="pt-one">{titleOf(note, s('card.untitled'))}</span>
                    {note.isPinned && <Star size={18} role="img" aria-label={s('card.pinnedBadge')} />}
                    {note.isToReview && !note.isArchived && <RotateCcw size={18} role="img" aria-label={s('card.reviewBadge')} />}
                    {note.isArchived && <Archive size={18} role="img" aria-label={s('card.archivedBadge')} />}
                  </b>
                  <small>
                    <strong>{s(`types.${kind.id}`)}</strong>
                    <span className="pt-one">{place || s('detail.originPersonal')}</span>
                    <time dateTime={when}>{timeAgo(when)}</time>
                  </small>
                </button>
              );
            })}
          </div>
        )}
        <div className="pt-nbpager" role="group" aria-label={T.pages}>
          {!error && !loading && <Pager at={at} pages={pages} setPage={setPage} />}
        </div>
      </section>

      <section className="pt-nbr" data-nb-open={open?.id} data-nb-look="game">
        {actionError && (
          <p role="alert" className="pt-err">
            {actionError}
          </p>
        )}
        {empty && (
          <div className="pt-nbzero">
            <ZeroArt pose={blank ? 'cheer' : 'hello'} hat={hat} />
            {blank && (
              <button type="button" className="pt-go" onClick={onNew} data-nb-new>
                {T.first}
              </button>
            )}
          </div>
        )}
        {open && (
          <>
            <h2 className="pt-cut2">{titleOf(open, s('card.untitled'))}</h2>
            <p className="pt-nbfact">
              <span className="pt-chip" style={{ background: TYPE_HUE[type.id] }}>
                {s(`types.${type.id}`)}
              </span>
              <span className="pt-one">
                {trail.length > 0 ? trail.map((step) => step.label).join(' › ') : open.origin === 'exercise' ? s('detail.originExercise') : open.lessonCode ? s('detail.originLesson') : s('detail.originPersonal')}
              </span>
            </p>
            <p className="pt-nbfact pt-mut">
              <span className="pt-one">
                {s('detail.created', { date: formatDate(open.createdAt) })}. {open.reviewCount ? s('detail.reviewed', { count: open.reviewCount }) : s('detail.reviewedNever')}.
              </span>
            </p>
            <OpenText content={open.content} to={paths.note(open.id)} />
            <div className="pt-nbtools">
              <button type="button" aria-pressed={!!open.isPinned} onClick={tool(() => onAction('pin', open))} title={s(open.isPinned ? 'card.unpin' : 'card.pin')} data-nb-pin>
                <Star size={20} aria-hidden="true" />
                {s('card.pinnedBadge')}
              </button>
              {!open.isArchived && (
                <button type="button" aria-pressed={!!open.isToReview} onClick={tool(() => onAction('review', open))} title={s(open.isToReview ? 'card.removeReview' : 'card.toReview')} data-nb-toreview>
                  <RotateCcw size={20} aria-hidden="true" />
                  {s('card.reviewBadge')}
                </button>
              )}
              <button type="button" onClick={tool(() => onAction('archive', open))} data-nb-archive>
                {open.isArchived ? <ArchiveRestore size={20} aria-hidden="true" /> : <Archive size={20} aria-hidden="true" />}
                {s(open.isArchived ? 'card.unarchive' : 'card.archive')}
              </button>
              <button type="button" className="pt-nbwarn" onClick={() => onAction('delete', open)} data-nb-delete>
                <Trash2 size={20} aria-hidden="true" />
                {s('card.delete')}
              </button>
            </div>
            <div className="pt-keys pt-nbkeys">
              <Link className="pt-key pt-main" to={paths.note(open.id)} onClick={() => fx('open')} data-nb-edit>
                {T.edit}
              </Link>
              {source && (
                <Link className="pt-link" to={source.to}>
                  {s(source.kind === 'exercise' ? 'card.viewExercise' : 'card.viewLesson')}
                </Link>
              )}
            </div>
          </>
        )}
      </section>

      <Sheet open={filterOpen} onClose={closeFilters} title={s('filtersTitle')} data-nb-filters>
        <fieldset className="pt-nbpick">
          <legend>{s('origin')}</legend>
          {['all', 'lesson', 'exercise'].map((o) => (
            <label key={o}>
              <input type="radio" name="pt-nb-origin" value={o} checked={filters.origin === o} onChange={() => onFilters({ ...filters, origin: o })} />
              <span>{s(o === 'all' ? 'originAll' : o === 'lesson' ? 'originLesson' : 'originExercise')}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="pt-nbpick">
          <legend>{s('typeLabel')}</legend>
          {['all', ...NOTE_TYPES.map((kind) => kind.id)].map((id) => (
            <label key={id}>
              <input type="radio" name="pt-nb-type" value={id} checked={filters.type === id} onChange={() => onFilters({ ...filters, type: id })} />
              <span>
                {id !== 'all' && <i style={{ background: TYPE_HUE[id] }} />}
                {id === 'all' ? s('typeAll') : s(`types.${id}`)}
              </span>
            </label>
          ))}
        </fieldset>
        <div className="pt-keys pt-nbpickend">
          <button type="button" className="pt-key pt-main" onClick={closeFilters}>
            {closeLabel}
          </button>
          <button type="button" className="pt-key" onClick={onResetFilters} disabled={!filtered}>
            {s('resetFilters')}
          </button>
        </div>
      </Sheet>

      {ask.open && (
        <Ask title={ask.title} body={ask.body} onCancel={ask.cancel}>
          <button type="button" className="pt-key pt-warn" onClick={ask.confirm} data-nb-delete-confirm>
            {ask.yes}
          </button>
          <button ref={no} type="button" className="pt-key" onClick={ask.cancel}>
            {ask.no}
          </button>
        </Ask>
      )}
    </PortStage>
  );
}
