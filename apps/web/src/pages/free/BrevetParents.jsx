import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import FreePage from '../../features/free/FreePage';
import { PATHS, SHEET } from '../../features/free/links';
import { PdfLink } from '../../features/free/Print';

const PART1 = 20; // minutes
const ALL = 120;
const momentOf = (minute) => (minute < PART1 ? 0 : minute === PART1 ? 1 : minute < ALL ? 2 : 3);
const hourOf = (minute) => {
  const rest = minute % 60;
  return `${10 + Math.floor(minute / 60)} h${rest ? ` ${String(rest).padStart(2, '0')}` : ''}`;
};

/** /brevet-2027-parents — the two hours of the maths paper, lived by sliding over them; what to do this month; questions. */
export default function BrevetParents() {
  const { t } = useTranslation('free');
  const [minute, setMinute] = useState(0);
  const [title, text] = t(`parents.moments.${momentOf(minute)}`, { returnObjects: true });
  const hours = t('parents.hours', { returnObjects: true });

  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('parents.title')}</h1>
          <p className="lead gap">{t('parents.lead')}</p>
          <div className="twoh">
            <div className="band">
              {['one', 'two'].map((k, i) => (
                <div key={k} className={`b${i + 1}`}>
                  <b>{t(`mock.${k}.time`)}</b>
                  <span>{t(`mock.${k}.points`)}</span>
                </div>
              ))}
              <i className="needle" style={{ left: `${(minute / ALL) * 100}%` }} />
              <input
                type="range"
                min="0"
                max={ALL}
                step="5"
                value={minute}
                aria-label={t('parents.clock')}
                aria-valuetext={hourOf(minute)}
                onChange={(e) => setMinute(Number(e.target.value))}
              />
            </div>
            <div className="hours" aria-hidden="true">
              <span>{hours[0]}</span>
              <span style={{ left: `${(PART1 / ALL) * 100}%` }}>{hours[1]}</span>
              <span>{hours[2]}</span>
            </div>
            <div className="now" aria-live="polite">
              <b>{hourOf(minute)}</b>
              <div>
                <h2 className="h-small">{title}</h2>
                <p>{text}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2 className="far">{t('parents.month')}</h2>
          <ol className="steps three">
            {t('parents.steps', { returnObjects: true }).map((s) => (
              <li key={s.t}>
                <span className="when">{s.when}</span>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
          <div className="row more">
            <Link className="btn" to={PATHS.mock}>
              {t('parents.open')}
            </Link>
            <PdfLink name={SHEET.paper(1)}>{t('parents.print')}</PdfLink>
          </div>
        </div>
      </section>
      <section className="sec flat">
        <div className="wrap narrow">
          <h2 className="h-mid far">{t('parents.faqTitle')}</h2>
          {t('parents.faq', { returnObjects: true }).map(([question, answer], i) => (
            <details key={question} open={i === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <p className="gap">
            <Link to={PATHS.mark}>{t('parents.calc')}</Link>
          </p>
          <p className="small note">{t('parents.sources')}</p>
        </div>
      </section>
    </FreePage>
  );
}
