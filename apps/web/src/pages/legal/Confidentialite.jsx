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
 * POLITIQUE DE CONFIDENTIALITÉ — version du 16 décembre 2026.
 *
 * Règle d'écriture : n'y figure QUE ce que le code fait aujourd'hui. Chaque
 * affirmation renvoie à un fichier (la table « fait → fichier » est dans le
 * rapport de l'agent H, build du 2026-12-13). Ce que le code ne dit pas — un
 * prestataire, une durée que rien n'applique — est écrit avec <LegalTodo>, en
 * clair sur la page, jamais deviné.
 *
 * Ce texte n'a été relu par aucun juriste : c'est un brouillon exact, qu'un
 * avocat doit lire avant l'ouverture des inscriptions. La page ne prétend
 * nulle part le contraire.
 *
 * Version affichée : elle doit correspondre à `privacy_version` dans
 * apps/api/config/legal.php. Modifier le fond de cette page sans faire
 * évoluer cette date reviendrait à changer ce que les utilisateurs sont
 * réputés avoir accepté.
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

export default function ConfidentialitePage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      intro="Ce que nous gardons, pourquoi, qui le voit, et comment le faire supprimer. Cette page ne décrit que ce que la plateforme fait aujourd’hui."
      updatedAt={UPDATED_AT}
    >
      <LegalCallout tone="blue" title="En bref">
        <ul className="list-disc ps-5 space-y-1.5">
          <li>
            Nous gardons ce qu’il faut pour faire travailler un élève : son prénom, sa classe, ses réponses, son temps
            de travail.
          </li>
          <li>
            <strong>Avant 15 ans, il faut l’accord d’un parent.</strong> Sans réponse du parent au bout de 7 jours, le
            compte de l’enfant est supprimé.
          </li>
          <li>
            Le parent voit le travail de son enfant et reçoit un court résumé chaque dimanche. Il ne voit jamais ce que
            l’enfant a écrit.
          </li>
          <li>
            Nous comptons le temps passé dans chaque leçon et chaque jeu, sur nos seules pages, pour les améliorer.
            Aucune publicité, aucune revente, aucun outil extérieur de mesure d’audience.
          </li>
          <li>
            Le parent peut télécharger les données de son enfant et supprimer son compte depuis son espace. Pour tout le
            reste : <Mail />.
          </li>
        </ul>
      </LegalCallout>

      <LegalSection id="pour-toi" title="Pour toi, l’élève">
        <LegalCallout tone="slate">
          <ul className="list-disc ps-5 space-y-1.5">
            <li>
              Nous gardons ton prénom, ta classe, tes réponses et ton temps de travail. Ça sert à te faire progresser.
            </li>
            <li>
              Si tu as moins de 15 ans, un de tes parents doit dire oui. Nous lui écrivons. S’il ne répond pas en
              7 jours, ton compte est effacé.
            </li>
            <li>
              Ton parent voit ce que tu as travaillé, combien de temps, et si tes réponses étaient justes. Il ne voit
              jamais ce que tu as écrit, ni ton adresse e-mail, ni ton cahier, ni les photos de tes copies.
            </li>
            <li>
              Si tu rejoins la classe d’un professeur, il voit ton nom, ton travail et tes réponses aux exercices de sa
              classe.
            </li>
            <li>
              Tu peux voir, dans ton profil, ce que voit ton parent. Tu peux retirer un lien avec un parent : il est
              prévenu par e-mail.
            </li>
            <li>
              Nous comptons le temps que tu passes dans chaque leçon et chaque jeu, pour voir ce qui plaît et ce qui
              bloque.
            </li>
            <li>Nous ne regardons pas les autres sites que tu visites. Nous ne vendons rien sur toi.</li>
            <li>
              Une question, ou tu veux qu’on efface quelque chose ? Demande à un parent de nous écrire, ou écris-nous :{' '}
              <Mail />.
            </li>
          </ul>
        </LegalCallout>
      </LegalSection>

      <LegalSection id="responsable" number="1" title="Qui est responsable">
        <LegalParagraph>
          Le responsable du traitement est <strong>Abdennour BOUHOUNALI</strong>, entrepreneur individuel (SIREN
          937795003), 54 rue des Roseaux, 31400 Toulouse, France. Contact : <Mail />. Les mentions complètes sont sur la
          page <A to="/mentions-legales">mentions légales</A>.
        </LegalParagraph>
        <LegalParagraph>
          Aucun délégué à la protection des données (DPO) n’a été désigné : les demandes sont traitées par le
          responsable lui-même, à l’adresse ci-dessus.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="donnees" number="2" title="Ce que nous gardons, et pourquoi">
        <LegalSubheading>L’élève qui s’inscrit lui-même</LegalSubheading>
        <LegalList>
          <li>
            <strong>Son prénom, son nom, son adresse e-mail, un mot de passe</strong> (gardé sous forme chiffrée,
            illisible, même par nous) <strong>et sa classe</strong> : pour créer le compte, le reconnaître et lui donner
            les leçons de son niveau.
          </li>
          <li>
            <strong>Sa date de naissance</strong> : elle est demandée à l’inscription pour savoir s’il a moins de
            15 ans, donc s’il faut l’accord d’un parent. Elle est gardée telle quelle sur le compte.
          </li>
          <li>
            <strong>L’adresse e-mail d’un parent</strong>, obligatoire avant 15 ans, facultative après : pour lui
            demander son accord, ou l’inviter à suivre le travail.
          </li>
          <li>
            S’il choisit « Continuer avec Google » : l’identifiant que Google donne à son compte, son adresse e-mail,
            son prénom et son nom transmis par Google. Aucun mot de passe n’est alors créé chez nous.
          </li>
        </LegalList>

        <LegalSubheading>L’enfant dont le parent crée le compte</LegalSubheading>
        <LegalParagraph>
          Le parent donne <strong>un prénom, une classe et une date de naissance</strong>. L’enfant n’a ni adresse
          e-mail ni mot de passe : il entre avec un code d’accès de 8 caractères que le parent lui donne. Ce code n’est
          montré qu’une fois ; nous n’en gardons qu’une empreinte. Aucun e-mail n’est jamais envoyé à l’enfant.
        </LegalParagraph>

        <LegalSubheading>Le parent</LegalSubheading>
        <LegalParagraph>
          <strong>Son prénom, son nom, son adresse e-mail et un mot de passe</strong> (gardé sous forme d’empreinte),
          quand il s’inscrit avec le formulaire ; ou son adresse e-mail seule, quand il entre par un lien reçu par
          e-mail. Nous gardons aussi le lien avec chaque enfant, la date et la version de son accord, et son choix de
          recevoir ou non le résumé du dimanche. S’il invite une autre famille avec son lien personnel, nous retenons
          son code d’invitation et le nombre de familles venues par lui — jamais leur nom ni leur adresse.
        </LegalParagraph>

        <LegalSubheading>Le travail de l’élève</LegalSubheading>
        <LegalList>
          <li>
            Ses réponses aux leçons et aux exercices, ses résultats, sa progression leçon par leçon et savoir-faire par
            savoir-faire.
          </li>
          <li>
            « Ma boussole » : les questions posées, ses réponses (dont « pas sûr ») et le résultat ; puis « Ton plan » :
            les jours de travail qu’il a choisis et les séances faites.
          </li>
          <li>Son temps de travail (voir l’article 6).</li>
          <li>
            Ce qu’il écrit ou dépose lui-même : notes du cahier, documents du labo, photos de copie envoyées à un
            professeur, signalements d’erreur.
          </li>
        </LegalList>
        <LegalParagraph>
          Tout cela sert à lui proposer la bonne leçon et le bon exercice, et à montrer sa progression — à lui, à son
          parent, à son professeur. Son temps de travail sert aussi à améliorer les leçons et les jeux. Rien n’est
          utilisé pour de la publicité ni vendu. Aucune décision ayant un effet juridique n’est prise automatiquement à
          partir de ces résultats.
        </LegalParagraph>

        <LegalSubheading>Pour prouver ce qui a été accepté</LegalSubheading>
        <LegalParagraph>
          Pour chaque compte : la version des conditions d’utilisation et de cette politique acceptée, et la date. Pour
          chaque accord de parent : sa version, sa date, et comment il a été donné (par e-mail, ou en créant lui-même le
          compte).
        </LegalParagraph>

        <LegalSubheading>Les bases légales</LegalSubheading>
        <LegalParagraph>
          <LegalTodo>
            la base légale de chaque traitement ci-dessus (compte, accord du parent, temps de travail, résumé du
            dimanche, lien d’invitation), à fixer avec un juriste
          </LegalTodo>
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="moins-de-15-ans" number="3" title="Si votre enfant a moins de 15 ans">
        <LegalParagraph>
          Avant 15 ans, c’est le parent qui autorise l’enfant. L’âge se calcule le jour de l’inscription, à partir de la
          date de naissance donnée. Il y a deux façons de faire.
        </LegalParagraph>
        <LegalSubheading>Vous créez son compte</LegalSubheading>
        <LegalParagraph>
          Depuis votre espace parent, vous ajoutez votre enfant. Ce geste est votre accord : son compte est ouvert tout
          de suite, et vous lui donnez son code d’accès.
        </LegalParagraph>
        <LegalSubheading>Il s’inscrit seul</LegalSubheading>
        <LegalList>
          <li>Il doit donner votre adresse e-mail (pas la sienne), sinon le compte n’est pas créé.</li>
          <li>
            Nous vous écrivons. Un rappel part le 3<sup>e</sup> jour si vous n’avez pas répondu.
          </li>
          <li>
            Pendant l’attente, son compte existe et il peut déjà travailler ; son profil lui dit qu’il attend votre
            accord.
          </li>
          <li>
            <strong>Vous dites oui</strong> : votre espace parent est créé avec votre seule adresse e-mail, relié à
            votre enfant.
          </li>
          <li>
            <strong>Vous dites non</strong> : son compte et tout son travail sont supprimés aussitôt.
          </li>
          <li>
            <strong>Vous ne répondez pas en 7 jours</strong> : son compte et tout son travail sont supprimés, par un
            passage automatique chaque nuit.
          </li>
        </LegalList>
        <LegalSubheading>Ensuite, à tout moment</LegalSubheading>
        <LegalList>
          <li>
            <strong>Télécharger ses données</strong> : son compte, sa progression, son temps de travail et vos accords,
            dans un fichier, depuis votre espace. Ses réponses écrites, son cahier et ses photos de copie n’y sont pas :
            demandez-les à <Mail />.
          </li>
          <li>
            <strong>Retirer votre accord</strong> : son compte est fermé aussitôt, et ses données restent gardées
            jusqu’à ce que vous les supprimiez.
          </li>
          <li>
            <strong>Supprimer son compte</strong> : vous retapez son prénom pour confirmer ; tout est effacé, sans
            retour possible.
          </li>
        </LegalList>
        <LegalParagraph>Seul le parent qui a donné l’accord peut le retirer ou supprimer le compte.</LegalParagraph>
        <LegalParagraph>
          À 15 ans ou plus, l’élève s’inscrit seul. S’il donne l’adresse d’un parent, ce parent reçoit une simple
          invitation à suivre son travail, qu’il peut ignorer sans conséquence.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="qui-voit-quoi" number="4" title="Qui voit quoi">
        <LegalSubheading>Le parent</LegalSubheading>
        <LegalList>
          <li>Le prénom, le nom et la classe de son enfant.</li>
          <li>
            Son temps de travail jour par jour, son temps de jeu, le temps passé hors de la page pendant le travail.
          </li>
          <li>
            Les leçons travaillées ou terminées, le nombre de réponses justes, les savoir-faire maîtrisés et ceux qui
            demandent de l’aide.
          </li>
          <li>Pour chaque chapitre, où il en est pour le brevet, et ce qui est prévu.</li>
          <li>Son plan de travail et les séances faites dans la semaine.</li>
          <li>
            Sur demande, le détail de ses cinq dernières « boussoles » : chaque question et son résultat (juste, à
            revoir, pas sûr). <strong>Jamais la réponse qu’il a tapée.</strong>
          </li>
        </LegalList>
        <LegalParagraph>
          Le parent ne voit jamais : l’adresse e-mail de son enfant, ses réponses écrites, les notes de son cahier, les
          photos de ses copies. L’enfant voit, dans son profil, exactement ce que voit son parent. Il peut retirer un
          lien avec un parent ; le parent en est averti par e-mail.
        </LegalParagraph>

        <LegalSubheading>Le lien parent, sans compte</LegalSubheading>
        <LegalParagraph>
          L’élève peut créer un lien privé et l’envoyer à son parent ; un professeur peut aussi l’imprimer en code QR
          sur une carte pour les élèves actifs de sa classe. Quiconque a ce lien voit le même suivi que le parent (pas
          le téléchargement, pas la suppression). À la première ouverture, le parent peut le protéger par un code à
          4 chiffres : 5 erreurs le bloquent 15 minutes. Le lien n’expire pas ; l’élève voit combien de fois et quand il
          a été ouvert, et peut l’annuler à tout moment. En créer un nouveau annule l’ancien.
        </LegalParagraph>

        <LegalSubheading>Le professeur et l’établissement</LegalSubheading>
        <LegalParagraph>
          Un élève qui rejoint la classe d’un professeur (par le lien de la classe, après avoir lu ce qui sera partagé)
          est vu par lui avec son prénom et son nom — jamais son adresse e-mail —, sa progression, ses réponses aux
          exercices et les photos de copie qu’il lui envoie. Le directeur d’un établissement inscrit voit la progression
          des élèves qui ont accepté de la partager avec l’établissement. Ni le professeur ni l’établissement ne voient
          le temps de travail ni le détail de « Ma boussole ».
        </LegalParagraph>
        <LegalParagraph>
          Les comptes créés directement par un établissement ou un professeur sont fermés aujourd’hui.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="courriels" number="5" title="Les e-mails que nous envoyons">
        <LegalList>
          <li>
            <strong>Vérification de l’adresse</strong> — à l’élève ou au professeur qui s’inscrit avec un mot de passe,
            une fois.
          </li>
          <li>
            <strong>Mot de passe oublié</strong> — seulement si vous le demandez.
          </li>
          <li>
            <strong>Demande d’accord</strong> — au parent d’un enfant de moins de 15 ans inscrit seul, puis un rappel le
            3<sup>e</sup> jour. Ils s’arrêtent dès que vous répondez, ou au bout de 7 jours.
          </li>
          <li>
            <strong>Invitation</strong> — au parent qu’un élève de 15 ans ou plus a nommé, une fois.
          </li>
          <li>
            <strong>Lien d’entrée</strong> — au parent qui le demande ; il sert une fois, pendant 30 minutes.
          </li>
          <li>
            <strong>Le résumé du dimanche</strong> — au parent, chaque dimanche vers 18 h (heure de Paris), un par
            enfant : ses jours de travail, ce qui est acquis, ce qui vient ensuite. Il est envoyé par défaut.{' '}
            <strong>Pour l’arrêter</strong> : votre espace parent, puis « Compte ». Chaque résumé le rappelle.
          </li>
          <li>
            <strong>Lien retiré</strong> — au parent, quand son enfant retire le lien avec lui.
          </li>
          <li>
            <strong>Code d’activation</strong> — à la personne à qui l’administrateur en attribue un.
          </li>
        </LegalList>
        <LegalParagraph>Aucun e-mail publicitaire n’est envoyé.</LegalParagraph>
      </LegalSection>

      <LegalSection id="temps" number="6" title="Le temps de travail">
        <LegalParagraph>
          Pendant que l’élève est connecté, la page compte trois temps : <strong>actif</strong> (la page est visible et
          il a fait un geste depuis moins d’une minute et demie), <strong>inactif</strong> (la page est visible, sans
          geste), <strong>ailleurs</strong> (la page est cachée ou la fenêtre quittée), et combien de fois il l’a
          quittée. Ces compteurs sont envoyés au serveur toutes les quelques minutes, par type d’activité (leçon,
          exercices, labo, jeu…) et par jour. Le serveur refuse un temps plus long que le temps réellement écoulé.
        </LegalParagraph>
        <LegalParagraph>
          Pour le temps actif, nous gardons aussi <strong>l’endroit</strong> : quelle leçon et quelle étape, quel jeu,
          quelle énigme, quel outil, avec le nombre de secondes et d’entrées par jour — ni l’heure, ni l’ordre. Et{' '}
          <strong>ses séances</strong> : le début, la fin, le temps actif et le genre d’écran (ordinateur, tablette ou
          téléphone, d’après la largeur de la page). L’administrateur de la plateforme les voit, pour l’ensemble des
          élèves et pour chacun : cela montre quelles leçons servent, et où les élèves s’arrêtent.
        </LegalParagraph>
        <LegalParagraph>
          Nous ne savons pas ce que l’élève fait ailleurs : ni les sites visités, ni les applications ouvertes.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="cookies" number="7" title="Cookies, stockage du navigateur, services extérieurs">
        <LegalList>
          <li>
            <strong>Aucun cookie publicitaire, aucun traceur, aucun outil extérieur de mesure d’audience.</strong>{' '}
            Aucune bannière de consentement n’est donc affichée. Le temps compté par la plateforme elle-même est décrit
            à l’article 6.
          </li>
          <li>
            La connexion tient par un jeton gardé dans le <em>stockage local</em> du navigateur, pas dans un cookie. Ce
            stockage garde aussi des réglages (le son, l’affichage) et l’avancement dans une leçon. Il reste sur
            l’appareil ; vider les données du site dans le navigateur l’efface, et vous déconnecte.
          </li>
          <li>
            <strong>Polices de caractères</strong> : les pages chargent leurs polices depuis les serveurs de Google
            (Google Fonts). Votre navigateur transmet donc à Google son adresse IP à l’ouverture d’une page. Aucune
            donnée de compte n’est envoyée.
          </li>
          <li>
            <strong>Voix des leçons</strong> : les phrases sont enregistrées à l’avance et servies comme des fichiers
            ordinaires. Rien de ce que l’élève fait n’est envoyé à un service de voix.
          </li>
          <li>
            Notre application n’enregistre pas votre adresse IP dans ses données. Elle s’en sert quelques minutes pour
            limiter les essais répétés (connexion, codes, liens).
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection id="prestataires" number="8" title="Nos prestataires">
        <LegalList>
          <li>
            <strong>Hébergement</strong> : Hostinger International Ltd (61 Lordou Vironos Street, 6023 Larnaca, Chypre)
            — le site, l’application et la base de données. Hébergement en France / Union européenne, sauvegardes en
            Lituanie.
          </li>
          <li>
            <strong>Envoi des e-mails</strong> :{' '}
            <LegalTodo>le prestataire qui envoie les e-mails de la plateforme, et son pays</LegalTodo>
          </li>
          <li>
            <strong>Google</strong> : la connexion « Continuer avec Google », seulement si l’utilisateur la choisit ;
            Google nous transmet un identifiant, une adresse e-mail, un prénom et un nom. Et les polices de caractères
            (article 7).
            <LegalTodo>le cadre des transferts hors de l’Union européenne liés à Google</LegalTodo>
          </li>
          <li>
            <strong>Paiement</strong> : Stripe Payments Europe, Limited (Irlande), seulement quand un achat est fait. Nous
            lui transmettons l’adresse e-mail de l’acheteur, le numéro interne du compte et ce qui est acheté. La carte
            se saisit chez Stripe : nous ne la voyons pas et ne la gardons pas. Nous gardons le montant, la date, l’état
            du paiement et le numéro de client chez Stripe, pour ouvrir l’accès et répondre à une demande. Stripe traite
            aussi des données pour son propre compte, notamment contre la fraude : voir sa politique sur
            stripe.com/fr/privacy.
          </li>
        </LegalList>
        <LegalParagraph>Nous ne vendons et ne cédons aucune donnée.</LegalParagraph>
      </LegalSection>

      <LegalSection id="conservation" number="9" title="Combien de temps">
        <LegalParagraph>Ce que la plateforme fait d’elle-même aujourd’hui :</LegalParagraph>
        <LegalList>
          <li>
            Compte d’un enfant de moins de 15 ans sans accord : supprimé au bout de 7 jours, ou aussitôt si le parent
            refuse.
          </li>
          <li>Photos de copie : effacées au bout de 12 mois.</li>
          <li>Détail du temps par leçon, étape et jeu, et séances (article 6) : effacés au bout de 25 mois.</li>
          <li>Lien d’entrée du parent : utilisable 30 minutes ; code pour relier un parent : 72 heures.</li>
          <li>
            Un compte supprimé emporte tout ce qui lui appartient : progression, réponses, temps de travail, boussoles,
            plan, liens et accords, fichiers. Notre journal ne garde que son numéro interne et la raison de la
            suppression.
          </li>
          <li>
            Les justificatifs de paiement, conservés chez Stripe, restent dix ans, comme la loi l’impose pour les pièces
            comptables, même si le compte est supprimé.
          </li>
        </LegalList>
        <LegalParagraph>
          Tout le reste est gardé tant que le compte existe : aucune suppression automatique d’un compte inactif
          n’existe aujourd’hui.{' '}
          <LegalTodo>
            la durée de conservation d’un compte inactif, et celle des données d’un compte dont l’accord a été retiré
          </LegalTodo>
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="droits" number="10" title="Vos droits">
        <LegalParagraph>
          Vous pouvez demander à voir vos données, les corriger, les faire supprimer, les recevoir dans un fichier, vous
          opposer à un traitement ou le faire suspendre, et dire ce qu’elles deviennent après votre décès (RGPD et loi
          « Informatique et Libertés »). Pour un enfant, ses parents exercent ces droits avec lui.
        </LegalParagraph>
        <LegalSubheading>Ce que vous pouvez faire vous-même</LegalSubheading>
        <LegalList>
          <li>
            L’élève : corriger son prénom, son nom et sa classe dans son profil ; voir et retirer ses liens avec un
            parent ; annuler son lien parent.
          </li>
          <li>
            Le parent : télécharger les données de son enfant, retirer son accord, supprimer le compte de son enfant,
            arrêter le résumé du dimanche.
          </li>
          <li>Celui qui a un mot de passe : le réinitialiser s’il l’a oublié.</li>
        </LegalList>
        <LegalSubheading>Par e-mail</LegalSubheading>
        <LegalParagraph>
          Tout le reste — supprimer votre propre compte (élève, parent ou professeur), changer d’adresse e-mail,
          recevoir les réponses écrites d’un enfant — se demande à <Mail />, depuis l’adresse du compte. Réponse sous un
          mois (trois si la demande est complexe). Nous pouvons demander de quoi vérifier votre identité en cas de
          doute.
        </LegalParagraph>
        <LegalSubheading>La CNIL</LegalSubheading>
        <LegalParagraph>
          Si vous estimez, après nous avoir écrit, que vos droits ne sont pas respectés, vous pouvez saisir la
          Commission nationale de l’informatique et des libertés (CNIL), 3 place de Fontenoy — TSA 80715 — 75334 Paris
          Cedex 07, ou sur cnil.fr.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="securite" number="11" title="Sécurité">
        <LegalList>
          <li>Les mots de passe sont gardés sous forme chiffrée (bcrypt), jamais en clair.</li>
          <li>
            Les codes d’accès des enfants, les liens envoyés par e-mail et les liens parent ne sont gardés que sous
            forme d’empreinte ; un lien d’e-mail meurt dès qu’il a servi.
          </li>
          <li>Les essais répétés sont limités (connexion, codes, liens, code à 4 chiffres).</li>
          <li>Chaque accès est vérifié par le serveur, pas seulement caché à l’écran.</li>
        </LegalList>
        <LegalParagraph>
          En cas de fuite de données présentant un risque élevé pour vous, vous en serez informé, comme le prévoit
          l’article 34 du RGPD.
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="modifications" number="12" title="Quand cette page change">
        <LegalParagraph>
          Chaque version porte une date, en haut de cette page. C’est elle que le serveur enregistre quand vous acceptez
          le texte ; un compte déjà créé garde la version qu’il a acceptée. Aujourd’hui, la plateforme ne vous redemande
          pas votre accord et ne vous prévient pas d’elle-même quand la page change.{' '}
          <LegalTodo>comment les utilisateurs sont prévenus d’une nouvelle version</LegalTodo>
        </LegalParagraph>
      </LegalSection>

      <LegalSection id="contact" number="13" title="Contact">
        <LegalParagraph>
          <Mail />, ou le <A to="/contact">formulaire de contact</A> (votre message est gardé pour y répondre).
          Courrier : Abdennour BOUHOUNALI, 54 rue des Roseaux, 31400 Toulouse, France. Voir aussi les{' '}
          <A to="/cgu">conditions générales d’utilisation</A> et les <A to="/mentions-legales">mentions légales</A>.
        </LegalParagraph>
      </LegalSection>
    </LegalPage>
  );
}
