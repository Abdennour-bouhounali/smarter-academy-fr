import { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

function Line() {
  const { t } = useTranslation('association');
  return (
    <Link
      to="/parent/code-association"
      data-association-line
      className="flex min-h-[56px] items-center gap-3 border-b border-[#EEF0F8] px-1 last:border-b-0 hover:bg-slate-50"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-bold">{t('line.title')}</span>
        <span className="block text-[12.5px] text-slate-500">{t('line.hint')}</span>
      </span>
      <span aria-hidden="true" className="text-slate-400">›</span>
    </Link>
  );
}

/**
 * La ligne « J'ai un code » du « Compte » du parent (une ligne, la même forme que ses voisines). Sa propre frontière :
 * le namespace `association` arrive à la demande sans faire attendre le reste de la page.
 */
export default function AssociationCodeLine() {
  return (
    <Suspense fallback={null}>
      <Line />
    </Suspense>
  );
}
