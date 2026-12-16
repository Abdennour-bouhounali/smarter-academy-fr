import { useTranslation } from 'react-i18next';

/** The founder, his sentence, his name and what he did before — or, while `founder.name` is empty, `anonymous` alone. */
export default function FounderQuote({ founder, quote, anonymous }) {
  const { t } = useTranslation('marketing');
  const name = founder?.name?.trim();
  if (!name) {
    return (
      <p className="lead" data-founder="anonymous">
        {anonymous}
      </p>
    );
  }
  return (
    <div className={founder.photo ? 'prof' : ''} data-founder="named">
      {founder.photo && (
        <img src={founder.photo} width="260" height="260" loading="lazy" alt={t('founder.photoAlt', { name })} />
      )}
      <div>
        <blockquote>{quote}</blockquote>
        <p className="who">
          {name}
          <span>{founder.role}</span>
        </p>
      </div>
    </div>
  );
}
