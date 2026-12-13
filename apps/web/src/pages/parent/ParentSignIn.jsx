import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { consumeSignInLink } from '../../services/familyService';
import ParentDoor, { DoorCard } from '../../features/family/ParentDoor';

/**
 * /entrer/:token — le lien d'entrée du parent, ouvert depuis son courriel (PARENT_SPACE.md §2quater). Il ne sert qu'une
 * fois : la page l'échange contre une session et passe à l'espace parent. Un lien usé ou expiré propose d'en demander
 * un autre, jamais une erreur brute.
 */
export default function ParentSignIn() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.enter'));
  const { token: linkToken } = useParams();
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [error, setError] = useState('');
  // Le lien est à usage unique : le double montage du mode strict ne doit pas le consommer deux fois.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    consumeSignInLink(linkToken)
      .then((data) => {
        login(data.user, data.token);
        navigate('/parent', { replace: true });
      })
      .catch((err) => setError(t(`errors.${err.reason}`, { defaultValue: err.message })));
  }, [linkToken, login, navigate, t]);

  if (!error) return <ParentDoor title={t('door.signIn.title')} />;

  return (
    <ParentDoor title={t('door.signIn.failedTitle')}>
      <DoorCard><p className="text-[15px]">{error}</p></DoorCard>
      <Link to="/parent/entrer" className="mt-auto flex min-h-[50px] items-center justify-center rounded-xl bg-nav-accent px-4 font-space text-[15px] font-bold text-white">
        {t('door.signIn.again')}
      </Link>
    </ParentDoor>
  );
}
