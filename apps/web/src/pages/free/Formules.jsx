import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FORMULAS } from '../../features/free/content/formulas';
import FreePage from '../../features/free/FreePage';
import { SHEET } from '../../features/free/links';
import { PdfLink } from '../../features/free/Print';
import { FormulaSheet } from '../../features/free/Sheets';

const ALL = FORMULAS.reduce((n, f) => n + f.list.length, 0);

/** /formules-maths-brevet — the sheet to know by heart: covered, then turned over one formula at a time. */
export default function Formules() {
  const { t } = useTranslation('free');
  const [hidden, setHidden] = useState(false);
  const [seen, setSeen] = useState(() => new Set());
  const cover = () => {
    setHidden(!hidden);
    setSeen(new Set());
  };
  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('formulas.title')}</h1>
          <p className="lead gap">{t('formulas.lead')}</p>
          <div className="row tools">
            <button type="button" className="btn" aria-pressed={hidden} onClick={cover}>
              {t(hidden ? 'formulas.show' : 'formulas.hide')}
            </button>
            <PdfLink name={SHEET.formulas()}>{t('formulas.print')}</PdfLink>
            <span className="known" role="status">
              {hidden && t('formulas.known', { count: seen.size, all: ALL })}
            </span>
          </div>
          <div className="formbox">
            <FormulaSheet hidden={hidden} seen={seen} onSee={(name) => setSeen(new Set(seen).add(name))} />
          </div>
        </div>
      </section>
    </FreePage>
  );
}
