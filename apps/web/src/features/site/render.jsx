/**
 * A public page as HTML, at build time (docs/architecture/VISITOR_SITE.md §2): the same components, the same texts, the
 * same shell as in the browser, seen by someone who has no account. Built and called by vite-plugin-public-pages.js;
 * never part of the site itself.
 */
import { Writable } from 'node:stream';
import { renderToPipeableStream, renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';
import { WorkspaceLayoutProvider } from '../../context/WorkspaceLayoutContext';
import MainLayout from '../../components/layout/MainLayout';
import i18n from '../../i18n/index.js';
import { SITE_SUFFIX } from '../../hooks/useDocumentMeta';
import PublicPage, { loadPublicPage } from './PublicPage';
import { NOT_FOUND, PUBLIC_PAGES } from './publicPages';

const visitor = { user: null, token: null, loading: false };

/** Every page of the list, then the page of a wrong address. */
export const pages = [...PUBLIC_PAGES, NOT_FOUND];

const textOf = (key) => {
  if (!i18n.exists(key)) throw new Error(`le texte « ${key} » n’existe pas`);
  return i18n.t(key);
};

/** React's static render hides an error behind the nearest `Suspense` and writes its fallback: here, it is thrown. */
const firstError = (element) =>
  new Promise((done, fail) => {
    const { pipe } = renderToPipeableStream(element, {
      onError: fail,
      onAllReady: () =>
        pipe(new Writable({ write: (_chunk, _encoding, next) => next(), final: (next) => next(done()) })),
    });
  });

export async function render(page) {
  await loadPublicPage(page);
  const element = (
    <LazyMotion features={domAnimation}>
      <AuthContext.Provider value={visitor}>
        <WorkspaceLayoutProvider>
          <StaticRouter location={page === NOT_FOUND ? '/adresse-inconnue' : page.path}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="*" element={<PublicPage page={page} />} />
              </Route>
            </Routes>
          </StaticRouter>
        </WorkspaceLayoutProvider>
      </AuthContext.Provider>
    </LazyMotion>
  );
  await firstError(element);
  const html = renderToStaticMarkup(element);
  return {
    path: page.path,
    index: page.index,
    title: textOf(`${page.meta}.title`) + SITE_SUFFIX,
    description: textOf(`${page.meta}.description`),
    html,
  };
}
