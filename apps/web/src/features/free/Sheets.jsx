import { useTranslation } from 'react-i18next';
import { paperOf } from './content/papers';
import { seriesOf } from './content/automatismes';
import { WRITING } from './content/shape';
import { TESTS } from './content/tests';
import { FORMULAS } from './content/formulas';
import Rich from './Rich';
import Figure from './Figure';
import { testName } from './chapters';
import { paperLinks } from './links';
import { num, points, spaced } from './words';

/**
 * THE SHEETS OF PAPER: read in the page, and printed as PDF by scripts/free-content/make-pdf.mjs. One source for the two.
 */
export function Sheet({ title, children, className = '' }) {
  return (
    <div className={`sheet ${className}`}>
      <div className="sh">
        <b>Smarter Academy</b>
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

const Points = ({ of }) => <em>({points(of)})</em>;

function Questions({ list, className = '' }) {
  return (
    <ol className={`pq ${className}`}>
      {list.map((q) => (
        <li key={q.text}>
          <p>
            <Rich>{q.text}</Rich> {q.points && <Points of={q.points} />}
          </p>
          {q.figure && <Figure of={q.figure} />}
        </li>
      ))}
    </ol>
  );
}

/** A framed document of an exercise: its title, then its lines. */
const Document = ({ of: { box, lines } }) => (
  <div className="docbox">
    <p>{spaced(box)}</p>
    {lines.map((l) => (
      <p key={l}>
        <Rich>{l}</Rich>
      </p>
    ))}
  </div>
);

/** Labels like « 3. b. » need more room than « 3. ». */
const wideLabels = (exercise) => exercise.questions.some((q) => q.n.length > 2);

/** One exercise of part 2, as the paper gives it. The ministry's exercises have no title (`untitled`). */
export function ExerciseText({ exercise, number }) {
  const { t } = useTranslation('free');
  return (
    <section className="exo">
      <h3>
        <span>{t('exercise', { n: number })}</span> {!exercise.untitled && spaced(exercise.title)}{' '}
        <em>{points(exercise.points)}</em>
      </h3>
      <div className={exercise.figure ? 'withfig' : undefined}>
        <div>
          {exercise.intro.map((p) =>
            p.box ? (
              <Document key={p.box} of={p} />
            ) : (
              <p key={p}>
                <Rich>{p}</Rich>
              </p>
            ),
          )}
          {exercise.values && (
            <ul className="vals">
              {exercise.values.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ul>
          )}
        </div>
        {exercise.figure && <Figure of={exercise.figure} big />}
      </div>
      <ol className={wideLabels(exercise) ? 'eq wide' : 'eq'}>
        {exercise.questions.map((q) => (
          <li key={q.n}>
            {q.lead && (
              <div className="between">
                {q.lead.map((p) => (
                  <p key={p}>
                    <Rich>{p}</Rich>
                  </p>
                ))}
                {q.figure && <Figure of={q.figure} big />}
              </div>
            )}
            <b>{q.n}</b>
            <p>
              <Rich>{q.text}</Rich>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** What the paper says before a part, in its frame: the ministry's own words on its papers. `part`: 1 or 2. */
export function ExamRules({ part, official }) {
  const { t } = useTranslation('free');
  return (
    <div className="rules">
      {t(`paper.${official ? 'official' : 'rules'}${part}`, { returnObjects: true }).map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

/** The first page of a mock exam, built like the ministry's; it says who wrote the paper, and that it is not official. */
export function PaperCover({ number }) {
  const { t } = useTranslation('free');
  return (
    <div className="sheet exam cover">
      <p className="c1">{t('paper.name')}</p>
      <p className="c2">{t('paper.sub', { number })}</p>
      <p className="c3">{t('paper.about')}</p>
      <div className="frame">
        <p className="c4">{t('paper.subject')}</p>
        <p className="c5">{t('paper.series')}</p>
        <p className="c6">
          <span>{t('paper.time')}</span>
          <span>{t('paper.weight')}</span>
        </p>
      </div>
      <p className="who">
        <span>{t('paper.pupil')}</span>
        <span>{t('paper.class')}</span>
      </p>
      <p className="c7">{t('paper.by')}</p>
    </div>
  );
}

/** `kind`: the name of the paper's copy (content/papers.js). */
export function PaperOne({ kind }) {
  const { t } = useTranslation('free');
  const { official, questions } = paperOf(kind);
  return (
    <div className="sheet exam">
      <h2>{t('paper.part1')}</h2>
      <ExamRules part={1} official={official} />
      <ol className="qn">
        {questions.map((q, i) => (
          <li key={q.text} className={q.wide ? 'below' : undefined}>
            <div>
              <h3>
                {t('paper.question', { n: i + 1 })} {!official && <Points of={q.points} />}
              </h3>
              <p>
                <Rich>{q.text}</Rich>
              </p>
            </div>
            {q.figure && <Figure of={q.figure} />}
          </li>
        ))}
      </ol>
      <p className="back">{t('paper.back')}</p>
    </div>
  );
}

export function PaperTwo({ kind }) {
  const { t } = useTranslation('free');
  const { official, exercises } = paperOf(kind);
  return (
    <div className="sheet exam">
      <h2>{t('paper.part2')}</h2>
      <ExamRules part={2} official={official} />
      {exercises.map((e, i) => (
        <ExerciseText key={e.title} exercise={e} number={i + 1} />
      ))}
    </div>
  );
}

/** The sheet given with the copy, when an exercise asks to draw on its graph. */
export function PaperAnnex({ kind }) {
  const { t } = useTranslation('free');
  return paperOf(kind).exercises.map(
    (e, i) =>
      e.annex && (
        <div key={e.title} className="sheet exam annex">
          <h2>{t('paper.annex')}</h2>
          <p className="who">
            <span>{t('paper.pupil')}</span>
            <span>{t('paper.class')}</span>
          </p>
          <p>{t('paper.annexOf', { n: i + 1, title: e.title })}</p>
          <Figure of={e.figure} big />
        </div>
      ),
  );
}

const Marked = ({ lines }) =>
  lines.map(([text, worth]) => (
    <li key={text}>
      <span>
        <Rich>{text}</Rich>
      </span>
      <em>{num(worth)}</em>
    </li>
  ));

/** The correction of a paper, question by question. On the ministry's papers the points of a line are our own split. */
export function PaperFix({ kind }) {
  const { t } = useTranslation('free');
  const { official, number, questions, exercises } = paperOf(kind);
  return (
    <Sheet title={t('sheets.fixOf', { name: t(paperLinks(kind).name, { number }) })} className="long exam worked">
      {official && <p className="rule1">{t('sheets.referenceRule')}</p>}
      <h2>{t('paper.part1')}</h2>
      <ol className="qn">
        {questions.map((q, i) => (
          <li key={q.text}>
            <div>
              <h3>
                {t('paper.question', { n: i + 1 })} <Points of={q.points} />
              </h3>
              <p className="asked">
                <Rich>{q.text}</Rich>
              </p>
              <p>
                <Rich>{q.solution}</Rich>
              </p>
            </div>
          </li>
        ))}
      </ol>
      <h2>{t('paper.part2')}</h2>
      {exercises.map((e, i) => (
        <section key={e.title} className="exo">
          <h3>
            <span>{t('exercise', { n: i + 1 })}</span> {spaced(e.title)} <em>{points(e.points)}</em>
          </h3>
          <p className="domain">{t('sheets.domain', { domain: e.domain })}</p>
          {e.solved && <Figure of={e.solved} />}
          {e.questions.map((q) => (
            <Corrected key={q.n} question={q} asked wide={wideLabels(e)} />
          ))}
        </section>
      ))}
      <Writing />
    </Sheet>
  );
}

/** One question of part 2, line by line: its points, and the skill the paper names. `asked`: the question is said again. */
function Corrected({ question: { n, text, lines, skills, trap }, asked, wide }) {
  const { t } = useTranslation('free');
  return (
    <div className={wide ? 'cl wide' : 'cl'}>
      <b>{n}</b>
      <ul>
        {asked && (
          <li className="asked">
            <span>
              <Rich>{text}</Rich>
            </span>
          </li>
        )}
        <Marked lines={lines} />
        {trap && (
          <li className="trap">
            <span>
              <b>{t('sheets.trap')}</b> <Rich>{trap}</Rich>
            </span>
          </li>
        )}
        {skills && <li className="skills">{t('sheets.skills', { skills })}</li>}
      </ul>
    </div>
  );
}

function Writing() {
  const { t } = useTranslation('free');
  return (
    <section className="exo">
      <h3>
        <span>{t('writing')}</span> <em>{points(2)}</em>
      </h3>
      <ul className="plain">
        <Marked lines={WRITING} />
      </ul>
    </section>
  );
}

export function SeriesSheet({ number }) {
  const { t } = useTranslation('free');
  return (
    <Sheet title={t('sheets.series', { number })} className="airy">
      <h2>{t('sheets.seriesTitle')}</h2>
      <p className="rule1">{t('sheets.seriesRule')}</p>
      <Questions list={seriesOf(number)} className="lines" />
    </Sheet>
  );
}

export function SeriesFix({ number }) {
  const { t } = useTranslation('free');
  return (
    <Sheet title={t('sheets.seriesFix', { number })}>
      <h2>{t('fix')}</h2>
      <Questions list={seriesOf(number).map((q) => ({ text: q.solution }))} />
    </Sheet>
  );
}

/** `of`: a key of content/tests.js. */
export function TestSheet({ of }) {
  const { t } = useTranslation('free');
  const { auto, exercises } = TESTS[of];
  return (
    <Sheet title={t('sheets.test', { chapter: testName(of) })} className="tight">
      <h2>{t('sheets.testTitle')}</h2>
      <p className="rule1">{t('sheets.testPart1')}</p>
      <Questions list={auto.map((q) => ({ ...q, points: undefined }))} />
      <p className="rule1">{t('sheets.testPart2')}</p>
      {exercises.map((e, i) => (
        <ExerciseText key={e.title} exercise={e} number={i + 1} />
      ))}
    </Sheet>
  );
}

/** `of`: a key of content/tests.js. */
export function TestFix({ of }) {
  const { t } = useTranslation('free');
  const { auto, exercises } = TESTS[of];
  return (
    <Sheet title={t('sheets.testFix', { chapter: testName(of) })} className="long tight">
      <h2>{t('sheets.part1Short')}</h2>
      <Questions list={auto.map((q) => ({ text: q.solution, points: q.points }))} />
      <h2>{t('sheets.part2Short')}</h2>
      {exercises.map((e, i) => (
        <section key={e.title} className="exo">
          <h3>
            <span>{t('exercise', { n: i + 1 })}</span> {spaced(e.title)} <em>{points(e.points)}</em>
          </h3>
          {e.questions.map((q) => (
            <Corrected key={q.n} question={q} />
          ))}
        </section>
      ))}
      <Writing />
    </Sheet>
  );
}

/** `hidden`: the formulas are covered; `seen`: those already turned over; `onSee(key)`. */
export function FormulaSheet({ hidden = false, seen, onSee }) {
  const { t } = useTranslation('free');
  return (
    <Sheet title={t('sheets.formulas')} className={hidden ? 'hid' : ''}>
      <div className="fgrid">
        {FORMULAS.map(({ title, list }) => (
          <section key={title}>
            <h3>{title}</h3>
            <dl>
              {list.map(([name, formula]) => {
                const covered = hidden && !seen.has(name);
                return (
                  <div key={name}>
                    <dt>
                      <Rich>{name}</Rich>
                    </dt>
                    <dd>
                      {covered ? (
                        <button type="button" aria-label={t('formulas.turn')} onClick={() => onSee(name)}>
                          <span aria-hidden="true">
                            <Rich>{formula}</Rich>
                          </span>
                        </button>
                      ) : (
                        <Rich>{formula}</Rich>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>
    </Sheet>
  );
}
