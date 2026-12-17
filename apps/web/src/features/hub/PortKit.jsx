/**
 * THE PIECES THE PAGES OF THE PORT SHARE (founder, 2026-12-17: « redesign all the remaining pages »;
 * docs/architecture/STUDENT_HUB.md §0bis) — the head with its way back, the pager, the side sheet, the window that asks,
 * the switch. Every page behind a door is drawn on `PortStage` with these; their rules are in `portKit.css`.
 * Keys and tags are plain classes: `pt-go` (the one big key of a page), `pt-key` (the others; `pt-main` green,
 * `pt-warn` for what removes something), `pt-chip` (a fact; `pt-h1`…`pt-h6` its colour).
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fx } from '../../sound/service';
import { Icon } from './PortStage';
import './portKit.css';

const T = { prev: 'Précédent', next: 'Suivant', page: (k, n) => `${k} sur ${n}`, close: 'Fermer' };

/** The head of a page: the way back over its title, at the right what the page adds (`children`). */
export function PortHead({ back, title, sub = null, children }) {
  return (
    <header className="pt-head">
      {back && (
        <Link className="pt-link pt-back" to={back.to} onClick={() => fx('press')} data-hub-back>
          {back.label}
        </Link>
      )}
      <h1>{title}</h1>
      {sub && <p className="pt-sub">{sub}</p>}
      {children && <div className="pt-right">{children}</div>}
    </header>
  );
}

/** A list shown a few at a time: what is on the page, and what its `Pager` needs. */
export function usePages(list, per) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const at = Math.min(page, pages - 1);
  return { shown: list.slice(at * per, at * per + per), at, pages, setPage };
}
export function Pager({ at, pages, setPage }) {
  if (pages < 2) return null;
  const go = (to) => () => {
    fx('press');
    setPage(to);
  };
  return (
    <div className="pt-pager" data-hub-pager>
      <button type="button" className="pt-round" disabled={at === 0} onClick={go(at - 1)} aria-label={T.prev}>
        <Icon id="left" />
      </button>
      <span>{T.page(at + 1, pages)}</span>
      <button type="button" className="pt-round" disabled={at >= pages - 1} onClick={go(at + 1)} aria-label={T.next}>
        <Icon id="right" />
      </button>
    </div>
  );
}

/** While `on`: Escape closes, and the key that opened the window takes the focus back when it goes. */
function useWindow(on, onClose, box) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (!on) return undefined;
    const before = document.activeElement;
    if (!box.current?.contains(before)) box.current?.focus({ preventScroll: true });
    const onKey = (event) => event.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (before?.isConnected) before.focus?.({ preventScroll: true });
    };
  }, [on, box]);
}

/** A sheet that slides in from the right over the page: what a thing of the scene holds. Closed, it stays in the page, hidden. */
export function Sheet({ open, onClose, title, children, ...rest }) {
  const box = useRef(null);
  const id = useId();
  useWindow(open, onClose, box);
  return (
    <div className="pt-veil" hidden={!open} onClick={onClose}>
      <section ref={box} className="pt-card pt-sheet" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} onClick={(event) => event.stopPropagation()} {...rest}>
        <div className="pt-sheet-top">
          <h2 id={id}>{title}</h2>
          <button type="button" className="pt-round" onClick={onClose} aria-label={T.close}>
            <Icon id="close" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

/** The window that asks before something is removed or left. `children`: its keys (and what it must say besides). */
export function Ask({ title, body, onCancel, children, ...rest }) {
  const box = useRef(null);
  const id = useId();
  useWindow(true, onCancel, box);
  return (
    <div className="pt-veil pt-mid" onClick={onCancel} {...rest}>
      <div ref={box} className="pt-card pt-ask" role="alertdialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <h2 id={id}>{title}</h2>
        {body && <p>{body}</p>}
        <div className="pt-keys">{children}</div>
      </div>
    </div>
  );
}

/** A switch: a real checkbox under the drawing. `help`: one line under its name. */
export function Toggle({ on, onChange, label, help = null, disabled = false, name }) {
  return (
    <label className={`pt-toggle${disabled ? ' pt-off' : ''}`}>
      <input type="checkbox" checked={on} disabled={disabled} onChange={(event) => onChange(event.target.checked)} data-setting={name} />
      <i />
      <span>
        <b>{label}</b>
        {help && <small>{help}</small>}
      </span>
    </label>
  );
}
