import { useTranslation } from 'react-i18next';
import { formatEur } from '../../utils/money';

/**
 * What it costs today, in big, on the visitors' pages: « 0 € » while payments are closed (everything is free), else the
 * price the administrator set (GET /billing/status) with its period. `price` null while open: nothing is written — the
 * caller shows its words without an amount.
 */
export default function Price({ paymentsOpen, price, children }) {
  const { t } = useTranslation('marketing');
  if (paymentsOpen && !price) return <div className="wrap">{children}</div>;
  return (
    <div className={`wrap zeroeuro${paymentsOpen ? ' zeroeuro--paid' : ''}`} data-site-price={paymentsOpen ? price.amountCents : 0}>
      <p className="n">
        {formatEur(paymentsOpen ? price.amountCents : 0)}
        {paymentsOpen && <small>{t(`price.per.${price.interval}`)}</small>}
      </p>
      <div>{children}</div>
    </div>
  );
}
