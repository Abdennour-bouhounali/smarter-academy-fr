/* What the opening screen does in the page. Not a module of its own: build-boot-splash.mjs puts it after the drawing
   part of smarter-logo-dive.js (LAYOUTS, END, defs, film, F), minifies both and writes them inline.

   ON A LOAD the film is there only while the site arrives (owner, 2026-12-16: « it is used only on loading, if the
   website is loaded skipped directly »): it leaves at the first picture where the page is ready, wherever it is in its
   story. AFTER A SIGN-IN it plays whole (owner, 2026-12-15): AuthContext calls `window.saOpening()`, which does nothing
   while the film is already on screen. « Passer », a click, Enter, Space or Escape passes it; after it, the logo waits,
   alive, for a page that is not ready — except over a public page, whose text is already in the HTML
   (`[data-static-page]`, VISITOR_SITE.md §2): there its end is its end. Reduced motion and test browsers get the
   finished logo and never wait. */
/* global LAYOUTS, END, defs, film */
/* global F:writable */
const el = document.getElementById('sa-boot');
if (el) {
  const root = document.getElementById('root'), h = document.documentElement, pass = el.querySelector('button');
  const svg = el.querySelector('svg'), asked = /[?&]ouverture(&|=|$)/.test(location.search);
  const keep = !root || asked; // the copy without the app, or `?ouverture` in the address: it stays, to be looked at
  const D = END;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.webdriver && !keep);
  let t = 0, before = 0, since = 0, shape = '', up = false, whole = false;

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
    const over = t >= D;
    if ((ready && (over || !whole)) || (over && root.querySelector('[data-static-page]')) || performance.now() - since > 15000) leave();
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
  if (!still && !keep) window.saOpening = () => { if (!up) { whole = true; open(); } };
}
