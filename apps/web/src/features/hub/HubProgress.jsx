/**
 * « MA PROGRESSION » AS A GAME SCREEN (the hub's screen 10; owner, 2026-12-09, the accepted mockup) — where am I, what
 * do I work on now, where am I in the programme: four counters, « À travailler maintenant », then the programme as
 * tabs (the themes), a column (the chapters of a theme) and a list (the lessons of a chapter). A lesson's savoir-faire
 * open in a window over the list.
 *
 * Nothing is computed here: the tree, its counts and « work now » are those of the plain page
 * (`features/progression`), read once by `useProgressionData`. The real catalogue is bigger than the mockup's (a
 * chapter holds up to eleven lessons, a lesson up to twelve savoir-faire): the list turns in PAGES and the savoir-faire
 * have their window, so nothing scrolls.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import MathLabel from '../../lessons/common/components/MathLabel';
import { applyProgressionView, DEFAULT_VIEW } from '../progression/progressionView';
import { pickNextStep, pickWorkNow } from '../progression/pickWorkNow';
import { formatLastActivity } from '../progression/formatLastActivity';
import HubStage, { Art, Scene } from './HubStage';
import { ico, pip } from './hubArt';
import { roomScene } from './hubArtPages';
import { unitIcon } from './hubData';
import './hubPages.css';

const s = (n) => (n > 1 ? 's' : '');
const STATE = { mastered: ['hb-m', 'Maîtrisé'], reinforce: ['hb-r', 'À consolider'], gap: ['hb-g', 'En difficulté'], unassessed: ['hb-u', 'Non évalué'] };
const CTA = { start: 'Commencer', continue: 'Continuer', review: 'Revoir', reviewGaps: 'Revoir' };
const FILTERS = [
  ['all', 'Toutes'],
  ['inProgress', 'En cours'],
  ['work', 'À travailler'],
  ['done', 'Terminées'],
];
const T = {
  title: 'Ma progression',
  back: '‹ Moi',
  grade: (name) => `Ton niveau : ${name}`,
  plain: 'Liste',
  done: (n) => `leçon${s(n)} terminée${s(n)}`,
  doing: (n) => `leçon${s(n)} en cours`,
  mastered: (n) => `savoir-faire maîtrisé${s(n)}`,
  unassessed: (n) => `${n} pas encore évalué${s(n)}`,
  xp: (n) => `point${s(n)} d’expérience`,
  xpNote: 'ton activité, pas ta maîtrise',
  work: 'À travailler maintenant',
  workLine: 'D’après tes vrais résultats : d’abord ce qui est en difficulté, puis ce qu’il faut consolider.',
  lessonOf: 'Leçon :',
  review: 'Revoir la leçon',
  more: (n) => (n > 1 ? `Et ${n} autres savoir-faire t’attendent.` : 'Et 1 autre savoir-faire t’attend.'),
  allGood: 'Rien à retravailler pour l’instant.',
  allGoodLine: 'Tous les savoir-faire évalués sont maîtrisés.',
  notYet: 'Aucun savoir-faire n’est encore évalué : termine le test de fin d’une leçon pour voir tes résultats ici.',
  goOn: 'Je continue la leçon :',
  begin: 'Je commence la leçon :',
  search: 'Cherche une leçon ou un savoir-faire',
  share: (n) => `${n} % du parcours`,
  preparing: 'en préparation',
  doneOf: (done, total) => `${done} sur ${total} terminée${s(done)}`,
  soonChapter: 'En préparation',
  soonLine: 'Zéro prépare encore ce chapitre.',
  none: 'Aucune leçon ne correspond',
  noneLine: 'Essaie un autre mot ou choisis « Toutes ».',
  noChapter: 'Aucun chapitre pour l’instant.',
  brevet: 'révision rapide du chapitre',
  legendNote: 'Chaque savoir-faire est évalué d’après tes vraies réponses aux tests de fin de leçon, pas d’après une moyenne.',
  last: 'Dernière activité :',
  noPoint: 'Aucun savoir-faire de cette leçon n’est encore évalué. Termine le test de fin de leçon pour voir tes résultats ici.',
  close: 'Fermer',
  page: (k, n) => `${k} sur ${n}`,
  prev: 'Leçons précédentes',
  next: 'Leçons suivantes',
  points: (n) => `${n} savoir-faire`,
};
const PER_PAGE = 8;
const PIP = { not_started: 'todo', in_progress: 'now', done: 'done' };

/**
 * @param {{ gradeLabel: string|null, activity: object, tree: object }} data  what `useProgressionData` read
 * @param {string} backTo   « Moi »
 * @param {string} plainTo  the plain page, with its sorts and its explanations (`?vue=classique`)
 */
