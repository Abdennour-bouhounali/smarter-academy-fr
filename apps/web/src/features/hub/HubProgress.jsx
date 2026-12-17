/**
 * « MA PROGRESSION » IS HIS GARDEN (founder, 2026-12-17: « redesign all the remaining pages ») — the year in one look: a
 * planted bed per chapter, a plant per lesson at its true state, the edge of a bed in the colour of its theme. A bed
 * opens the sheet of its chapter (its lessons, then the savoir-faire of one lesson). Beside the beds, Zéro's sign says
 * the ONE thing to do now; the others are in its own sheet. The search, the filters and the themes dim what they leave
 * out: no bed ever moves.
 *
 * Nothing is computed here: the tree, its counts and « work now » are those of the plain page (`features/progression`),
 * read once by `useProgressionData`. Without a class he sees every class: the beds turn in pages.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MathLabel from '../../lessons/common/components/MathLabel';
import { fx } from '../../sound/service';
import { mathToPlain } from '../../utils/mathPlain';
import { applyProgressionView, DEFAULT_VIEW } from '../progression/progressionView';
import { pickNextStep, pickWorkNow } from '../progression/pickWorkNow';
import { formatLastActivity } from '../progression/formatLastActivity';
import { GARDEN_MAX, MARK, SIGN, bed, bedsLayout, drop, gardener, lawn, potted } from './gardenArt';
import { Pager, PortHead, Sheet, usePages } from './PortKit';
import PortStage, { Draw, Icon, Scene } from './PortStage';
import { useHat } from './useHat';
import './portProgress.css';

const s = (n) => (n > 1 ? 's' : '');
const STATE = { mastered: 'Maîtrisé', reinforce: 'À consolider', gap: 'En difficulté', unassessed: 'Non évalué' };
const CTA = { start: 'Commencer', continue: 'Continuer', review: 'Revoir', reviewGaps: 'Revoir' };
const KIND = { not_started: 'todo', in_progress: 'now', done: 'done' };
const FILTERS = [
  ['all', 'Toutes', null],
  ['inProgress', 'En cours', potted('now')],
  ['work', 'À travailler', drop(26, 28, 1.9)],
  ['done', 'Terminées', potted('done')],
];
const TINT = ['var(--c2)', 'var(--c4)', 'var(--c3)', 'var(--c5)', 'var(--c6)'];
// the official names of two themes are too long for the line of the themes (their whole name is the key's title)
const SHORT = { organisation_gestion_donnees_fonctions: 'Données et fonctions', algorithmique_programmation: 'Programmation' };
const T = {
  title: 'Ma progression',
  back: 'Moi',
  counts: (done, doing) => `${done} leçon${s(done)} terminée${s(done)}, ${doing} en cours`,
  mastered: (n, of) => `${n} savoir-faire maîtrisé${s(n)}${of > 0 ? ` sur ${of} évalué${s(of)}` : ''}`,
  unassessed: (n) => `${n} pas encore évalué${s(n)}`,
  xp: (n) => `${n} point${s(n)} d’expérience`,
  xpNote: 'ton activité, pas ta maîtrise',
  work: 'À travailler maintenant',
  workLine: 'D’après tes vrais résultats : d’abord ce qui est en difficulté, puis ce qu’il faut consolider.',
  lessonOf: 'Leçon :',
  review: 'Revoir la leçon',
  asked: { gap: (n) => `${n} savoir-faire en difficulté`, reinforce: (n) => `${n} savoir-faire à consolider` },
  more: (n) => (n > 1 ? `Voir les ${n} savoir-faire` : 'Voir le savoir-faire'),
  results: 'Tes résultats',
  allGood: 'Rien à retravailler pour l’instant.',
  allGoodLine: 'Tous les savoir-faire évalués sont maîtrisés.',
  notYet: 'Aucun savoir-faire n’est encore évalué : termine le test de fin d’une leçon pour voir tes résultats ici.',
  goOn: 'Je continue la leçon :',
  begin: 'Je commence la leçon :',
  search: 'Cherche une leçon ou un savoir-faire',
  find: 'Cherche une leçon',
  themes: 'Les thèmes',
  doneOf: (done, total) => `${done} sur ${total} terminée${s(done)}`,
  chapter: (n) => `Chapitre ${n}`,
  toWork: (n) => `${n} à travailler`,
  soonChapter: 'En préparation',
  soonLine: 'Zéro prépare encore ce chapitre.',
  none: 'Aucune leçon ne correspond',
  noneLine: 'Essaie un autre mot ou choisis « Toutes ».',
  legendNote: 'Chaque savoir-faire est évalué d’après tes vraies réponses aux tests de fin de leçon, pas d’après une moyenne.',
  last: 'Dernière activité :',
  noPoint: 'Aucun savoir-faire de cette leçon n’est encore évalué. Termine le test de fin de leçon pour voir tes résultats ici.',
  points: (n) => `${n} savoir-faire`,
};
const LESSONS = 6;
const POINTS = 4;
const WORKS = 3;

const Mark = ({ state, named = false }) => (
  <svg className="pt-mark" viewBox="0 0 24 24" {...(named ? { role: 'img', 'aria-label': STATE[state] } : { 'aria-hidden': true })} dangerouslySetInnerHTML={{ __html: MARK[state] }} />
);
const Pot = ({ kind }) => <svg className="pt-pot" viewBox="0 0 52 52" aria-hidden="true" dangerouslySetInnerHTML={{ __html: potted(kind) }} />;
const ctaKey = (kind) => `pt-key${kind === 'continue' ? ' pt-main' : ''}`;

/** A lesson's savoir-faire, with their states in words. */
function Points({ node, back, onBack }) {
  const { t } = useTranslation('student');
  const { shown, ...pager } = usePages(node.points, POINTS);
  const way = useRef(null);
  // the key he pressed has left the sheet with the list
  useEffect(() => way.current?.focus({ preventScroll: true }), []);
  return (
    <>
      <p className="pt-mut pt-way">
        <button ref={way} type="button" className="pt-link" onClick={onBack}>
          {back}
        </button>
        {node.lastVisitedAt > 0 && (
          <span>
            {T.last} {formatLastActivity(node.lastVisitedAt, t)}
          </span>
        )}
      </p>
      {node.assessed === 0 && <p className="pt-note">{T.noPoint}</p>}
      <ul className="pt-rows pt-points" data-hub-points>
        {shown.map((point) => (
          <li key={point.code}>
            <Mark state={point.state} />
            <div>
              <b>
                <MathLabel>{point.title}</MathLabel>
              </b>
              <small>{STATE[point.state]}</small>
            </div>
          </li>
        ))}
      </ul>
      <div className="pt-foot">
        <Link className={ctaKey(node.cta.kind)} to={node.cta.path} onClick={() => fx('open')}>
          {CTA[node.cta.kind]}
        </Link>
        <Pager {...pager} />
      </div>
    </>
  );
}

