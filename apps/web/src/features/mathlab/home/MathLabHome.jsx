import { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PencilRuler } from 'lucide-react';
import { ArrowBack } from '../../../components/common/DirectionalIcons';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { MATH_LAB_TOOLS, PLANNED_MATH_LAB_TOOLS, getMathLabTool } from '../toolRegistry';
import { fromApiDocument, mathLabBasePath } from '../mathLabDocument';
import { fetchMathLabDocuments } from '../../../services/mathLabService';
import { AuthContext } from '../../../context/AuthContext';
import HubAtelier from '../../hub/HubAtelier';
import { useWorkspaceBase } from '../../learning/learningViewer';
import { LabLookContext, labLookAttrs } from '../labLook';
import { useAtelierLook } from '../useAtelierLook';
import ZeroSays from '../shared/ZeroSays';
import { LAB_SCOPES, commonTools, labHomePath, readLabScopeParam, rememberLabScope, toolsForScope } from '../labScope';
import ToolCard from './ToolCard';
import LabChoiceCard from './LabChoiceCard';
import { LAB_META } from './labMeta';
import MyWorkSpace from '../work/MyWorkSpace';
import NewWorkMenu from '../work/NewWorkMenu';
import QuotaMeter from '../../../components/access/QuotaMeter';
import { useFeatureAccess } from '../../../hooks/useFeatureAccess';
import { DOCUMENTS_FEATURE, featureState, isToolVisible, toolFeatureKey } from '../../access/featureAccess';
import '../mathlab.css';
import '../work/mathlabWork.css';
import '../gameLook.css';
// La confirmation de suppression et la feuille de filtres sont celles du
// cahier (ConfirmDialog, `.sa-ns-sheet`) ; leurs styles vivent dans la
// feuille de « Mon cahier ».
import '../../practice/notebook/space/notebookSpace.css';

/**
 * L'accueil de l’atelier de mathématiques (/espace/atelier), et celui de chacun de ses
 * deux ateliers (/espace/atelier?lab=moyen · ?lab=secondaire).
 *
 * ── L'architecture d'information (MATH_LAB.md §2.1) ──────────────────────
 *
 *   /atelier            le tableau (commun à tous), puis DEUX choix clairs —
 *                       atelier du collège · atelier du lycée — puis « Mes travaux »
 *   /atelier?lab=moyen  les instruments de cet atelier seulement, le tableau
 *                       toujours à portée, et « Mes travaux » filtré sur cet atelier
 *
 * Un atelier n'est PAS une route de plus : c'est un paramètre d'URL que la page
 * lit. Les instruments, leurs routes et leurs documents restent uniques —
 * c'est ce qu'ils MONTRENT qui change (labScope.js).
 *
 * Même cadre que les autres pages de l'espace (`.sa-page`), même en-tête
 * (sur-titre, titre, sous-titre). « Mes travaux » garde sa place sous les
 * instruments : on ouvre un instrument, puis on revient à ce qu'on y a fait.
 *
 * ── Le look jeu (owner, 2026-12-09 ; useAtelierLook, STUDENT_HUB.md §1bis) ──
 * Dans l'espace de l'élève, sur une grande fenêtre, ces deux pages claires ne
 * sont plus montrées : l'accueil ET la vue d'un atelier sont le mur d'atelier
 * du hub (features/hub/HubAtelier — il montre les instruments de CET atelier,
 * le tableau et les derniers travaux), et « Tous mes travaux » (`?vue=classique`)
 * est la page « Mes travaux » dans le look du jeu (`WorksGame`). Les pages
 * claires restent telles quelles pour l'enseignant et pour une fenêtre étroite.
 */
export default function MathLabHome() {
  const { search } = useLocation();
  const scope = readLabScopeParam(search);
  const look = useAtelierLook();

  if (look === 'game') return <GameHome scope={scope} listed={new URLSearchParams(search).get('vue') === 'classique'} />;

  return scope ? <LabHome key={scope} scope={scope} /> : <LabLanding />;
}

