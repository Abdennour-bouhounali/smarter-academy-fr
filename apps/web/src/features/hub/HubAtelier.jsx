/**
 * « L'ATELIER » AS A PLACE (the hub's screen 8; owner, 2026-12-09, the accepted mockup) — a workshop wall: the
 * whiteboard everyone shares, the collège's tools hung on the panel (a tool tells what it does when he points at it,
 * and opens a new work when he picks it), and his latest works on the bench. The page
 * (`features/mathlab/home/MathLabHome`) decides which tools exist and which are closed; a tool and a work open on
 * their own pages, unchanged. Searching, renaming and deleting works stay behind « Tous mes travaux ».
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HubStage, { Art, Scene, Zero } from './HubStage';
import { pageIco, whiteboardArt, workshopScene } from './hubArtPages';
import { mathLabToolPath } from '../mathlab/mathLabDocument';
import { toolCapabilities } from '../mathlab/labScope';
import { timeAgo } from '../practice/notebook/space/noteMeta';
import './hubPages.css';

const T = {
  back: '‹ Je m’entraîne',
  all: 'Pour tous',
  base: 'Les outils du collège, réglés pour ton niveau. Pointe un outil pour savoir ce qu’il fait.',
  count: (n) => `${n} outil${n > 1 ? 's' : ''}`,
  closed: 'accès complet',
  allWorks: 'Tous mes travaux',
  noWork: 'Aucun travail pour l’instant : choisis un outil, ce que tu y fais s’enregistre ici.',
  zero: 'Ici, pas de bonne réponse à trouver : tu essaies.',
};
const DISC = ['#e6e3fd', '#dde5fb', '#fbeed2', '#dff5e6', '#fde4ee', '#cdeeee', '#fff3c4', '#e6e3fd', '#dde5fb'];

/**
 * @param {string} backTo   « Je m'entraîne »
 * @param {string} plainTo  the plain page, where every work is listed
 * @param {string} labRoot  the atelier's address in his space
 * @param {string} scope    the lab whose tools are shown (`moyen`: the collège)
 * @param {object|null} whiteboard  the shared tool, when it is open to him
 * @param {object[]} tools  the tools of his lab, in the registry's order
 * @param {(tool: object) => boolean} isLocked
 * @param {{ status: 'loading'|'ready'|'error', works: { id: number, tool: object, title: string, updatedAt: string }[] }} works  the latest first
 */
