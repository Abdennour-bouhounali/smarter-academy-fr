import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { paperOf } from './content/papers';
import { paperLinks } from './links';
import { PaperPeek, PdfLink } from './Print';
import { lastMark } from './useCopy';
import { num } from './words';

/** One paper of two hours in a list, the ministry's or ours: its first pages, its exercises, the last mark got here. */
export default function PaperCard({ kind, heading: Heading = 'h3' }) {
  const { t } = useTranslation('free');
  const { number, official, exercises } = paperOf(kind);
  const { to, name, sheet, fix } = paperLinks(kind);
  const called = t(name, { number });
  // read after the first drawing: the HTML written at build time knows no mark
  const [last, setLast] = useState(null);
  useEffect(() => setLast(lastMark(kind)), [kind]);
  return (
    <li>
      <PaperPeek name={sheet} label={t(official ? 'reference.official' : 'mocks.sheet', { number })} />
      <Heading className="h-small">{called}</Heading>
      <p>{exercises.map((e) => e.title).join(', ')}.</p>
      {last && <p className="small">{t('mock.last', { mark: num(last.mark), max: last.max })}</p>}
      <div className="row">
        <Link className="btn" to={to}>
          {t(last ? 'mocks.again' : 'mocks.start')}
          <span className="sr"> {called}</span>
        </Link>
        <PdfLink name={fix} className="lnk">
          {t('mocks.fix')}
          <span className="sr"> {called}</span>
        </PdfLink>
      </div>
    </li>
  );
}
