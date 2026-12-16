import React from 'react';
import ReactDOM from 'react-dom/client';
import { LazyMotion, domAnimation } from 'framer-motion';
import App from './App.jsx';
import './index.css';
import './i18n/index.js';
import { loadPublicPage } from './features/site/PublicPage.jsx';
import { NOT_FOUND, publicPageAt } from './features/site/publicPages.js';
import { storage } from './utils/storage.js';

// the opening screen was lifted above #root by index.html's inline exit before this module ran (build-boot-splash.mjs)

const root = document.getElementById('root');
const start = () =>
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <LazyMotion features={domAnimation}>
        <App />
      </LazyMotion>
    </React.StrictMode>,
  );

// A PUBLIC PAGE is already written in the HTML (vite-plugin-public-pages.js): its code and its texts are awaited, then
// React draws the same page in its place, in one picture. Everything else starts at once. « / » with a session is the
// door of a space, not the visitor's page (HomeRedirect).
const written = root.querySelector('[data-static-page]')?.dataset.staticPage;
const page = written === '404' ? NOT_FOUND : publicPageAt(window.location.pathname);
if (page && !(page.path === '/' && storage.getItem('token'))) loadPublicPage(page).then(start, start);
else start();
