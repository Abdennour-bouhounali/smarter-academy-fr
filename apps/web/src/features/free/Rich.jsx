import { Fragment } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { spaced, unitKept } from './words';

const drawn = new Map();
const tex = (s) => {
  if (!drawn.has(s)) drawn.set(s, katex.renderToString(s, { throwOnError: false }));
  return drawn.get(s);
};

/** One formula, always in KaTeX. */
export const Tex = ({ children, long }) => (
  <span className={long ? 'fr-long' : undefined} dangerouslySetInnerHTML={{ __html: tex(children) }} />
);

/** A long calculation may go to the line at its signs; a short formula stays whole. */
const LONG = 24;

const plain = (text) =>
  spaced(text)
    .split('\n')
    .map((line, i) => (
      <Fragment key={i}>
        {i > 0 && <br />}
        {line}
      </Fragment>
    ));

/** One paragraph of the free content: `$…$` a formula, `**…**` in bold, a new line. A short formula keeps its full stop; a
 * long one may break. */
export default function Rich({ children }) {
  return children.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
    const bold = /^\*\*.*\*\*$/s.test(part);
    const inside = (bold ? part.slice(2, -2) : part).split(/(\$[^$]+\$[.,]?)/).map((piece, j) => {
      const formula = /^\$([^$]+)\$([.,]?)$/.exec(piece);
      if (!formula) return <Fragment key={j}>{plain(j ? unitKept(piece) : piece)}</Fragment>;
      const long = formula[1].length > LONG;
      return formula[2] && !long ? (
        <span key={j} className="fr-keep">
          <Tex>{formula[1]}</Tex>
          {formula[2]}
        </span>
      ) : (
        <Fragment key={j}>
          <Tex long={long}>{formula[1]}</Tex>
          {formula[2]}
        </Fragment>
      );
    });
    return bold ? <b key={i}>{inside}</b> : <Fragment key={i}>{inside}</Fragment>;
  });
}
