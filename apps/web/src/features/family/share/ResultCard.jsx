import { forwardRef } from 'react';
import { CARD_HEIGHT, CARD_WIDTH } from './cardImage';
import { nameSize } from './cardModel';

const NAVY = '#0B1B3F';
const INK = '#0B2A6F';
const BLUE = '#3B5BDB';
const GREEN = '#10B981';
const MUTED = '#64748B';
const SOFT = '#475569';
// Une pile sûre derrière chaque police : si la police de la page manque, le texte se dessine quand même.
const TITLE = "'Space Grotesk', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const BODY = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Les pétales de la boussole, pâles, en haut à droite : le motif de la marque, jamais un chiffre. */
function Petals() {
  return (
    <g transform="translate(930 190)" opacity="0.16">
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-92" rx="34" ry="92" fill={i % 2 ? '#F59E0B' : BLUE} transform={`rotate(${i * 45})`} />
      ))}
      <circle r="26" fill="#FFFFFF" />
    </g>
  );
}

/** La ligne des chapitres : une station par chapitre, prête en vert, presque prête en bleu, le reste neutre. */
function TramLine({ stations, y, t }) {
  if (!stations.length) return null;
  const x0 = 150;
  const x1 = 930;
  const step = stations.length > 1 ? (x1 - x0) / (stations.length - 1) : 0;
  return (
    <g data-card-line>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#DDE1F0" strokeWidth="10" strokeLinecap="round" />
      {stations.map((s, i) => (
        <circle
          key={i}
          cx={x0 + i * step}
          cy={y}
          r={s === 'other' ? 13 : 17}
          fill={s === 'ready' ? GREEN : s === 'almost' ? BLUE : '#FFFFFF'}
          stroke={s === 'other' ? '#C9CEE4' : '#FFFFFF'}
          strokeWidth={s === 'other' ? 5 : 4}
        />
      ))}
      <g fontFamily={BODY} fontSize="26" fontWeight="500" fill={SOFT}>
        <circle cx="352" cy={y + 62} r="11" fill={GREEN} />
        <text x="372" y={y + 71}>{t('share.card.legendReady')}</text>
        <circle cx="560" cy={y + 62} r="11" fill={BLUE} />
        <text x="580" y={y + 71}>{t('share.card.legendAlmost')}</text>
      </g>
    </g>
  );
}

/**
 * LA CARTE (1080 × 1350, le format d'une photo de téléphone) : le prénom SEUL — jamais le nom de famille, le collège ni
 * la classe —, ses chapitres prêts ou presque prêts, la date, « Smarter Academy » et le lien de sa mère ou de son père,
 * petit. Dessinée en SVG ; la même image devient le PNG envoyé (cardImage.js).
 */
const ResultCard = forwardRef(function ResultCard({ name, facts, dateText, fullDate, sinceText, link, t }, ref) {
  const size = nameSize(name);
  const count = facts.now;
  const kind = facts.ready > 0 && facts.almost > 0 ? 'both' : facts.ready > 0 ? 'ready' : 'almost';
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={t('share.card.aria', { name })}
      className="block h-auto w-full"
      data-result-card={facts.mode}
    >
      <defs>
        <linearGradient id="card-sky" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#E6E1FB" />
          <stop offset="0.55" stopColor="#F3E6F4" />
          <stop offset="1" stopColor="#FDEADD" />
        </linearGradient>
      </defs>
      <rect width={CARD_WIDTH} height={CARD_HEIGHT} fill="url(#card-sky)" />
      <Petals />

      <image href="/brand/mark-color.svg" x="80" y="78" width="68" height="68" />
      <text x="164" y="126" fontFamily={TITLE} fontWeight="700" fontSize="38" fill={INK}>
        Smarter <tspan fill={BLUE}>Academy</tspan>
      </text>

      <text x="80" y="300" fontFamily={BODY} fontWeight="700" fontSize="26" letterSpacing="4" fill={MUTED}>
        {t('share.card.eyebrow')}
      </text>
      <text x="80" y={300 + size * 0.95} fontFamily={TITLE} fontWeight="700" fontSize={size} fill={NAVY} data-card-name>
        {name}
      </text>
      <text x="80" y={300 + size * 0.95 + 70} fontFamily={BODY} fontWeight="500" fontSize="40" fill={SOFT}>
        {t('share.card.subtitle')}
      </text>

      <rect x="64" y="600" width="952" height="560" rx="48" fill="#FFFFFF" stroke="#E1E4F2" strokeWidth="2" />
      {facts.mode === 'progress' ? (
        <g textAnchor="middle" data-card-progress>
          <g fontFamily={BODY} fontWeight="700" fontSize="24" letterSpacing="3" fill={MUTED}>
            <text x="270" y="690">{t('share.card.before')}</text>
            <text x="790" y="690">{t('share.card.today')}</text>
          </g>
          <text x="270" y="850" fontFamily={TITLE} fontWeight="700" fontSize="150" fill="#A5B0C8">{facts.before}</text>
          <path d="M470 790 H600 M560 748 L604 790 L560 832" fill="none" stroke={BLUE} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          <text x="790" y="862" fontFamily={TITLE} fontWeight="700" fontSize="190" fill={BLUE}>{facts.after}</text>
          <g fontFamily={BODY} fontWeight="500" fontSize="28" fill={MUTED}>
            {sinceText && <text x="270" y="910">{sinceText}</text>}
            <text x="790" y="910">{t('share.card.since', { date: dateText })}</text>
          </g>
          <text x="540" y="990" fontFamily={BODY} fontWeight="700" fontSize="36" fill={NAVY}>
            {t(`share.card.label.${facts.metric === 'ready' ? 'ready' : 'both'}`, { count: facts.after })}
          </text>
        </g>
      ) : (
        <g textAnchor="middle" data-card-today>
          <text x="540" y="860" fontFamily={TITLE} fontWeight="700" fontSize="230" fill={BLUE}>
            {count}
            <tspan fontSize="64" fill="#94A3B8" dx="18">{t('share.card.outOf', { total: facts.total })}</tspan>
          </text>
          <text x="540" y="940" fontFamily={BODY} fontWeight="700" fontSize="38" fill={NAVY}>
            {t(`share.card.label.${kind}`, { count })}
          </text>
          {kind === 'both' && (
            <text x="540" y="992" fontFamily={BODY} fontWeight="500" fontSize="30" fill={MUTED}>
              {t('share.card.splitReady', { count: facts.ready, almost: facts.almost })}
            </text>
          )}
        </g>
      )}
      <TramLine stations={facts.stations} y={1060} t={t} />

      <text x="80" y="1250" fontFamily={BODY} fontWeight="500" fontSize="30" fill={SOFT}>
        {t('share.card.date', { date: fullDate })}
      </text>
      {link && (
        <text x="80" y="1298" fontFamily={BODY} fontWeight="500" fontSize="26" fill={MUTED} data-card-link>
          {link}
        </text>
      )}
    </svg>
  );
});

export default ResultCard;
