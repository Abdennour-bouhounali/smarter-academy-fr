import { useTranslation } from 'react-i18next';
import EuroPrice from '../../components/common/EuroPrice';
import { formatEur } from '../../utils/money';
import { longDay } from '../../utils/longDay';

/**
 * What it costs today, in big, on the visitors' pages: « 0 € » while payments are closed (everything is free), else the
 * price the administrator set (GET /billing/status) with its period,
 * and, while a starting price runs, its last day and the price after it. `price` null while open: nothing is written — the
 * caller shows its words without an amount.
 */
export default function Price({ paymentsOpen, price, children }) {
  const { t } = useTranslation('marketing');
  if (paymentsOpen && !price) return <div className="wrap">{children}</div>;
  return (
    <div className={`wrap zeroeuro${paymentsOpen ? ' zeroeuro--paid' : ''}`} data-site-price={paymentsOpen ? price.amountCents : 0}>
      <p className="n">
        <EuroPrice cents={paymentsOpen ? price.amountCents : 0} />
        {paymentsOpen && <small>{t(`price.per.${price.interval}`, { date: longDay(price.accessUntil) })}</small>}
        {paymentsOpen && price.next && <small data-site-price-next={price.next.amountCents}>{t(price.places ? 'price.nextPlaces' : 'price.next', { places: price.places, date: longDay(price.until), price: formatEur(price.next.amountCents) })}</small>}
      </p>
      <div>{children}</div>
    </div>
  );
}
