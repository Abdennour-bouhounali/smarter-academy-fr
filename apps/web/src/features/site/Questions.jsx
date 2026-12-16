/** Questions that open in place. The browser's own `<details>`: works without JavaScript, and the answers are in the HTML. */
export default function Questions({ items, openFirst = false }) {
  return items.map(({ id, q, a }, i) => (
    <details key={id} open={openFirst && i === 0}>
      <summary>{q}</summary>
      <p>{a}</p>
    </details>
  ));
}