/** A chapter's lessons: the plant, the name (it opens the savoir-faire), how far he is, the door. */
function Lessons({ lessons, onOpen }) {
  const { shown, ...pager } = usePages(lessons, LESSONS);
  return (
    <>
      <ul className="pt-rows" data-hub-lessons>
        {shown.map((node) => (
          <li key={node.id} data-hub-lesson={node.id}>
            <Pot kind={KIND[node.activityState]} />
            <div>
              <button type="button" className="pt-name" onClick={() => onOpen(node.id)} title={T.points(node.points.length)}>
                <MathLabel>{node.lesson.title}</MathLabel>
              </button>
              <span className="pt-meta">
                {node.progressPercent} %
                {node.points.length <= 6 ? (
                  <span className="pt-marks">
                    {node.points.map((point) => (
                      <Mark key={point.code} state={point.state} named />
                    ))}
                  </span>
                ) : (
                  <span>{node.assessed > 0 ? `${node.counts.mastered} sur ${node.points.length}` : T.points(node.points.length)}</span>
                )}
              </span>
            </div>
            <Link className={ctaKey(node.cta.kind)} to={node.cta.path} onClick={() => fx('open')} data-progression-cta={node.cta.kind}>
              {CTA[node.cta.kind]}
            </Link>
          </li>
        ))}
      </ul>
      <div className="pt-foot">
        <ul className="pt-states">
          {Object.keys(STATE).map((state) => (
            <li key={state}>
              <Mark state={state} />
              {STATE[state]}
            </li>
          ))}
        </ul>
        <Pager {...pager} />
      </div>
    </>
  );
}

