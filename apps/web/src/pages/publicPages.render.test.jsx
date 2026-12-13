import { beforeAll, describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import i18n from '../i18n';
import { AuthContext } from '../context/AuthContext';
import Home from './Home';
import Methode from './Methode';
import About from './About';
import FAQ from './FAQ';
import Contact from './Contact';
import ParentsLanding from './ParentsLanding';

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

const PAGES = { Home, Methode, About, FAQ, Contact, ParentsLanding };

describe('the public pages', () => {
  // `parents` is an on-demand namespace: it travels with its page (App.jsx), here it is asked for first.
  beforeAll(() => i18n.loadNamespaces('parents'));

  for (const [name, Page] of Object.entries(PAGES)) {
    it(`${name} speaks French, left to right, with no raw key`, () => {
      const html = render(Page);
      expect(html).not.toMatch(/[\u0600-\u06FF]/);
      expect(html).not.toContain('dir="rtl"');
      expect(html).not.toMatch(/\b(?:method|hero|faq|about|contact|trust|home)\.[a-zA-Z]+\b/);
      expect(html).not.toMatch(/\bBEM\b|dinar|Terminale/i);
    });
  }

  it('Home says that the first 3e lesson is open and the others come soon, never « 0 leçon »', () => {
    // since 2026-11-23 one lesson is published (« Décomposer un nombre en facteurs premiers »): « en préparation »
    // for all of them is false
    const html = render(Home);
    expect(html).toContain('La première leçon de 3e est ouverte');
    expect(html).toContain('les autres arrivent bientôt');
    expect(html).not.toContain('Les leçons de 3e sont en préparation');
    expect(html).not.toMatch(/\b0\s+leçon/);
  });

  it('Méthode is typographic: a written card per station, no screenshot', () => {
    const html = render(Methode);
    expect(html).not.toContain('<img');
    expect(html).toContain('data-method-card="observe"');
    expect(html).toContain('16 = 3 × 5 + 1');
    expect(html).toContain('Je reprends les bases');
  });

  it('the FAQ hides the paid answers while payments are closed', () => {
    const html = render(FAQ);
    expect(html).toContain('La plateforme est-elle payante');
    expect(html).not.toContain('code d’activation');
  });
});
