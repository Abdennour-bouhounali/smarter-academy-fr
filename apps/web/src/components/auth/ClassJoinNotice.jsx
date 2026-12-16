/**
 * « Après ta connexion, tu rejoins directement la classe … » — rappelé sur la connexion et
 * l'inscription quand l'élève arrive du lien d'une classe : il sait qu'il n'a
 * rien d'autre à faire (pas de code à taper) après s'être authentifié.
 */
export default function ClassJoinNotice({ text }) {
  return (
    <p role="status" className="fb ok" data-class-join-notice>
      {text}
    </p>
  );
}
