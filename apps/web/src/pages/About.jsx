import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { founder } from '../config/founder';
import FounderQuote from '../features/site/FounderQuote';

/** /about — the sentence a student says, and the one word that changes it: the visitor puts it in its place himself. */
export default function About() {
  const { t } = useTranslation('marketing');
  return (
    <div className="vs vs-page">
      <section className="paper top-sec">
        <MissingWord />
      </section>
      <section className="sec">
        <div className="wrap">
          <FounderQuote founder={founder} quote={t('founder.quote')} anonymous={t('founder.quote')} />
          <div className="letter">
            {t('founder.letter', { returnObjects: true }).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>
      <section className="sec flat">
        <div className="wrap">
          <h2 className="far">{t('about.valuesTitle')}</h2>
          <ul className="values">
            {t('about.values', { returnObjects: true }).map((v) => (
              <li key={v.t}>
                <h3>{v.t}</h3>
                <p>{v.p}</p>
              </li>
            ))}
          </ul>
          <p className="more">
            <Link className="lnk" to="/contact">
              {t('about.write')}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function MissingWord() {
  const { t } = useTranslation('marketing');
  const [placed, setPlaced] = useState(false);
  const slot = useRef(null);
  const from = useRef(null); // where the finger took the word
  const [at, setAt] = useState(null); // how far it has been carried, null at rest

  const up = (e) => {
    if (!from.current) return;
    const [dx, dy] = [e.clientX - from.current[0], e.clientY - from.current[1]];
    from.current = null;
    const a = e.currentTarget.getBoundingClientRect();
    const b = slot.current.getBoundingClientRect();
    const near = a.left < b.right + 40 && a.right > b.left - 40 && a.top < b.bottom + 30 && a.bottom > b.top - 30;
    setAt(null);
    if (near || Math.hypot(dx, dy) < 5) setPlaced(true); // near its place, or a simple tap
  };

  return (
    <div className="wrap encrow">
      <div>
        <h1 className="encore">
          {t('about.sentence')}{' '}
          <span ref={slot} className={`slot ${placed ? 'full' : ''}`}>
            {placed && <span className="word in">{t('about.word')}</span>}
          </span>
        </h1>
        <div className="wordbox">
          {!placed && (
            <button
              type="button"
              className="word"
              style={at ? { transform: `translate(${at[0]}px, ${at[1]}px) rotate(-2deg)` } : undefined}
              onPointerDown={(e) => {
                from.current = [e.clientX, e.clientY];
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => from.current && setAt([e.clientX - from.current[0], e.clientY - from.current[1]])}
              onPointerUp={up}
              onPointerCancel={() => {
                from.current = null;
                setAt(null);
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                setPlaced(true);
              }}
            >
              {t('about.word')}
            </button>
          )}
          <p className="lead" aria-live="polite">
            {t(placed ? 'about.done' : 'about.hint')}
          </p>
        </div>
      </div>
      <img className="zsay" src={`/brand/zero-${placed ? 'cheer' : 'think'}.svg`} width="250" height="265" alt="" />
    </div>
  );
}
