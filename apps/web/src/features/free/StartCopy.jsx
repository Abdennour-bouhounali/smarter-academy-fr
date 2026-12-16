import { useTranslation } from 'react-i18next';
import { num } from './words';

/** The keys that open a copy: a first one, the one left unfinished, or another after a mark. */
export default function StartCopy({ sitting, label }) {
  const { t } = useTranslation('free');
  const { waiting, last, copy, start, resume, go } = sitting;
  return (
    <>
      <div className="row">
        {waiting ? (
          <>
            <button type="button" className="btn" onClick={resume}>
              {t('mock.resume')}
            </button>
            <button type="button" className="btn btn--line" onClick={start}>
              {t('mock.again')}
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={start}>
            {label}
          </button>
        )}
      </div>
      {last && !waiting && (
        <p className="small note">
          {t('mock.last', { mark: num(last.mark), max: last.max })}{' '}
          {copy?.done && (
            <button type="button" className="lnk" onClick={() => go('note')}>
              {t('mock.see')}
            </button>
          )}
        </p>
      )}
    </>
  );
}
