import { Link } from 'react-router-dom';
import LegalPage, {
  LegalSection,
  LegalSubheading,
  LegalParagraph,
  LegalList,
  LegalCallout,
  LegalTodo,
} from './LegalPage';

/**
 * CONDITIONS GÉNÉRALES D'UTILISATION.
 *
 * Ce texte décrit le service TEL QU'IL EST. Toute clause qui décrirait une
 * fonctionnalité inexistante (période d'essai, quota,
 * suppression en libre-service) serait un engagement invérifiable : elle n'a
 * pas sa place ici.
 *
 * Version affichée : elle doit correspondre à `terms_version` dans
 * apps/api/config/legal.php. Modifier le fond de cette page impose d'y faire
 * évoluer la date — sans quoi on change ce que les élèves sont réputés avoir
 * accepté.
 */

const EMAIL = 'contact@smarter-academy.fr';
const UPDATED_AT = '16 décembre 2026';

function Mail() {
  return (
    <a href={`mailto:${EMAIL}`} className="text-blue-600 hover:text-blue-700 underline underline-offset-2">
      {EMAIL}
    </a>
  );
}

function A({ to, children }) {
  return (
    <Link to={to} className="text-blue-600 hover:text-blue-700 underline underline-offset-2">
      {children}
    </Link>
  );
}

