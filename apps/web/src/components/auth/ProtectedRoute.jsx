import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { hasRequiredRole } from '@smarter-academy/core';
import { needsEmailVerification } from '../../utils/emailVerification';
import { WaitingFor } from '../../features/hub/StudentWaiting';
import { forgetSkin } from '../../features/hub/skinMemory';

export default function ProtectedRoute({ allowedRoles = ['admin'] }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <WaitingFor
        plain={
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nav-accent"></div>
          </div>
        }
      />
    );
  }

  // the first screens of this device follow the LAST space opened: another account than a student's, or none, and
  // they are plain again (features/hub/skinMemory)
  if (user?.role !== 'student') forgetSkin();

  // Si pas connecté ou rôle insuffisant, on renvoie vers le login
  if (!hasRequiredRole(user, allowedRoles)) {
    // A parent has no password: her door is the e-mailed link (PARENT_SPACE.md §2quater) — the Sunday report's
    // button leads here when her session is over.
    if (!user && allowedRoles.length === 1 && allowedRoles[0] === 'parent') return <Navigate to="/parent/entrer" replace />;
    return <Navigate to="/login" replace />;
  }

  // Adresse non vérifiée : l'espace (élève comme enseignant) reste fermé.
  // Le serveur refuserait chaque appel (`email.verified`) — on n'ouvre donc
  // pas un espace vide, on renvoie vers l'écran qui explique et propose le
  // renvoi du courriel.
  if (needsEmailVerification(user)) {
    return <Navigate to="/verification-email" replace />;
  }

  // Sinon on affiche le contenu (le Outlet pour les routes imbriquées, ou les children)
  return <Outlet />;
}
