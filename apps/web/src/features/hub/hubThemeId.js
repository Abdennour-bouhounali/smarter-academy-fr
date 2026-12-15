/** The ids of the looks and the device's copy of his — alone in this file so the first page load carries no more than
 * this (useStudentSkin reads it before any page of his space); the rest is in hubThemes.js. */
export const HUB_THEMES = ['jeu', 'adouci', 'doux', 'encre', 'verre'];
export const HUB_THEME_KEY = 'sa_hub_theme';

export function cachedHubTheme() {
  try {
    const id = localStorage.getItem(HUB_THEME_KEY);
    return HUB_THEMES.includes(id) ? id : null;
  } catch {
    return null;
  }
}
