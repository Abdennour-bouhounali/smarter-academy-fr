import { useTranslation } from 'react-i18next';
import { pdf, pdfPicture, pdfSecond } from './links';

/** A link to a sheet: a real PDF, opened beside the page, to print or to keep. */
export function PdfLink({ name, children, className = 'btn btn--line' }) {
  return (
    <a className={className} href={pdf(name)} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

/** The first page of a sheet, as it comes out of the printer. */
export function PdfPeek({ name, label }) {
  const { t } = useTranslation('free');
  return (
    <a className="peek" href={pdf(name)} target="_blank" rel="noopener" aria-label={label}>
      <img src={pdfPicture(name)} width="640" height="905" alt={t('firstPage')} />
    </a>
  );
}

/** A paper of two hours lying on the table: its cover, and its first questions over it. */
export function PaperPeek({ name, label }) {
  const { t } = useTranslation('free');
  return (
    <a className="peek pair" href={pdf(name)} target="_blank" rel="noopener" aria-label={label}>
      <img src={pdfPicture(name)} width="640" height="905" alt={t('firstPage')} />
      <img src={pdfSecond(name)} width="640" height="905" alt={t('secondPage')} />
    </a>
  );
}
