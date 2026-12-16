import { useParams } from 'react-router-dom';
import FreePage from './FreePage';
import {
  FormulaSheet,
  PaperAnnex,
  PaperCover,
  PaperFix,
  PaperOne,
  PaperTwo,
  SeriesFix,
  SeriesSheet,
  TestFix,
  TestSheet,
} from './Sheets';
import { SHEET } from './links';

const PAGES = {
  referenceFix: [PaperFix],
  paper: [PaperCover, PaperOne, PaperTwo, PaperAnnex],
  fix: [PaperFix],
  series: [SeriesSheet, SeriesFix],
  test: [TestSheet, TestFix],
  formulas: [FormulaSheet],
};

/** /__qa/feuille/<file>, in development only: a sheet alone, printed by scripts/free-content/make-pdf.mjs. */
export default function SheetQa() {
  const { name } = useParams();
  for (const [kind, pages] of Object.entries(PAGES)) {
    const [before, after] = SHEET[kind]('|').split('|');
    if (!name.startsWith(before) || !name.endsWith(after ?? '')) continue;
    const id = name.slice(before.length, name.length - (after ?? '').length);
    return (
      <FreePage className="fr-print">
        {pages.map((Page) => (
          <Page
            key={Page.name}
            number={Number(id)}
            of={id}
            kind={`${kind === 'referenceFix' ? 'officiel' : 'exam'}-${id}`}
          />
        ))}
      </FreePage>
    );
  }
  return null;
}
