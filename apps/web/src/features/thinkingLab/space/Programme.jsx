/**
 * « LES DÉFIS DU PROGRAMME » (`/espace/enigmes/programme`) — real problems of his chapters, posters on the wall of the
 * quay: a colour per chapter, its name over its posters, four a row and two rows a page; more turn pages. Each poster is a
 * link to its challenge and says its state in words. The last page keeps a place for « D'autres défis arrivent ».
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../../sound/service';
import { Pager } from '../../hub/PortKit';
import { Draw, Scene } from '../../hub/PortStage';
import { boat, harbour } from '../../hub/portArt';
import { useHat } from '../../hub/useHat';
import { SpaceFrame } from './SpaceFrame';
import { posterPrint, posterWall } from './spaceArt';
import { groupByUnit, isOpenable, programmePage } from './spaceModel';

const COL_X = 44;
const COL_STEP = 296;
const POSTER_W = 282;
const ROW_Y = [175, 381];
const HUE = [1, 4, 5, 2, 3, 6];
const KNOWN = ['paid', 'open', 'trying', 'postponed', 'solved', 'learned', 'locked'];
const status = (s) => (KNOWN.includes(s) ? s : 'open');

export default function Programme({ home, firstPage = 0 }) {
  const { t } = useTranslation('thinkingSpace');
  const [hat] = useHat();
  const [page, setPage] = useState(firstPage);
  const all = home?.programme ?? [];
  const shown = programmePage(all, page);
  // a chapter keeps its colour on every page; its class is said only when the wall holds several
  const units = groupByUnit(all).map((group) => `${group.grade}|${group.unit}`);
  const nth = (it) => units.indexOf(`${it.grade ?? ''}|${it.unit ?? ''}`);
  const mixed = new Set(all.map((problem) => problem.grade)).size > 1;

  return (
    <SpaceFrame
      screen="enigmes-programme"
      title={t('programme.title')}
      sub={t('programme.lead')}
      right={<Pager at={shown.page} pages={shown.pages} setPage={setPage} />}
      data-tl-place="programme"
    >
      <Scene aria-hidden="true">
        <Draw html={harbour() + posterWall()} />
        <g transform="translate(1130 676)">
          <Draw className="pt-bob" html={boat(hat)} />
        </g>
      </Scene>
      {shown.rows.map((row) => (
        <div key={row.row}>
          {row.runs.map((run) => (
            <h2
              key={`${row.row}-${run.from}`}
              className="pt-unit pt-one"
              style={{ left: COL_X + run.from * COL_STEP, width: (run.to - run.from) * COL_STEP + POSTER_W, top: ROW_Y[row.row] - 27 }}
            >
              {mixed ? t('programme.group', { grade: run.grade, unit: run.unit }) : run.unit}
            </h2>
          ))}
          {row.cards.map((card) => {
            const s = card.closed ? 'paid' : status(card.status);
            const inner = (
              <>
                <svg className="pt-print" viewBox="0 0 130 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: posterPrint(nth(card)) }} />
                <b className="pt-cut2">{card.title}</b>
                <span className="pt-cut2" title={card.tagline}>
                  {card.tagline}
                </span>
                <i className={`pt-chip pt-s-${s}`}>{t(`programme.status.${s}`)}</i>
              </>
            );
            const props = {
              className: `pt-poster pt-h${HUE[nth(card) % HUE.length]}`,
              style: { left: COL_X + card.col * COL_STEP, top: ROW_Y[row.row], '--r': `${[-0.7, 0.6, -0.4, 0.8][(card.col + row.row) % 4]}deg` },
              'data-tl-problem': card.id,
              'data-tl-problem-status': s,
            };
            return isOpenable(s) ? (
              <Link key={card.id} to={`/espace/enigmes/${card.id}`} onClick={() => fx('open')} {...props}>
                {inner}
              </Link>
            ) : (
              <div key={card.id} {...props}>
                {inner}
              </div>
            );
          })}
        </div>
      ))}
      {shown.more && (
        <div className="pt-poster pt-ghost" style={{ left: COL_X + shown.more.col * COL_STEP, top: ROW_Y[shown.more.row] }} data-tl-more>
          <b>{shown.rows.length === 0 ? t('programme.none') : t('programme.more')}</b>
          <span>{t('programme.moreLine')}</span>
        </div>
      )}
    </SpaceFrame>
  );
}
