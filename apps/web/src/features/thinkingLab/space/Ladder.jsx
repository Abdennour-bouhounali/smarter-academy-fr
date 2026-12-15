/**
 * « L'ARCHIPEL DES ÉNIGMES » (`/espace/enigmes/echelle`; owner, 2026-12-15) — the ladder as islands on a pale sea, one
 * island a level, from the easiest (left) to the hardest (right), then a misty « D'autres énigmes arrivent ». The ONLY
 * hub screen that scrolls, and only sideways (his wish): the wheel turns into a sideways scroll, each island snaps to
 * the middle, ‹ › at the edges. An island is one button: it opens the level's page (`LadderLevel.jsx`). Zéro stands on
 * the island of the easiest challenge not behind him. Every challenge is open. Pure layout: `spaceModel › levels`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Art } from '../../hub/HubStage';
import { SpaceFrame, SpaceHead, ZeroStanding } from './SpaceFrame';
import { islandSvg, routeSvg, seaScene } from './spaceArt';
import { levelWord, levels, resumeStone, sealColor, zeroLevel } from './spaceModel';

const ISLE_W = 380;
const GAP = 60;
const PAD = 120; // room for the arrows at both ends
const STEP = ISLE_W + GAP;
const TRACK_H = 560;
const ROUTE_Y = 300; // the height of the islands' sand in the track

function Seal({ country }) {
  return (
    <i className="tls-isle-seal" style={{ background: sealColor(country) }}>
      {String(country).toUpperCase()}
    </i>
  );
}

function Island({ island, zeroHere }) {
  const { t } = useTranslation('thinkingSpace');
  const html = useMemo(() => islandSvg(island.level), [island.level]);
  const word = t(`archipel.word.${levelWord(island.level)}`);
  return (
    <Link
      to={`/espace/enigmes/echelle/niveau/${island.level}`}
      className={`tls-isle tls-isle-l${Math.min(island.level, 5)}`}
      data-tl-level={island.level}
      aria-label={t('archipel.isleLabel', { level: island.level, word, count: island.total, done: island.done })}
    >
      <span className="tls-isle-head">
        <b>{t('archipel.level', { level: island.level })}</b>
        <em>{word}</em>
      </span>
      <Art className="tls-isle-art" html={html} />
      {zeroHere && <ZeroStanding className="tls-z-isle" />}
      <span className="tls-isle-card">
        <span className="tls-isle-count">{t('archipel.count', { count: island.total })}</span>
        <span className="tls-isle-done" data-tl-level-done={`${island.done}/${island.total}`}>
          {t('archipel.done', { done: island.done, count: island.total })}
        </span>
        <span className="tls-isle-bar" aria-hidden="true">
          <i style={{ width: `${island.total ? (100 * island.done) / island.total : 0}%` }} />
        </span>
        {island.seals.length > 0 && (
          <span className="tls-isle-seals" title={t('archipel.seals')}>
            {island.seals.map((c) => (
              <Seal key={c} country={c} />
            ))}
          </span>
        )}
      </span>
    </Link>
  );
}

/** The sideways strip: the wheel scrolls it, the arrows move it an island, it opens on Zéro's island. */
function useStrip(focus) {
  const ref = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEnds({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const isle = focus != null ? el.querySelector(`[data-tl-level="${focus}"]`) : null;
    if (isle) el.scrollLeft = Math.max(0, isle.offsetLeft + isle.offsetWidth / 2 - el.clientWidth / 2);
    measure();
    // a vertical wheel scrolls sideways (the page itself never scrolls)
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollBy({ left: e.deltaY });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [focus, measure]);
  const move = (dir) => ref.current?.scrollBy({ left: dir * STEP, behavior: 'smooth' });
  return { ref, ends, measure, move };
}

export default function Ladder({ home }) {
  const { t } = useTranslation('thinkingSpace');
  const trail = useMemo(() => home?.trail ?? [], [home]);
  const islands = useMemo(() => levels(trail), [trail]);
  const zeroAt = zeroLevel(islands);
  const resume = resumeStone(trail);
  const strip = useStrip(zeroAt);
  const count = islands.length + 1; // and the misty one
  const width = PAD * 2 + count * ISLE_W + (count - 1) * GAP;
  const route = useMemo(
    () => routeSvg(count, { x0: PAD + ISLE_W / 2, step: STEP, y: ROUTE_Y, width, height: TRACK_H }),
    [count, width],
  );

  const chips = resume ? (
    <Link to={`/espace/enigmes/${resume.id}`} className="hb-chip tls-chip-btn" data-tl-resume={resume.number}>
      {t('archipel.resume', { number: resume.number })} <span aria-hidden="true">›</span>
    </Link>
  ) : null;

  return (
    <SpaceFrame screen="enigmes-echelle" scene={seaScene()} back="/espace/enigmes" chips={chips} data-tl-place="echelle">
      <SpaceHead a={t('archipel.titleA')} b={t('archipel.titleB')} lead={t('archipel.lead')} />
      <div className="tls-strip-x" ref={strip.ref} onScroll={strip.measure} data-tl-archipel>
        <div className="tls-isles" style={{ width, height: TRACK_H, paddingLeft: PAD, paddingRight: PAD, gap: GAP }}>
          <Art className="tls-route" html={route} />
          {islands.map((island) => (
            <Island key={island.level} island={island} zeroHere={island.level === zeroAt} />
          ))}
          <div className="tls-isle tls-isle-ghost" data-tl-more>
            <span className="tls-isle-head">
              <b>…</b>
            </span>
            <Art className="tls-isle-art" html={islandSvg(0, { ghost: true })} />
            <span className="tls-isle-card">
              <span className="tls-isle-count">{t('archipel.more')}</span>
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="hb-sb tls-arrow tls-arrow-l"
        onClick={() => strip.move(-1)}
        disabled={strip.ends.start}
        aria-label={t('archipel.easier')}
        data-tl-arrow="left"
      >
        ‹
      </button>
      <button
        type="button"
        className="hb-sb tls-arrow tls-arrow-r"
        onClick={() => strip.move(1)}
        disabled={strip.ends.end}
        aria-label={t('archipel.harder')}
        data-tl-arrow="right"
      >
        ›
      </button>
    </SpaceFrame>
  );
}
