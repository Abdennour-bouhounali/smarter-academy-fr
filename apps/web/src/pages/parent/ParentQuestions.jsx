import { useContext, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildCompass } from '../../services/familyService';
import QuestionsList from '../../features/family/QuestionsList';

/**
 * « Voir le détail » (maquette `docs/reports/mockups/boussole-jeu.html`, écran 10 ; décision 6 du propriétaire : les
 * états par défaut, le détail seulement si le parent le veut). Chaque question posée à son enfant et son résultat —
 * réussi, à revoir, pas sûr —, le contrôle le plus récent d'abord. JAMAIS ce que l'enfant a écrit : le serveur ne le
 * renvoie pas, et cette page n'a rien pour l'afficher.
 */
export default function ParentQuestions() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.parentQuestions'));
  const { token } = useContext(AuthContext);
  const { child, children, loadError } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const childId = child?.id ?? null;

  useEffect(() => {
    if (childId === null) return undefined;
    let alive = true;
    fetchChildCompass(token, childId)
      .then((d) => alive && setData({ childId, checks: d.checks }))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, childId]);

  if (loadError || error)
    return (
      <p role="alert" className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
        {loadError || error}
      </p>
    );
  if (children && !child)
    return (
      <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">
        {t('space.chapters.empty')}
      </p>
    );
  if (!data || data.childId !== childId) return <div className="h-64" />;

  return (
    <div className="space-y-3.5 lg:mx-auto lg:max-w-3xl lg:space-y-5">
      <Link to="/parent/chapitres" className="text-sm text-slate-500">
        ‹ {t('space.questions.back')}
      </Link>
      <QuestionsList name={child.firstName} checks={data.checks} />
    </div>
  );
}
