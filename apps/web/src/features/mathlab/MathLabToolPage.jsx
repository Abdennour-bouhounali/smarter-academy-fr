import { Suspense, lazy, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { ArrowBack } from '../../components/common/DirectionalIcons';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { AuthContext } from '../../context/AuthContext';
import { fetchMathLabFileBlob } from '../../services/mathLabService';
import { useMathLabAttachments } from './attachments/useMathLabAttachments';
import { getMathLabToolBySlug } from './toolRegistry';
import { mathLabBasePath, mathLabToolPath, parseDocumentId } from './mathLabDocument';
import { labHomePath, readLabScopeParam, rememberLabScope, toolCapabilities } from './labScope';
import { useWorkspaceBase } from '../learning/learningViewer';
import { readMathLabLaunch } from './openMathLab';
import { useMathLabDocument } from './useMathLabDocument';
import MathLabShell from './MathLabShell';
import { labLookAttrs, useLabLook } from './labLook';
import { useAtelierLook } from './useAtelierLook';
import ZeroSays from './shared/ZeroSays';
import { createDefiBus } from './defis/defiKit';
import FeatureLockedPanel from '../../components/access/FeatureLockedPanel';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import { featureState, toolFeatureKey } from '../access/featureAccess';

// Un composant paresseux par instrument, créé UNE fois par module : `lazy`
// dans le rendu recréerait le composant — et remonterait l'outil — à chaque rendu.
const lazyComponents = new Map();
function lazyToolComponent(tool) {
  if (!lazyComponents.has(tool.id)) lazyComponents.set(tool.id, lazy(tool.load));

  return lazyComponents.get(tool.id);
}

/**
 * /espace/atelier/:toolSlug            un document neuf dans cet instrument
 * /espace/atelier/:toolSlug/:documentId  un document enregistré
 *
 * La page résout l'instrument par son segment d'URL, charge son composant
 * paresseusement, ouvre le document et rend la coquille. Elle ne sait RIEN
 * de l'outil lui-même : un instrument de plus n'y change pas une ligne.
 */
export default function MathLabToolPage() {
  const { toolSlug, documentId: rawId } = useParams();
  const tool = getMathLabToolBySlug(toolSlug);
  const labHome = mathLabBasePath(useWorkspaceBase());

  if (!tool) return <Navigate to={labHome} replace />;

  return <ToolGate key={tool.id} tool={tool} documentId={parseDocumentId(rawId)} labHome={labHome} />;
}

/**
 * La porte de l'instrument : le RÉSUMÉ du serveur dit s'il est ouvert à ce
 * compte. Fermé → on explique (FeatureLockedPanel), on ne monte ni l'outil ni
 * le document. C'est de l'interface : même en contournant cette porte, le
 * serveur refuse d'ouvrir, d'enregistrer ou de copier un travail de cet
 * instrument (403). Tant que le résumé n'est pas arrivé, on ne ferme rien.
 */
function ToolGate({ tool, documentId, labHome }) {
  const { t } = useTranslation('mathlab');
  const { summary } = useFeatureAccess();
  const access = featureState(summary, toolFeatureKey(tool.id));
  const look = useAtelierLook();

  if (access.known && !access.allowed) {
    // Dans le look jeu, la page fermée prend le cadre de « Mes travaux » : la touche de retour et le
    // nom de l'instrument sur le ciel, l'explication dans la carte.
    if (look === 'game') {
      return (
        <div className="sa-ml-works" {...labLookAttrs(look)} data-ml-tool-locked={tool.id}>
          <header className="sa-ml-bar">
            <Link to={labHome} className="sa-ml-btn">
              <ArrowBack size={18} aria-hidden="true" /> {t('shell.backToLab')}
            </Link>
            <h1 className="sa-ml-toolname">{t(tool.labelKey)}</h1>
          </header>
          <section className="sa-ml-works__card sa-ml-works__card--locked">
            <FeatureLockedPanel reason={access.reason} />
          </section>
        </div>
      );
    }

    return (
      <div className="sa-page py-10" data-ml-tool-locked={tool.id}>
        <h1 className="font-space font-bold text-2xl text-slate-900 mb-4">{t(tool.labelKey)}</h1>
        <FeatureLockedPanel reason={access.reason} />
        <p className="mt-4 text-center"><Link to={labHome} className="sa-ml-btn sa-ml-btn--primary">{t('shell.backToLab')}</Link></p>
      </div>
    );
  }

  return <ToolPage tool={tool} documentId={documentId} />;
}

function ToolPage({ tool, documentId }) {
  const { t } = useTranslation('mathlab');
  const location = useLocation();
  const navigate = useNavigate();
  const toolName = t(tool.labelKey);
  // L'accueil de l’atelier dépend de l'espace (élève ou enseignant) : il se lit
  // ICI, au corps du composant. Appeler le hook dans le JSX d'une branche
  // d'erreur changerait le NOMBRE de hooks d'un rendu à l'autre — React
  // lève alors « Rendered more hooks than during the previous render ».
  const labRoot = mathLabBasePath(useWorkspaceBase());
  useDocumentMeta(`${toolName} — ${t('title')}`);

  const launch = useMemo(() => readMathLabLaunch(location.state, tool.id), [location.state, tool.id]);
  const requestedScope = readLabScopeParam(location.search);
  const model = useMathLabDocument(tool, documentId, { launch, defaultTitle: t(tool.defaultTitleKey), requestedScope });
  // L’atelier où l'instrument est ouvert (labScope.js) : ce qu'il montre, et où
  // ramène « retour ». Null pour le tableau, commun à tous.
  const scope = model.scope;
  const capabilities = useMemo(() => toolCapabilities(tool, scope), [tool, scope]);
  const labHome = labHomePath(labRoot, scope);

  // L'URL dit toujours dans quel atelier on est : un document rouvert depuis
  // « Mes travaux » (sans `?lab=`) ou un lien nu reçoit le sien. Sans recharger :
  // le crochet reconnaît le document déjà ouvert.
  useEffect(() => {
    if (model.status !== 'ready' || !scope) return;
    rememberLabScope(scope);
    if (requestedScope === scope) return;
    navigate(`${mathLabToolPath(tool, model.document?.id ?? null, labRoot, scope)}${location.hash}`, { replace: true, state: location.state });
  }, [model.status, model.document?.id, scope, requestedScope, tool, labRoot, navigate, location.hash, location.state]);
  const [toolApi, setToolApi] = useState(null);
  const ToolComponent = lazyToolComponent(tool);

  // Le document que l'instrument vient de changer part aussi vers la bande des défis (defis/defiKit.js) —
  // par un fil, sans état : la page ne se re-rend pas à chaque geste.
  const defiBus = useMemo(createDefiBus, []);
  const { updateData } = model;
  const changeData = useCallback((data) => {
    updateData(data);
    defiBus.emit(data);
  }, [updateData, defiBus]);

  // Les fichiers du document (serveur) et le panneau qui les montre. La
  // coquille et l'outil lisent la même liste ; l'outil reçoit aussi de quoi
  // lire les octets pour recharger ses images.
  const { token } = useContext(AuthContext);
  const [filesOpen, setFilesOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const attachments = useMathLabAttachments({
    documentId: model.document?.id ?? documentId,
    initialFiles: model.files,
    initialQuota: model.quota,
    loadKey: model.loadKey,
    ensurePersisted: model.ensurePersisted,
  });
  const loadBlob = useCallback((file) => fetchMathLabFileBlob(token, file.id), [token]);
  const toolAttachments = useMemo(() => ({ files: attachments.files, loadBlob }), [attachments.files, loadBlob]);
  const toggleFiles = useCallback(() => setFilesOpen((open) => !open), []);
  const dismissNotice = useCallback(() => setNotice(null), []);

  return (
    <MathLabShell
      tool={tool}
      scope={scope}
      labHome={labHome}
      title={model.title}
      onTitleChange={model.updateTitle}
      saveState={model.saveState}
      isPersisted={model.isPersisted}
      onSave={model.saveNow}
      toolApi={toolApi}
      attachments={attachments}
      filesOpen={filesOpen}
      onToggleFiles={toggleFiles}
      notice={notice}
      onNoticeDismiss={dismissNotice}
      defiBus={defiBus}
      banner={model.refusal
        ? <FeatureLockedPanel compact reason={model.refusal.reason} quota={model.refusal.quota} resource="documents" />
        : null}
    >
      {model.status === 'loading' && (
        <LoadingPlaceholder />
      )}
      {model.status === 'error' && (
        <ErrorPlaceholder labHome={labHome}>
          {model.error?.status === 404 ? t('shell.notFound') : t('shell.loadError')}
        </ErrorPlaceholder>
      )}
      {model.status === 'ready' && (
        <Suspense
          fallback={<LoadingPlaceholder />}
        >
          <ToolComponent
            key={model.loadKey}
            initialData={model.document.data}
            title={model.title}
            onChange={changeData}
            onReady={setToolApi}
            scope={scope}
            capabilities={capabilities}
            attachments={toolAttachments}
            onNotice={setNotice}
          />
        </Suspense>
      )}
    </MathLabShell>
  );
}

/**
 * Ce que l'espace de travail montre en attendant l'instrument, et s'il manque.
 * Rendus DANS la coquille : ils lisent son look (labLook.js) — dans le look
 * « jeu », c'est Zéro qui dit la phrase.
 */
function LoadingPlaceholder() {
  const { t } = useTranslation('mathlab');
  const look = useLabLook();

  return (
    <div className="sa-ml-placeholder" aria-busy="true" data-ml-loading>
      {look === 'game' ? (
        <ZeroSays as="span">{t('shell.loading')}</ZeroSays>
      ) : (
        <>
          <Loader2 size={22} className="animate-spin text-blue-500" aria-hidden="true" />
          <span>{t('shell.loading')}</span>
        </>
      )}
    </div>
  );
}

function ErrorPlaceholder({ labHome, children }) {
  const { t } = useTranslation('mathlab');
  const look = useLabLook();

  return (
    <div className="sa-ml-placeholder" role="alert" data-ml-error>
      {look === 'game'
        ? <ZeroSays>{children}</ZeroSays>
        : <p className="font-space font-bold text-slate-900">{children}</p>}
      <Link to={labHome} className="sa-ml-btn sa-ml-btn--primary mt-2">{t('shell.backToLab')}</Link>
    </div>
  );
}
