/**
 * THE ISLANDS OF THE CLASSES (founder, 2026-12-17, in the look of « Mes leçons ») — the whole collège on one sea: an
 * island per class, each bigger than the one before, a tree for each part of its year he has done, the dotted way from
 * the first to the last, Zéro's boat moored at the student's own. An island opens the sea of its class (`HubMap`).
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { fx } from '../../sound/service';
import PortStage, { Draw, Scene } from './PortStage';
import { classIsle, moored, seaOfClasses } from './islesArt';
import { useHat } from './useHat';
import './portIsles.css';

const s = (n) => (n > 1 ? 's' : '');
const T = {
  title: (first, last) => `Tout le programme, de la ${first} à la ${last}`,
  sub: 'Ton niveau est ton point de départ, et rien ne t’empêche de regarder plus loin.',
  back: (grade) => `Les leçons de ${grade}`,
  mine: 'ta classe',
  explore: (n) => `${n} leçon${s(n)} à explorer`,
  soon: 'Bientôt',
  done: (n, of) => `${n} leçon${s(n)} finie${s(n)}${of >= n ? ` sur ${of}` : ''}`,
};

/**
 * @param {{ id: string, name: string, lessonCount: number }[]} grades  the classes, in the order of the school years
 * @param {string|null} myGradeId   the student's own class (none for whoever has no class)
 * @param {(gradeId: string) => string} mapTo  the address of a class's map
 * @param {Record<string, number>} doneByGrade  lessons finished in each class
 */
export default function HubIsles({ grades, myGradeId, mapTo, myMapTo, doneByGrade = {} }) {
  const [hat] = useHat();
  const sea = useMemo(() => seaOfClasses(grades.length), [grades.length]);
  const mine = grades.findIndex((grade) => grade.id === myGradeId);

  return (
    <PortStage screen="iles">
      <Scene>
        <Draw html={sea} aria-hidden="true" />
        <g data-tour="catalogue.grades">
          {grades.map((grade, k) => {
            const own = k === mine;
            const done = doneByGrade[grade.id] ?? 0;
            const line = done > 0 ? T.done(done, grade.lessonCount) : grade.lessonCount > 0 ? T.explore(grade.lessonCount) : T.soon;
            return (
              <Link
                key={grade.id}
                to={own ? myMapTo : mapTo(grade.id)}
                className={`pt-hot pt-class${own ? ' pt-at' : ''}`}
                aria-label={`${grade.name}${own ? `, ${T.mine}` : ''}, ${line}`}
                onClick={() => fx('open')}
                data-hub-isle={grade.id}
                {...(own ? { 'data-tour': 'catalogue.mygrade' } : {})}
              >
                <Draw
                  html={classIsle({
                    k,
                    short: grade.id,
                    name: grade.name,
                    line,
                    share: done / Math.max(done, grade.lessonCount, 1),
                    open: grade.lessonCount > 0,
                    mine: own,
                  })}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </g>
        {mine !== -1 && (
          <g className="pt-bob pt-ship" aria-hidden="true">
            <Draw html={moored(mine, hat)} />
          </g>
        )}
      </Scene>
      <header className="pt-head">
        {mine !== -1 && (
          <Link className="pt-link pt-back" to={myMapTo} onClick={() => fx('press')} data-hub-back data-hub-my-map>
            {T.back(myGradeId)}
          </Link>
        )}
        <h1>{T.title(grades[0]?.id ?? '', grades[grades.length - 1]?.id ?? '')}</h1>
        <p className="pt-sub">{T.sub}</p>
      </header>
    </PortStage>
  );
}
