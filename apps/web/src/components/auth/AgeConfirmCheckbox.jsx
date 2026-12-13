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
    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 text-nav-accent focus:ring-2 focus:ring-nav-accent focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <label htmlFor={id} className="cursor-pointer select-none text-sm leading-relaxed text-slate-700">
          J’ai 15 ans ou plus, ou un parent est d’accord pour que je crée ce compte.
        </label>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