/** L'atelier de l'élève dans le look du jeu : le mur d'atelier, ou la page de tous ses travaux. */
function GameHome({ scope, listed }) {
  const { t } = useTranslation('mathlab');
  useDocumentMeta(t('metaTitle'), t('metaDescription'));
  const labRoot = mathLabBasePath(useWorkspaceBase());
  const { tools, isLocked, documents } = useLabAccess();

  if (listed) return <WorksGame labRoot={labRoot} tools={tools} documents={documents} scope={scope} />;

  return <HubLanding labRoot={labRoot} tools={tools} isLocked={isLocked} scope={scope ?? LAB_SCOPES[0]} />;
}

/** Ce que la page lit du serveur : les instruments visibles, et lesquels sont fermés. */
function useLabAccess() {
  // « Accès et limites » : lu, jamais décidé ici. Un instrument coupé par
  // l'administration disparaît ; un instrument fermé au palier reste montré,
  // avec son cadenas — sa page explique pourquoi.
  const { summary } = useFeatureAccess();
  const tools = MATH_LAB_TOOLS.filter((tool) => isToolVisible(summary, tool.id));
  const isLocked = (tool) => !featureState(summary, toolFeatureKey(tool.id)).allowed;
  const documents = featureState(summary, DOCUMENTS_FEATURE);

  return { tools, isLocked, documents };
}

