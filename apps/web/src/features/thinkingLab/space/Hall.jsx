/**
 * THE HALL of « Le labo des énigmes » (`/espace/enigmes`) — one scene, three places to enter: the lighthouse, whose five
 * floors are the steps of SMART and whose lamp is the eye (the lessons of method), the islands in front of it (the
 * archipelago), the column of posters on the quay (the programme's challenges), each with what is behind him. At the
 * head, how a challenge is played and the cards he has won, each in a sheet.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../../sound/service';
import { Pager, Sheet } from '../../hub/PortKit';
import { Draw, Scene } from '../../hub/PortStage';
import { boat } from '../../hub/portArt';
import { useHat } from '../../hub/useHat';
import { SpaceFrame } from './SpaceFrame';
import { farIsles, hallScene, methodTower, posterColumn } from './spaceArt';
import { doorsOf, hallCounts, pageOf } from './spaceModel';

const CARDS_PER_PAGE = 4;

export default function Hall({ home, cardsPage = 0 }) {
  const { t } = useTranslation('thinkingSpace');
  const [hat] = useHat();
  const [sheet, setSheet] = useState(null);
  const [page, setPage] = useState(cardsPage);
  const counts = hallCounts(home);
  const cards = home?.cards ?? [];
  const shown = pageOf(cards, page, CARDS_PER_PAGE);
  const open = (id) => () => {
    fx('open');
    setSheet(id);
  };
  const close = () => {
    fx('close');
    setSheet(null);
  };

  const line = {
    methode: t('hall.countLessons', { count: counts.lessons.done, total: counts.lessons.total }),
    echelle: t('hall.countStones', { count: counts.stones.done, total: counts.stones.total }),
    programme: t('hall.countProblems', { count: counts.problems.done, total: counts.problems.total }),
  };
  const name = (id) => t(`hall.places.${id}.name`);
  const art = {
    methode: () =>
      methodTower({
        steps: doorsOf(home?.lessons).map((door) => ({ key: door.key, name: t(`phases.${door.key}`), done: door.state === 'done' })),
        name: name('methode'),
        line: line.methode,
      }),
    echelle: () => farIsles({ ...counts.stones, name: name('echelle'), line: line.echelle }),
    programme: () => posterColumn({ name: name('programme'), line: line.programme }),
  };

  return (
    <SpaceFrame
      screen="enigmes"
      title={t('brand')}
      sub={t('hall.lead')}
      data-tl-hall
      right={
        <>
          <button type="button" className="pt-knob" onClick={open('how')} data-tl-how>
            {t('hall.how')}
          </button>
          <button type="button" className="pt-knob" onClick={open('cards')} data-tl-cards={cards.length}>
            {t('hall.cards', { count: cards.length })}
          </button>
        </>
      }
    >
      <Scene>
        <Draw html={hallScene()} aria-hidden="true" />
        {['methode', 'echelle', 'programme'].map((id) => (
          <Link
            key={id}
            to={`/espace/enigmes/${id}`}
            className={`pt-hot pt-place-${id}`}
            aria-label={`${name(id)}. ${t(`hall.places.${id}.line`)} ${line[id]}.`}
            onClick={() => fx('open')}
            data-tl-place={id}
          >
            <Draw html={art[id]()} aria-hidden="true" />
          </Link>
        ))}
        <g transform="translate(424 566) scale(.62)" aria-hidden="true">
          <Draw className="pt-bob" html={boat(hat)} />
        </g>
      </Scene>

      <Sheet open={sheet === 'how'} onClose={close} title={t('hall.how')} data-tl-how-sheet>
        <p>{t('hall.howLead')}</p>
        <ol className="pt-steps">
          {[1, 2, 3].map((n) => (
            <li key={n}>
              <i className={`pt-h${[4, 1, 5][n - 1]}`}>{n}</i>
              {t(`hall.step${n}`)}
            </li>
          ))}
        </ol>
        <p className="pt-mut">{t('hall.howMore')}</p>
      </Sheet>
      <Sheet open={sheet === 'cards'} onClose={close} title={t('hall.cardsTitle')} data-tl-cards-window>
        {cards.length === 0 ? (
          <p>{t('hall.cardsNone')}</p>
        ) : (
          <ul className="pt-mcards">
            {shown.items.map((card, k) => (
              <li key={card.from} className={`pt-h${[4, 1, 5, 2][k]}`} data-tl-card={card.from}>
                <b>{card.title}</b>
                <p className="pt-cut3" title={card.text}>
                  {card.text}
                </p>
              </li>
            ))}
          </ul>
        )}
        <Pager at={shown.page} pages={shown.pages} setPage={setPage} />
      </Sheet>
    </SpaceFrame>
  );
}
