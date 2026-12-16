/**
 * ONE ISLAND OF THE ARCHIPELAGO (`/espace/enigmes/echelle/niveau/:level`; owner, 2026-12-15) — the island seen close,
 * its challenges from the easiest to the hardest: one row up to four, then two rows (eight fit 1366 × 768, nothing
 * scrolls). Each card is a link to its challenge and says only its NUMBER (« chaque énigme n'est qu'un numéro »), its
 * state in a word, a speaker when it is told aloud, its country's seal when it comes from elsewhere. A level with no
 * challenge never shows: the page goes back to the archipelago.
 */
import { useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Art } from '../../hub/HubStage';
import { SpaceFrame, SpaceHead, ZeroStanding } from './SpaceFrame';
import { islandScene, speakerSvg } from './spaceArt';
import { isDone, levelGrid, levelWord, levels, sealColor, stoneLook } from './spaceModel';

const STATE_WORD = { solved: 'solved', learned: 'learned', trying: 'trying', postponed: 'postponed' };

function Card({ stone, next }) {
  const { t } = useTranslation('thinkingSpace');
  const state = t(`level.state.${stone.closed ? 'paid' : (STATE_WORD[stone.status] ?? 'open')}`);
  const label = [t('level.cardLabel', { number: stone.number, state }), stone.voiced && t('level.voiced'), stone.world && (stone.world.label ?? stone.world.country)]
    .filter(Boolean)
    .join(', ');
  return (
    <Link
      to={`/espace/enigmes/${stone.id}`}
      className={`tls-ecard tls-${stoneLook(stone.status)}${next ? ' tls-ecard-next' : ''}${stone.closed ? ' tls-paid' : ''}`}
      data-tl-closed={stone.closed ?? undefined}
      data-tl-stone={stone.id}
      data-tl-state={stone.status}
      aria-label={label}
      title={label}
    >
      <b dir="ltr">{stone.number}</b>
      <em>{stone.closed && '🔒 '}{state}</em>
      {stone.voiced && <Art as="i" className="tls-voice" html={speakerSvg()} />}
      {stone.world?.country && (
        <i className="tls-seal" style={{ background: sealColor(stone.world.country) }}>
          {String(stone.world.country).toUpperCase()}
        </i>
      )}
    </Link>
  );
}

export default function LadderLevel({ home, level }) {
  const { t } = useTranslation('thinkingSpace');
  const n = Number(level);
  const island = useMemo(() => levels(home?.trail ?? []).find((i) => i.level === n) ?? null, [home, n]);
  const scene = useMemo(() => islandScene(n), [n]);
  if (!island) return <Navigate to="/espace/enigmes/echelle" replace />;

  const grid = levelGrid(island.total);
  const next = island.stones.find((s) => !isDone(s.status) && !s.closed) ?? null;
  return (
    <SpaceFrame
      screen="enigmes-niveau"
      scene={scene}
      back="/espace/enigmes/echelle"
      backLabel={t('level.back')}
      data-tl-place="niveau"
      data-tl-level-page={island.level}
    >
      <SpaceHead
        a={t('archipel.level', { level: island.level })}
        b={t(`archipel.word.${levelWord(island.level)}`)}
        lead={t('level.lead', { count: island.total })}
      />
      <div className="tls-egrid" style={{ gridTemplateColumns: `repeat(${grid.cols}, 168px)` }} data-tl-grid={`${grid.cols}x${grid.rows}`}>
        {island.stones.map((stone) => (
          <Card key={stone.id} stone={stone} next={next?.id === stone.id} />
        ))}
      </div>
      <p className="tls-eorder" aria-hidden="true">
        <span>{t('level.easiest')}</span>
        <i />
        <span>{t('level.hardest')}</span>
      </p>
      {grid.cols <= 5 && <ZeroStanding className="tls-z-level" />}
    </SpaceFrame>
  );
}
