import { useTranslation } from 'react-i18next';
import { SHEET } from './links';
import { PdfLink, PdfPeek } from './Print';
import { TestFix, TestSheet } from './Sheets';

/** The test of a chapter: the PDF to print, its first page, and the two sheets to read here. `of`: a key of tests.js. */
export default function TestOf({ of }) {
  const { t } = useTranslation('free');
  return (
    <>
      <section className="sec eve" id="controle">
        <div className="wrap">
          <div>
            <h2>{t('test.title')}</h2>
            <p className="lead gap">{t('test.lead')}</p>
            <div className="row">
              <PdfLink name={SHEET.test(of)} className="btn">
                {t('test.print')}
              </PdfLink>
            </div>
          </div>
          <PdfPeek name={SHEET.test(of)} label={t('test.print')} />
        </div>
      </section>
      <section className="sec flat">
        <div className="wrap narrow">
          <details>
            <summary>{t('test.read')}</summary>
            <div className="inpage">
              <TestSheet of={of} />
              <TestFix of={of} />
            </div>
          </details>
        </div>
      </section>
    </>
  );
}
