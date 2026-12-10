/**
 * ONE NOTE AS A PLACE (owner, 2026-12-09: « this part also need to be redesigned and integrated for the student ») —
 * the exercise book of « Mon cahier » (`HubNotebook`), opened on the page he WRITES: the title he types, the lined
 * paper with the notebook's own editor and tools, « Enregistrer »; on the facing page what the note is (its type, the
 * kind of mistake), where it comes from, and what he can do with it (important, to review, print, archive, delete).
 *
 * The page (`features/practice/notebook/space/NoteDetail`) keeps the note, the draft's state and every request; it
 * hands this screen the paper and the tools already mounted (`sheet`, `toolbar`), so the editor exists once. The only
 * thing that scrolls is the paper itself, under a note longer than its page.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HubStage, { Scene } from './HubStage';
import { roomScene } from './hubArtPages';
import { NOTE_TYPES, contextTrail, formatDate, sourceLinkFor, typeOf } from '../practice/notebook/space/noteMeta';
import './hubPages.css';

const T = { back: '‹ Mon cahier', on: ' ✓' };
const TYPE_TAG = { erreur: 'hb-c', question: 'hb-p', resume: 'hb-q', rappel: 'hb-s', astuce: 'hb-g' };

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
  const scene = useMemo(() => roomScene(0), []);
  const type = typeOf({ ...note, noteType });
  const trail = contextTrail(note, t);
  const source = sourceLinkFor(note, base);

  return (
    <HubStage screen="note">
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-nb-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{s('detail.heading')}</h1>
      </div>

      <div className="hb-nb hb-nbw" data-nb-look="game" data-nb-detail={note.id}>
        <div className="hb-nbl">
          <div className="hb-ntop">
            <span className={`hb-tg ${TYPE_TAG[type.id] ?? ''}`}>{s(`types.${type.id}`)}</span>
            {note.isArchived && <span className="hb-tg">{s('card.archivedBadge')}</span>}
            <span className="sa-nb-status" data-state={status} role="status" aria-live="polite">
              {statusLine && (
                <>
                  <statusLine.Icon size={14} aria-hidden="true" fill={status === 'dirty' ? 'currentColor' : 'none'} /> {statusLine.label}
                </>
              )}
            </span>
          </div>
          <input className="hb-ntitle" value={title} onChange={(event) => onTitle(event.target.value)} placeholder={s('detail.titlePlaceholder')} aria-label={s('detail.titleAria')} maxLength={160} data-nb-title />
          <div className="hb-npaper">{sheet}</div>
          <div className="hb-ntools">{toolbar}</div>
          <div className="hb-nfoot">
            {error && (
              <p className="hb-err" role="alert">
                {error}
              </p>
            )}
            <button type="button" className="hb-btn hb-y" onClick={onSave} disabled={saveDisabled} data-nb-save>
              {saveLabel}
            </button>
          </div>
        </div>

        <div className="hb-nbr">
          <label className="hb-lbl" htmlFor="hb-note-type">
            {s('typeLabel')}
          </label>
          <select id="hb-note-type" className="hb-fch" value={noteType} onChange={(event) => onNoteType(event.target.value)} data-nb-type>
            {NOTE_TYPES.map((kind) => (
              <option key={kind.id} value={kind.id}>
                {s(`types.${kind.id}`)}
              </option>
            ))}
          </select>
          {(note.origin === 'exercise' || mistakeType) && (
            <>
              <label className="hb-lbl" htmlFor="hb-note-mistake">
                {s('detail.mistakeType')}
              </label>
              <select id="hb-note-mistake" className="hb-fch" value={mistakeType ?? ''} onChange={(event) => onMistakeType(event.target.value || null)} data-nb-mistake>
                <option value="">{s('detail.mistakeNone')}</option>
                {mistakeTypes.map((kind) => (
                  <option key={kind.id} value={kind.id}>
                    {kind.label}
                  </option>
                ))}
              </select>
            </>
          )}

          <p className="hb-lbl">{s('detail.origin')}</p>
          <p className="hb-nfrom">{note.origin === 'exercise' ? s('detail.originExercise') : note.lessonCode ? s('detail.originLesson') : s('detail.originPersonal')}</p>
          {trail.length > 0 && (
            <ul className="hb-ntrail">
              {trail.map((step) => (
                <li key={step.kind} title={step.label}>
                  {step.label}
                </li>
              ))}
            </ul>
          )}
          {source && (
            <Link className="hb-sb" to={source.to} data-nb-source>
              {s(source.kind === 'exercise' ? 'card.viewExercise' : 'card.viewLesson')}
            </Link>
          )}

          <p className="hb-meta">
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

          <div className="hb-acts">
            <button type="button" className={`hb-sb${note.isPinned ? ' hb-act' : ''}`} aria-pressed={!!note.isPinned} title={s(note.isPinned ? 'card.unpin' : 'card.pin')} onClick={() => onToggle({ pinned: !note.isPinned })} data-nb-pin>
              {s('card.pinnedBadge')}
              {note.isPinned ? T.on : ''}
            </button>
            <button type="button" className={`hb-sb${note.isToReview ? ' hb-act' : ''}`} aria-pressed={!!note.isToReview} title={s(note.isToReview ? 'card.removeReview' : 'card.toReview')} onClick={() => onToggle({ review: !note.isToReview })} data-nb-review-toggle>
              {s('card.reviewBadge')}
              {note.isToReview ? T.on : ''}
            </button>
            <button type="button" className="hb-sb" onClick={onPrint} data-nb-print>
              {s('card.print')}
            </button>
            <button type="button" className="hb-sb" onClick={() => onToggle({ archived: !note.isArchived })} data-nb-archive>
              {s(note.isArchived ? 'card.unarchive' : 'card.archive')}
            </button>
            <button type="button" className="hb-sb hb-r" onClick={onDelete} data-nb-delete>
              {s('card.delete')}
            </button>
          </div>
        </div>
      </div>
    </HubStage>
  );
}

/** The book while the note arrives (`line` absent), or when there is no such note (`line` says so). */
export function HubNoteWait({ backTo, line = null }) {
  const { t } = useTranslation('student');
  const scene = useMemo(() => roomScene(0), []);

  return (
    <HubStage screen="note">
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-nb-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{t('notebook.space.detail.heading')}</h1>
      </div>
      <div className="hb-nb hb-nbw" aria-busy={!line}>
        <div className="hb-nbl">
          {line && (
            <p className="hb-nbe" style={{ marginTop: 150 }} role="alert" data-nb-missing>
              <b>{line}</b>
            </p>
          )}
        </div>
        <div className="hb-nbr" />
      </div>
    </HubStage>
  );
}
