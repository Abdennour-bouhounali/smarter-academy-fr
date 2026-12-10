/**
 * THE ISLANDS OF THE CLASSES (the hub's screen « 2 bis »; owner, 2026-12-09) — the whole collège on one sea: an island per
 * class, Zéro's boat moored at the student's own. An island opens the map of its class (`HubMap`). The plain explorer
 * stays behind « Liste ».
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import HubStage, { Art, Scene } from './HubStage';
import { isleSvg, islesScene, seaBands, zeroBoat } from './hubArt';
import { isleBerth } from './hubData';

const T = {
  title: (first, last) => `Tout le programme, de la ${first} à la ${last}`,
  sub: 'Ton niveau est ton point de départ, et rien ne t’empêche de regarder plus loin.',
  back: (grade) => `‹ Mon île de ${grade}`,
  mine: 'Ton île',
  list: 'Liste',
  explore: 'À explorer',
  soon: 'Bientôt',
  done: (n) => `${n} leçon${n > 1 ? 's' : ''} finie${n > 1 ? 's' : ''}`,
};

/**
 * @param {{ id: string, name: string, lessonCount: number }[]} grades  the classes, in the order of the school years
 * @param {string|null} myGradeId   the student's own class (none for whoever has no class)
 * @param {(gradeId: string) => string} mapTo  the address of a class's map
 * @param {Record<string, number>} doneByGrade  lessons finished in each class
 */
export default function HubIsles({ grades, myGradeId, mapTo, myMapTo, listTo, doneByGrade = {} }) {
  const berths = grades.map((grade, k) => isleBerth(k, grade.id === myGradeId));
  const scene = useMemo(
    () => seaBands('hb-g-sea2') + islesScene(grades.map((_, k) => [isleBerth(k).x, isleBerth(k).y])),
    [grades],
  );
  const mine = grades.findIndex((grade) => grade.id === myGradeId);
  const boat = useMemo(() => zeroBoat(), []);

  return (
    <HubStage screen="iles">
      <Scene html={scene} />
      <div className="hb-hud">
        {mine !== -1 && (
          <Link className="hb-btn" to={myMapTo} data-hub-my-map>
            {T.back(myGradeId)}
          </Link>
        )}
        <span className="hb-sp" />
        <Link className="hb-btn" to={listTo} data-hub-list>
          {T.list}
        </Link>
      </div>
      <h1 className="hb-toon hb-pop" style={{ '--d': 80 }}>
        {T.title(grades[0]?.id ?? '', grades[grades.length - 1]?.id ?? '')}
      </h1>
      <p className="hb-isub hb-pop" style={{ '--d': 200 }}>
        {T.sub}
      </p>
      <div data-tour="catalogue.grades">
        {grades.map((grade, k) => {
          const berth = berths[k];
          const own = grade.id === myGradeId;
          const done = doneByGrade[grade.id] ?? 0;
          return (
            <Link
              key={grade.id}
              to={own ? myMapTo : mapTo(grade.id)}
              className="hb-isle hb-pop"
              style={{ left: berth.x, top: berth.y, '--s': berth.s, '--b': berth.b, '--d': 250 + k * 130 }}
              data-hub-isle={grade.id}
              {...(own ? { 'data-tour': 'catalogue.mygrade' } : {})}
            >
              <Art className="hb-float" html={isleSvg(k)} />
              {own && <span className="hb-flag">{T.mine}</span>}
              <span className="hb-iplate">
                <b>{grade.name}</b>
                <em>{done > 0 ? T.done(done) : grade.lessonCount > 0 ? T.explore : T.soon}</em>
              </span>
            </Link>
          );
        })}
      </div>
      {mine !== -1 && (
        <Art
          as="div"
          className="hb-z-boat"
          style={{ left: berths[mine].x - 242, top: berths[mine].y - 77 }}
          aria-hidden="true"
          html={boat}
        />
      )}
    </HubStage>
  );
}
