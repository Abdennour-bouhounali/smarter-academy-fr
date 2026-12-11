import katex from 'katex';
import 'katex/dist/katex.min.css';
import { plain } from '../sniper/cards';
import { toLatex } from '../runner/tex';

const cache = new Map();

/** Tokens typeset by KaTeX (cached: the same sign is drawn every frame of its approach). */
function htmlOf(tokens) {
  const latex = toLatex(tokens);
  if (cache.has(latex)) return cache.get(latex);
  let html;
  try {
    html = katex.renderToString(latex, { throwOnError: false, output: 'html', strict: 'ignore' });
  } catch {
    html = plain(tokens);
  }
  if (cache.size > 400) cache.clear();
  cache.set(latex, html);
  return html;
}

/**
 * « Les rails de Zéro »: a gate's sign, card or reason in KaTeX (every symbol: fractions, powers, roots, ×, −). Always
 * left to right; screen readers get the plain text.
 */
export default function RunnerTex({ tokens, className = '' }) {
  if (!tokens || tokens.length === 0) return null;
  return (
    <span className={`inline-block whitespace-nowrap ${className}`} dir="ltr" role="math" aria-label={plain(tokens)}>
      {/* eslint-disable-next-line react/no-danger -- KaTeX's own HTML, from tokens the game wrote */}
      <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: htmlOf(tokens) }} />
    </span>
  );
}
