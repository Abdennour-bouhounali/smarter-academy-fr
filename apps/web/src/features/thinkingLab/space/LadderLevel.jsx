/**
 * ONE ISLAND OF THE ARCHIPELAGO (`/espace/enigmes/echelle/niveau/:level`; owner, 2026-12-15) — the island seen close,
 * its riddles as stones along one way, from the easiest to the hardest; ten at most, more turn pages. A stone is a link
 * to its riddle and says only its NUMBER (« chaque énigme n'est qu'un numéro »), its state in a word, a speaker when it is
 * told aloud, the country it comes from; a tree grows behind it once it is behind him. Zéro stands at the one to open now.
 * A level with no riddle never shows: the page goes back to the archipelago.
 */
import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../../sound/service';
import { Pager } from '../../hub/PortKit';
import { Draw, Scene } from '../../hub/PortStage';
import { zeroAt } from '../../hub/portZero';
import { useHat } from '../../hub/useHat';
import { SpaceFrame } from './SpaceFrame';
import { STONES_PER_ISLE, nearIsle, riddleStone, stonePlaces } from './spaceArt';
import { isDone, levelWord, levels, pageOf, placeOf, stoneLook } from './spaceModel';

const STATE_WORD = { solved: 'solved', learned: 'learned', trying: 'trying', postponed: 'postponed' };

export default function LadderLevel({ home, level }) {
  const { t } = useTranslation('thinkingSpace');
  const [hat] = useHat();
  const n = Number(level);
  const island = useMemo(() => levels(home?.trail ?? []).find((i) => i.level === n) ?? null, [home, n]);
  const at = island ? island.stones.findIndex((s) => !isDone(s.status) && !s.closed) : -1;
  const next = island?.stones[at] ?? null;
  // he arrives on the page of the one to open now
  const [page, setPage] = useState(() => Math.max(0, Math.floor(at / STONES_PER_ISLE)));
  if (!island) return <Navigate to="/espace/enigmes/echelle" replace />;

  const shown = pageOf(island.stones, page, STONES_PER_ISLE);
  const places = stonePlaces(shown.items.length);
  const here = shown.items.indexOf(next);
  return (
    <SpaceFrame
      screen="enigmes-niveau"
      title={t('archipel.level', { level: island.level })}
      lit={t(`archipel.word.${levelWord(island.level)}`)}
      sub={t('level.lead', { count: island.total })}
      right={
        <>
          <Pager at={shown.page} pages={shown.pages} setPage={setPage} />
          <b className="pt-labcount">{t('archipel.done', { count: island.done, total: island.total })}</b>
        </>
      }
      data-tl-place="niveau"
      data-tl-level-page={island.level}
    >
      <Scene>
        <Draw html={nearIsle(places, shown.items.filter((s) => isDone(s.status)).length)} aria-hidden="true" />
        {here !== -1 && <Draw html={zeroAt('hello', hat, places[here][0] - 48, places[here][1] - 140, 96)} aria-hidden="true" data-tl-zero />}
        {shown.items.map((stone, k) => {
          const state = t(`level.state.${stone.closed ? 'paid' : (STATE_WORD[stone.status] ?? 'open')}`);
          const country = placeOf(stone);
          const [x, y] = places[k];
          return (
            <Link
              key={stone.id}
              to={`/espace/enigmes/${stone.id}`}
              className="pt-hot pt-stone"
              aria-label={[t('level.cardLabel', { number: stone.number, state }), stone.voiced && t('level.voiced'), country].filter(Boolean).join(', ')}
              onClick={() => fx('open')}
              data-tl-closed={stone.closed ?? undefined}
              data-tl-stone={stone.id}
              data-tl-state={stone.status}
              data-tl-voiced={stone.voiced || undefined}
            >
              <Draw
                html={riddleStone({
                  x,
                  y,
                  number: stone.number,
                  look: stoneLook(stone.status),
                  next: stone === next,
                  voiced: stone.voiced,
                  closed: Boolean(stone.closed),
                  state,
                  country: country ?? '',
                })}
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </Scene>
    </SpaceFrame>
  );
}
