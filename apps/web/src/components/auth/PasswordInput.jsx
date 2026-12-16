import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';

/** A password that can be read while it is typed. The rest of the props goes to the field. */
export default function PasswordInput({ onChange, ...field }) {
  const { t } = useTranslation('auth');
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="pw">
      <input
        {...field}
        type={shown ? 'text' : 'password'}
        required
        className="inp"
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" onClick={() => setShown(!shown)} aria-label={t(shown ? 'hidePassword' : 'showPassword')}>
        <Icon size={22} aria-hidden="true" />
      </button>
    </div>
  );
}
