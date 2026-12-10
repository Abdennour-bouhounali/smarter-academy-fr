/**
 * « MON COMPTE » AS A PLACE (the hub's screen 13; owner, 2026-12-09, the accepted mockup) — three cards in his room:
 * who he is (his name, his grade, what his account opens), his « lien parent », his settings. The page
 * (`pages/student/Profil`) keeps the grade, the plan and the way out; the parent link and the settings are the SAME
 * state as their plain cards (`useParentLink`, `useStudentSettings`) and the texts a consent is given on are theirs.
 *
 * « Voir ce que voit ton parent » opens its own page: the transparency is that page, read whole, not a summary of it.
 */
import { Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HubStage, { Scene } from './HubStage';
import { roomScene } from './hubArtPages';
import { AuthContext } from '../../context/AuthContext';
import { getFullName, getInitials } from '../../utils/userDisplay';
import { normalizeName, personNameErrors } from '../../utils/personName';
import { useParentLink } from '../family/useParentLink';
import QrCode from '../family/QrCode';
import { useStudentSettings } from '../settings/useStudentSettings';
import { LOCALE } from '../../locale.js';
import './hubPages.css';

const T = { back: '‹ Moi', plain: 'Liste' };
const day = (iso) => new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', numberingSystem: 'latn' });

/** His first name and his name: read, then typed in place (the same rule and the same request as NameEditor). */
function NameRow() {
  const { t } = useTranslation('auth');
  const { user, updateProfile } = useContext(AuthContext);
  const [names, setNames] = useState(null); // null: reading
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const first = useRef(null);
  const editing = names !== null;
  useEffect(() => {
    if (editing) first.current?.focus();
  }, [editing]);

  const submit = async (event) => {
    event.preventDefault();
    if (!editing) {
      setNames({ firstName: user?.firstName || '', lastName: user?.lastName || '' });
      setErrors({});
      setFailure('');
      setSaved(false);
      return;
    }
    const found = personNameErrors(names);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    try {
      await updateProfile({ firstName: normalizeName(names.firstName), lastName: normalizeName(names.lastName) });
      setNames(null);
      setSaved(true);
    } catch (err) {
      setFailure(err.message);
    } finally {
      setSaving(false);
    }
  };
  const field = (key, label, ref) => (
    <input
      ref={ref}
      className="hb-fld"
      value={editing ? names[key] : user?.[key] || ''}
      readOnly={!editing}
      disabled={saving}
      maxLength={50}
      autoComplete="off"
      aria-label={label}
      aria-invalid={errors[key] ? 'true' : undefined}
      onChange={(event) => {
        setNames({ ...names, [key]: event.target.value });
        setErrors({});
      }}
      data-hub-name={key}
    />
  );
  const wrong = errors.firstName || errors.lastName;

  return (
    <form onSubmit={submit} noValidate data-hub-name-form>
      <span className="hb-lbl">{t('name.sectionTitle')}</span>
      <div className="hb-two">
        {field('firstName', t('name.firstLabel'), first)}
        {field('lastName', t('name.lastLabel'))}
        <button type="submit" className={`hb-sb${editing ? ' hb-y' : ''}`} style={{ height: 40 }} disabled={saving}>
          {saving ? t('name.saving') : editing ? t('name.save') : t('name.edit')}
        </button>
      </div>
      {(wrong || failure) && (
        <p role="alert" className="hb-err">
          {failure || t(`name.errors.${wrong}`)}
        </p>
      )}
      {editing && !wrong && !failure && (
        <button type="button" className="hb-sb hb-ghost" style={{ height: 28, padding: 0, marginTop: 4 }} onClick={() => setNames(null)} disabled={saving}>
          {t('name.cancel')}
        </button>
      )}
      {saved && !editing && (
        <p role="status" className="hb-okline">
          {t('name.saved')}
        </p>
      )}
    </form>
  );
}

/** The « lien parent »: the text he accepts, then his link, its code to scan, and how to replace or remove it. */
function ParentCard({ viewTo }) {
  const { t } = useTranslation('family');
  const { link, busy, error, copied, create, revoke, copy, share } = useParentLink();
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return undefined;
    const onKey = (event) => event.key === 'Escape' && setAsking(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asking]);
  const view = (
    <Link className="hb-sb" to={viewTo} data-hub-parent-view>
      {t('student.seeWhatTheySee')}
    </Link>
  );

  return (
    <>
      <div className="hb-card hb-parent hb-pop" style={{ left: 504, top: 84, width: 408, height: 620, '--d': 240 }} data-parent-link-card>
        <h3>{link ? t('parentLink.readyTitle') : t('parentLink.title')}</h3>
        {error && (
          <p role="alert" className="hb-err" style={{ wordBreak: 'break-all' }}>
            {error}
          </p>
        )}
        {link === null && (
          <>
            <p>{t('parentLink.intro')}</p>
            <span className="hb-lbl">{t('student.seesTitle')}</span>
            <ul className="hb-sees">
              <li>{t('student.sees1')}</li>
              <li>{t('student.sees2')}</li>
              <li>{t('student.sees3')}</li>
            </ul>
            <span className="hb-lbl">{t('student.neverTitle')}</span>
            <ul className="hb-sees">
              <li className="hb-no">{t('student.never1')}</li>
              <li className="hb-no">{t('student.never2')}</li>
            </ul>
            <div className="hb-foot hb-colfoot">
              {view}
              <button type="button" className="hb-sb hb-y" disabled={busy} onClick={create} data-parent-link-create>
                {t('parentLink.consent')}
              </button>
            </div>
          </>
        )}
        {link && (
          <div data-parent-link>
            <p className="hb-mut">{t('parentLink.readyHint')}</p>
            <div style={{ display: 'flex', gap: 14, marginTop: 12, alignItems: 'center' }}>
              <span className="hb-qr">
                <QrCode value={link.url} size={120} label={t('parentLink.qrLabel')} />
              </span>
              <div style={{ display: 'grid', gap: 8 }}>
                <button type="button" className="hb-sb hb-y" onClick={copy}>
                  {copied ? t('parentLink.copied') : t('parentLink.copy')}
                </button>
                <button type="button" className="hb-sb" onClick={() => share({ title: t('linkPage.brand'), text: t('parentLink.shareText') })}>
                  {t('parentLink.share')}
                </button>
              </div>
            </div>
            <p style={{ marginTop: 12, fontWeight: 700 }}>
              {link.openCount > 0 ? t('parentLink.stats', { count: link.openCount }) : t('parentLink.statsNever')}
              {link.lastOpenedAt && <span className="hb-mut"> {t('parentLink.lastOpened', { date: day(link.lastOpenedAt) })}</span>}
            </p>
            {link.pinSet && <p className="hb-mut">{t('parentLink.pinSet')}</p>}
            {link.createdBy === 'teacher' && <p className="hb-mut">{t('parentLink.byTeacher')}</p>}
            <div style={{ marginTop: 10 }}>{view}</div>
            <span className="hb-lbl">{t('parentLink.renew')}</span>
            <p className="hb-mut">{t('parentLink.renewHint')}</p>
            <div className="hb-foot">
              <button type="button" className="hb-sb" disabled={busy} onClick={create} data-parent-link-renew>
                {t('parentLink.renew')}
              </button>
              <button type="button" className="hb-sb hb-r" disabled={busy} onClick={() => setAsking(true)} data-parent-link-revoke>
                {t('parentLink.revoke')}
              </button>
            </div>
          </div>
        )}
      </div>
      {asking && (
        <div className="hb-veil hb-on" onClick={() => setAsking(false)}>
          <div className="hb-pane hb-ask" role="alertdialog" aria-modal="true" aria-labelledby="hb-revoke-title" onClick={(event) => event.stopPropagation()}>
            <h3 id="hb-revoke-title">{t('parentLink.revoke')} ?</h3>
            <p>{t('parentLink.revokeConfirm')}</p>
            <div className="hb-row">
              <button type="button" className="hb-sb hb-r" disabled={busy} onClick={() => revoke().finally(() => setAsking(false))}>
                {t('parentLink.revokeYes')}
              </button>
              <button type="button" className="hb-sb" onClick={() => setAsking(false)} autoFocus>
                {t('parentLink.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** A switch of the settings: a real checkbox under the drawing. */
function Switch({ on, locked = false, busy = false, onChange, name, label, help }) {
  return (
    <label className={`hb-sw${on ? ' hb-on' : ''}${locked ? ' hb-locked' : ''}`}>
      <input type="checkbox" className="hb-hide" checked={on} disabled={locked || busy} onChange={(event) => onChange(event.target.checked)} data-setting={name} />
      <i />
      <span>
        <b>{label}</b>
        <small>{help}</small>
      </span>
    </label>
  );
}

function SettingsCard() {
  const { t } = useTranslation('student');
  const { state, saving, error, saved, toggle, open, managed, validation, soundOn, toggleSound } = useStudentSettings();
  return (
    <div className="hb-card hb-pop" style={{ left: 936, top: 84, width: 390, height: 620, '--d': 340 }} data-settings-panel>
      <h3>{t('settings.title')}</h3>
      <p className="hb-mut" style={{ fontSize: 15 }}>
        {t('settings.subtitle')}
      </p>
      <span className="hb-lbl">{t('settings.sound.title')}</span>
      <Switch on={soundOn} onChange={toggleSound} name="sound" label={t('settings.sound.label')} help={t('settings.sound.help')} />
      <span className="hb-lbl">{t('settings.practice.title')}</span>
      <Switch
        on={open}
        locked={managed}
        busy={saving || state === null}
        onChange={toggle}
        name="practiceLevelsOpen"
        label={t('settings.practice.levelsOpen')}
        help={t('settings.practice.levelsOpenHelp')}
      />
      {managed && (
        <>
          <span className="hb-lbl">{t('settings.practice.validation.label')}</span>
          <div className="hb-opt hb-on" data-settings-validation={validation}>
            {t(`settings.practice.validation.${validation}`)}
          </div>
          <p className="hb-mut" style={{ fontSize: 14, marginTop: 8 }} data-settings-managed>
            {t('settings.managedByTeacher')}
          </p>
        </>
      )}
      {saved && (
        <p role="status" className="hb-okline">
          {t('settings.saved')}
        </p>
      )}
      {error && (
        <p role="alert" className="hb-err">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * @param {string} backTo   « Moi »
 * @param {string} plainTo  the plain page
 * @param {string} viewTo   « Ce que voit ton parent »
 * @param {object} user     the account (AuthContext)
 * @param {{ id: string, name: string }[]} grades  the grades he may choose
 * @param {(id: string) => void} onGrade
 * @param {boolean} gradeBusy
 * @param {boolean} gradeSaved
 * @param {{ free?: boolean, premium: boolean, title: string, detail: string|null }} plan  what his account opens, as the page reads it from the server
 * @param {{ to: string, label: string }|null} planLink  where a code is entered, when payments are open
 * @param {() => void} onLogout
 */
export default function HubAccount({ backTo, plainTo, viewTo, user, grades, onGrade, gradeBusy, gradeSaved, plan, planLink = null, onLogout }) {
  const { t } = useTranslation('student');
  const scene = useMemo(() => roomScene(0), []);
  return (
    <HubStage screen="compte" data-profile-page>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-hub-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{t('profile.title')}</h1>
        <span className="hb-sp" />
        <Link className="hb-btn" to={plainTo} data-hub-list>
          {T.plain}
        </Link>
        <button type="button" className="hb-btn" onClick={onLogout} data-hub-logout>
          {t('profile.logout')}
        </button>
      </div>

      <div className="hb-card hb-pop" style={{ left: 40, top: 84, width: 440, height: 486, '--d': 140 }} data-tour="profile.identity">
        <div className="hb-idh">
          <i aria-hidden="true">{getInitials(user).charAt(0)}</i>
          <div style={{ minWidth: 0 }}>
            <b className="hb-one">{getFullName(user)}</b>
            <span className="hb-mut hb-one">{user?.email}</span>
          </div>
        </div>
        <NameRow />
        <span className="hb-lbl" id="hb-grade-label">
          {t('profile.myGrade')}
        </span>
        <div className="hb-grades" role="group" aria-labelledby="hb-grade-label">
          {grades.map((grade) => (
            <button
              key={grade.id}
              type="button"
              className={grade.id === user?.grade ? 'hb-on' : ''}
              aria-pressed={grade.id === user?.grade}
              disabled={gradeBusy}
              onClick={() => onGrade(grade.id)}
              data-hub-grade={grade.id}
            >
              {grade.id}
              <small>{grade.name}</small>
            </button>
          ))}
        </div>
        <p className={gradeSaved ? 'hb-okline' : 'hb-mut'} style={{ fontSize: 14.5, marginTop: 8 }} role={gradeSaved ? 'status' : undefined}>
          {gradeSaved ? t('profile.gradeUpdated') : t('profile.gradeChangeHint')}
        </p>
        <p className="hb-free" data-tour="profile.plan">
          {plan.title}
          {plan.detail && <span className="hb-mut"> {plan.detail}</span>}
          {planLink && (
            <Link className="hb-sb" style={{ marginLeft: 8, height: 30 }} to={planLink.to}>
              {planLink.label}
            </Link>
          )}
        </p>
      </div>

      <Suspense fallback={<div className="hb-card" style={{ left: 504, top: 84, width: 408, height: 620 }} />}>
        <ParentCard viewTo={viewTo} />
      </Suspense>
      <SettingsCard />
    </HubStage>
  );
}