export default function HubProgress({ gradeLabel, activity, tree, backTo, plainTo }) {
  const { t } = useTranslation('student');
  const scene = useMemo(() => roomScene(0), []);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [fieldId, setFieldId] = useState(null);
  const [unitId, setUnitId] = useState(null);
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState(null);

  const workNow = useMemo(() => pickWorkNow(tree, { limit: 2 }), [tree]);
  const nextStep = useMemo(() => pickNextStep(tree), [tree]);
  const allFields = useMemo(() => tree.grades.flatMap((grade) => grade.fields), [tree]);
  const shown = useMemo(() => applyProgressionView(tree, { ...DEFAULT_VIEW, filter, query }), [tree, filter, query]);
  const shownGroups = useMemo(
    () => new Map(shown.grades.flatMap((grade) => grade.fields.flatMap((field) => field.groups.map((group) => [group.id, group])))),
    [shown],
  );

  // the theme open at arrival: the one he last worked in, else the first that has lessons built
  const field =
    allFields.find((item) => item.id === fieldId) ??
    [...allFields].filter((item) => item.agg.lastVisitedAt > 0).sort((a, b) => b.agg.lastVisitedAt - a.agg.lastVisitedAt)[0] ??
    allFields.find((item) => item.agg.lessons > 0) ??
    allFields[0] ??
    null;
  const units = field?.groups ?? [];
  const unit =
    units.find((item) => item.id === unitId) ??
    [...units].filter((item) => item.agg.lastVisitedAt > 0).sort((a, b) => b.agg.lastVisitedAt - a.agg.lastVisitedAt)[0] ??
    units.find((item) => item.lessons.length > 0) ??
    units[0] ??
    null;
  const lessons = unit ? (shownGroups.get(unit.id)?.lessons ?? []) : [];
  const pages = Math.max(1, Math.ceil(lessons.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const rows = lessons.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE);
  const open = lessons.find((node) => node.id === openId) ?? null;
  const counts = tree.agg.counts;
  const searching = Boolean(query.trim()) || filter !== 'all';

  const pick = (setter) => (value) => {
    setter(value);
    setPage(0);
    setOpenId(null);
  };
  const pickField = (id) => {
    setFieldId(id);
    pick(setUnitId)(null);
  };

  return (
    <HubStage screen="progression" data-progression-page>
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-hub-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{T.title}</h1>
        <span className="hb-sp" />
        {gradeLabel && <span className="hb-chip">{T.grade(gradeLabel)}</span>}
        <Link className="hb-btn" to={plainTo} data-hub-list>
          {T.plain}
        </Link>
      </div>

      <div className="hb-stt hb-pop" style={{ left: 40, top: 84, '--d': 120 }}>
        <b>{activity.completedCount}</b>
        {T.done(activity.completedCount)}
      </div>
      <div className="hb-stt hb-pop" style={{ left: 232, top: 84, '--d': 180 }}>
        <b>{activity.inProgressCount}</b>
        {T.doing(activity.inProgressCount)}
      </div>
      <div className="hb-stt hb-pop" style={{ left: 40, top: 196, '--d': 240 }} data-hub-mastered>
        <b>{tree.agg.assessed > 0 ? `${counts.mastered} sur ${tree.agg.assessed}` : counts.mastered}</b>
        {T.mastered(counts.mastered)}
        {counts.unassessed > 0 && <small>{T.unassessed(counts.unassessed)}</small>}
      </div>
      <div className="hb-stt hb-pop" style={{ left: 232, top: 196, '--d': 300 }}>
        <b>{activity.totalXp}</b>
        {T.xp(activity.totalXp)}
        <small>{T.xpNote}</small>
      </div>

      <div className="hb-card hb-wn hb-pop" style={{ left: 40, top: 312, width: 372, height: 392, '--d': 380 }} data-hub-worknow>
        <h3>{T.work}</h3>
        {workNow.items.length > 0 ? (
          <>
            <p className="hb-mut" style={{ fontSize: 15 }}>
              {T.workLine}
            </p>
            <div className="hb-wklist">
              {workNow.items.map(({ point, lesson }) => (
                <div className="hb-wk" key={point.code}>
                  {/* the dot's colour is the state (the legend says which); the line under the title is the lesson's */}
                  <span
                    className={`hb-dot ${STATE[point.state][0]}`}
                    style={{ marginTop: 3 }}
                    role="img"
                    aria-label={STATE[point.state][1]}
                    title={STATE[point.state][1]}
                  />
                  <span>
                    <b>
                      <MathLabel>{point.title}</MathLabel>
                    </b>
                    <span className="hb-wkrow">
                      <small>
                        {T.lessonOf} <MathLabel>{lesson.lesson.title}</MathLabel>
                      </small>
                      <Link className="hb-sb" to={lesson.lesson.path}>
                        {T.review}
                      </Link>
                    </span>
                  </span>
                </div>
              ))}
            </div>
            {workNow.total > workNow.items.length && <p className="hb-more">{T.more(workNow.total - workNow.items.length)}</p>}
          </>
        ) : (
          <>
            <p style={{ marginTop: 8, fontWeight: 700 }}>{tree.agg.assessed > 0 ? T.allGood : T.notYet}</p>
            {tree.agg.assessed > 0 && <p className="hb-mut">{T.allGoodLine}</p>}
          </>
        )}
        {nextStep && (
          <Link className="hb-sb hb-y hb-next" to={nextStep.lesson.cta.path} data-hub-next>
            <span>
              {nextStep.lesson.activityState === 'in_progress' ? T.goOn : T.begin} <MathLabel>{nextStep.lesson.lesson.title}</MathLabel>
            </span>
          </Link>
        )}
      </div>

      <div className="hb-card hb-pop" style={{ left: 432, top: 84, width: 894, height: 620, '--d': 200, padding: '12px 14px' }} data-hub-programme>
        <div className="hb-prow">
          <input
            className="hb-fld"
            style={{ width: 300 }}
            placeholder={T.search}
            aria-label={T.search}
            value={query}
            onChange={(event) => pick(setQuery)(event.target.value)}
            autoComplete="off"
          />
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" className={`hb-fch${filter === id ? ' hb-on' : ''}`} aria-pressed={filter === id} onClick={() => pick(setFilter)(id)} data-hub-filter={id}>
              {label}
            </button>
          ))}
        </div>
        <div className="hb-tabs" role="tablist">
          {allFields.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === field?.id}
              className={`${item.id === field?.id ? 'hb-on' : ''}${item.agg.lessons === 0 ? ' hb-soon' : ''}`}
              title={item.title}
              onClick={() => pickField(item.id)}
              data-hub-field={item.id}
            >
              <span className="hb-cut">
                {item.number}. {item.title}
              </span>
              <small>{item.agg.lessons === 0 ? T.preparing : T.share(item.agg.avgProgress)}</small>
            </button>
          ))}
        </div>
        <div className="hb-pbody">
          <div className="hb-pch" style={{ '--uh': `${units.length > 4 ? Math.max(52, Math.floor(376 / units.length) - 7) : 76}px` }}>
            {units.length === 0 && (
              <p className="hb-mut" style={{ padding: 10 }}>
                {T.noChapter}
              </p>
            )}
            {units.slice(0, 7).map((item) => {
              const built = item.lessons.length;
              const hit = (shownGroups.get(item.id)?.lessons.length ?? 0) > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`${item.id === unit?.id ? 'hb-on' : ''}${built === 0 || (searching && !hit) ? ' hb-dim' : ''}`}
                  aria-pressed={item.id === unit?.id}
                  onClick={() => pick(setUnitId)(item.id)}
                  data-hub-unit={item.id}
                >
                  <Art html={ico(unitIcon({ id: item.id, chapterId: field.id }))} style={{ display: 'contents' }} />
                  <span>
                    <span className="hb-cut2">
                      <MathLabel>{item.title ?? field.title}</MathLabel>
                    </span>
                    <small>{built === 0 ? T.soonChapter : T.doneOf(item.agg.done, built)}</small>
                    {built > 0 && units.length <= 5 && (
                      <span className="hb-mbar">
                        <i style={{ width: `${item.agg.avgProgress}%` }} />
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            <div className="hb-leg">
              {Object.values(STATE).map(([cls, label]) => (
                <span key={cls}>
                  <i className={`hb-dot ${cls}`} />
                  {label}
                </span>
              ))}
            </div>
            {units.length <= 3 && (
              <p className="hb-mut" style={{ fontSize: 13, lineHeight: 1.25, marginTop: 6 }}>
                {T.legendNote}
              </p>
            )}
          </div>
          <div className="hb-pls" data-hub-lessons>
            {rows.map((node) => (
              <div className="hb-pl" key={node.id} data-hub-lesson={node.id}>
                <div className="hb-h">
                  <Art html={(node.isSynthesis ? pip.brevet() : pip[PIP[node.activityState]]()).replace('<svg', '<svg width="20" height="20"')} style={{ display: 'contents' }} />
                  <button type="button" className="hb-n" onClick={() => setOpenId(node.id)} aria-haspopup="dialog" title={T.points(node.points.length)}>
                    <MathLabel>{node.lesson.title}</MathLabel>
                    {node.isSynthesis && <span className="hb-mut"> {T.brevet}</span>}
                  </button>
                  {node.points.length <= 6 ? (
                    <span className="hb-dots" aria-hidden="true">
                      {node.points.map((point) => (
                        <span key={point.code} className={`hb-dot ${STATE[point.state][0]}`} />
                      ))}
                    </span>
                  ) : (
                    <span className="hb-mut" style={{ fontSize: 14 }}>
                      {node.assessed > 0 ? `${node.counts.mastered} sur ${node.points.length}` : T.points(node.points.length)}
                    </span>
                  )}
                  <span className="hb-pc">{node.progressPercent} %</span>
                  <Link className={`hb-sb${node.cta.kind === 'continue' ? ' hb-y' : ''}`} to={node.cta.path} data-progression-cta={node.cta.kind}>
                    {CTA[node.cta.kind]}
                  </Link>
                </div>
              </div>
            ))}
            {rows.length === 0 && unit && (
              <p className="hb-nbe">
                {unit.lessons.length === 0 ? (
                  <>
                    <b>
                      <MathLabel>{unit.title ?? T.soonChapter}</MathLabel>
                    </b>
                    {T.soonLine}
                  </>
                ) : (
                  <>
                    <b>{T.none}</b>
                    {T.noneLine}
                  </>
                )}
              </p>
            )}
            {pages > 1 && (
              <div className="hb-pager">
                <button type="button" className="hb-sb" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label={T.prev}>
                  ‹
                </button>
                <span>{T.page(at + 1, pages)}</span>
                <button type="button" className="hb-sb" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label={T.next}>
                  ›
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div className="hb-veil hb-on" onClick={() => setOpenId(null)} data-hub-points>
          <div className="hb-pane hb-points" role="dialog" aria-modal="true" aria-label={open.lesson.title} onClick={(event) => event.stopPropagation()}>
            <h3>
              <MathLabel>{open.lesson.title}</MathLabel>
            </h3>
            {open.lastVisitedAt > 0 && (
              <small>
                {T.last} {formatLastActivity(open.lastVisitedAt, t)}
              </small>
            )}
            {open.assessed === 0 && <p className="hb-mut">{T.noPoint}</p>}
            <ul className={open.points.length > 6 ? 'hb-two' : ''}>
              {open.points.map((point) => (
                <li key={point.code}>
                  <span className={`hb-dot ${STATE[point.state][0]}`} />
                  <span>
                    <MathLabel>{point.title}</MathLabel>
                  </span>
                  <em>{STATE[point.state][1]}</em>
                </li>
              ))}
            </ul>
            <div className="hb-row">
              <Link className={`hb-sb${open.cta.kind === 'continue' ? ' hb-y' : ''}`} to={open.cta.path}>
                {CTA[open.cta.kind]}
              </Link>
              <button type="button" className="hb-sb hb-ghost" onClick={() => setOpenId(null)}>
                {T.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </HubStage>
  );
}
