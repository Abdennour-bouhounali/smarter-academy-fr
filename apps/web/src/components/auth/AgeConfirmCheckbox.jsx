/**
 * LA CASE DE L'ÂGE (propriétaire, 2026-12-14) : « J'ai 15 ans ou plus, ou un parent est d'accord pour que je crée ce
 * compte. » Elle remplace, à l'inscription d'un élève, la date de naissance et l'adresse du parent. Obligatoire : le
 * serveur refuse le compte sans elle (`ageConfirmed`) et garde l'instant où elle a été cochée (`age_declared_at`).
 *
 * Partagée par l'inscription classique (Register) et la fin d'inscription Google (AuthGoogle), pour que la phrase
 * soit la même aux deux portes.
 */
export default function AgeConfirmCheckbox({ checked, onChange, error, disabled = false, id = 'age-confirmed' }) {
  const errorId = `${id}-error`;

  return (
    <div>
      <div className="check">
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <label htmlFor={id}>J’ai 15 ans ou plus, ou un parent est d’accord pour que je crée ce compte.</label>
      </div>
      {error && (
        <p id={errorId} role="alert" className="hint err">
          {error}
        </p>
      )}
    </div>
  );
}
