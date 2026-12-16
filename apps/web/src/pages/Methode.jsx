import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SceneBox from '../features/site/SceneBox';
import { brevetCopy, pythagorePoster } from '../features/site/shots';

const playPythagore = () => import('../features/site/pythagore/PythagoreScene');

/**
 * /methode — the method is not explained, it is done: the visitor finds the Pythagorean theorem in a voiced scene that
 * plays in the page itself (`features/site/pythagore/`; full screen only for who asks for it).
 */
export default function Methode() {
  const { t } = useTranslation('marketing');
  const steps = t('method.steps.items', { returnObjects: true });
  const around = t('method.around.items', { returnObjects: true });

  return (
    <div className="vs vs-page">
      <section className="paper top-sec">
        <div className="wrap">
          <div className="stagehead">
            <h1 className="h-long">{t('method.title')}</h1>
            <p className="lead">{t('method.lead')}</p>
          </div>
          <SceneBox load={playPythagore} poster={pythagorePoster} alt={t('method.poster')} />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2 className="far">{t('method.steps.title')}</h2>
          <ol className="steps three">
            {steps.map((s) => (
              <li key={s.t}>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec flat">
        <div className="wrap duo start">
          <h2>{t('method.error.title')}</h2>
          <div>
            <p className="lead">{t('method.error.p1')}</p>
            <p className="lead gap">{t('method.error.p2')}</p>
          </div>
        </div>
      </section>

      <section className="sec flat">
        <div className="wrap">
          <h2 className="far">{t('method.around.title')}</h2>
          <ul className="around">
            {around.map((a) => (
              <li key={a.t}>
                <b className="n">{a.n}</b>
                <h3>{a.t}</h3>
                <p>{a.p}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec cyan">
        <div className="wrap duo">
          <div>
            <h2>{t('method.brevet.title')}</h2>
            <p className="lead gap">{t('method.brevet.lead')}</p>
            <Link className="btn" to="/programme">
              {t('method.brevet.go')}
            </Link>
          </div>
          <figure className="shot still">
            <img src={brevetCopy} width="1366" height="768" loading="lazy" alt={t('method.brevet.alt')} />
          </figure>
        </div>
      </section>
    </div>
  );
}
