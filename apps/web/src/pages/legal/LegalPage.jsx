import { NavLink } from 'react-router-dom';

/**
 * LE CADRE DES TROIS PAGES LÉGALES — mentions légales, confidentialité, CGU.
 *
 * Pourquoi un composant partagé : trois documents qui se citent l'un l'autre
 * doivent se RESSEMBLER. Un lecteur qui passe des CGU à la politique de
 * confidentialité doit retrouver la même gouttière, la même échelle de titres
 * et le même pied de page — sinon il croit avoir changé de site.
 *
 * Le cadre ne fournit QUE la mise en page : en-tête, largeur de lecture,
 * navigation entre les trois documents. Le texte juridique vit dans chaque
 * page, parce que c'est lui qui fait foi.
 *
 * Ce composant s'affiche à l'intérieur de MainLayout, qui porte déjà la barre
 * de navigation et le pied de page : il ne doit en ajouter aucun.
 *
 * Le cadre est celui des pages visiteur (site.css, `.legal`) : les quatre documents dans la marge, le texte à côté.
 */

const LEGAL_LINKS = [
  { to: '/mentions-legales', label: 'Mentions légales' },
  { to: '/confidentialite', label: 'Confidentialité' },
  { to: '/cgu', label: 'Conditions d’utilisation' },
  { to: '/protection', label: 'Réserver l’appareil' },
];

/**
 * Un titre de section numéroté, ancrable.
 *
 * L'ancre (`id`) n'est pas décorative : un utilisateur qui exerce ses droits,
 * ou un tiers qui conteste une clause, doit pouvoir désigner un paragraphe
 * précis par une URL plutôt que par « la partie sur les cookies ».
 */
export function LegalSection({ id, number, title, children }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="flex items-baseline gap-3">
        {number != null && <span className="num">{number}.</span>}
        <span className="min-w-0">{title}</span>
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/** Un sous-titre à l'intérieur d'une section. */
export function LegalSubheading({ children }) {
  return <h3>{children}</h3>;
}

/** Un paragraphe de corps de texte. */
export function LegalParagraph({ children }) {
  return <p>{children}</p>;
}

/** Une liste à puces. */
export function LegalList({ children }) {
  return <ul className="dots-list">{children}</ul>;
}

/**
 * Un encadré d'insistance — pour les clauses qu'un lecteur pressé ne doit pas
 * manquer (renonciation au droit de rétractation, absence d'automatisme,
 * consentement parental). Le fond coloré n'a pas de valeur juridique : il
 * signale simplement que la clause engage.
 */
export function LegalCallout({ tone = 'blue', title, children }) {
  return (
    <div className={`callout callout--${tone}`}>
      {title && (
        <p>
          <b>{title}</b>
        </p>
      )}
      <div className="space-y-2">{children}</div>
    </div>
  );
}

/**
 * UN MANQUE À COMBLER PAR L'ÉDITEUR — jamais une valeur inventée.
 *
 * Ce que le code ne dit pas (le prestataire d'envoi des courriels, une durée de
 * conservation que rien n'applique…) n'est pas deviné : la page l'affiche,
 * visiblement, entre crochets, jusqu'à ce que l'éditeur le remplisse. Chaque
 * marque est comptée par `legalPages.render.test.jsx`.
 */
export function LegalTodo({ children }) {
  return <mark data-legal-todo>[À COMPLÉTER : {children}]</mark>;
}

/** Le cadre seul — le guide « Réserver l’appareil aux devoirs » (pages/parent/DeviceGuidePage.jsx) l'emploie aussi. */
export function LegalFrame({ title, intro, updatedAt, children }) {
  return (
    <div className="vs vs-page">
      <div className="wrap legal">
        <aside>
          <nav aria-label="Documents">
            {LEGAL_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <article>
          <h1>{title}</h1>
          {intro && <p className="lead gap">{intro}</p>}
          {updatedAt && <p className="small">Dernière mise à jour : {updatedAt}</p>}
          {children}
        </article>
      </div>
    </div>
  );
}

export default function LegalPage(props) {
  return <LegalFrame {...props} />;
}
