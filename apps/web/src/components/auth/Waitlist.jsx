/**
 * THE WAITING LIST — what the sign-up page shows while registrations are closed (owner, 2026-11-20: « stop the
 * register and display a message that says the platform is under test »). One sentence, an e-mail address (required),
 * then — if the person wants — a name, who they are and a French phone number; one button; then the confirmation.
 * It goes to `POST /waitlist` (apps/api › WaitlistController, which is the authority: `email` required, `name` ≤ 100,
 * `role` student / teacher / parent, `phone` a French number) through `services/authService.js › joinWaitlist`; the
 * admin reads it with the contact messages.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthShell, { AuthSubmit } from './AuthShell';
import { joinWaitlist } from '../../services/authService';

// The server's rules, mirrored only so the person sees which field is wrong before the round trip.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// WaitlistController::FRENCH_PHONE, character for character.
export const FRENCH_PHONE = /^(?:0|\+33 ?|0033 ?)[1-9](?:[ .-]?[0-9]{2}){4}$/;
const ROLES = ['student', 'parent', 'teacher'];

/** The body the server reads: `email` always, the optional fields only when given. */
export function waitlistPayload({ email, name, role, phone }) {
  return {
    email: email.trim(),
    ...(name.trim() ? { name: name.trim() } : {}),
    ...(role ? { role } : {}),
    ...(phone.trim() ? { phone: phone.trim() } : {}),
  };
}

/** `null` when the form may be sent, otherwise `{ field, key }` (an `auth:waitlist.*` key). */
export function waitlistError({ email, phone }) {
  if (!email.trim()) return { field: 'email', key: 'waitlist.emailRequired' };
  if (!EMAIL.test(email.trim())) return { field: 'email', key: 'waitlist.badEmail' };
  if (phone.trim() && !FRENCH_PHONE.test(phone.trim())) return { field: 'phone', key: 'waitlist.badPhone' };
  return null;
}

export default function Waitlist() {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState(null);
  const [state, setState] = useState('form'); // 'form' | 'sending' | 'done'
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const invalid = waitlistError({ email, phone });
    if (invalid) {
      setError(t(invalid.key));
      return;
    }
    setError('');
    setState('sending');
    try {
      await joinWaitlist(waitlistPayload({ email, name, role, phone }));
      setState('done');
    } catch (err) {
      setError(err.message);
      setState('form');
    }
  };

  return (
    <AuthShell
      title={t('waitlist.title')}
      subtitle={t('waitlist.subtitle')}
      footer={
        <>
          {t('waitlist.have')}{' '}
          <Link to="/login" className="lnk">
            {t('waitlist.login')}
          </Link>
        </>
      }
    >
      {state === 'done' ? (
        <div className="fb ok" data-waitlist="done" role="status">
          <h2 className="h-small">{t('waitlist.done')}</h2>
          <p>{t('waitlist.doneSay')}</p>
          <Link to="/" className="lnk">
            {t('waitlist.home')}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} data-waitlist="form" noValidate>
          <p className="field">{t('waitlist.ask')}</p>
          <div>
            <label htmlFor="waitlist-email">{t('waitlist.email')}</label>
            <input
              id="waitlist-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-required="true"
              placeholder={t('waitlist.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={255}
              className="inp"
              data-waitlist-email
            />
          </div>
          <div>
            <label htmlFor="waitlist-name">{t('waitlist.name')}</label>
            <input
              id="waitlist-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              className="inp"
            />
          </div>
          <div role="group" aria-label={t('waitlist.who')} className="seg gap">
            {ROLES.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={role === id}
                onClick={() => setRole(role === id ? null : id)}
              >
                {t(`waitlist.roles.${id}`)}
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="waitlist-phone">{t('waitlist.phone')}</label>
            <input
              id="waitlist-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="06 12 34 56 78"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={30}
              className="inp"
              data-waitlist-phone
            />
          </div>
          {error && (
            <p className="fb" role="alert" data-waitlist-error>
              {error}
            </p>
          )}
          <AuthSubmit loading={state === 'sending'}>
            {state === 'sending' ? t('waitlist.sending') : t('waitlist.send')}
          </AuthSubmit>
        </form>
      )}
    </AuthShell>
  );
}
