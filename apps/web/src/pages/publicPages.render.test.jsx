import { beforeAll, describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import catalogue from '../../../../packages/core/curriculum/fr/lessons_3e_2026_2027.json';
import i18n from '../i18n';
import { AuthContext } from '../context/AuthContext';
import Home from './Home';
import Methode from './Methode';
import About from './About';
import FAQ from './FAQ';
import Contact from './Contact';
import ParentsLanding from './ParentsLanding';
import Programme from './Programme';
import NotFound from './NotFound';

const { lessons } = catalogue;

/**
 * The public pages, rendered for a visitor while payments are closed (the PaymentsContext default): French,
 * left to right, no image of the Arabic interface, and no claim the product cannot keep today.
 */
function render(Page) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <AuthContext.Provider value={{ user: null, token: null, loading: false }}>
        <LazyMotion features={domAnimation}>
          <Page />
        </LazyMotion>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

const PAGES = { Home, Methode, About, FAQ, Contact, ParentsLanding, Programme, NotFound };
const open3e = lessons.filter((l) => l.status === 'available');
const said = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('the public pages', () => {
  // `parents` is an on-demand namespace: it travels with its page (App.jsx), here it is asked for first.
  beforeAll(() => i18n.loadNamespaces('parents'));

  for (const [name, Page] of Object.entries(PAGES)) {
    it(`${name} speaks French, left to right, with no raw key`, () => {
      const html = render(Page);
      expect(html).not.toMatch(/[\u0600-\u06FF]/);
      expect(html).not.toContain('dir="rtl"');
      expect(html).not.toMatch(/\b(?:method|hero|faq|about|contact|trust|home|programme|lost)\.[a-zA-Z]+\b/);
      expect(html).not.toMatch(/\bBEM\b|dinar|Terminale/i);
    });
  }

  it('Home counts the lessons of the catalogue, and no more', () => {
    const html = said(render(Home));
    expect(html).toContain(`${open3e.length} leçons de 3e.`);
    expect(html).toContain(`Voir les ${open3e.length} leçons du programme`);
    expect(html).not.toMatch(/\b0\s+leçon/);
    expect(html).not.toMatch(/en préparation|arrivent bientôt/);
  });

  it('Méthode says what happens in the scene, and what surrounds a lesson', () => {
    const html = said(render(Methode));
    for (const s of ['La règle arrive à la fin.', 'Tu découpes', 'Tu remplis', 'Tu t’en sers', 'Une erreur ne donne jamais la réponse.'])
      expect(html).toContain(s);
    expect(html).toContain('le théorème de Pythagore');
  });

  it('Programme names every open lesson of the catalogue, without an account', () => {
    const html = said(render(Programme));
    // no-break spaces are folded by `said` on both sides
    for (const lesson of open3e) expect(html, lesson.code).toContain(said(lesson.title));
  });

  it('the FAQ hides the paid answers while payments are closed', () => {
    const html = render(FAQ);
    expect(html).toContain('La plateforme est-elle payante');
    expect(html).not.toContain('code d’activation');
  });
});
