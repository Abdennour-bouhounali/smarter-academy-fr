import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import PublicPage from '../../features/site/PublicPage';
import { publicPageAt } from '../../features/site/publicPages';

/**
 * « / » n'est pas la même page pour tout le monde.
 *
 * La page d'accueil est une page de VENTE : elle présente la méthode, les
 * tarifs, et invite à créer un compte. Servie à quelqu'un de déjà connecté,
 * elle lui propose de s'inscrire là où il est déjà entré — et l'oblige à
 * retrouver lui-même le chemin de son espace.
 *
 * Chaque rôle est donc renvoyé chez lui :
 *
 *   élève      → /espace      son tableau de bord (reprendre sa leçon)
 *   professeur → /enseignant  ses classes
 *   parent     → /parent        l'espace parent (ses enfants liés)
 *   directeur  → /etablissement       l'espace établissement
 *   admin      → /admin       le panneau d'administration
 *   visiteur → la page d'accueil, inchangée
 *
 * ── Attendre `loading`, impérativement ───────────────────────────────────
 * La session est relue au démarrage (jeton en stockage, puis vérification).
 * Pendant ce temps `user` est nul SANS que cela signifie « pas connecté ».
 * Un jeton en stockage sans compte encore connu : ni page de vente ni
 * redirection, une place vide — marquée `data-boot-wait`, l'écran d'ouverture
 * reste posé dessus. Sans jeton, c'est un visiteur : la page tout de suite.
 *
 * `replace` : l'accueil ne doit pas rester dans l'historique, sinon le bouton
 * « retour » du navigateur rejoue la redirection et l'élève se retrouve
 * prisonnier de son propre espace.
 *
 * Une seule porte de sortie volontaire : la déconnexion, qui renvoie vers /
 * APRÈS avoir vidé la session — `user` est alors nul, et l'accueil s'affiche
 * normalement.
 */
export default function HomeRedirect() {
  const { user, loading, token } = useContext(AuthContext);

  if (!loading && user?.role === 'student') {
    return <Navigate to="/espace" replace />;
  }

  if (!loading && user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  if (!loading && user?.role === 'teacher') {
    return <Navigate to="/enseignant" replace />;
  }

  if (!loading && user?.role === 'parent') {
    return <Navigate to="/parent" replace />;
  }

  if (!loading && user?.role === 'school_admin') {
    return <Navigate to="/etablissement" replace />;
  }

  if (loading && token) return <div className="min-h-screen" data-boot-wait="" aria-busy="true" />;

  return <PublicPage page={publicPageAt('/')} />;
}
