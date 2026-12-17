/**
 * Remembers, on this device, that the last space opened here was a STUDENT's — so the screens shown BEFORE the account
 * is known (the router's and the guard's waiting screens; the page's opening screen in index.html is in these colours for everyone since 2026-12-15) are already in his
 * game's colours, never white (owner, 2026-12-10: « the student must never see the white style in loading »). Not a
 * right, not a role: a colour. Written by the student's shell, forgotten when another space opens or he signs out.
 */
const KEY = 'sa_student_skin';
export const rememberSkin = () => {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* a closed storage: the first screens stay plain */
  }
};
export const forgetSkin = () => {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem('sa_hub_theme'); // left on devices by the five looks withdrawn on 2026-12-17
  } catch {
    /* noop */
  }
};
export const skinRemembered = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};
