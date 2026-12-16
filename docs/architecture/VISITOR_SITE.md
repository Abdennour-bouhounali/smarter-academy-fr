# The visitor site

The free pages (brevet blanc, Thalès, exercises…): `FREE_CONTENT.md`.

The pages a person without an account reads: what they are, how they become real HTML, what a wrong address answers, and
the Pythagoras scene. Built 2026-12-16 from the approved mockup `docs/reports/mockups/site-visiteurs.html`.

## 1. The look

- Styles: `apps/web/src/features/site/site.css`, every rule under `.vs`; a page is `<div className="vs vs-page">`. The
  font is Manrope (`features/site/manrope.woff2`), served by the site. The pages are light whatever the device asks.
- Texts: `i18n/locales/fr/marketing.json` (`home`, `method`, `programme`, `about`, `faq`, `contact`, `notFound`, `seo`…),
  `parents.json` for `/parents`, `family.json` for `/protection`. The three legal documents keep their text in the JSX.
- Numbers are never typed twice: lessons and chapters come from `virtual:site-chapters` / `virtual:site-programme`
  (`vite.config.js`, read from the catalogue). The ones a sentence writes (« 2 350 exercices », « 50 par leçon », « 13
  chapitres ») are counted again by `pages/publicCopy.test.jsx`, which fails when they stop being true.
- A published lesson needs its place in `features/site/places.json`: the build stops without it.
- The home's strip shows real screens: `features/site/img/<lesson>.webp` + its line in `shots.json`.
- **The price** (`features/site/Price.jsx`, 2026-12-16): the home page and `/parents` write « 0 € » while payments are
  closed and, once open, the price the administrator set (`ACCESS_AND_LIMITS.md` §3), read from the server at each visit.
  The HTML written at build time holds « 0 € »: a search engine that runs no script reads it until the next deploy.
- **When payments open**: « gratuites aujourd’hui » (`seo.home`) becomes false and must be rewritten. The home page, the
  FAQ, `/parents` and `/contact` change by themselves.

## 2. The one list, and the HTML written at build time

`apps/web/src/features/site/publicPages.js` is THE list. From it come the routes (`App.jsx`), one HTML file per page, its
rule in `.htaccess`, `sitemap.xml` and the `noindex` mark.

**Adding a public page**

1. `src/pages/<Page>.jsx`: one `h1`, real text, links as `<Link>`.
2. Its title and description in `marketing.json` › `seo.<key>` (without « — Smarter Academy »), unlike any other page's.
3. One entry in `PUBLIC_PAGES`:

   ```js
   { path: '/brevet/blanc-2027', load: () => import('../../pages/BrevetBlanc2027'), meta: 'marketing:seo.mock2027', index: true },
   ```

Nothing else: no route, no rule, no sitemap line. `index: false` = `noindex` and out of the sitemap. `ns` names the
on-demand i18n namespaces the page needs. Then a link to it from a page, or nobody finds it.

**How** (`apps/web/vite-plugin-public-pages.js`, after `vite-plugin-share-pages.js`): at the end of the build, a small
server build of `features/site/render.jsx` draws each page with the site's own components — menu, page, footer — and
writes `dist/share/<page>.html` (`accueil.html` for « / »): the text in `#root`, its own title, description, canonical,
`og:*`, `twitter:*`, the page's chunk and styles and the font asked for in advance.

- **`dist/index.html` stays the empty shell**: the home's text is never in it. The application's private addresses answer
  `share/app.html`, the same shell marked `noindex`.
- **The build STOPS** when a page cannot be drawn, has not exactly one `h1`, has almost no text, an unfilled `{{…}}`, a
  text hidden by an animation's first state, an image missing from the build, or a title / description already taken.
- **No file of `dist` carries a public path** (BOOKS_STORE.md §6bis: LiteSpeed redirects such a folder).
- The page must render without a browser: no `window`, storage or canvas while rendering. What needs one starts in an
  effect, and its place holds a sentence of real text (`Puzzle.jsx`, `SceneBox.jsx`).
- The renderer is imported by its plain file name: with a `?query`, its chunks would import a SECOND copy of the contexts.

**In the browser**: `main.jsx` waits for the page's code and texts, then React draws the same page in the place of the
written one, in one picture (`createRoot`, not hydration). Measured on the 17 pages at 1366×768 and 390×844: always one
`h1`, never the two copies together. « / » with a session: an inline script takes the sales page away before it shows, and
`HomeRedirect` opens the space. The opening film covers the page only while it loads (STUDENT_HUB.md §2quater).

## 3. The Pythagoras scene of « La méthode »

`features/site/pythagore/`: `PythagoreScene.jsx`, `SceneFrame.jsx` (the frame), `scene.js` (what happens), `engine.js`
(hands, sounds, drawing loop), `voice.js` (Zéro's sentences), `pythagore.css` (every class begins with `py-`). The frame and
the engine also play the scenes of the chapter pages (`FREE_CONTENT.md`). The owner chose Pythagoras among six rules; it is played with the
opening film's own drawings (`virtual:logo-film`, patched in memory from `scripts/brand/smarter-logo-dive.js`: never a
second copy).

- **Played in the page** (owner, 2026-12-16), full screen only on its key; Escape comes back.
- **As soon as it is seen, a hand shows the gesture** with « Fais glisser », until the first touch.
- The voice speaks only after the first touch. It runs only while it is on the screen.
- When the triangle changes, the five pieces wait for the release, then are laid ONCE.
- Sounds: `public/sounds/pythagore/` (`SOURCES.md`), voice in `voice/` (`manifest.json`). Not synthesised at run time.

The home's puzzle (`Puzzle.jsx`, `puzzle.js`) is a separate, lighter piece: five pieces slid into the big square. A piece
is put on top BEFORE it takes the pointer: moving an element in the page releases the pointer, and the piece froze.

## 4. The rules of the server, and the 404

`public/.htaccess` is the model; `# @public-pages` is replaced, in `dist/.htaccess`, by one rule per public page and one
per address of the application. **There is no rule « everything else → index.html ».**

- The application's addresses are read from `App.jsx` itself: each `<Route path="/…">`; one that holds other routes, and
  `/courses` (the lessons), opens everything below it. A new top-level route needs nothing here.
- What no rule names answers a real **404** with `share/404.html` (`pages/NotFound.jsx`). Inside the application
  (`/espace/…`), an unknown address still answers 200 with the `noindex` shell: only React knows it is wrong.
- `/index.html` → 301 to « / ».
- `deploy.yml` opens one address of each kind after a deployment, a wrong one included.

## 5. Checks

- `vite-plugin-public-pages.test.js`: the list, each page drawn, no link to an address that does not exist, the files, the
  sitemap, the rules, **every route of `App.jsx` covered**, the 404.
- `pages/publicPages.render.test.jsx`, `publicCopy.test.jsx`, `ParentsLanding.test.jsx`, `legal/*`.
- Walk: `apps/web/e2e/parents-landing.mjs`.
- `vite preview` does not read `.htaccess`. The rules were played on a local Apache 2.4 (2026-12-16), **never on
  LiteSpeed**, the production server.
