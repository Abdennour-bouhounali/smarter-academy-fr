/**
 * A PAGE OF THE PORT THAT IS READ OR FILLED IN (founder, 2026-12-17: « redesign all the remaining pages »;
 * docs/architecture/STUDENT_HUB.md §0bis) — a document or a form cannot hold on the stage (`PortStage`): it scrolls, on
 * the port's pale ground, and the harbour closes it at the bottom, with Zéro in his boat. The page puts `portDoc(name)`
 * on its root, `DocHead` first and `DocSea` last. Every rule is in `portPlain.css`, under `.pd`: a page that does not
 * carry that class — the teacher's, the parent's, a narrow window — is untouched.
 */
import { Link } from 'react-router-dom';
import { fx } from '../../sound/service';
import { useHat } from './useHat';
import { zeroAt } from './portZero';
import { ZeroArt } from './PortStage';
import './portKit.css';
import './portPlain.css';

/** The class of a page's root. */
export const portDoc = (name) => `pd pd-${name}`;

/** Its head: the way back, the title, one line; at the right what the page adds. `zero`: he greets beside the title. */
export function DocHead({ back = null, title, sub = null, zero = null, children }) {
  const [hat] = useHat();
  return (
    <header className="pd-head">
      {zero && <ZeroArt pose={zero} hat={hat} className="pd-zero" />}
      <div>
        {back && (
          <Link className="pt-link pt-back" to={back.to} onClick={() => fx('press')} data-hub-back>
            {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {sub && <p className="pd-sub">{sub}</p>}
      </div>
      {children && <div className="pd-right">{children}</div>}
    </header>
  );
}

const WAVE = (x, y) => `<path d="M${x} ${y}q14-13 28 0t28 0" fill="none" stroke="#fff" stroke-width="5"/>`;
const PLANK = Array.from({ length: 35 }, (_, k) => `<path d="M${k * 90 + 44} 5V41" opacity=".25"/>`).join('');
// the quay, then the water: a band as wide as the window, cut, never stretched
const harbourBand = (hat) =>
  `<rect x="-20" y="46" width="3240" height="200" fill="var(--c4)"/>${[[120, 106], [420, 132], [760, 98], [1110, 130], [1480, 104], [1790, 132], [2080, 100], [2400, 128], [2740, 108]].map(([x, y]) => WAVE(x, y)).join('')}` + // prettier-ignore
  `<rect x="-20" y="2" width="3240" height="44" fill="var(--c2)"/>${PLANK}` +
  `<g class="pt-bob">${zeroAt('hello', hat, 2500, 10, 84)}<path d="M2470 92H2612L2592 132H2490Z" fill="var(--c3)"/><path d="M2478 108H2604" fill="none"/></g>`;

/** The end of the page: the quay and the sea. It stands at the bottom of the window when the page is short. */
export function DocSea() {
  const [hat] = useHat();
  return (
    <div className="pd-sea" aria-hidden="true">
      <svg width="2700" height="150" viewBox="0 0 2700 150" dangerouslySetInnerHTML={{ __html: harbourBand(hat) }} />
    </div>
  );
}

/** A page that could not open: what happened, and the one way on. */
export function DocTrouble({ name, text, to, children }) {
  return (
    <div className={portDoc(name)}>
      <div className="pd-card pd-trouble">
        <p role="alert">{text}</p>
        <Link className="pt-key pt-main" to={to}>
          {children}
        </Link>
      </div>
      <DocSea />
    </div>
  );
}
