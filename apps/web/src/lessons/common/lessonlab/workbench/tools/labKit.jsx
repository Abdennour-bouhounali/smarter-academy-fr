/**
 * THE LAB'S KIT — what every atelier of « Mon labo » is made of, so that six tools read as ONE lab (owner, 2026-12-03:
 * « the labo … is the place where the student must have many many options to try … real life example too »).
 *   <Atelier>     the frame: the formula line on top (centred), the wall of SITUATIONS on the left, the stage, a side panel
 *   <Situations>  real-life cards (a picture, a name, one sentence); the first card is always « À moi », the free mode
 *   <Stepper>     − value + (keyboard: ← →; held, it repeats; a wide one is typed), <Slider> a range with its value, <Chips> one choice among a few, <Tabs>
 *   <Panel>       a titled white card; <Tex> a formula (KaTeX); <Go> the wide action button
 * Nothing here asks, counts or keeps anything. The look: `labKit.css` (pale decor; colour belongs to what he handles).
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { attachHoldRepeat } from '../../../holdRepeat';
import './labKit.css';

/** A formula. `children` is LaTeX without the dollars. */
export const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;

/** The frame of an atelier. `id` is the tool's id (the walk's `data-lab-tool`); `data` its state, as data attributes. */
export function Atelier({ id, formula, situations, side, data = {}, children }) {
  return (
    <div className="lk-root" data-lab-tool={id} {...data}>
      <div className="lk-formula" data-lab-formula>
        {formula}
      </div>
      <div className={`lk-body${situations ? '' : ' lk-body--wide'}${side ? '' : ' lk-body--noside'}`}>
        {situations}
        <div className="lk-stage">{children}</div>
        {side ? <aside className="lk-side">{side}</aside> : null}
      </div>
    </div>
  );
}

/** The wall of situations. `items`: [{ id, icon (an emoji or a node), name, line }]; `on` the chosen id. */
export function Situations({ title = 'Dans la vraie vie', items, on, onPick }) {
  return (
    <nav className="lk-rail" aria-label={title}>
      <h4 className="lk-cap">{title}</h4>
      <div className="lk-cards">
        {items.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`lk-card${s.id === on ? ' is-on' : ''}`}
            aria-pressed={s.id === on}
            onClick={() => onPick(s.id)}
            data-lab-situation={s.id}
          >
            <span className="lk-card__icon" aria-hidden="true">
              {s.icon}
            </span>
            <span className="lk-card__text">
              <b>{s.name}</b>
              {s.line ? <small>{s.line}</small> : null}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

/** From how many presses a stepper must also be TYPED (owner, 2026-12-05: nobody presses « + » 150 times). */
export const TYPED_FROM = 12;
/** What he typed, as a number: a comma or a point, a − or a hyphen, spaces between thousands. `null`: not a number. */
export function typedNumber(text) {
  const clean = String(text ?? '')
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(clean)) return null;
  return Number(clean);
}
/** The value of the stepper's own grid (its `value`, then steps of `step`) nearest to what he typed, within its range. */
export function snapTyped(typed, { value, min = -Infinity, max = Infinity, step = 1 }) {
  const near = value + Math.round((typed - value) / step) * step;
  return Math.min(max, Math.max(min, Math.round(near * 1000) / 1000));
}

/**
 * − value +. `name` is the hook (`data-lab-step="<name>-"`, `"<name>+"`, `data-lab-value="<name>"`). A − or a + that is
 * HELD repeats, faster and faster (`holdRepeat.js`). A stepper of more than `TYPED_FROM` presses from end to end is
 * also TYPED: he clicks its value (`data-lab-typable`), writes the number, Entrée — it lands on the nearest value of
 * the stepper's grid, within its range.
 */
export function Stepper({ name, label, value, show, onStep, min = -Infinity, max = Infinity, step = 1 }) {
  const move = (d) => onStep(Math.min(max, Math.max(min, Math.round((value + d * step) * 1000) / 1000)));
  const row = useRef(null);
  const [draft, setDraft] = useState(null); // what he is typing; null: he is not
  useEffect(() => attachHoldRepeat(row.current, 'button'), []);
  const typable = !((max - min) / step <= TYPED_FROM);
  const key = (e) => {
    if (draft !== null) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') move(-1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') move(1);
    else if (typable && /^[\d-]$/.test(e.key)) setDraft(e.key);
    else return;
    e.preventDefault();
  };
  const commit = () => {
    const typed = typedNumber(draft);
    setDraft(null);
    if (typed === null) return;
    const next = snapTyped(typed, { value, min, max, step });
    if (next !== value) onStep(next);
  };
  return (
    <div className="lk-stepper" role="group" aria-label={typeof label === 'string' ? label : name} onKeyDown={key}>
      {label ? <span className="lk-stepper__label">{label}</span> : null}
      <span className="lk-stepper__row" ref={row}>
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={value <= min}
          data-lab-step={`${name}-`}
          aria-label="Moins"
        >
          −
        </button>
        <output
          data-lab-value={name}
          data-lab-typable={typable ? '' : undefined}
          className={typable ? 'is-typable' : undefined}
          title={typable ? 'Clique pour taper le nombre' : undefined}
          onClick={typable && draft === null ? () => setDraft('') : undefined}
        >
          {draft === null ? (
            (show ?? value)
          ) : (
            <input
              autoFocus
              inputMode="decimal"
              aria-label="Tape le nombre"
              data-lab-type={name}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commit();
                else if (e.key === 'Escape') setDraft(null);
                e.stopPropagation();
              }}
            />
          )}
        </output>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={value >= max}
          data-lab-step={`${name}+`}
          aria-label="Plus"
        >
          +
        </button>
      </span>
    </div>
  );
}

/** A range he drags; its value is written beside it. */
export function Slider({ name, label, value, show, onChange, min, max, step = 1 }) {
  return (
    <label className="lk-slider">
      <span className="lk-slider__label">
        {label} <output>{show ?? value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        data-lab-slider={name}
      />
    </label>
  );
}

/** One choice among a few. `items`: [{ id, label }]. */
export function Chips({ name, items, on, onPick, label }) {
  return (
    <div className="lk-chips" role="group" aria-label={label ?? name}>
      {label ? <span className="lk-chips__label">{label}</span> : null}
      {items.map((c) => (
        <button
          key={c.id}
          type="button"
          className={`lk-chip${c.id === on ? ' is-on' : ''}`}
          aria-pressed={c.id === on}
          onClick={() => onPick(c.id)}
          data-lab-chip={`${name}:${c.id}`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

/** The views of an atelier, as tabs above the stage. `items`: [{ id, label }]. */
export function Tabs({ items, on, onPick }) {
  return (
    <div className="lk-tabs" role="tablist">
      {items.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === on}
          className={`lk-tab${t.id === on ? ' is-on' : ''}`}
          onClick={() => onPick(t.id)}
          data-lab-tab={t.id}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** A titled card. */
export function Panel({ title, children, className = '', ...rest }) {
  return (
    <section className={`lk-panel ${className}`} {...rest}>
      {title ? <h4 className="lk-cap">{title}</h4> : null}
      {children}
    </section>
  );
}

/** The wide action button of an atelier: it sits next to what he just set. */
export function Go({ children, onClick, disabled, quiet, ...rest }) {
  return (
    <button
      type="button"
      className={`lk-go${quiet ? ' lk-go--quiet' : ''}`}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
