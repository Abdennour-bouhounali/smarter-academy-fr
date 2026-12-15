/* What the opening screen does in the page. Not a module of its own: build-boot-splash.mjs puts it after the drawing
   part of smarter-logo-dive.js (LAYOUTS, END, defs, film, F), minifies both and writes them inline.

   The FULL film plays at every load of the page and after every sign-in (owner, 2026-12-15: « yes play the full
   video », then « when I load or log in I see only this, no animation »). `window.saOpening()` plays it again:
   AuthContext calls it when someone signs in; it does nothing while the film is already on screen.
   It is never cut by a fast network; « Passer », a click, Enter, Space or Escape passes it; after it, the logo waits,
   alive, for a page that is not ready. Reduced motion and test browsers get the finished logo and never wait. */
/* global LAYOUTS, END, defs, film */
/* global F:writable */
const el = document.getElementById('sa-boot');
if (el) {
  const root = document.getElementById('root'), h = document.documentElement, pass = el.querySelector('button');
  const svg = el.querySelector('svg'), asked = /[?&]ouverture(&|=|$)/.test(location.search);
  const keep = !root || asked; // the copy without the app, or `?ouverture` in the address: it stays, to be looked at
  const D = END;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.webdriver && !keep);
  let t = 0, before = 0, since = 0, shape = '', up = false;

  const draw = () => {
    const n = innerHeight > innerWidth ? 'tall' : 'wide';
    F = LAYOUTS[n];
    if (n !== shape) { shape = n; svg.setAttribute('viewBox', `0 0 ${F.w} ${F.h}`); svg.innerHTML = defs() + '<g></g>'; }
    svg.lastElementChild.innerHTML = film('F', t);
  };
  const leave = () => {
    el.classList.add('sb-out');
    h.classList.remove('sa-booting');
    removeEventListener('keydown', key);
    setTimeout(() => { up = false; el.remove(); }, 450);
  };
  const skip = () => { if (!keep) t = Math.max(t, D); else if (root) leave(); else t = 0; };
  const key = (e) => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); skip(); } };
  /* The application starts on the same thread: a long task delays a picture, it never skips one (50 ms at most).
     Once the film is over the logo needs half the pictures: the rest of the time is the application's. */
  const tick = (now) => {
    if (!up) return;
    requestAnimationFrame(tick);
    const dt = now - before;
    if (t >= D && dt < 30) return;
    before = now;
    if (!still) t += Math.min(dt, 50) / 1000;
    pass.hidden = keep || t >= D;
    draw();
  };
  const look = () => {
    const ready = root.childElementCount > 0 && !document.querySelector('[data-boot-wait]');
    if ((ready && t >= D) || performance.now() - since > 15000) leave();
    else setTimeout(look, 80);
  };
  const open = () => {
    if (up) return;
    up = true;
    t = still ? D : 0;
    before = since = performance.now();
    el.classList.remove('sb-out');
    if (root) document.body.appendChild(el); // above the app: React wipes #root at its first render
    h.classList.add('sa-booting');
    pass.hidden = keep || still;
    addEventListener('keydown', key);
    draw();
    requestAnimationFrame(tick);
    if (!keep) look();
  };
  el.addEventListener('click', skip);
  open();
  if (!still && !keep) window.saOpening = open;
}
