import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { paperOf } from './content/papers';
import FreePage from './FreePage';
import { EXAM_KINDS, PATHS, REFERENCE_KINDS, paperLinks } from './links';
import { PaperPeek, PdfLink } from './Print';
import { PaperFix, PaperOne, PaperTwo } from './Sheets';
import Sitting from './Sitting';
import Source from './Source';
import StartCopy from './StartCopy';
import { useCopy } from './useCopy';

/**
 * A PAPER OF TWO HOURS, the ministry's or ours, one page for the five: to sit on the screen with its two clocks, to read, or
 * to print. `kind`: the name of its copy (content/papers.js); the caller gives it as `key` too, a copy keeps one kind.
 */
export default function PaperPage({ kind }) {
  const { t } = useTranslation('free');
  const sitting = useCopy(kind);
  const { official, number } = paperOf(kind);
  const { sheet, fix } = paperLinks(kind);
  if (sitting.step)
    return (
      <FreePage step={sitting.step}>
        <Sitting sitting={sitting} />
      </FreePage>
    );

  return (
    <FreePage>
      <section className="paper">
        <div className="wrap bbhero">
          <div>
            <h1 className="h-long">{t(official ? 'reference.oneTitle' : 'mock.title', { number })}</h1>
            <p className="lead gap">{t(official ? 'reference.oneLead' : 'mock.lead')}</p>
            <StartCopy sitting={sitting} label={t('mock.start')} />
            <div className="row prints">
              <PdfLink name={sheet}>{t(official ? 'reference.open' : 'mock.print')}</PdfLink>
              <PdfLink name={fix}>{t('mock.printFix')}</PdfLink>
            </div>
            {official ? <Source /> : <p className="small note">{t('mock.note')}</p>}
            <nav className="others" aria-label={t('mock.others')}>
              <Link to={PATHS.mock}>{t('mock.all')}</Link>
              {[...REFERENCE_KINDS, ...EXAM_KINDS]
                .filter((other) => other !== kind)
                .map((other) => (
                  <Link key={other} to={paperLinks(other).to}>
                    {t(paperLinks(other).name, { number: paperOf(other).number })}
                  </Link>
                ))}
            </nav>
          </div>
          <PaperPeek name={sheet} label={t(official ? 'reference.official' : 'mock.print', { number })} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2 className="far">{t('mock.how')}</h2>
          <div className="band still" aria-hidden="true">
            <div className="b1">
              <b>{t('mock.one.time')}</b>
              <span>{t('mock.one.points')}</span>
            </div>
            <div className="b2">
              <b>{t('mock.two.time')}</b>
              <span>{t('mock.two.points')}</span>
            </div>
          </div>
          <div className="under">
            {['one', 'two'].map((k) => (
              <p key={k}>
                <b>{t(`mock.${k}.title`)}</b> {t(`mock.${k}.text`)}
              </p>
            ))}
          </div>
        </div>
      </section>
      <section className="sec flat">
        <div className="wrap narrow">
          <h2 className="far">{t('mock.read')}</h2>
          {official && <p className="small note">{t('reference.notes')}</p>}
          <div className="inpage">
            <PaperOne kind={kind} />
            <PaperTwo kind={kind} />
          </div>
          <details>
            <summary>{t('mock.readFix')}</summary>
            <div className="inpage">
              <PaperFix kind={kind} />
            </div>
          </details>
        </div>
      </section>
    </FreePage>
  );
}
