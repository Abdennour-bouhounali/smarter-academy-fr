import { useTranslation } from 'react-i18next';
import { HUB_THEMES } from './hubThemeId';
import { useHubTheme } from './useHubTheme';
import './themePicker.css';

/**
 * « L’allure de ton espace » — the five looks of his space, each shown by a small piece dressed like it, his own marked.
 * Drawn the same in the game's « Mon compte » (HubAccount) and in the window « Réglages » (StudentSettingsPanel); it
 * takes the type and colours of the card it is in. A look changes at once; nothing else of his space changes.
 */
export default function ThemePicker() {
  const { t } = useTranslation('student');
  const { theme, choose, saving, error } = useHubTheme();
  return (
    <div className="tp" data-theme-picker>
      <div className="tp-row" role="radiogroup" aria-label={t('settings.look.title')}>
        {HUB_THEMES.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === theme}
            className={`tp-opt${id === theme ? ' tp-on' : ''}`}
            disabled={saving}
            onClick={() => choose(id)}
            data-hub-theme-option={id}
          >
            <span className={`tp-sw tp-${id}`} aria-hidden="true">
              <i />
            </span>
            <span className="tp-name">{t(`settings.look.${id}`)}</span>
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="tp-err">
          {error}
        </p>
      )}
    </div>
  );
}