/** What waits for him, worst first. */
function Works({ items }) {
  const { shown, ...pager } = usePages(items, WORKS);
  return (
    <>
      <ul className="pt-rows pt-points pt-works">
        {shown.map(({ point, lesson }) => (
          <li key={point.code}>
            <Mark state={point.state} named />
            <div>
              <b className="pt-cut3" title={mathToPlain(point.title)}>
                <MathLabel>{point.title}</MathLabel>
              </b>
              <small>
                {T.lessonOf} <MathLabel>{lesson.lesson.title}</MathLabel>
              </small>
            </div>
            <Link className="pt-key" to={lesson.lesson.path} aria-label={T.review} onClick={() => fx('open')}>
              {CTA.review}
            </Link>
          </li>
        ))}
      </ul>
      <Pager {...pager} />
    </>
  );
}

/**
 * @param {{ gradeLabel: string|null, activity: object, tree: object }} data  what `useProgressionData` read
 * @param {string} backTo   « Moi »
 */
export default function HubProgress({ gradeLabel, activity, tree, backTo }) {
  const [hat] = useHat();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [themeId, setThemeId] = useState(null);
  const [unitId, setUnitId] = useState(null);
  const [lessonId, setLessonId] = useState(null);
  const [sheet, setSheet] = useState(null);

  const work = useMemo(() => pickWorkNow(tree, { limit: Infinity }).items, [tree]);
  const nextStep = useMemo(() => pickNextStep(tree), [tree]);
  const shown = useMemo(() => applyProgressionView(tree, { ...DEFAULT_VIEW, filter, query }), [tree, filter, query]);
  const shownGroups = useMemo(
    () => new Map(shown.grades.flatMap((grade) => grade.fields.flatMap((field) => field.groups.map((group) => [group.id, group])))),
    [shown],
  );
  // the chapters in the order of the year, each with its theme
  const beds = useMemo(
    () =>
      tree.grades.flatMap((grade) =>
        grade.fields
          .flatMap((field, k) => field.groups.map((group) => ({ group, field, tint: TINT[k % TINT.length] })))
          .sort((a, b) => (a.group.number ?? 99) - (b.group.number ?? 99)),
      ),
    [tree],
  );
  const { shown: planted, ...pager } = usePages(beds, GARDEN_MAX);
  const spots = bedsLayout(planted.length);
  const themes = [...new Map(planted.map((item) => [item.field.id, item])).values()].sort((a, b) => a.field.order - b.field.order);
  const asking = Boolean(query.trim()) || filter !== 'all';
  const hitsOf = (group) => shownGroups.get(group.id)?.lessons ?? [];

  // the sheet of a chapter: at first the one he last worked in
  const current =
    beds.find((item) => item.group.id === unitId) ??
    [...beds].filter((item) => item.group.agg.lastVisitedAt > 0).sort((a, b) => b.group.agg.lastVisitedAt - a.group.agg.lastVisitedAt)[0] ??
    beds.find((item) => item.group.lessons.length > 0) ??
    beds[0] ??
    null;
  const unit = current?.group ?? null;
  const lessons = unit ? hitsOf(unit) : [];
  const open = lessons.find((node) => node.id === lessonId) ?? null;
  const nameOf = (item) => item.group.title ?? item.field.title;
  const counts = tree.agg.counts;

  const openBed = (id) => {
    fx('open');
    setUnitId(id);
    setLessonId(null);
    setSheet('unit');
  };
  const openWork = () => {
    fx('open');
    setSheet('work');
  };
  const close = () => {
    fx('close');
    setSheet(null);
  };
  const pick = (setter, value) => {
    fx('press');
    setter(value);
  };
  const now = work[0] ?? null;
  const goOn = nextStep && (nextStep.lesson.activityState === 'in_progress' ? T.goOn : T.begin);

  return (
    <PortStage screen="progression" data-progression-page>
      <Scene>
        <Draw html={lawn()} aria-hidden="true" />
        <Draw html={gardener(hat)} aria-hidden="true" />
        <g data-hub-programme>
          {planted.map((item, k) => {
            const { group, field, tint } = item;
            const hits = new Set(hitsOf(group).map((node) => node.id));
            const seeds = Array.from({ length: group.comingSoon }, () => null);
            const plants = [...group.lessons, ...seeds];
            const built = group.lessons.length;
            const full = built > 0 && group.agg.done === group.lessonCount;
            const thirst = group.lessons.filter((node) => node.hasWork).length;
            const off = (asking && hits.size === 0) || (themeId && themeId !== field.id);
            const said = [
              group.number ? T.chapter(group.number) : null,
              mathToPlain(nameOf(item)),
              built === 0 ? T.soonChapter : T.doneOf(group.agg.done, built),
              thirst > 0 ? T.toWork(thirst) : null,
            ];
            return (
              <g
                key={group.id}
                role="button"
                tabIndex={0}
                className={`pt-bed${off ? ' pt-dim' : ''}`}
                style={{ '--d': `${k * 0.03}s` }}
                aria-label={said.filter(Boolean).join(', ')}
                aria-haspopup="dialog"
                onClick={() => openBed(group.id)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  openBed(group.id);
                }}
                data-hub-unit={group.id}
              >
                <Draw
                  html={bed({
                    ...spots[k],
                    number: group.number,
                    title: mathToPlain(nameOf(item)),
                    look: full ? 'full' : group.agg.started > 0 ? 'now' : 'off',
                    kinds: plants.map((node) => (node ? KIND[node.activityState] : 'soon')),
                    thirsty: plants.map((node) => Boolean(node?.hasWork)),
                    faint: plants.map((node) => asking && hits.size > 0 && !hits.has(node?.id)),
                    tint,
                  })}
                  aria-hidden="true"
                />
              </g>
            );
          })}
        </g>
      </Scene>

      <PortHead
        back={{ to: backTo, label: T.back }}
        title={T.title}
        sub={
          <>
            {gradeLabel && `${gradeLabel} : `}
            {T.counts(activity.completedCount, activity.inProgressCount)}
            {', '}
            <span data-hub-mastered>{T.mastered(counts.mastered, tree.agg.assessed)}</span>
          </>
        }
      >
        <div className="pt-find">
          <Icon id="find" />
          <input type="search" placeholder={T.find} aria-label={T.search} value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
          {asking && shown.matched === 0 && (
            <output className="pt-card">
              <b>{T.none}</b>
              {T.noneLine}
            </output>
          )}
        </div>
        {FILTERS.map(([id, label, art]) => (
          <button key={id} type="button" className="pt-knob pt-filter" aria-pressed={filter === id} onClick={() => pick(setFilter, id)} data-hub-filter={id}>
            {art && <svg viewBox="0 0 52 52" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />}
            {label}
          </button>
        ))}
      </PortHead>

      <div className="pt-themes" role="group" aria-label={T.themes}>
        {themes.map(({ field, tint }) => (
          <button
            key={field.id}
            type="button"
            style={{ '--t': tint }}
            title={field.title}
            aria-pressed={themeId === field.id}
            onClick={() => pick(setThemeId, themeId === field.id ? null : field.id)}
            data-hub-field={field.id}
          >
            <i />
            <span>{SHORT[field.id] ?? field.title}</span>
          </button>
        ))}
      </div>
      {pager.pages > 1 && (
        <div className="pt-more">
          <Pager {...pager} />
        </div>
      )}

      <section className="pt-card pt-board" style={{ left: SIGN.x, width: SIGN.w }} data-hub-worknow>
        <h2>{T.work}</h2>
        {now ? (
          <>
            <p>
              <MathLabel>{now.lesson.lesson.title}</MathLabel>
            </p>
            {['gap', 'reinforce'].map(
              (state) =>
                now.lesson.counts[state] > 0 && (
                  <p key={state} className="pt-mut pt-say1">
                    <Mark state={state} />
                    {T.asked[state](now.lesson.counts[state])}
                  </p>
                ),
            )}
            <Link className="pt-go" to={now.lesson.lesson.path} onClick={() => fx('open')}>
              {T.review}
            </Link>
          </>
        ) : nextStep ? (
          <>
            <p className="pt-mut">{goOn}</p>
            <p>
              <MathLabel>{nextStep.lesson.lesson.title}</MathLabel>
            </p>
            <Link className="pt-go" to={nextStep.lesson.cta.path} onClick={() => fx('open')} data-hub-next>
              <Icon id="play" />
              {CTA[nextStep.lesson.cta.kind]}
            </Link>
          </>
        ) : (
          <p>{T.allGood}</p>
        )}
        <button type="button" className="pt-link" aria-haspopup="dialog" onClick={openWork} data-hub-open="work">
          {work.length > 0 ? T.more(work.length) : T.results}
        </button>
      </section>

      {unit && (
        <Sheet open={sheet === 'unit'} onClose={close} title={<MathLabel>{open ? open.lesson.title : nameOf(current)}</MathLabel>} data-hub-chapter={unit.id}>
          {open ? (
            <Points key={open.id} node={open} back={<MathLabel>{nameOf(current)}</MathLabel>} onBack={() => pick(setLessonId, null)} />
          ) : (
            <>
              <p className="pt-mut">{unit.lessons.length === 0 ? T.soonLine : T.doneOf(unit.agg.done, unit.lessons.length)}</p>
              {lessons.length > 0 && <Lessons key={unit.id} lessons={lessons} onOpen={(id) => pick(setLessonId, id)} />}
              {lessons.length === 0 && unit.lessons.length > 0 && (
                <p className="pt-note">
                  <b>{T.none}.</b> {T.noneLine}
                </p>
              )}
            </>
          )}
        </Sheet>
      )}
      <Sheet open={sheet === 'work'} onClose={close} title={T.work} data-hub-work>
        {work.length > 0 ? (
          <>
            <p className="pt-mut">{T.workLine}</p>
            <Works items={work} />
          </>
        ) : (
          <p className="pt-note">{tree.agg.assessed > 0 ? `${T.allGood} ${T.allGoodLine}` : T.notYet}</p>
        )}
        {work.length > 0 && nextStep && (
          <div className="pt-foot">
            <div>
              <span className="pt-mut">{goOn}</span>
              <b className="pt-name">
                <MathLabel>{nextStep.lesson.lesson.title}</MathLabel>
              </b>
            </div>
            <Link className="pt-key pt-main" to={nextStep.lesson.cta.path} onClick={() => fx('open')} data-hub-next>
              {CTA[nextStep.lesson.cta.kind]}
            </Link>
          </div>
        )}
        <p className="pt-mut pt-note">
          {T.legendNote}
          {counts.unassessed > 0 && ` ${T.unassessed(counts.unassessed)}.`} {T.xp(activity.totalXp)} : {T.xpNote}.
        </p>
      </Sheet>
    </PortStage>
  );
}
