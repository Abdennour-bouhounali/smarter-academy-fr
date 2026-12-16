import { lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n/index.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const ready = new Map();
const asked = new Map();

/**
 * Loads a page of `publicPages.js` with its texts. main.jsx awaits it BEFORE React's first picture, so the page drawn by
 * React replaces the same page already written in the HTML, at once, without an empty moment between the two.
 */
export function loadPublicPage(page) {
  if (!asked.has(page.path)) {
    const wait = Promise.all([page.load(), ...(page.ns ?? []).map((ns) => i18n.loadNamespaces(ns))]).then(
      ([module]) => {
        const Page = module.default;
        // Title and description live with the page: they read the same texts, once those are there.
        const View = () => {
          const { t } = useTranslation();
          useDocumentMeta(t(`${page.meta}.title`), t(`${page.meta}.description`));
          return <Page />;
        };
        ready.set(page.path, View);
        return { default: View };
      },
    );
    asked.set(page.path, wait);
    wait.catch(() => asked.delete(page.path)); // a failed download may be asked again
  }
  return asked.get(page.path);
}

const lazyPages = new Map();
const lazyPage = (page) => {
  if (!lazyPages.has(page.path))
    lazyPages.set(
      page.path,
      lazy(() => loadPublicPage(page)),
    );
  return lazyPages.get(page.path);
};

/** The element of a public route. `React.lazy` always waits one turn, even for a module already here: `ready` does not. */
export default function PublicPage({ page }) {
  const [Page] = useState(() => ready.get(page.path) ?? lazyPage(page));
  return <Page />;
}
