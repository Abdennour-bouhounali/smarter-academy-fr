import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Rich from './Rich';

/** The signs a phone keyboard hides, for the answers that need them. */
const keysOf = (answer) => {
  if (answer.primes) return ['×', '²', '³'];
  if (answer.expr) return [answer.letter ?? 'x', '²', '−', '+'];
  if (answer.factor) return ['(', ')', 'x', '−', '+'];
  if (answer.order) return ['<', '/', '−'];
  if (answer.pi) return ['π'];
  if (answer.turns) return ['°'];
  if (answer.frac || (answer.num !== undefined && answer.num > 0 && answer.num < 1)) return ['/'];
  if (answer.num < 0 || answer.set) return ['−'];
  return [];
};

/**
 * Where an answer is written, or picked. `value`: the text, or the index of the choice (undefined at first).
 * @param {{ question: object, value: string|number|undefined, onChange: (v: string|number) => void, label: string }} o
 */
export default function AnswerBox({ question, value, onChange, label }) {
  const { t } = useTranslation('free');
  const input = useRef(null);
  const { answer, before, after } = question;

  if (answer.pick)
    return (
      <div className="seg" role="group" aria-label={label}>
        {answer.pick.map((choice, n) => (
          <button key={choice} type="button" aria-pressed={value === n} onClick={() => onChange(n)}>
            {choice}
          </button>
        ))}
      </div>
    );

  const write = (sign) => {
    const field = input.current;
    const from = field.selectionStart ?? field.value.length;
    const to = field.selectionEnd ?? from;
    onChange(field.value.slice(0, from) + sign + field.value.slice(to));
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(from + 1, from + 1);
    });
  };
  const keys = keysOf(answer);
  return (
    <div className="abox">
      {before && (
        <span>
          <Rich>{before}</Rich>
        </span>
      )}
      <input
        ref={input}
        className={answer.turns ? 'inp long' : 'inp'}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={answer.turns ? 90 : 40}
        aria-label={label}
      />
      {after && <span>{after}</span>}
      {keys.length > 0 && (
        <span className="keys">
          {keys.map((sign) => (
            // the field keeps its cursor: the key is pressed without taking the focus
            <button
              key={sign}
              type="button"
              aria-label={t('writeSign', { sign })}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => write(sign)}
            >
              {sign}
            </button>
          ))}
        </span>
      )}
    </div>
  );
}
