import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import FreePage from '../../features/free/FreePage';
import { FreeList } from '../../features/free/FreeTabs';
import { pathTo } from '../../features/free/links';

/** /brevet-maths — the door of everything free: « how long have you got? », then the whole list. */
export default function BrevetMaths() {
  const { t } = useTranslation('free');
  const times = t('hub.times', { returnObjects: true });
  const [chosen, setChosen] = useState(1);
  const offer = times[chosen];

  return (
    <FreePage>
      <section className="paper">
        <div className="wrap hubhero">
          <div>
            <h1>
              {t('hub.title')} <span className="accent">{t('hub.two')}</span>
            </h1>
            <p className="lead gap">{t('hub.lead')}</p>
          </div>
          <div className="ticket">
            <h2 className="h-small">{t('hub.ask')}</h2>
            <div className="seg" role="group" aria-label={t('hub.time')}>
              {times.map((o, i) => (
                <button key={o.time} type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
                  {o.time}
                </button>
              ))}
            </div>
            <div className="offer" aria-live="polite">
              <p className="small">{offer.kind}</p>
              <h3>{offer.title}</h3>
              <p>{offer.text}</p>
              <Link className="btn" to={pathTo(offer.to) + (offer.hash ?? '')}>
                {offer.go}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2>{t('hub.all')}</h2>
          <FreeList />
        </div>
      </section>
    </FreePage>
  );
}
