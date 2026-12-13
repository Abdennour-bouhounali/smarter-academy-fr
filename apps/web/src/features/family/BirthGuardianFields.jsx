import { useTranslation } from 'react-i18next';
import { authInputClass } from '../../components/auth/AuthShell';
import { needsGuardian } from './age';

/**
 * La date de naissance d'un élève et, avant 15 ans, l'adresse d'un parent (PARENT_SPACE.md §2quater). Le champ du
 * parent n'apparaît QUE quand la date le demande : un élève de 15 ans ou plus ne voit qu'une date. Utilisé par les deux
 * portes de l'inscription (courriel + mot de passe, Google).
 */
export default function BirthGuardianFields({ idPrefix, birthDate, guardianEmail, onChange, errors = {}, disabled = false, tone = 'student' }) {
  const { t } = useTranslation('auth');
  const minor = needsGuardian(birthDate);

  return (
    <>
      <div>
        <label htmlFor={`${idPrefix}-birth`} className="block text-sm font-medium text-slate-700">{t('birth.label')}</label>
        <input
          id={`${idPrefix}-birth`}
          name="birthDate"
          type="date"
          required
          disabled={disabled}
          max={new Date().toISOString().slice(0, 10)}
          autoComplete="bday"
          value={birthDate}
          onChange={(e) => onChange({ birthDate: e.target.value, guardianEmail })}
          aria-invalid={errors.birthDate ? 'true' : undefined}
          className={`mt-1.5 text-start ${authInputClass(tone)}`}
        />
        {errors.birthDate && <p role="alert" className="mt-1.5 text-xs text-red-600">{errors.birthDate}</p>}
      </div>

      {minor && (
        <div data-guardian-field>
          <label htmlFor={`${idPrefix}-guardian`} className="block text-sm font-medium text-slate-700">{t('birth.guardianLabel')}</label>
          <input
            id={`${idPrefix}-guardian`}
            name="guardianEmail"
            type="email"
            required
            disabled={disabled}
            autoComplete="off"
            value={guardianEmail}
            onChange={(e) => onChange({ birthDate, guardianEmail: e.target.value })}
            aria-invalid={errors.guardianEmail ? 'true' : undefined}
            className={`mt-1.5 text-start ${authInputClass(tone)}`}
          />
          {errors.guardianEmail
            ? <p role="alert" className="mt-1.5 text-xs text-red-600">{errors.guardianEmail}</p>
            : <p className="mt-1.5 text-xs text-slate-500">{t('birth.guardianHint')}</p>}
        </div>
      )}
    </>
  );
}