function LabLanding() {
  const { t } = useTranslation('mathlab');
  useDocumentMeta(t('metaTitle'), t('metaDescription'));
  const base = useWorkspaceBase();
  const labRoot = mathLabBasePath(base);
  const { tools, isLocked, documents } = useLabAccess();
  const shared = commonTools(tools);

  return (
    <div className="sa-page py-8 sm:py-10" data-ml-home data-ml-home-view="landing">
      <div className="mb-8">
        <p className="font-mono-jetbrains text-blue-500 text-xs font-semibold tracking-widest uppercase mb-2 flex items-center gap-1.5">
          <PencilRuler size={13} aria-hidden="true" /> {t('eyebrow')}
        </p>
        <h1 className="font-space font-bold text-2xl sm:text-3xl text-slate-900">{t('title')}</h1>
        <p className="font-inter text-slate-500 text-sm mt-1">{t('subtitle')}</p>
        <p className="font-mono-jetbrains text-slate-400 text-xs mt-2">{t('cycle')}</p>
      </div>

      {shared.length > 0 && (
        <section className="mb-8" aria-labelledby="ml-common-heading" data-ml-common-tools>
          <h2 id="ml-common-heading" className="font-space font-bold text-slate-400 text-xs uppercase tracking-widest mb-3">{t('labs.commonHeading')}</h2>
          <div className="grid gap-4">
            {shared.map((tool) => (
              <ToolCard key={tool.id} tool={tool} variant="wide" locked={isLocked(tool)} />
            ))}
          </div>
        </section>
      )}

      <section className="mb-8" aria-labelledby="ml-labs-heading" data-ml-lab-choices>
        <h2 id="ml-labs-heading" className="font-space font-bold text-slate-400 text-xs uppercase tracking-widest mb-1">{t('labs.heading')}</h2>
        <p className="font-inter text-slate-500 text-xs mb-3">{t('labs.hint')}</p>
        <div className="sa-ml-labs">
          {LAB_SCOPES.map((scope) => (
            <LabChoiceCard
              key={scope}
              scope={scope}
              to={labHomePath(labRoot, scope)}
              tools={toolsForScope(tools, scope)}
              onChoose={() => rememberLabScope(scope)}
            />
          ))}
        </div>
      </section>

      {PLANNED_MATH_LAB_TOOLS.length > 0 && (
        <section className="mb-8" aria-labelledby="ml-planned-heading">
          <h2 id="ml-planned-heading" className="font-space font-bold text-slate-400 text-xs uppercase tracking-widest mb-1">{t('plannedHeading')}</h2>
          <p className="font-inter text-slate-500 text-xs mb-3">{t('plannedHint')}</p>
          <ul className="sa-ml-planned" data-ml-planned>
            {PLANNED_MATH_LAB_TOOLS.map((tool) => {
              const Icon = tool.icon;

              return (
                <li key={tool.id} className="sa-ml-planned__item" aria-disabled="true">
                  <Icon size={15} aria-hidden="true" />
                  <span>{t(tool.labelKey)}</span>
                  <span className="sa-ml-planned__badge">{t('comingSoon')}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <WorkSection labRoot={labRoot} tools={tools} documents={documents} />
    </div>
  );
}

/** The atelier as a game screen: one lab's tools, the shared whiteboard, and his latest works. */
function HubLanding({ labRoot, tools, isLocked, scope }) {
  const { token } = useContext(AuthContext);
  const [works, setWorks] = useState({ status: 'loading', works: [] });
  useEffect(() => {
    let alive = true;
    fetchMathLabDocuments(token)
      .then(({ documents }) => {
        if (!alive) return;
        const list = documents
          .map(fromApiDocument)
          .map((work) => ({ ...work, tool: getMathLabTool(work.tool) }))
          .filter((work) => work.tool)
          .sort((a, b) => String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')));
        setWorks({ status: 'ready', works: list });
      })
      .catch(() => alive && setWorks({ status: 'error', works: [] }));
    return () => {
      alive = false;
    };
  }, [token]);
  // entering the atelier this way is choosing its lab: a shared tool opened later opens there
  useEffect(() => {
    rememberLabScope(scope);
  }, [scope]);

  return (
    <HubAtelier
      backTo="/espace/entrainement"
      plainTo={`${labRoot}?vue=classique`}
      labRoot={labRoot}
      scope={scope}
      whiteboard={commonTools(tools)[0] ?? null}
      tools={toolsForScope(tools, scope)}
      isLocked={isLocked}
      works={works}
    />
  );
}

/**
 * L'accueil d'UN atelier : ses instruments seulement. Un instrument partagé
 * (traceur de courbes, algèbre…) y figure une fois, ouvert dans cet atelier — c'est lui
 * qui décide alors de ce qu'il montre (`capabilities`).
 */
function LabHome({ scope }) {
  const { t } = useTranslation('mathlab');
  const name = t(`labs.${scope}.name`);
  useDocumentMeta(`${name} — ${t('metaTitle')}`, t(`labs.${scope}.description`));
  const labRoot = mathLabBasePath(useWorkspaceBase());
  const { tools, isLocked, documents } = useLabAccess();
  const labTools = toolsForScope(tools, scope);
  const shared = commonTools(tools);
  const { icon: LabIcon } = LAB_META[scope];

  // Entrer dans un atelier, c'est le choisir : le prochain instrument partagé
  // ouvert sans `?lab=` (un lien nu) s'ouvrira ici.
  useEffect(() => { rememberLabScope(scope); }, [scope]);

  return (
    <div className={`sa-page py-8 sm:py-10 sa-ml-labpage sa-ml-labpage--${scope}`} data-ml-home data-ml-home-view="lab" data-ml-lab={scope}>
      <Link to={labRoot} className="sa-ml-labpage__back" data-ml-lab-back>
        <ArrowBack size={15} aria-hidden="true" /> {t('labs.backToLab')}
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono-jetbrains text-xs font-semibold tracking-widest uppercase mb-2 flex items-center gap-1.5 sa-ml-labpage__eyebrow">
            <LabIcon size={13} aria-hidden="true" /> {t('eyebrow')} · {t(`labs.${scope}.grades`)}
          </p>
          <h1 className="font-space font-bold text-2xl sm:text-3xl text-slate-900">{name}</h1>
          <p className="font-inter text-slate-500 text-sm mt-1 max-w-2xl">{t(`labs.${scope}.description`)}</p>
        </div>
        <LabSwitch current={scope} labRoot={labRoot} />
      </div>

      <section className="mb-8" aria-labelledby="ml-tools-heading">
        <h2 id="ml-tools-heading" className="font-space font-bold text-slate-400 text-xs uppercase tracking-widest mb-3">{t(`labs.${scope}.toolsHeading`)}</h2>
        <div className="sa-ml-cards" data-ml-lab-tools={scope}>
          {labTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} scope={scope} locked={isLocked(tool)} />
          ))}
        </div>
      </section>

      {shared.length > 0 && (
        <section className="mb-8" aria-labelledby="ml-common-heading" data-ml-common-tools>
          <h2 id="ml-common-heading" className="font-space font-bold text-slate-400 text-xs uppercase tracking-widest mb-3">{t('labs.commonHeading')}</h2>
          <div className="grid gap-4">
            {shared.map((tool) => (
              <ToolCard key={tool.id} tool={tool} variant="wide" locked={isLocked(tool)} />
            ))}
          </div>
        </section>
      )}

      <WorkSection labRoot={labRoot} tools={tools} documents={documents} scope={scope} />
    </div>
  );
}

/** Passer d'un atelier à l'autre sans repasser par l'accueil : deux onglets-liens. */
function LabSwitch({ current, labRoot }) {
  const { t } = useTranslation('mathlab');

  return (
    <nav className="sa-ml-labswitch" aria-label={t('labs.switchLabel')} data-ml-lab-switch>
      {LAB_SCOPES.map((scope) => {
        const { icon: Icon } = LAB_META[scope];
        const active = scope === current;

        return (
          <Link
            key={scope}
            to={labHomePath(labRoot, scope)}
            className={`sa-ml-labswitch__item sa-ml-labswitch__item--${scope}`}
            aria-current={active ? 'page' : undefined}
            data-ml-lab-switch-item={scope}
          >
            <Icon size={15} aria-hidden="true" />
            {t(`labs.${scope}.short`)}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * « Mes travaux » dans le look du jeu : la page de TOUS ses travaux — chercher, trier, filtrer,
 * renommer, copier, supprimer, « Nouveau travail » —, tenue dans un écran qui ne défile pas. Une
 * ligne de touches sur le ciel du hub (retour à l'atelier, le titre, Zéro qui dit ce qu'est la
 * page, le quota, « Nouveau »), puis UNE carte : `MyWorkSpace`, qui tourne ses pages.
 */
function WorksGame({ labRoot, tools, documents, scope = null }) {
  const { t } = useTranslation('mathlab');

  return (
    <LabLookContext.Provider value="game">
      <div className="sa-ml-works" {...labLookAttrs('game')} data-ml-home data-ml-home-view="works" data-ml-lab={scope ?? undefined}>
        <header className="sa-ml-bar">
          <Link to={scope ? labHomePath(labRoot, scope) : labRoot} className="sa-ml-btn" data-ml-lab-back>
            <ArrowBack size={18} aria-hidden="true" /> {t('labs.backToLab')}
          </Link>
          <h1 id="ml-work-heading" className="sa-ml-toolname">{t('myWork')}</h1>
          <ZeroSays className="sa-ml-works__zero">
            {scope ? t('labs.myWorkHint', { name: t(`labs.${scope}.name`) }) : t('myWorkHint')}
          </ZeroSays>
          {documents.quota && <QuotaMeter quota={documents.quota} className="sa-ml-works__quota" />}
          <NewWorkMenu labRoot={labRoot} tools={tools} scope={scope} />
        </header>
        <section className="sa-ml-works__card" aria-labelledby="ml-work-heading" data-tour="mathlab.works">
          <MyWorkSpace labRoot={labRoot} initialLab={scope ?? 'all'} />
        </section>
      </div>
    </LabLookContext.Provider>
  );
}

function WorkSection({ labRoot, tools, documents, scope = null }) {
  const { t } = useTranslation('mathlab');

  return (
    <section aria-labelledby="ml-work-heading" data-tour="mathlab.works">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
        <div>
          <h2 id="ml-work-heading" className="font-space font-bold text-slate-400 text-xs uppercase tracking-widest mb-1">{t('myWork')}</h2>
          <p className="font-inter text-slate-500 text-xs">{scope ? t('labs.myWorkHint', { name: t(`labs.${scope}.name`) }) : t('myWorkHint')}</p>
          {documents.quota && <QuotaMeter quota={documents.quota} className="mt-2" />}
        </div>
        <NewWorkMenu labRoot={labRoot} tools={tools} scope={scope} />
      </div>
      <MyWorkSpace labRoot={labRoot} initialLab={scope ?? 'all'} />
    </section>
  );
}
