/**
 * « L'ARCHIPEL DES ÉNIGMES » (`/espace/enigmes/echelle`; owner, 2026-12-15) — the sea of « Mes leçons » (the very islands
 * of `features/hub/portArt`), one island a level, from the easiest (left) to the hardest (right), then the one where
 * « D'autres énigmes arrivent ». A tree per riddle behind him, a sprout per riddle to play. The sea moves sideways: the
 * wheel, a drag, the arrows, a stop per island under it. An island is a link to its page (`LadderLevel.jsx`); the green
 * key opens the one his boat is at: first the island of the easiest riddle not behind him. Every riddle is open.
 */
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../../sound/service';
import { Draw, Icon } from '../../hub/PortStage';
import { archipelago, boat, isle, isleAt, isleSpan, mooring } from '../../hub/portArt';
import { useHat } from '../../hub/useHat';
import { SpaceFrame } from './SpaceFrame';
import { isDone, levelWord, levels, resumeStone, zeroLevel } from './spaceModel';

const DRAG_FROM = 6;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// a drawn island holds ten plants: past ten, each stands for its share of the level
const PLANTS = 10;
const plants = (stones) => {
  const kinds = stones.map((s) => (isDone(s.status) ? 'done' : s.status === 'trying' ? 'now' : 'todo'));
  return kinds.length <= PLANTS ? kinds : Array.from({ length: PLANTS }, (_, k) => kinds[Math.floor((k * kinds.length) / PLANTS)]);
};

