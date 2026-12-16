import { useTranslation } from 'react-i18next';
import FreePage from '../../features/free/FreePage';
import { EXAM_KINDS, REFERENCE_KINDS } from '../../features/free/links';
import PaperCard from '../../features/free/PaperCard';
import Source from '../../features/free/Source';

/** /brevet-blanc-maths — the five papers of two hours: the ministry's two, then our three, all sat the same way. */
export default function BrevetsBlancs() {
  const { t } = useTranslation('free');
  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('mocks.title')}</h1>
          <p className="lead gap">{t('mocks.lead')}</p>
          <h2 className="h-mid group">{t('mocks.official')}</h2>
          <ul className="papers">
            {REFERENCE_KINDS.map((kind) => (
              <PaperCard key={kind} kind={kind} />
            ))}
          </ul>
          <Source />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2 className="h-mid">{t('mocks.ours')}</h2>
          <p className="lead gap">{t('mocks.oursLead')}</p>
          <ul className="papers">
            {EXAM_KINDS.map((kind) => (
              <PaperCard key={kind} kind={kind} />
            ))}
          </ul>
        </div>
      </section>
    </FreePage>
  );
}