export default function HubAtelier({ backTo, plainTo, labRoot, scope, whiteboard = null, tools = [], isLocked = () => false, works }) {
  const { t } = useTranslation('mathlab');
  const scene = useMemo(() => workshopScene(), []);
  const board = useMemo(() => whiteboardArt(), []);
  const [pointed, setPointed] = useState(null);
  const shown = tools.find((tool) => tool.id === pointed) ?? null;
  const cycle = t('cycle').split('→').map((word) => word.trim());

  return (
    <HubStage screen="atelier" data-ml-home data-ml-home-view="hub">
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={backTo} data-hub-back>
          {T.back}
        </Link>
        <h1 className="hb-toon">{t('title')}</h1>
        <span className="hb-sp" />
        <span className="hb-cyc" aria-label={t('cycle')}>
          {cycle.map((word, k) => (
            <span key={word} style={{ display: 'contents' }}>
              {k > 0 && <i />}
              <span>{word}</span>
            </span>
          ))}
        </span>
      </div>

      {whiteboard && (
        <div className="hb-card hb-pop" style={{ left: 40, top: 84, width: 330, height: 306, '--d': 160 }} data-ml-common-tools>
          <h3>
            {t(whiteboard.labelKey)}{' '}
            <span className="hb-tg hb-p" style={{ verticalAlign: 3 }}>
              {T.all}
            </span>
          </h3>
          <svg className="hb-wb" viewBox="0 0 290 118" aria-hidden="true" dangerouslySetInnerHTML={{ __html: board }} />
          <p className="hb-mut hb-cut3" style={{ fontSize: 15 }}>
            {t(whiteboard.descriptionKey)}
          </p>
          <Link className="hb-sb hb-y" style={{ position: 'absolute', right: 14, bottom: 12 }} to={mathLabToolPath(whiteboard, null, labRoot)} data-ml-tool-card={whiteboard.id} data-ml-tool-locked={isLocked(whiteboard) ? 'true' : undefined}>
            {isLocked(whiteboard) ? `🔒 ${T.closed}` : t(whiteboard.newLabelKey)}
          </Link>
        </div>
      )}

      <div className="hb-card hb-pop" style={{ left: 394, top: 84, width: 560, height: 620, '--d': 260 }} data-ml-lab-tools={scope}>
        <h3>
          {t(`labs.${scope}.name`)}{' '}
          <span className="hb-tg hb-q" style={{ verticalAlign: 3 }}>
            {t(`labs.${scope}.grades`)}
          </span>
        </h3>
        <div className="hb-tools" onMouseLeave={() => setPointed(null)}>
          {tools.map((tool, k) => {
            const Icon = tool.icon;
            const locked = isLocked(tool);
            return (
              <Link
                key={tool.id}
                to={mathLabToolPath(tool, null, labRoot, scope)}
                className={pointed === tool.id ? 'hb-on' : ''}
                onMouseEnter={() => setPointed(tool.id)}
                onFocus={() => setPointed(tool.id)}
                data-ml-tool-card={tool.id}
                data-ml-tool-locked={locked ? 'true' : undefined}
              >
                <span className="hb-tico" style={{ '--c': DISC[k % DISC.length] }}>
                  <Icon size={42} strokeWidth={2.2} aria-hidden="true" />
                </span>
                {t(tool.labelKey)}
                {locked && <small> ({T.closed})</small>}
              </Link>
            );
          })}
        </div>
        <p className="hb-tdesc hb-cut3" data-hub-tool-desc>
          {shown ? (
            <>
              <b>{t(shown.labelKey)}.</b> {t(toolCapabilities(shown, scope)?.descriptionKey ?? shown.descriptionKey)}
            </>
          ) : (
            T.base
          )}
        </p>
        <span className="hb-tg" style={{ position: 'absolute', left: 16, bottom: 16 }}>
          {T.count(tools.length)}
        </span>
      </div>

      <div className="hb-card hb-pop" style={{ left: 978, top: 84, width: 348, height: 470, '--d': 360 }} data-tour="mathlab.works" data-hub-works>
        <h3>{t('myWork')}</h3>
        <p className="hb-mut" style={{ fontSize: 15 }}>
          {t('myWorkHint')}
        </p>
        {works.status === 'loading' && <p className="hb-mut" style={{ marginTop: 14 }}>{t('myWorkLoading')}</p>}
        {works.status === 'error' && (
          <p role="alert" className="hb-err">
            {t('myWorkError')}
          </p>
        )}
        {works.status === 'ready' && works.works.length === 0 && <p style={{ marginTop: 14 }}>{T.noWork}</p>}
        {works.works.slice(0, 3).map((work) => (
          <div key={work.id} className="hb-work" data-hub-work={work.id}>
            <Art html={pageIco(work.tool.id === 'whiteboard' ? 'board' : 'tool')} style={{ display: 'contents' }} />
            <span style={{ minWidth: 0 }}>
              <b className="hb-cut2">{work.title || t('untitled')}</b>
              <small className="hb-one">
                {t(work.tool.labelKey)}, {timeAgo(work.updatedAt)}
              </small>
            </span>
            <Link className="hb-sb" to={mathLabToolPath(work.tool, work.id, labRoot)} aria-label={t('openDocument', { title: work.title || t('untitled') })}>
              {t('open')}
            </Link>
          </div>
        ))}
        <Link className="hb-sb" style={{ position: 'absolute', right: 14, bottom: 14 }} to={plainTo} data-hub-list>
          {T.allWorks}
        </Link>
      </div>

      <Zero className="hb-z-atl" wave />
      <div className="hb-bubble hb-b-atl hb-pop" style={{ '--d': 1200 }}>
        {T.zero}
      </div>
    </HubStage>
  );
}
