import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { AuthContext } from '../../../context/AuthContext';
import { formatScore } from '../madarModel';
import { readRunnerStore } from '../runner/store';
import { levelOfPos } from '../sniper/levels';

/** A coin of « Les rails de Zéro » (the board's chip, the lobby's records). */
export function CoinIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#f2b84b" stroke="#3b6cf6" strokeWidth="2" />
      <circle cx="12" cy="12" r="7" fill="#ffd25e" />
      <ellipse cx="9.5" cy="8.5" rx="2" ry="2.6" fill="#fff" opacity=".75" />
    </svg>
  );
}

const MOVES = [
  [ArrowLeft, 'odd.hud.left'],
  [ArrowRight, 'odd.hud.right'],
  [ArrowUp, 'odd.hud.up'],
  [ArrowDown, 'odd.hud.down'],
];

/**
 * The lobby's middle card for « Les rails de Zéro » (MADAR_GAME.md §16ter): the records this device keeps (points,
 * coins — the server has no field for them), the level of the signs' rules, the four moves. The run itself plays behind,
 * on its autopilot.
 */
export default function RunnerRecords({ progress }) {
  const { t } = useTranslation('madar');
  const { user } = useContext(AuthContext) ?? {};
  const store = readRunnerStore(user?.id);
  const level = levelOfPos(progress?.position ?? 0);
  const rows = [
    ['odd.lobby.points', formatScore(store.bestPoints)],
    ['odd.lobby.coins', formatScore(store.bestCoins)],
    ['odd.lobby.total', formatScore(store.totalCoins)],
  ];
  return (
    <div className="mg-card w-full max-w-[400px] p-3" data-runner-records>
      <p className="text-[11.5px] font-black uppercase tracking-wider text-[#5c6689]">{t('odd.lobby.records')}</p>
      <dl className="mt-1.5 space-y-1.5">
        {rows.map(([key, value]) => (
          <div key={key} className="mg-tile flex items-center gap-2.5 px-3 py-1.5">
            <CoinIcon size={20} />
            <dt className="min-w-0 flex-1 text-[13.5px] font-bold">{t(key)}</dt>
            <dd className="mg-num m-0 text-[17px] font-black">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mg-tile mt-2 px-3 py-2" data-runner-level={level}>
        <p className="flex items-baseline gap-2">
          <span className="text-[11.5px] font-black uppercase tracking-wider text-[#5c6689]">{t('odd.lobby.signs')}</span>
          <span className="text-[16px] font-black text-[#2a50c8]">{t('sniper.hud.level', { n: level, sub: '' })}</span>
        </p>
        <p className="mt-0.5 text-[12px] font-bold leading-snug text-[#5c6689]">{t('odd.lobby.signsHint')}</p>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-1.5">
        {MOVES.map(([Icon, key]) => (
          <li key={key} className="flex items-center gap-2 text-[12.5px] font-bold">
            <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-[#3b6cf6] text-white"><Icon size={17} strokeWidth={3} aria-hidden="true" /></span>
            {t(key)}
          </li>
        ))}
      </ul>
    </div>
  );
}
