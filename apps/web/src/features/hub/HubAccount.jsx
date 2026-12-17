/**
 * « MON COMPTE » AS A PLACE (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md) — his student card on the desk: Zéro's
 * portrait with his hat, his name typed in place, his grade, what his account opens. Beside it two things with a plate,
 * each opening a sheet: his parent's phone (the « lien parent ») and the board of switches (his settings). The page
 * (`pages/student/Profil`) keeps the grade, the plan and the way out; the parent link and the settings are the SAME
 * state as their plain cards (`useParentLink`, `useStudentSettings`) and the texts a consent is given on are theirs.
 *
 * « Voir ce que voit ton parent » opens its own page: the transparency is that page, read whole, not a summary of it.
 */
import { Suspense, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../sound/service';
import PortStage, { Draw, Scene, ZeroArt } from './PortStage';
import { Ask, PortHead, Sheet, Toggle } from './PortKit';
import { desk } from './portArt';
import { phone, switches } from './accountArt';
import { useHat } from './useHat';
import { AuthContext } from '../../context/AuthContext';
import { getFullName } from '../../utils/userDisplay';
import { normalizeName, personNameErrors } from '../../utils/personName';
import { useParentLink } from '../family/useParentLink';
import QrCode from '../family/QrCode';
import { useStudentSettings } from '../settings/useStudentSettings';
import { LOCALE } from '../../locale.js';
import './portCompte.css';

const T = {
  back: 'Moi',
  parent: 'Ton parent',
  linkNone: 'Pas encore de lien',
  linkOpened: (n) => `Lien actif, ouvert ${n} fois`,
  linkNever: 'Lien actif, pas encore ouvert',
  linkError: 'Ton lien n’a pas pu être lu',
  wait: 'Un instant…',
  soundOn: 'Les sons sont activés',
  soundOff: 'Les sons sont coupés',
};
const day = (iso) =>
  new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', numberingSystem: 'latn' });

/** His first name and his name: read, then typed in place (the same rule and the same request as NameEditor). */
function Identity() {
  const { t } = useTranslation('auth');
  const { user, updateProfile } = useContext(AuthContext);
  const [names, setNames] = useState(null); // null: reading
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const first = useRef(null);
  const key = useRef(null);
  const editing = names !== null;
  const typed = useRef(false);
  // the focus follows him into the fields, then back to the key he opened them with
  useEffect(() => {
    if (editing) {
      typed.current = true;
      first.current?.focus();
    } else if (typed.current) key.current?.focus();
  }, [editing]);

  const edit = () => {
    setNames({ firstName: user?.firstName || '', lastName: user?.lastName || '' });
    setErrors({});
    setFailure('');
    setSaved(false);
  };
  const submit = async (event) => {
    event.preventDefault();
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
  const field = (id, label, ref) => (
    <input
      ref={ref}
      className="pt-in"
      value={names[id]}
      disabled={saving}
      maxLength={50}
      autoComplete="off"
      placeholder={label}
      aria-label={label}
      aria-invalid={errors[id] ? 'true' : undefined}
      onChange={(event) => {
        setNames({ ...names, [id]: event.target.value });
        setErrors({});
      }}
      data-hub-name={id}
    />
  );
  const wrong = errors.firstName || errors.lastName;
  const name = getFullName(user);

  return (
    <div className="pt-who" data-hub-name-form>
      {editing ? (
        <form onSubmit={submit} onKeyDown={(event) => event.key === 'Escape' && !saving && setNames(null)} noValidate>
          {field('firstName', t('name.firstLabel'), first)}
          {field('lastName', t('name.lastLabel'))}
          <button type="submit" className="pt-key pt-main" disabled={saving}>
            {saving ? t('name.saving') : t('name.save')}
          </button>
          <button type="button" className="pt-link" onClick={() => setNames(null)} disabled={saving}>
            {t('name.cancel')}
          </button>
        </form>
      ) : (
        <h2 style={{ fontSize: name.length <= 20 ? 46 : name.length <= 32 ? 34 : 25 }}>
          <span className="pt-cut2" title={name}>
            {name}
          </span>
          <button
            ref={key}
            type="button"
            className="pt-link"
            onClick={edit}
            aria-label={`${t('name.edit')} : ${t('name.sectionTitle')}`}
            data-hub-name-edit
          >
            {t('name.edit')}
          </button>
        </h2>
      )}
      {wrong || failure ? (
        <p role="alert" className="pt-err">
          {failure || t(`name.errors.${wrong}`)}
        </p>
      ) : saved && !editing ? (
        <p role="status" className="pt-ok">
          {t('name.saved')}
        </p>
      ) : (
        <p className="pt-mail pt-one">{user?.email}</p>
      )}
    </div>
  );
}

/** A thing on the desk and its plate: its name, its state in a few words. */
const Thing = ({ left, art, name, line, onOpen, ...rest }) => (
  <button type="button" className="pt-thing" style={{ left }} onClick={onOpen} {...rest}>
    <svg viewBox="0 0 120 120" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
    <span className="pt-card">
      <b>{name}</b>
      <small>{line}</small>
    </span>
  </button>
);

/** A sheet's state, with its two sounds. */
function useSheet() {
  const [open, setOpen] = useState(false);
  const show = (on) => () => {
    fx(on ? 'open' : 'close');
    setOpen(on);
  };
  return [open, show(true), show(false)];
}

/** The « lien parent »: the text he accepts, then his link, its code to scan, and how to replace or remove it. */
function Parent({ viewTo }) {
  const { t } = useTranslation('family');
  const { link, busy, error, copied, create, revoke, copy, share } = useParentLink();
  const [open, onOpen, onClose] = useSheet();
  const [asking, setAsking] = useState(false);
  const line = link
    ? link.openCount > 0
      ? T.linkOpened(link.openCount)
      : T.linkNever
    : link === null
      ? T.linkNone
      : error
        ? T.linkError
        : T.wait;
  const view = (
    <Link className="pt-link" to={viewTo} data-hub-parent-view>
      {t('student.seeWhatTheySee')}
    </Link>
  );

  return (
    <>
      <Thing left={126} art={phone(Boolean(link))} name={T.parent} line={line} onOpen={onOpen} data-hub-open="parent" />
      {/* Escape answers the question first, the sheet after */}
      <Sheet
        open={open}
        onClose={asking ? () => setAsking(false) : onClose}
        title={link ? t('parentLink.readyTitle') : T.parent}
        data-parent-link-card
      >
        {error && (
          <p role="alert" className="pt-err">
            {error}
          </p>
        )}
        {link === null && (
          <>
            <p>{t('parentLink.intro')}</p>
            <h3>{t('student.seesTitle')}</h3>
            <ul className="pt-seen">
              <li>{t('student.sees1')}</li>
              <li>{t('student.sees2')}</li>
              <li>{t('student.sees3')}</li>
            </ul>
            <h3>{t('student.neverTitle')}</h3>
            <ul className="pt-seen">
              <li className="pt-no">{t('student.never1')}</li>
              <li className="pt-no">{t('student.never2')}</li>
            </ul>
            <button type="button" className="pt-go" disabled={busy} onClick={create} data-parent-link-create>
              {t('parentLink.consent')}
            </button>
            {view}
          </>
        )}
        {link && (
          <div data-parent-link>
            <p>{t('parentLink.readyHint')}</p>
            <div className="pt-scan">
              <span>
                <QrCode value={link.url} size={158} label={t('parentLink.qrLabel')} />
              </span>
              <div>
                <button type="button" className="pt-key pt-main" onClick={copy}>
                  {copied ? t('parentLink.copied') : t('parentLink.copy')}
                </button>
                <button
                  type="button"
                  className="pt-key"
                  onClick={() => share({ title: t('linkPage.brand'), text: t('parentLink.shareText') })}
                >
                  {t('parentLink.share')}
                </button>
              </div>
            </div>
            <p className="pt-state">
              {link.openCount > 0 ? t('parentLink.stats', { count: link.openCount }) : t('parentLink.statsNever')}
              {link.lastOpenedAt && (
                <span className="pt-mut"> {t('parentLink.lastOpened', { date: day(link.lastOpenedAt) })}</span>
              )}
            </p>
            {link.pinSet && <p className="pt-mut">{t('parentLink.pinSet')}</p>}
            {link.createdBy === 'teacher' && <p className="pt-mut">{t('parentLink.byTeacher')}</p>}
            <p>{view}</p>
            <div className="pt-end">
              <h3>{t('parentLink.renew')}</h3>
              <p className="pt-mut">{t('parentLink.renewHint')}</p>
              <div className="pt-keys">
                <button type="button" className="pt-key" disabled={busy} onClick={create} data-parent-link-renew>
                  {t('parentLink.renew')}
                </button>
                <button
                  type="button"
                  className="pt-key pt-warn"
                  disabled={busy}
                  onClick={() => setAsking(true)}
                  data-parent-link-revoke
                >
                  {t('parentLink.revoke')}
                </button>
              </div>
            </div>
          </div>
        )}
      </Sheet>
      {asking && (
        <Ask
          title={`${t('parentLink.revoke')}\u00a0?`}
          body={t('parentLink.revokeConfirm')}
          onCancel={() => setAsking(false)}
        >
          <button
            type="button"
            className="pt-key pt-warn"
            disabled={busy}
            onClick={() => revoke().finally(() => setAsking(false))}
          >
            {t('parentLink.revokeYes')}
          </button>
          <button type="button" className="pt-key" onClick={() => setAsking(false)} autoFocus>
            {t('parentLink.cancel')}
          </button>
        </Ask>
      )}
    </>
  );
}

/** His settings: the sound, the five levels; in a class his teacher decides of the second and the sheet says so. */
function Settings() {
  const { t } = useTranslation('student');
  const { state, saving, error, saved, toggle, open, managed, validation, soundOn, toggleSound } = useStudentSettings();
  const [shown, onOpen, onClose] = useSheet();
  return (
    <>
      <Thing
        left={646}
        art={switches(soundOn)}
        name={t('settings.title')}
        line={soundOn ? T.soundOn : T.soundOff}
        onOpen={onOpen}
        data-hub-open="settings"
        data-settings-open="profile"
      />
      <Sheet open={shown} onClose={onClose} title={t('settings.title')} data-settings-panel>
        <p className="pt-mut">{t('settings.subtitle')}</p>
        <div className="pt-sets">
          <Toggle
            on={soundOn}
            onChange={toggleSound}
            name="sound"
            label={t('settings.sound.label')}
            help={t('settings.sound.help')}
          />
          <Toggle
            on={open}
            disabled={managed || saving || state === null}
            onChange={toggle}
            name="practiceLevelsOpen"
            label={t('settings.practice.levelsOpen')}
            help={t('settings.practice.levelsOpenHelp')}
          />
          {managed && (
            <>
              <p className="pt-mut" data-settings-managed>
                {t('settings.managedByTeacher')}
              </p>
              <div className="pt-who-corrects" data-settings-validation={validation}>
                <b>{t('settings.practice.validation.label')}</b>
                {t(`settings.practice.validation.${validation}`)}
              </div>
            </>
          )}
        </div>
        {saved && (
          <p role="status" className="pt-ok" style={{ marginTop: 14 }}>
            {t('settings.saved')}
          </p>
        )}
        {error && (
          <p role="alert" className="pt-err">
            {error}
          </p>
        )}
      </Sheet>
    </>
  );
}

/**
 * @param {string} backTo   « Moi »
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
export default function HubAccount({
  backTo,
  viewTo,
  user,
  grades,
  onGrade,
  gradeBusy,
  gradeSaved,
  plan,
  planLink = null,
  onLogout,
}) {
  const { t } = useTranslation('student');
  const [hat] = useHat();
  return (
    <PortStage screen="compte" data-profile-page>
      <Scene aria-hidden="true">
        <Draw html={desk()} />
      </Scene>
      <PortHead back={{ to: backTo, label: T.back }} title={t('profile.title')}>
        <button type="button" className="pt-link pt-out" onClick={onLogout} data-hub-logout>
          {t('profile.logout')}
        </button>
      </PortHead>

      <section className="pt-idcard" aria-label={getFullName(user)} data-tour="profile.identity">
        <div className="pt-idband" />
        <div className="pt-photo">
          <ZeroArt pose="hello" hat={hat} />
        </div>
        <Identity />
        <div className="pt-years">
          <h3 id="pt-grade-label">{t('profile.myGrade')}</h3>
          <div className="pt-four" role="group" aria-labelledby="pt-grade-label">
            {grades.map((grade) => (
              <button
                key={grade.id}
                type="button"
                aria-pressed={grade.id === user?.grade}
                disabled={gradeBusy}
                onClick={() => onGrade(grade.id)}
                data-hub-grade={grade.id}
              >
                <i>{grade.id}</i>
                {grade.name}
              </button>
            ))}
          </div>
          <p className={gradeSaved ? 'pt-ok' : 'pt-mut'} role={gradeSaved ? 'status' : undefined}>
            {gradeSaved ? t('profile.gradeUpdated') : t('profile.gradeChangeHint')}
          </p>
        </div>
        <div className="pt-plan" data-tour="profile.plan">
          <b>{plan.title}</b>
          {plan.detail && <span>{plan.detail}</span>}
          {planLink && (
            <Link className="pt-key" to={planLink.to}>
              {planLink.label}
            </Link>
          )}
        </div>
      </section>

      <Suspense fallback={null}>
        <Parent viewTo={viewTo} />
      </Suspense>
      <Settings />
    </PortStage>
  );
}
