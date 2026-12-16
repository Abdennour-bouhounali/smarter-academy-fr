import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SceneBox from '../../features/site/SceneBox';
import { PAGES } from '../../features/free/content/pages';
import Exercise from '../../features/free/Exercise';
import Figure from '../../features/free/Figure';
import FreePage from '../../features/free/FreePage';
import { CHAPTER_PAGES, PATHS, exercisesPath } from '../../features/free/links';
import Rich, { Tex } from '../../features/free/Rich';
import { SCENES } from '../../features/free/scenes';
import TestOf from '../../features/free/TestOf';
import WhichOne from '../../features/free/WhichOne';
import WriteIt from '../../features/free/WriteIt';

const toWriting = () => document.getElementById('rediger').scrollIntoView();

/**
 * /3e/theoreme-de-thales, /3e/trigonometrie… — a chapter as a pupil needs it the day before a test: see it, write it, choose
 * it, do it. Everything it says is in content/pages.js; its scene in features/free/scenes.
 */
export default function Chapitre() {
  const { pathname } = useLocation();
  const key = Object.keys(CHAPTER_PAGES).find((k) => pathname.replace(/\/+$/, '') === CHAPTER_PAGES[k].path);
  return <ChapterPage key={key} of={key} />;
}

function ChapterPage({ of }) {
  const { t } = useTranslation('free');
  const page = PAGES[of];
  const { load, poster } = SCENES[of];
  const jump = [
    ['regle', t('chapter.rule')],
    ['rediger', t('chapter.writeShort')],
    ['trier', page.sortLink],
    ['exercices', t('chapter.exercisesShort')],
    ['controle', t('chapter.testShort')],
  ];
  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <p className="up-link">
            <Link to={PATHS.chapters}>{t('chapters.all')}</Link>
          </p>
          <div className="stagehead">
            <h1 className="h-long">{page.name}</h1>
            <p className="lead">
              <Rich>{page.lead}</Rich>
            </p>
          </div>
          <SceneBox load={load} poster={poster} alt={page.poster} after={toWriting} />
        </div>
      </section>
      <nav className="jump" aria-label={t('chapter.inPage')}>
        <div className="wrap">
          {jump.map(([id, name]) => (
            <a key={id} href={`#${id}`}>
              {name}
            </a>
          ))}
        </div>
      </nav>
      <section className="sec" id="regle">
        <div className="wrap duo">
          <div>
            <h2>{t('chapter.rule')}</h2>
            <p className="lead gap">
              <Rich>{page.rule.when}</Rich>
            </p>
            <div className={page.rule.tex.length > 1 ? 'eqn eqns' : 'eqn'}>
              {page.rule.tex.map((line) => (
                <p key={line}>
                  <Tex>{line}</Tex>
                </p>
              ))}
            </div>
            <p>
              <Rich>{page.rule.why}</Rich>
            </p>
          </div>
          <Figure of={page.rule.figure} big />
        </div>
      </section>
      <section className="sec lilac" id="rediger">
        <div className="wrap">
          <h2>{t('write.title')}</h2>
          <WriteIt of={page.test} />
        </div>
      </section>
      <section className="sec" id="trier">
        <div className="wrap">
          <h2>
            <Rich>{page.sortTitle}</Rich>
          </h2>
          <WhichOne page={page} />
        </div>
      </section>
      <section className="sec paper" id="exercices">
        <div className="wrap narrow">
          <h2 className="far">{t('chapter.exercises')}</h2>
          <ol className="exs">
            {page.exercises.map((e, i) => (
              <Exercise key={e.text} exercise={e} number={i + 1} bad={page.bad} badPick={page.badPick} />
            ))}
          </ol>
          <p>
            <Link to={exercisesPath(page.code)}>
              <Rich>{page.more}</Rich>
            </Link>
          </p>
        </div>
      </section>
      <TestOf of={page.test} />
    </FreePage>
  );
}
