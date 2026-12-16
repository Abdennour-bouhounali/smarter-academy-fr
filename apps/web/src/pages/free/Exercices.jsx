import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import units from 'virtual:site-programme';
import { CHAPTERS, chapterOf } from '../../features/free/chapters';
import ChapterWall from '../../features/free/ChapterWall';
import { PROBLEMS } from '../../features/free/content/problems';
import Figure from '../../features/free/Figure';
import FreePage from '../../features/free/FreePage';
import { PATHS, exercisesPath, pageOf } from '../../features/free/links';
import Rich from '../../features/free/Rich';
import TestOf from '../../features/free/TestOf';
import WriteIt from '../../features/free/WriteIt';

/** Every lesson has fifty exercises (counted again by pages/publicCopy.test.jsx). */
const PER_LESSON = 50;
const leftIn = (code) => units.find((u) => u.code === code).lessons.length * PER_LESSON;

/**
 * /exercices-brevet-maths — the thirteen chapters; /exercices-brevet-maths/<chapter> — two problems in the shape of the
 * reference papers, each question with a hint and its correction. One address per chapter: that is how families search.
 */
export default function Exercices() {
  const { pathname } = useLocation();
  const chapter = chapterOf(pathname.replace(/\/+$/, '').split('/').pop());
  return <FreePage>{chapter ? <Chapter chapter={chapter} /> : <All />}</FreePage>;
}

function Wall({ now }) {
  return (
    <ChapterWall
      tile={(c, inside) => (
        <Link
          key={c.code}
          to={exercisesPath(c.code)}
          style={{ '--c': c.color }}
          aria-current={c.code === now ? 'page' : undefined}
        >
          {inside}
        </Link>
      )}
    />
  );
}

function All() {
  const { t } = useTranslation('free');
  return (
    <>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('exercises.title')}</h1>
          <p className="lead gap">{t('exercises.lead')}</p>
          <Wall />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <h2 className="h-mid far">{t('exercises.chapters')}</h2>
          <ul className="ask9">
            {CHAPTERS.map((c) => (
              <li key={c.code}>
                <Link to={exercisesPath(c.code)}>
                  <b>{PROBLEMS[c.code].map((e) => e.title).join(' · ')}</b>
                  <span>{c.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Chapter({ chapter }) {
  const { t } = useTranslation('free');
  const page = pageOf(chapter.code);
  return (
    <>
      <section className="paper top-sec">
        <div className="wrap narrow">
          <p className="up-link">
            <Link to={PATHS.exercises}>{t('exercises.chapters')}</Link>
          </p>
          <h1 className="h-long">{t('exercises.chapterTitle', { chapter: chapter.title })}</h1>
          <p className="lead gap">{t('exercises.chapterLead')}</p>
          {page && (
            <p className="gap">
              <Link to={page}>{t('exercises.page')}</Link>
            </p>
          )}
        </div>
      </section>
      <section className="sec">
        <div className="wrap narrow">
          {PROBLEMS[chapter.code].map((e) => (
            <Problem key={e.title} exercise={e} />
          ))}
          <div className="more2">
            <p className="lead">{t('exercises.left', { count: leftIn(chapter.code) })}</p>
            <Link className="btn" to="/register">
              {t('exercises.account')}
            </Link>
          </div>
        </div>
      </section>
      {/* a chapter with its own page has its model answer there */}
      {!page && (
        <section className="sec lilac" id="rediger">
          <div className="wrap">
            <h2>{t('write.title')}</h2>
            <WriteIt key={chapter.code} of={chapter.code} />
          </div>
        </section>
      )}
      <TestOf of={chapter.code} />
      <section className="sec flat">
        <div className="wrap">
          <h2 className="h-mid">{t('exercises.other')}</h2>
          <Wall now={chapter.code} />
        </div>
      </section>
    </>
  );
}

function Problem({ exercise }) {
  const { t } = useTranslation('free');
  return (
    <article className="bank">
      <h2 className="h-small">
        <Rich>{exercise.title}</Rich>
      </h2>
      <div className={exercise.figure ? 'withfig' : undefined}>
        <p>
          <Rich>{exercise.text}</Rich>
        </p>
        {exercise.figure && <Figure of={exercise.figure} />}
      </div>
      <ol>
        {exercise.questions.map((q, i) => (
          <li key={q.text}>
            <p>
              <b>{i + 1}.</b> <Rich>{q.text}</Rich>
            </p>
            <div className="helps">
              {q.hint && (
                <details className="soft">
                  <summary>{t('exercises.hint')}</summary>
                  <p>
                    <Rich>{q.hint}</Rich>
                  </p>
                </details>
              )}
              <details className="soft">
                <summary>{t('exercises.solution')}</summary>
                <ul className="sol">
                  {q.lines.map((l) => (
                    <li key={l}>
                      <Rich>{l}</Rich>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
