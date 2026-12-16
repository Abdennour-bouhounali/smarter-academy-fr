/**
 * « LES DÉFIS DU PROGRAMME » (`/espace/enigmes/programme`) — the mockup's fourth screen: real problems of his chapters,
 * a card each, grouped by chapter (a label spans the cards of one chapter), four a row and two rows a page; more turn
 * pages. Each card links to its challenge and says its state in words. The last page says « D'autres défis arrivent ».
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SpaceFrame, SpaceHead, Pager } from './SpaceFrame';
import { isOpenable, programmePage } from './spaceModel';

const COL_X = 46;
const COL_STEP = 322;
const CARD_W = 300;
const ROW_Y = [180, 470];
const KNOWN = ['paid', 'open', 'trying', 'postponed', 'solved', 'learned', 'locked'];
const status = (s) => (KNOWN.includes(s) ? s : 'open');

export default function Programme({ home, firstPage = 0 }) {
  const { t } = useTranslation('thinkingSpace');
  const [page, setPage] = useState(firstPage);
  const shown = programmePage(home?.programme ?? [], page);

  return (
    <SpaceFrame screen="enigmes-programme" back="/espace/enigmes" data-tl-place="programme">
      <SpaceHead a={t('programme.titleA')} b={t('programme.titleB')} lead={t('programme.lead')} />
      {shown.rows.map((row) => (
        <div key={row.row}>
          {row.runs.map((run) => (
            <div
              key={`${row.row}-${run.from}`}
              className="tls-grp tls-grp-prog"
              style={{ left: COL_X + run.from * COL_STEP, width: (run.to - run.from) * COL_STEP + CARD_W, top: ROW_Y[row.row] - 36, '--c': '#3b6cf6' }}
            >
              <b title={t('programme.group', { grade: run.grade, unit: run.unit })}>{t('programme.group', { grade: run.grade, unit: run.unit })}</b>
            </div>
          ))}
          {row.cards.map((card) => {
            const s = card.closed ? 'paid' : status(card.status);
            const inner = (
              <>
                <h3 className={`tls-pst tls-${s}`}>{t(`programme.status.${s}`)}</h3>
                <h2>{card.title}</h2>
                <p title={card.tagline}>{card.tagline}</p>
                <span className="tls-row">
                  {s !== 'locked' && <span className="tls-t">{t(`programme.go.${s}`)}</span>}
                </span>
              </>
            );
            const props = {
              className: `tls-pcard hb-pop${isOpenable(s) ? '' : ' tls-lock'}`,
              style: { left: COL_X + card.col * COL_STEP, top: ROW_Y[row.row], '--d': (row.row * 4 + card.col) * 70 },
              'data-tl-problem': card.id,
              'data-tl-problem-status': s,
            };
            return isOpenable(s) ? (
              <Link key={card.id} to={`/espace/enigmes/${card.id}`} {...props}>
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
        <div className="tls-pcard tls-ghost" style={{ left: COL_X + shown.more.col * COL_STEP, top: ROW_Y[shown.more.row] }} data-tl-more>
          <h2>{shown.rows.length === 0 ? t('programme.none') : t('programme.more')}</h2>
          <p>{t('programme.moreLine')}</p>
        </div>
      )}
      <Pager className="tls-prog-pager" page={shown.page} pages={shown.pages} onPage={setPage} />
    </SpaceFrame>
  );
}
