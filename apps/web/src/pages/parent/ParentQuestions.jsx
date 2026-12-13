import { useContext, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildCompass } from '../../services/familyService';
import QuestionText from '../../features/plan/QuestionText';
import { LOCALE } from '../../locale.js';

const CHIP = {
  ok: 'bg-[#d9f5e5] text-[#17663d]',
  retry: 'bg-[#fff3cf] text-[#7a5200]',
  unsure: 'bg-[#eef0f7] text-slate-600',
};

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

  const checks = [...data.checks].sort((a, b) => String(b.finishedAt ?? '').localeCompare(String(a.finishedAt ?? '')));
  const day = (iso) => (iso ? new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' }) : '');

  return (
    <div className="space-y-3.5 lg:mx-auto lg:max-w-3xl lg:space-y-5" data-parent-questions>
      <Link to="/parent/chapitres" className="text-sm text-slate-500">
        ‹ {t('space.questions.back')}
      </Link>
      <h1 className="font-space text-[22px] font-bold leading-tight">{t('space.questions.title')}</h1>
      <p className="text-[14.5px] text-slate-700" data-parent-questions-lead>
        {t('space.questions.lead', { name: child.firstName })}
      </p>
      {checks.length === 0 && (
        <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">
          {t('space.questions.none')}
        </p>
      )}
      {checks.map((c) => (
        <section
          key={c.uuid}
          className="rounded-2xl border border-[#E1E4F2] bg-white px-3 pb-1 pt-3"
          data-parent-check={c.kind}
        >
          <h2 className="px-1 text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">
            {t(c.kind === 'point' ? 'space.questions.point' : 'space.questions.check', { date: day(c.finishedAt) })}
          </h2>
          <ul>
            {(c.answers ?? []).map((a, k) => (
              <li
                key={k}
                className="flex gap-3 border-b border-slate-100 py-2.5 last:border-0"
                data-parent-answer={a.result}
              >
                <span
                  className={`mt-0.5 w-[74px] flex-none self-start rounded-md py-0.5 text-center text-[12px] font-bold ${CHIP[a.result] ?? CHIP.unsure}`}
                >
                  {t(`space.questions.result.${CHIP[a.result] ? a.result : 'unsure'}`)}
                </span>
                <span className="min-w-0 flex-1 text-[14px] leading-snug">
                  {a.unit?.title && <span className="block text-[12px] font-bold text-slate-500">{a.unit.title}</span>}
                  <QuestionText content={a.content} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
