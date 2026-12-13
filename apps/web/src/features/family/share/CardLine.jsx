import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cardFacts } from './cardModel';

/**
 * UNE ligne discrète sous les chapitres : elle ouvre la carte de résultat sur son propre écran (/parent/carte). Elle
 * n'existe que s'il y a quelque chose de beau à montrer (cardModel.cardFacts) : jamais une carte qui fait honte.
 */
export default function CardLine({ child, readiness }) {
  const { t } = useTranslation('family');
  if (!child || !cardFacts(readiness).show) return null;
  return (
    <p className="text-center">
      <Link to="/parent/carte" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-nav-accent underline underline-offset-4" data-card-line-link>
        {t('share.line', { name: child.firstName })}
      </Link>
    </p>
  );
}
