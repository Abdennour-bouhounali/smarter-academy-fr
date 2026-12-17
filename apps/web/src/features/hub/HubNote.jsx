/**
 * ONE NOTE: THE PAGE HE WRITES (founder, 2026-12-17: « redesign all the remaining pages ») — the ring notebook of
 * « Mon cahier » (`HubNotebook`) with its left page drawn wide: the title he types, the lined paper with the notebook's
 * own editor and tools; on the facing page what the note is (its type, the kind of mistake), where it comes from, and
 * what he can do with it (important, to review, print, archive, delete). « Enregistrer » is the one key of the page.
 *
 * The page (`features/practice/notebook/space/NoteDetail`) keeps the note, the draft's state and every request; it
 * hands this screen the paper and the tools already mounted (`sheet`, `toolbar`), so the editor exists once. The only
 * thing that scrolls is the paper itself, under a note longer than its page.
 */
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Archive, ArchiveRestore, Printer, RotateCcw, Star, Trash2 } from 'lucide-react';
import { fx } from '../../sound/service';
import { NOTE_TYPES, contextTrail, formatDate, sourceLinkFor, typeOf } from '../practice/notebook/space/noteMeta';
import PortStage, { Draw, Scene, ZeroArt } from './PortStage';
import { PortHead } from './PortKit';
import { TYPE_HUE, deskTop, notebook } from './cahierArt';
import { useHat } from './useHat';
import './portCahier.css';

const T = { back: 'Mon cahier' };
const BOOK = { x1: 56, x: 842, x2: 1204, foot: 56 };
const Book = () => (
  <Scene aria-hidden="true">
    <Draw html={deskTop() + notebook(BOOK)} />
  </Scene>
);

/**
 * @param {string} backTo  « Mon cahier »
 * @param {string} base    the reader's space (`/espace`)
 * @param {object} note    the note as the server gave it (its context is shown, never changed)
 * @param {string} title   @param {(title: string) => void} onTitle
 * @param {string} noteType  @param {(type: string) => void} onNoteType
 * @param {string|null} mistakeType  @param {(type: string|null) => void} onMistakeType
 * @param {{ id: string, label: string }[]} mistakeTypes
 * @param {'idle'|'dirty'|'saving'|'saved'|'error'} status
 * @param {{ Icon: Function, label: string }|undefined} statusLine  what the state says
 * @param {string|null} error
 * @param {string} saveLabel  @param {boolean} saveDisabled  @param {() => void} onSave
 * @param {(patch: object) => void} onToggle  important / to review / archived
 * @param {() => void} onPrint  @param {() => void} onDelete
 * @param {import('react').ReactNode} sheet    the paper, with the editor in it
 * @param {import('react').ReactNode} toolbar  the notebook's tools
 */
