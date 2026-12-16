import { formatEur } from '../../utils/money';

/** A price written big, its cents small: « 9 » then a little « ,99 € ». A whole price stays as it is. Read as one amount. */
export default function EuroPrice({ cents }) {
  const text = formatEur(cents);
  const comma = text.indexOf(',');
  if (comma < 0) return text;
  return (
    <>
      {text.slice(0, comma)}
      <span data-price-cents style={{ fontSize: '0.42em', letterSpacing: 0 }}>{text.slice(comma)}</span>
    </>
  );
}
