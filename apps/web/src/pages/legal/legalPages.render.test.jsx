import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LazyMotion, domAnimation } from 'framer-motion';
import Confidentialite from './Confidentialite';
import CGU from './CGU';
import MentionsLegales from './MentionsLegales';

/**
 * LES TROIS PAGES LÉGALES, RENDUES — ce qu'un parent lit vraiment (build du 2026-12-13).
 *
 * Elles disent ce que le CODE fait depuis l'espace parent : l'accord du parent avant 15 ans, les 7 jours puis la
 * suppression, le résumé du dimanche et la façon de l'arrêter, le détail « jamais ce qu'il a tapé ». Les phrases de
 * l'ancien site que le code a rendues fausses (« aucun recueil du consentement parental », « aucune date de naissance
 * n'est demandée », une offre à 35 € alors que le paiement est fermé…) ne doivent pas revenir. Ce que le code ne dit
 * pas reste une marque « À COMPLÉTER » visible, jamais une valeur inventée.
 */
const render = (Page) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <LazyMotion features={domAnimation}>
        <Page />
      </LazyMotion>
    </MemoryRouter>,
  );

// Tags out, every space (the no-break ones of French typography included) folded to one plain space.
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('la politique de confidentialité', () => {
  const html = render(Confidentialite);
  const said = text(html);

  it('ouvre sur « En bref », puis une partie écrite pour l’élève, puis « Si votre enfant a moins de 15 ans »', () => {
    const brief = said.indexOf('En bref');
    const child = said.indexOf('Pour toi, l’élève');
    const under15 = said.indexOf('Si votre enfant a moins de 15 ans');
    expect(brief).toBeGreaterThan(-1);
    expect(child).toBeGreaterThan(brief);
    expect(under15).toBeGreaterThan(child);
  });

  it('dit l’accord du parent tel que le code le fait : 15 ans, rappel au 3e jour, suppression à 7 jours ou au refus', () => {
    expect(said).toMatch(/Avant 15 ?\s?ans, il faut l’accord d’un parent/);
    expect(said).toMatch(/Un rappel part le 3 ?e jour/);
    expect(said).toMatch(/au bout de 7 jours, le compte de l’enfant est supprimé/);
    expect(said).toContain('son compte et tout son travail sont supprimés aussitôt');
    expect(said).toContain('Sa date de naissance');
  });

  it('dit ce que voit le parent, et jamais ce que l’enfant a tapé', () => {
    expect(said).toContain('Jamais la réponse qu’il a tapée.');
    expect(said).toMatch(/Il ne voit jamais ce que l’enfant a écrit/);
    expect(said).toContain('code à 4 chiffres');
  });

  it('dit comment arrêter le résumé du dimanche', () => {
    expect(said).toContain('Le résumé du dimanche');
    expect(said).toMatch(/Pour l’arrêter.{0,40}votre espace parent, puis « Compte »/);
  });

  it('nomme les polices de Google et Stripe, et dit que la carte ne passe jamais par nous', () => {
    expect(said).toContain('Google Fonts');
    expect(said).toContain('Stripe Payments Europe');
    expect(said).toContain('nous ne la voyons pas et ne la gardons pas');
    expect(said).not.toMatch(/€|Premium/);
  });

  it('ne répète aucune phrase que le code a rendue fausse', () => {
    for (const faux of [
      /aucun formulaire de consentement parental/i,
      /Aucune date de naissance n’est demandée/i,
      /aucun mécanisme de purge automatique/i,
      /réinitialisation autonome du mot de passe n’est pas/i,
      /lycée/i,
    ]) {
      expect(said).not.toMatch(faux);
    }
  });

  it('montre chaque manque comme une marque à compléter, et ne prétend aucune relecture juridique', () => {
    const todos = html.match(/data-legal-todo/g) ?? [];
    expect(todos.length).toBeGreaterThanOrEqual(4);
    expect(said).toContain('[À COMPLÉTER : le prestataire qui envoie les e-mails');
    expect(said).not.toMatch(/relu(e)? par (un|notre) (avocat|juriste)|validée? juridiquement/i);
  });
});

describe('les conditions générales d’utilisation', () => {
  const said = text(render(CGU));

  it('décrivent l’accord du parent et les conditions de vente, sans recopier un prix', () => {
    expect(said).toContain('Avant 15 ans');
    for (const term of ['Qui achète', 'Prix et durée', 'Arrêter le renouvellement', '14 jours à compter de l’achat', 'Stripe']) {
      expect(said).toContain(term);
    }
    expect(said).not.toMatch(/€|Premium|lycée|À COMPLÉTER : les conditions/);
    expect(said).not.toMatch(/aucun recueil automatisé du consentement parental/i);
    expect(said).not.toMatch(/réinitialisation autonome du mot de passe n’est pas/i);
  });

  it('disent que le parent supprime le compte de son enfant depuis son espace', () => {
    expect(said).toContain('supprime le compte de son enfant depuis son espace parent');
  });
});

describe('les mentions légales', () => {
  it('ne parlent plus d’une offre Premium', () => {
    const said = text(render(MentionsLegales));
    expect(said).not.toMatch(/Premium|abonnement/);
    expect(said).toContain('Hostinger');
  });
});
