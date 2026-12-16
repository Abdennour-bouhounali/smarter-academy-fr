import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { submitContactRequest } from '../services/contactService';
import { usePayments } from '../context/PaymentsContext';
import { CONTACT_EMAIL } from '../data/contact';

// The keys stay stable; the French label is what the server stores and the administration reads.
const SUBJECTS = ['general', 'pricing', 'technical', 'other'];
const EMPTY = { name: '', email: '', phone: '', message: '' };

export default function Contact() {
  const { t } = useTranslation('marketing');
  return (
    <div className="vs vs-page">
      <section className="paper top-sec">
        <div className="wrap duo start">
          <div>
            <h1>{t('contact.title')}</h1>
            <p className="lead gap">{t('contact.lead')}</p>
            <p>
              <a className="lnk" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>
            <p className="note">
              <Link className="lnk" to="/faq">
                {t('contact.faqLink')}
              </Link>
            </p>
            <img className="zbig" src="/brand/zero-hello.svg" width="190" height="202" alt="" />
          </div>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}

function ContactForm() {
  const { t } = useTranslation('marketing');
  // Payments closed: no « prices » subject — there is nothing to price (§4ter).
  const { paymentsOpen } = usePayments();
  const [form, setForm] = useState(EMPTY);
  const [subject, setSubject] = useState('general');
  const [state, setState] = useState('idle'); // idle · sending · sent
  const [error, setError] = useState('');

  const send = async (e) => {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      await submitContactRequest({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        objectif: t(`contact.subjects.${subject}`),
        message: form.message.trim(),
      });
      setForm(EMPTY);
      setSubject('general');
      setState('sent');
    } catch (err) {
      setError(err.message);
      setState('idle');
    }
  };

  if (state === 'sent') {
    return (
      <div className="quarter" role="status">
        <h2 className="h-small">{t('contact.successTitle')}</h2>
        <p className="gap">{t('contact.successBody')}</p>
        <button type="button" className="btn btn--line" onClick={() => setState('idle')}>
          {t('contact.sendAnother')}
        </button>
      </div>
    );
  }

  const field = (name, props) => ({
    id: `contact-${name}`,
    name,
    className: 'inp',
    value: form[name],
    onChange: (e) => setForm((was) => ({ ...was, [name]: e.target.value })),
    ...props,
  });
  return (
    <form className="quarter" onSubmit={send}>
      <p className="field first" id="contact-subject">
        {t('contact.subjectLabel')}
      </p>
      <div className="seg" role="group" aria-labelledby="contact-subject">
        {SUBJECTS.filter((key) => paymentsOpen || key !== 'pricing').map((key) => (
          <button key={key} type="button" aria-pressed={subject === key} onClick={() => setSubject(key)}>
            {t(`contact.subjects.${key}`)}
          </button>
        ))}
      </div>
      <label className="field" htmlFor="contact-name">
        {t('contact.nameLabel')}
      </label>
      <input {...field('name', { type: 'text', required: true, minLength: 2, maxLength: 100, autoComplete: 'name' })} />
      <label className="field" htmlFor="contact-email">
        {t('contact.emailFieldLabel')}
      </label>
      <input {...field('email', { type: 'email', required: true, maxLength: 255, autoComplete: 'email' })} />
      <label className="field" htmlFor="contact-phone">
        {t('contact.phoneLabel')} <span>({t('contact.optional')})</span>
      </label>
      <input {...field('phone', { type: 'tel', maxLength: 50, autoComplete: 'tel' })} />
      <label className="field" htmlFor="contact-message">
        {t('contact.messageLabel')}
      </label>
      <textarea
        {...field('message', {
          required: true,
          minLength: 10,
          maxLength: 5000,
          rows: 5,
          'aria-describedby': 'contact-hint',
        })}
      />
      <p className="hint" id="contact-hint">
        {t('contact.messageHint')}
      </p>
      {error && (
        <p className="fb" role="alert">
          {error}
        </p>
      )}
      <button className="btn wide" disabled={state === 'sending'}>
        {t(state === 'sending' ? 'contact.submitting' : 'contact.submit')}
      </button>
    </form>
  );
}
