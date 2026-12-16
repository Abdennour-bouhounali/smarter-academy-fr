import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CHAPTERS, testName } from '../../features/free/chapters';
import { TESTS } from '../../features/free/content/tests';
import FreePage from '../../features/free/FreePage';
import { CHAPTER_PAGES, SHEET, chapterPath } from '../../features/free/links';
import { PdfLink } from '../../features/free/Print';
import { spaced } from '../../features/free/words';

const KEYS = [...CHAPTERS.map((c) => c.code), 'pythagore'];
const pageFor = (key) => (key === 'pythagore' ? CHAPTER_PAGES.pythagore.path : chapterPath(key));

/** /controles-maths-3e — « contrôle demain »: a test on 20 for each chapter, to print with its correction. */
export default function Controles() {
  const { t } = useTranslation('free');
  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('tests.title')}</h1>
          <p className="lead gap">{t('tests.lead')}</p>
          <ul className="tests">
            {KEYS.map((key) => (
              <li key={key}>
                <div>
                  <h2>{testName(key)}</h2>
                  <p>{TESTS[key].exercises.map((e) => spaced(e.title)).join(' · ')}</p>
                </div>
                <Link to={`${pageFor(key)}#controle`}>
                  {t('tests.read')}
                  <span className="sr"> {testName(key)}</span>
                </Link>
                <PdfLink name={SHEET.test(key)}>
                  {t('tests.print')}
                  <span className="sr"> {testName(key)}</span>
                </PdfLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </FreePage>
  );
}