export default function CGUPage() {
  return (
    <LegalPage
      title="Conditions générales d’utilisation"
      intro="Ces conditions définissent les règles d’accès et d’utilisation de la plateforme Smarter Academy. En créant un compte, vous les acceptez."
      updatedAt={UPDATED_AT}
    >
      <LegalSection id="objet" number="1" title="Objet">
        <LegalParagraph>
          Les présentes conditions générales d’utilisation (les « CGU ») régissent l’accès et l’utilisation de la
          plateforme Smarter Academy, accessible à l’adresse smarter-academy.fr, éditée par Abdennour BOUHOUNALI,
          entrepreneur individuel (voir les <A to="/mentions-legales">mentions légales</A>).
        </LegalParagraph>
        <LegalParagraph>
          Elles constituent le contrat entre l’éditeur, ci-après « nous », et toute personne qui crée un compte ou
          utilise le service, ci-après « vous » ou « l’élève ». La création d’un compte vaut acceptation pleine et
          entière des CGU dans leur version en vigueur, dont la date figure en haut de cette page.
        </LegalParagraph>
        <LegalParagraph>
          Le traitement des données personnelles est décrit dans un document distinct : la{' '}
          <A to="/confidentialite">politique de confidentialité</A>, qui fait partie intégrante de l’accord.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="service" number="2" title="Description du service">
        <LegalParagraph>
          Smarter Academy est une plateforme d’apprentissage des mathématiques destinée aux élèves du collège. Elle
          propose :
        </LegalParagraph>
        <LegalList>
          <li>
            des leçons interactives organisées par niveau et par domaine du programme, dans lesquelles l’élève manipule
            des figures et des modèles plutôt que de lire un cours ;
          </li>
          <li>des exercices avec correction, indices et vérification des réponses ;</li>
          <li>
            un suivi de progression : avancement par leçon, scores, maîtrise par point d’apprentissage, sessions de
            diagnostic ;
          </li>
          <li>un carnet de notes personnelles ;</li>
          <li>un espace parent, où le parent suit le travail de son enfant et reçoit un résumé chaque dimanche ;</li>
          <li>
            un bouton de signalement permettant de nous remonter une erreur dans un énoncé ou un dysfonctionnement.
          </li>
        </LegalList>
        <LegalParagraph>
          Le service est fourni en ligne, sans installation, depuis un navigateur récent et une connexion internet, qui
          restent à votre charge. Il évolue de façon continue : des leçons, des niveaux et des fonctionnalités peuvent
          être ajoutés, modifiés ou retirés.
        </LegalParagraph>
        <LegalParagraph>
          Smarter Academy est un outil de travail complémentaire. Il ne constitue ni un établissement d’enseignement, ni
          un service de soutien scolaire individualisé, ni une préparation garantissant un résultat à un examen.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="inscription" number="3" title="Inscription et compte">
        <LegalParagraph>
          L’accès aux contenus suppose la création d’un compte. Un élève ou un professeur le crée avec une adresse
          e-mail et un mot de passe, ou par « Continuer avec Google » ; dans ce second cas, Google nous transmet un
          identifiant stable, votre adresse e-mail, votre prénom et votre nom, et aucun mot de passe n’est créé chez
          nous. Un élève donne aussi sa date de naissance. Un parent entre sans mot de passe, par un lien envoyé à son
          adresse e-mail ; il peut créer le compte de son enfant, qui entre alors avec un code d’accès.
        </LegalParagraph>
        <LegalParagraph>
          Vous vous engagez à fournir des informations exactes, notamment une adresse e-mail valide : elle sert à
          vérifier le compte et à vous contacter. Un lien de vérification, signé et à durée limitée, vous est envoyé.
        </LegalParagraph>
        <LegalSubheading>Confidentialité des identifiants</LegalSubheading>
        <LegalParagraph>
          Le compte est strictement personnel. Vous êtes responsable de la confidentialité de vos identifiants et de
          toute activité réalisée depuis votre compte. Le partage d’un compte entre plusieurs élèves est interdit. Si
          vous suspectez un accès non autorisé, prévenez-nous à <Mail />.
        </LegalParagraph>
        <LegalCallout tone="amber" title="Mot de passe oublié">
          <p>
            La page « Mot de passe oublié », sous le formulaire de connexion, vous envoie un lien pour en choisir un
            nouveau. Si vous perdez l’accès à votre adresse e-mail, écrivez-nous à <Mail />.
          </p>
        </LegalCallout>
      </LegalSection>

      <LegalSection id="public" number="4" title="Conditions d’accès et public concerné">
        <LegalParagraph>
          Le service s’adresse aux élèves du collège, à leurs parents et à leurs professeurs. Un élève crée lui-même son
          compte, ou son parent le crée pour lui.
        </LegalParagraph>
        <LegalCallout tone="indigo" title="Le même enseignement pour tous">
          <p>
            Un élève mineur et un élève majeur disposent exactement du <strong>même service pédagogique</strong> : les
            mêmes leçons, les mêmes exercices, la même progression, la même interface et les mêmes fonctionnalités.
            L’âge ne restreint aucun contenu et ne modifie en rien l’expérience d’apprentissage.
          </p>
          <p>
            Les précisions de l’article 4 bis sont d’ordre <strong>juridique</strong> — l’accord du parent avant 15 ans
            — et non pédagogique.
          </p>
        </LegalCallout>
        <LegalSubheading>Usage interdit</LegalSubheading>
        <LegalParagraph>Sont notamment proscrits :</LegalParagraph>
        <LegalList>
          <li>l’extraction ou la copie massive, manuelle ou automatisée, des leçons et des exercices ;</li>
          <li>toute tentative de contourner les contrôles d’accès ;</li>
          <li>toute action de nature à perturber le fonctionnement du service ou à en dégrader la sécurité ;</li>
          <li>
            l’utilisation du carnet de notes ou du formulaire de signalement pour publier des contenus illicites,
            injurieux ou sans rapport avec le travail scolaire.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection id="mineurs" number="4 bis" title="Élèves mineurs">
        <LegalParagraph>
          Smarter Academy est conçue pour des collégiens : la plupart de ses utilisateurs sont mineurs. Les leçons et
          les exercices sont les mêmes pour tous ; l’âge ne restreint aucun contenu.
        </LegalParagraph>

        <LegalSubheading>Avant 15 ans : l’accord du parent</LegalSubheading>
        <LegalParagraph>
          L’inscription d’un élève lui demande sa date de naissance. Avant 15 ans, elle exige aussi l’adresse e-mail
          d’un parent, qui reçoit une demande d’accord. Pendant l’attente, l’élève peut déjà travailler. Sans réponse au
          bout de 7 jours, ou si le parent refuse, le compte de l’enfant et son travail sont supprimés. Le parent peut
          aussi créer lui-même le compte de son enfant : ce geste vaut accord, et il accepte alors les présentes CGU
          pour son enfant.
        </LegalParagraph>
        <LegalParagraph>
          Le parent qui a donné son accord peut le retirer à tout moment depuis son espace (le compte de l’enfant est
          alors fermé), ou supprimer le compte de son enfant. Le détail figure dans la{' '}
          <A to="/confidentialite">politique de confidentialité</A>, article 3.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="offres" number="5" title="Gratuité et paiement">
        <LegalParagraph>
          La création d’un compte est gratuite et <strong>ne demande aucune carte bancaire</strong>.
        </LegalParagraph>
        <LegalParagraph>
          Certains contenus sont payants. Tant que le paiement en ligne est fermé, rien n’est vendu et il n’y a rien à
          payer. Quand il est ouvert, les conditions ci-dessous s’appliquent à chaque achat.
        </LegalParagraph>
        <LegalSubheading>Qui achète</LegalSubheading>
        <LegalParagraph>
          L’achat est réservé à une personne majeure : le parent de l’élève, l’élève s’il a 18 ans ou plus, ou le
          représentant d’un établissement. Le parent peut payer depuis son propre espace.
        </LegalParagraph>
        <LegalSubheading>Prix et durée</LegalSubheading>
        <LegalParagraph>
          Le prix, en euros, et la durée sont affichés avant le paiement ; c’est ce prix qui est débité. Selon l’offre,
          l’accès est vendu :
        </LegalParagraph>
        <LegalList>
          <li>
            <strong>par abonnement</strong>, au mois ou à l’année : il se renouvelle à chaque échéance, au prix du
            premier paiement hors réduction de parrainage, jusqu’à ce que vous l’arrêtiez ;
          </li>
          <li>
            <strong>en une seule fois</strong>, jusqu’à une date affichée : rien ne se renouvelle ;
          </li>
          <li>
            <strong>pour un groupe</strong>, en une seule fois : l’acheteur reçoit un code à partager, valable pour le
            nombre d’élèves payé et jusqu’à la date affichée.
          </li>
        </LegalList>
        <LegalParagraph>
          Un changement de prix ne touche pas un accès déjà payé. Une réduction de parrainage s’applique à un paiement ;
          elle n’est jamais versée en argent.
        </LegalParagraph>
        <LegalSubheading>Paiement</LegalSubheading>
        <LegalParagraph>
          Le paiement se fait par carte bancaire, sur la page sécurisée de notre prestataire Stripe. Nous ne recevons
          jamais le numéro de la carte. L’accès s’ouvre dès que Stripe nous confirme le paiement.
        </LegalParagraph>
        <LegalSubheading>Arrêter le renouvellement</LegalSubheading>
        <LegalParagraph>
          Celui qui paie arrête le renouvellement quand il veut, en ligne et sans frais, sur la page « Abonnement » de
          son espace. L’accès reste ouvert jusqu’à la fin de la période payée, et rien d’autre n’est débité.
        </LegalParagraph>
        <LegalSubheading>Droit de rétractation : 14 jours</LegalSubheading>
        <LegalParagraph>
          Le consommateur dispose de <strong>14 jours à compter de l’achat</strong> pour changer d’avis, sans donner de
          raison, même si l’accès a déjà été utilisé. Il suffit de nous l’écrire à <Mail />, par exemple : « Je me
          rétracte de mon achat du 3 janvier, pour le compte de Lina ». Nous remboursons la totalité du paiement sur la
          carte utilisée, au plus tard 14 jours après votre message, et l’accès payant se ferme.
        </LegalParagraph>
        <LegalParagraph>
          Le contrôle de l’accès aux contenus est effectué par le serveur : un contenu qui ne vous est pas ouvert est
          refusé, et non simplement masqué.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="propriete" number="6" title="Propriété intellectuelle">
        <LegalParagraph>
          L’ensemble des contenus de la plateforme — leçons, énoncés, corrections, figures interactives, illustrations,
          code source, interface, charte graphique et marque « Smarter Academy » — est protégé par le droit de la
          propriété intellectuelle et demeure la propriété de l’éditeur.
        </LegalParagraph>
        <LegalParagraph>
          L’inscription vous concède un droit d’usage <strong>personnel, non exclusif et non transférable</strong>,
          limité à la durée de votre compte et à un usage pédagogique et non commercial. Aucun autre droit ne vous est
          cédé.
        </LegalParagraph>
        <LegalParagraph>
          Sont notamment interdites, sauf autorisation écrite préalable, la reproduction, la diffusion, la revente, la
          mise en ligne et l’exploitation de tout ou partie des contenus, y compris par capture d’écran, par recopie
          d’énoncés ou par extraction automatisée de la base de leçons et d’exercices.
        </LegalParagraph>
        <LegalParagraph>
          Les notes personnelles que vous rédigez dans le carnet vous appartiennent. Vous nous concédez uniquement le
          droit technique de les stocker et de vous les restituer.
        </LegalParagraph>
        <LegalParagraph>
          Les programmes scolaires officiels auxquels les contenus se réfèrent relèvent de leurs auteurs respectifs.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="qualite" number="7" title="Qualité des contenus">
        <LegalParagraph>
          Les contenus sont rédigés et relus avec soin, en référence aux programmes officiels en vigueur. Nous ne
          garantissons cependant pas qu’ils soient exempts de toute erreur, ni qu’ils correspondent en permanence à
          l’état le plus récent des programmes, ni aux attentes particulières d’un enseignant ou d’un établissement.
        </LegalParagraph>
        <LegalParagraph>
          Le service est fourni dans le cadre d’une obligation de moyens. Aucun résultat scolaire, aucune note et aucune
          réussite à un examen ne sont garantis : la progression dépend du travail de l’élève.
        </LegalParagraph>
        <LegalParagraph>
          Si vous repérez une erreur, utilisez le bouton « Signaler » présent dans les leçons : ce signalement nous
          transmet la catégorie du problème, votre remarque, le contexte de la leçon et un diagnostic technique limité
          (navigateur, système d’exploitation, taille d’écran, version de l’application). Les corrections sont apportées
          au fil de l’eau.
        </LegalParagraph>
        <LegalSubheading>Disponibilité</LegalSubheading>
        <LegalParagraph>
          Nous nous efforçons d’assurer la continuité du service sans nous y engager de façon permanente. L’accès peut
          être interrompu pour maintenance, mise à jour ou en cas d’incident technique, y compris chez notre hébergeur.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="donnees" number="8" title="Données personnelles">
        <LegalParagraph>
          Les données que vous nous confiez sont traitées conformément au Règlement général sur la protection des
          données. La nature des données collectées, les finalités poursuivies, les bases légales, les durées de
          conservation et les modalités d’exercice de vos droits sont décrites dans la{' '}
          <A to="/confidentialite">politique de confidentialité</A>.
        </LegalParagraph>
        <LegalParagraph>
          En synthèse : nous ne collectons que ce qui est nécessaire au fonctionnement du compte et de la progression,
          nous n’utilisons ni traceur publicitaire ni mesure d’audience, et nous ne vendons ni ne cédons vos données.
        </LegalParagraph>
        <LegalParagraph>
          Ce que chacun peut faire lui-même depuis son espace, et ce qui se demande à <Mail />, est décrit dans la
          politique de confidentialité, article 10. Les demandes écrites reçoivent une réponse dans le délai d’un mois
          prévu par la réglementation.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="modification" number="9" title="Modification des CGU">
        <LegalParagraph>
          Nous pouvons modifier les présentes CGU, notamment pour tenir compte de l’évolution du service ou de la
          réglementation. Chaque version porte une date, affichée en haut de cette page. C’est cette version que le
          serveur enregistre lorsque vous acceptez le document : les acceptations déjà recueillies conservent leur
          version d’origine, de sorte qu’il est toujours possible de savoir quel texte précis chacun a accepté.
        </LegalParagraph>
        <LegalParagraph>
          Aujourd’hui, la plateforme ne vous prévient pas d’elle-même d’une nouvelle version et ne vous redemande pas
          votre accord.{' '}
          <LegalTodo>
            comment les utilisateurs sont prévenus d’une nouvelle version, et ce qui se passe s’ils la refusent
          </LegalTodo>{' '}
          Si vous refusez une nouvelle version, vous pouvez cesser d’utiliser le service et demander la suppression de
          votre compte.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="resiliation" number="10" title="Résiliation et suppression du compte">
        <LegalSubheading>À votre initiative</LegalSubheading>
        <LegalParagraph>Vous pouvez cesser d’utiliser le service à tout moment.</LegalParagraph>
        <LegalCallout tone="amber" title="Comment supprimer un compte">
          <p>
            Le parent qui a donné son accord pour son enfant supprime le compte de son enfant depuis son espace parent,
            en retapant son prénom. Pour tout autre compte — élève, parent ou professeur —, la suppression se demande à{' '}
            <Mail /> depuis l’adresse e-mail associée au compte : elle est traitée à la main, dans le délai d’un mois
            prévu par le RGPD. Voir la <A to="/confidentialite">politique de confidentialité</A>.
          </p>
        </LegalCallout>
        <LegalParagraph>
          La suppression du compte entraîne la perte de la progression, des scores et des notes du carnet. Elle est
          irréversible.
        </LegalParagraph>
        <LegalSubheading>À notre initiative</LegalSubheading>
        <LegalParagraph>
          En cas de manquement grave aux présentes CGU — partage d’identifiants, extraction massive de contenus,
          tentative de contournement des contrôles d’accès, atteinte à la sécurité du service, contenus illicites — un
          administrateur peut suspendre ou désactiver le compte. Sauf urgence ou illicéité manifeste, un avertissement
          préalable vous est adressé et vous êtes mis en mesure de présenter vos observations.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="droit" number="11" title="Droit applicable et règlement des litiges">
        <LegalParagraph>
          Les présentes CGU sont soumises au <strong>droit français</strong>. Elles sont rédigées en français, seule
          version faisant foi.
        </LegalParagraph>
        <LegalParagraph>
          En cas de difficulté, adressez-nous d’abord une réclamation à <Mail />
           : la grande majorité des différends se règlent ainsi.
        </LegalParagraph>
        <LegalSubheading>Médiation de la consommation</LegalSubheading>
        <LegalParagraph>
          Conformément aux articles L. 611-1 et suivants du code de la consommation, tout consommateur a le droit de
          recourir gratuitement à un médiateur de la consommation en vue de la résolution amiable d’un litige qui
          l’oppose à un professionnel, après avoir tenté une résolution directe par une réclamation écrite.
        </LegalParagraph>
        <LegalParagraph>
          Les coordonnées du médiateur compétent sont communiquées sur simple demande adressée à <Mail />, et seront
          publiées ici dès leur désignation.
        </LegalParagraph>
        <LegalSubheading>Juridiction</LegalSubheading>
        <LegalParagraph>
          À défaut d’accord amiable, le litige est porté devant les juridictions françaises compétentes selon les règles
          de droit commun. Il est rappelé que le consommateur peut saisir, à son choix, la juridiction du lieu où il
          demeurait au moment de la conclusion du contrat ou de la survenance du fait dommageable, ou celle du lieu du
          domicile du défendeur.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="contact" number="12" title="Contact">
        <LegalParagraph>Pour toute question relative aux présentes conditions ou à votre compte :</LegalParagraph>
        <LegalList>
          <li>
            Courriel : <Mail />
          </li>
          <li>
            Formulaire : <A to="/contact">page contact</A>
          </li>
          <li>Courrier : Abdennour BOUHOUNALI, 54 rue des Roseaux, 31400 Toulouse, France</li>
        </LegalList>
        <LegalParagraph>
          Voir également la <A to="/confidentialite">politique de confidentialité</A> et les{' '}
          <A to="/mentions-legales">mentions légales</A>.
        </LegalParagraph>
      </LegalSection>
    </LegalPage>
  );
}
