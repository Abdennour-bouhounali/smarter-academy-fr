import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { chapterOf } from '../../features/free/chapters';
import { seriesOf } from '../../features/free/content/automatismes';
import { mondayOf, openSeries } from '../../features/free/content/papers';
import FreePage from '../../features/free/FreePage';
import { SHEET, chapterPath, seriesPath } from '../../features/free/links';
import { PdfLink, PdfPeek } from '../../features/free/Print';
import Rich from '../../features/free/Rich';
import { SeriesFix } from '../../features/free/Sheets';
import Sitting from '../../features/free/Sitting';
import StartCopy from '../../features/free/StartCopy';
import { lastMark, useCopy } from '../../features/free/useCopy';
import { dayName, num } from '../../features/free/words';

/**
 * /automatismes-brevet-maths — part 1 of the brevet alone: nine questions, twenty minutes, the mark at once. A new series
 * opens every Monday (content/papers.js); `?serie=` opens one of those before.
 */
export default function Automatismes() {
  const [params] = useSearchParams();
  const [open] = useState(() => openSeries(new Date()));
  const asked = Number(params.get('serie'));
  const number = Number.isInteger(asked) && asked >= 1 && asked <= open ? asked : open;
  return <Series key={number} number={number} open={open} />;
}

function Series({ number, open }) {
  const { t } = useTranslation('free');
  const sitting = useCopy(`serie-${number}`);
  if (sitting.step)
    return (
      <FreePage step={sitting.step}>
        <Sitting sitting={sitting} />
      </FreePage>
    );

  const all = Array.from({ length: open }, (_, i) => open - i);
  return (
    <FreePage>
      <section className="paper">
        <div className="wrap bbhero">
          <div>
            <h1 className="h-long">{t('series.title')}</h1>
            <p className="lead gap">{t('series.lead')}</p>
            <p className="week">
              <b>{t('series.name', { number })}</b> {t('series.week', { day: dayName(mondayOf(number)) })}
            </p>
            <StartCopy sitting={sitting} label={t('series.start', { number })} />
            <div className="row prints">
              <PdfLink name={SHEET.series(number)}>{t('series.print')}</PdfLink>
            </div>
            <p className="small note">{t('series.note')}</p>
          </div>
          <PdfPeek name={SHEET.series(number)} label={t('series.print')} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2 className="h-mid far">{t('series.asks')}</h2>
          <ul className="ask9">
            {seriesOf(number).map((q) => (
              <li key={q.text}>
                <Link to={chapterPath(q.chapter)}>
                  <b>
                    <Rich>{q.text}</Rich>
                  </b>
                  <span>{chapterOf(q.chapter).title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="sec flat">
        <div className="wrap narrow">
          <details>
            <summary>{t('mock.readFix')}</summary>
            <div className="inpage">
              <SeriesFix number={number} />
            </div>
          </details>
        </div>
      </section>
      <section className="sec weeks">
        <div className="wrap">
          <h2 className="h-mid">{t('series.every')}</h2>
          <p className="lead gap">{t('series.everyText')}</p>
          <ul>
            {all.map((n) => {
              const last = lastMark(`serie-${n}`);
              return (
                <li key={n}>
                  <Link to={seriesPath(n)} aria-current={n === number ? 'true' : undefined}>
                    <b>{t('series.name', { number: n })}</b>
                    <span>{last ? `${num(last.mark)}\u00a0/\u00a0${last.max}` : dayName(mondayOf(n))}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </FreePage>
  );
}