export default function HubNote({ backTo, base, note, title, onTitle, noteType, onNoteType, mistakeType, onMistakeType, mistakeTypes, status, statusLine, error, saveLabel, saveDisabled, onSave, onToggle, onPrint, onDelete, sheet, toolbar }) {
  const { t } = useTranslation('student');
  const s = (key, opts) => t(`notebook.space.${key}`, opts);
  const type = typeOf({ ...note, noteType });
  const trail = contextTrail(note, t);
  const source = sourceLinkFor(note, base);
  const toggle = (patch) => () => {
    fx('press');
    onToggle(patch);
  };

  return (
    <PortStage screen="note">
      <Book />
      <PortHead back={{ to: backTo, label: T.back }} title={s('detail.heading')}>
        <button type="button" className="pt-go" onClick={onSave} disabled={saveDisabled} data-nb-save>
          {saveLabel}
        </button>
      </PortHead>

      <div data-nb-look="game" data-nb-detail={note.id}>
        <section className="pt-nowrite">
          <div className="pt-notop">
            <input className="pt-notitle" value={title} onChange={(event) => onTitle(event.target.value)} placeholder={s('detail.titlePlaceholder')} aria-label={s('detail.titleAria')} maxLength={160} data-nb-title />
            <span className="sa-nb-status" data-state={status} role="status" aria-live="polite">
              {statusLine && (
                <>
                  <statusLine.Icon size={15} aria-hidden="true" fill={status === 'dirty' ? 'currentColor' : 'none'} /> {statusLine.label}
                </>
              )}
            </span>
          </div>
          <div className="pt-nopaper">{sheet}</div>
          <div className="pt-notools">
            {error && (
              <p className="pt-err" role="alert">
                {error}
              </p>
            )}
            {toolbar}
          </div>
        </section>

        <section className="pt-nofacts">
          <label htmlFor="pt-note-type">{s('typeLabel')}</label>
          <select id="pt-note-type" style={{ backgroundColor: TYPE_HUE[type.id] }} value={noteType} onChange={(event) => onNoteType(event.target.value)} data-nb-type>
            {NOTE_TYPES.map((kind) => (
              <option key={kind.id} value={kind.id}>
                {s(`types.${kind.id}`)}
              </option>
            ))}
          </select>
          {(note.origin === 'exercise' || mistakeType) && (
            <>
              <label htmlFor="pt-note-mistake">{s('detail.mistakeType')}</label>
              <select id="pt-note-mistake" value={mistakeType ?? ''} onChange={(event) => onMistakeType(event.target.value || null)} data-nb-mistake>
                <option value="">{s('detail.mistakeNone')}</option>
                {mistakeTypes.map((kind) => (
                  <option key={kind.id} value={kind.id}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </>
          )}

          <h2>{note.origin === 'exercise' ? s('detail.originExercise') : note.lessonCode ? s('detail.originLesson') : s('detail.originPersonal')}</h2>
          {trail.length > 0 && (
            <ul>
              {trail.map((step) => (
                <li key={step.kind} className={trail.length < 3 ? 'pt-cut2' : 'pt-one'} title={step.label}>
                  {step.label}
                </li>
              ))}
            </ul>
          )}
          {source && (
            <Link className="pt-link" to={source.to} data-nb-source>
              {s(source.kind === 'exercise' ? 'card.viewExercise' : 'card.viewLesson')}
            </Link>
          )}

          <p className="pt-mut">
            {s('detail.created', { date: formatDate(note.createdAt) })}
            {note.updatedAt && note.updatedAt !== note.createdAt && (
              <>
                <br />
                {s('detail.updated', { date: formatDate(note.updatedAt) })}
              </>
            )}
            <br />
            {note.reviewCount ? s('detail.reviewed', { count: note.reviewCount }) : s('detail.reviewedNever')}
          </p>

          <div className="pt-nbtools">
            <button type="button" aria-pressed={!!note.isPinned} title={s(note.isPinned ? 'card.unpin' : 'card.pin')} onClick={toggle({ pinned: !note.isPinned })} data-nb-pin>
              <Star size={20} aria-hidden="true" />
              {s('card.pinnedBadge')}
            </button>
            <button type="button" aria-pressed={!!note.isToReview} title={s(note.isToReview ? 'card.removeReview' : 'card.toReview')} onClick={toggle({ review: !note.isToReview })} data-nb-review-toggle>
              <RotateCcw size={20} aria-hidden="true" />
              {s('card.reviewBadge')}
            </button>
            <button type="button" onClick={onPrint} data-nb-print>
              <Printer size={20} aria-hidden="true" />
              {s('card.print')}
            </button>
            <button type="button" className={note.isArchived ? 'pt-nbwide' : undefined} onClick={toggle({ archived: !note.isArchived })} data-nb-archive>
              {note.isArchived ? <ArchiveRestore size={20} aria-hidden="true" /> : <Archive size={20} aria-hidden="true" />}
              {s(note.isArchived ? 'card.unarchive' : 'card.archive')}
            </button>
            <button type="button" className="pt-nbwarn" onClick={onDelete} data-nb-delete>
              <Trash2 size={20} aria-hidden="true" />
              {s('card.delete')}
            </button>
          </div>
        </section>
      </div>
    </PortStage>
  );
}

/** The book while the note arrives (`line` absent), or when there is no such note (`line` says so). */
export function HubNoteWait({ backTo, line = null }) {
  const { t } = useTranslation('student');
  const [hat] = useHat();

  return (
    <PortStage screen="note">
      <Book />
      <PortHead back={{ to: backTo, label: T.back }} title={t('notebook.space.detail.heading')} />
      <section className="pt-nowrite pt-nolost" aria-busy={!line}>
        {line && (
          <>
            <ZeroArt pose="hello" hat={hat} />
            <h2 role="alert" data-nb-missing>
              {line}
            </h2>
          </>
        )}
      </section>
    </PortStage>
  );
}
