import { useTranslation } from 'react-i18next';
import FreePage from '../../features/free/FreePage';
import { REFERENCE_KINDS } from '../../features/free/links';
import PaperCard from '../../features/free/PaperCard';
import Source from '../../features/free/Source';

/** /sujets-de-reference-brevet-maths — the ministry's two papers for 2027, and what they ask. */
export default function References() {
  const { t } = useTranslation('free');
  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('reference.title')}</h1>
          <p className="lead gap">{t('reference.lead')}</p>
          <ul className="papers duo">
            {REFERENCE_KINDS.map((kind) => (
              <PaperCard key={kind} kind={kind} heading="h2" />
            ))}
          </ul>
          <Source />
        </div>
      </section>
      <section className="sec">
        <div className="wrap narrow">
          <h2 className="h-mid">{t('reference.asks')}</h2>
          <dl className="asks">
            {t('reference.points', { returnObjects: true }).map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </FreePage>
  );
}
