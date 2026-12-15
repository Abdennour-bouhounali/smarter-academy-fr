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

const FONT_ID = 'sa-look-font';
const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800;900&display=swap';
/**
 * Puts the look `id` on <body> (null takes it off) — the one place that does. The four calm looks are set in Nunito, the
 * mockups' type, which his pages already name first; it is loaded only while one of them is worn and its sheet leaves
 * with it, so « jeu » keeps the type it always had (the stack falling to Ubuntu or Segoe UI).
 */
export function wearLook(body, id) {
  if (id) body.dataset.hubTheme = id;
  else delete body.dataset.hubTheme;
  const doc = body.ownerDocument;
  if (!doc) return; // a body with no document around it (a test)
  const link = doc.getElementById(FONT_ID);
  const want = Boolean(id) && id !== 'jeu';
  if (want && !link) {
    const l = doc.createElement('link');
    l.id = FONT_ID;
    l.rel = 'stylesheet';
    l.href = FONT_HREF;
    doc.head.appendChild(l);
  } else if (!want && link) link.remove();
}

/** True in the four looks that keep still (owner's mockups 0,20 B C D: no previews that slide by themselves). */
export const calmLook = () => typeof document !== 'undefined' && !!document.body.dataset.hubTheme && document.body.dataset.hubTheme !== 'jeu';
