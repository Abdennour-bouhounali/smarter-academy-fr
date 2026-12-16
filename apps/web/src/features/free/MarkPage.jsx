import { useContext, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import Figure from './Figure';
import Rich from './Rich';
import { PATHS, chapterPath, paperLinks } from './links';
import { paperOf } from './content/papers';
import { chapterOf, inSentence } from './chapters';
import { isShort, lossesOf, markOf, part1 } from './marking';
import { num } from './words';

const SITE = 'smarter-academy.fr';

/** The mark, where the points went, what to do about it, and the correction of part 1. */
export default function MarkPage({ sitting }) {
  const { t } = useTranslation('free');
  const { user } = useContext(AuthContext);
  const { kind, copy, go } = sitting;
  const { exam, official, number } = paperOf(kind);
  const { to, name } = paperLinks(kind);
  const rows = part1(copy);
  const { one, two, mark, max } = markOf(copy);
  const lost = lossesOf(copy).map(([code, points]) => ({ ...chapterOf(code), points }));
  const full = mark === max;

  return (
    <>
      <section className="paper top-sec">
        <div className="wrap notes">
          <div>
            <p className="lead">
              {exam && isShort(copy) ? t('note.partOne', { name: t(name, { number }) }) : t(name, { number })}
            </p>
            <h1 className="mark">
              <span>{num(mark)}</span>
              <small>/ {max}</small>
            </h1>
            <p className="lead">
              {isShort(copy)
                ? t('note.right', { count: rows.filter((r) => r.right).length, all: rows.length })
                : t('note.split', { one: num(one), two: num(two) })}
            </p>
            <button type="button" className="btn btn--line" onClick={() => go(null)}>
              {t('note.back')}
            </button>
          </div>
          <div className="lostbox">
            <h2 className="h-small">{t(full ? 'note.none' : 'note.lost')}</h2>
            {lost.length > 0 ? (
              <>
                <ul className="lost">
                  {lost.slice(0, 5).map((c) => (
                    <li key={c.code}>
                      <Link to={chapterPath(c.code)}>
                        <span>{c.title}</span>
                        <b>− {num(c.points)}</b>
                        <i style={{ width: `${Math.max(8, (c.points / lost[0].points) * 100)}%` }} />
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="small">{t('note.open')}</p>
              </>
            ) : (
              <p>{t(full ? 'note.noneText' : 'note.writingOnly')}</p>
            )}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap duo start">
          <div>
            <h2 className="h-mid">{t(lost.length ? 'note.win' : 'note.keep')}</h2>
            {!user && (
              <>
                <p className="lead gap">
                  {lost.length ? t('note.plan', { chapter: lost[0].title }) : t('note.planKeep')}
                </p>
                <div className="row">
                  <Link className="btn" to="/register">
                    {t('note.account')}
                  </Link>
                </div>
                <p className="small note">{t('note.free')}</p>
              </>
            )}
            <p className="gap">
              <Link to={PATHS.hub}>{t('note.next')}</Link>
            </p>
          </div>
          <Message
            said={t(!exam ? 'note.msgSeries' : official ? 'note.msgOfficial' : 'note.msgMock', {
              mark: num(mark),
              max,
            })}
            to={to}
            lost={lost}
          />
        </div>
      </section>

      <section className="sec flat">
        <div className="wrap narrow">
          <h2 className="h-mid far">{t(exam ? 'note.fix' : 'note.fixSeries')}</h2>
          <ol className="fix">
            {rows.map(({ question: q, right, points }, i) => (
              <li key={q.text} className={right ? 'ok' : 'ko'}>
                <p>
                  <Rich>{q.text}</Rich>
                </p>
                {q.figure && <Figure of={q.figure} />}
                <p className="you">
                  {right ? (
                    t('note.good')
                  ) : (
                    <>
                      {t('note.yours')} : <b>{copy.answers[i] || t('note.nothing')}</b>
                    </>
                  )}
                  <em>{right ? `+ ${num(points)}` : `0 / ${num(points)}`}</em>
                </p>
                <p className="sol">
                  <Rich>{q.solution}</Rich>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

/** What a pupil sends to the parents: the mark, what to revise, and where the paper is. */
function Message({ said, to, lost }) {
  const { t } = useTranslation('free');
  const text = useRef(null);
  const [done, setDone] = useState('note.copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text.current.textContent);
      setDone('note.copied');
    } catch {
      setDone('note.copyFail');
    }
  };
  const chapters = lost
    .slice(0, 2)
    .map((c) => inSentence(c.title))
    .join(t('note.then'));
  return (
    <div className="send">
      <h3>{t('note.parents')}</h3>
      <p className="msg" ref={text}>
        {said} {chapters && `${t('note.msgLost', { chapters })} `}
        {t('note.msgLink', { link: SITE + to })}
      </p>
      <button type="button" className="btn btn--line" onClick={copy} aria-live="polite">
        {t(done)}
      </button>
    </div>
  );
}