function Sea({ islands, zeroAt, view }) {
  const { t } = useTranslation('thinkingSpace');
  const [hat] = useHat();
  const last = islands.length - 1;
  const home = Math.max(0, islands.findIndex((island) => island.level === zeroAt));
  const [at, setAt] = useState(home);
  // how far the sea is pushed from the island he is at (a drag, the wheel), and whether a hand holds it
  const [push, setPush] = useState({ by: 0, held: false });
  const east = Math.max(-20, isleSpan(islands.length + 1) - view.w);
  const aim = clamp(isleAt(at)[0] - view.w / 2, -20, east);
  const off = clamp(aim + push.by, -20, east);

  const sail = (to) => {
    const k = clamp(to, 0, last);
    if (k !== at) fx('card');
    setAt(k);
    setPush({ by: 0, held: false });
  };
  const box = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const hold = {
    onPointerDown: (event) => {
      if (event.button > 0) return;
      dragged.current = false;
      drag.current = { x: event.clientX, off };
    },
    onPointerMove: (event) => {
      if (!drag.current) return;
      const dx = event.clientX - drag.current.x;
      if (!dragged.current) {
        if (Math.abs(dx) < DRAG_FROM) return;
        dragged.current = true;
        box.current.setPointerCapture(event.pointerId);
      }
      const scale = box.current.getBoundingClientRect().width / view.w || 1;
      setPush({ by: clamp(drag.current.off - dx / scale, -20, east) - aim, held: true });
    },
    onPointerUp: () => {
      if (drag.current && dragged.current) setPush((p) => ({ ...p, held: false }));
      drag.current = null;
    },
    // a click that ends a drag opens nothing
    onClickCapture: (event) => {
      if (!dragged.current) return;
      dragged.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    // the browser's own drag of a link would take the pointer away
    onDragStart: (event) => event.preventDefault(),
    onWheel: (event) => setPush({ by: clamp(off + (event.deltaY + event.deltaX) * 1.4, -20, east) - aim, held: false }),
  };
  hold.onPointerCancel = hold.onPointerUp;

  const back = useMemo(() => archipelago(islands.length + 1, home), [islands.length, home]);
  const word = (island) => t(`archipel.word.${levelWord(island.level)}`);
  const label = (island) => t('archipel.isleLabel', { level: island.level, word: word(island), count: island.total, done: island.done });
  const to = (island) => `/espace/enigmes/echelle/niveau/${island.level}`;
  const current = islands[at];

  return (
    <div
      onKeyDown={(event) => {
        const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!way) return;
        event.preventDefault();
        sail(at + way);
      }}
    >
      <svg
        ref={box}
        className="pt-sea"
        style={{ left: -view.left, top: -view.top, width: view.w, height: view.h }}
        viewBox={`0 ${-view.top} ${view.w} ${view.h}`}
        data-tl-archipel
        {...hold}
      >
        <g className={`pt-cam${push.held ? ' pt-held' : ''}`} style={{ transform: `translate(${-off}px,0)` }}>
          <Draw html={back} aria-hidden="true" />
          {current && (
            <g className="pt-boat" style={{ transform: `translate(${mooring(at).join('px,')}px)` }} aria-hidden="true">
              <Draw className="pt-bob" html={boat(hat)} />
            </g>
          )}
          {islands.map((island, k) => (
            <Link
              key={island.level}
              to={to(island)}
              className={`pt-hot pt-isle${k === at ? ' pt-at' : ''}`}
              aria-label={[label(island), island.places.length > 0 && t('archipel.from', { places: island.places.join(', ') })].filter(Boolean).join('. ')}
              aria-current={island.level === zeroAt ? 'true' : undefined}
              onClick={() => fx('open')}
              // the keyboard reaches an island out of sight: the sea follows it
              onFocus={(event) => event.target.matches(':focus-visible') && sail(k)}
              data-tl-level={island.level}
              data-tl-level-done={`${island.done}/${island.total}`}
            >
              <Draw
                html={isle({
                  k,
                  number: island.level,
                  title: word(island),
                  look: island.done === island.total ? 'full' : island.done > 0 || island.level === zeroAt ? 'now' : 'off',
                  kinds: plants(island.stones),
                  line: t('archipel.done', { count: island.done, total: island.total }),
                })}
                aria-hidden="true"
              />
              {island.places.length > 0 && (
                <text className="pt-v pt-from" x={isleAt(k)[0]} y={isleAt(k)[1] + 246} fontSize="16" textAnchor="middle" aria-hidden="true">
                  {t('archipel.from', { places: island.places.join(', ') })}
                </text>
              )}
            </Link>
          ))}
          <g className="pt-more" role="img" aria-label={t('archipel.more')} data-tl-more>
            <Draw
              html={isle({ k: islands.length, number: '?', title: t('archipel.more'), look: 'off', kinds: ['soon', 'soon', 'soon'], line: t('lessons.state.soon') })}
              aria-hidden="true"
            />
          </g>
        </g>
      </svg>
      {current && (
        <nav className="pt-card pt-nav">
          <button type="button" className="pt-round" onClick={() => sail(at - 1)} disabled={at === 0} aria-label={t('archipel.easier')} data-tl-arrow="left">
            <Icon id="left" />
          </button>
          <div className="pt-stops">
            {islands.map((island, k) => (
              <button
                key={island.level}
                type="button"
                aria-label={label(island)}
                title={word(island)}
                aria-current={k === at ? 'true' : undefined}
                style={{ '--p': `${(100 * island.done) / island.total}%` }}
                onClick={() => sail(k)}
              >
                {island.level}
              </button>
            ))}
          </div>
          <button type="button" className="pt-round" onClick={() => sail(at + 1)} disabled={at === last} aria-label={t('archipel.harder')} data-tl-arrow="right">
            <Icon id="right" />
          </button>
          <Link className="pt-go" to={to(current)} onClick={() => fx('open')} data-tl-land={current.level}>
            {t('archipel.land')}
          </Link>
        </nav>
      )}
    </div>
  );
}

export default function Ladder({ home }) {
  const { t } = useTranslation('thinkingSpace');
  const trail = useMemo(() => home?.trail ?? [], [home]);
  const islands = useMemo(() => levels(trail), [trail]);
  const resume = resumeStone(trail);
  return (
    <SpaceFrame
      screen="enigmes-echelle"
      title={t('archipel.title')}
      sub={t('archipel.lead')}
      right={
        resume && (
          <Link to={`/espace/enigmes/${resume.id}`} className="pt-knob" onClick={() => fx('open')} data-tl-resume={resume.number}>
            {t('archipel.resume', { number: resume.number })}
          </Link>
        )
      }
      data-tl-place="echelle"
    >
      {(view) => <Sea islands={islands} zeroAt={zeroLevel(islands)} view={view} />}
    </SpaceFrame>
  );
}
