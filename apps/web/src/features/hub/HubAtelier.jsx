/**
 * « L’ATELIER »: THE WORKSHOP (founder, 2026-12-17: « redesign all the remaining pages ») — the collège's tools hang on
 * the pegboard, each one drawn as a thing; what a tool does is said on one line when he points at it. The whiteboard
 * everyone shares is the easel, his latest works are in the bench's drawer. The page
 * (`features/mathlab/home/MathLabHome`) decides which tools exist and which are closed; a tool and a work open on
 * their own pages, unchanged. Searching, renaming and deleting works stay behind « Tous mes travaux ».
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../sound/service';
import PortStage, { Draw, Scene, ZeroArt } from './PortStage';
import { PortHead, Sheet } from './PortKit';
import { BOARD, drawer, easel, hungTool, pegLayout, tagSize, toolArt, workshop } from './atelierArt';
import { useHat } from './useHat';
import { mathLabToolPath } from '../mathlab/mathLabDocument';
import { toolCapabilities } from '../mathlab/labScope';
import { timeAgo } from '../practice/notebook/space/noteMeta';
import './portAtelier.css';

const T = {
  back: 'Je m’entraîne',
  wall: (n, grades) => `${n} outil${n > 1 ? 's' : ''}, ${grades.charAt(0).toLowerCase()}${grades.slice(1)}`,
  base: 'Pointe un outil : tu sauras ce qu’il fait.',
  closed: 'accès complet',
  allWorks: 'Tous mes travaux',
  works: (n) => `${n} ${n > 1 ? 'travaux' : 'travail'}`,
  empty: 'Encore vide',
  broken: 'Liste indisponible',
  noWork: 'Aucun travail pour l’instant : choisis un outil, ce que tu y fais s’enregistre ici.',
  /** what a tool does, on ONE line; a tool that is not here says its own description */
  line: {
    whiteboard: 'Dessine, écris, trace, explique : un espace libre.',
    functionGrapher: 'Écris une fonction et vois aussitôt sa courbe.',
    geometry3d: 'Fais tourner un solide, lis son volume et son aire.',
    probabilityStats: 'Lance des dés mille fois, représente une série.',
    algebra: 'Résous une équation sur la balance, développe, réduis, factorise.',
    trigonometry: 'Fais glisser un sommet, vois le cosinus changer.',
    transformations: 'Déplace une figure : son image la suit aussitôt.',
    numberLab: 'Décompose un nombre, compare, place une fraction sur la droite.',
    logic: 'Teste une affirmation, cherche un contre-exemple.',
    measurement: 'Mesure, note, compare, puis trouve la règle toi-même.',
  },
};

/**
 * @param {string} backTo   « Je m'entraîne »
 * @param {string} plainTo  the page where every work is listed
 * @param {string} labRoot  the atelier's address in his space
 * @param {string} scope    the lab whose tools are shown (`moyen`: the collège)
 * @param {object|null} whiteboard  the shared tool, when it is open to him
 * @param {object[]} tools  the tools of his lab, in the registry's order
 * @param {(tool: object) => boolean} isLocked
 * @param {{ status: 'loading'|'ready'|'error', works: { id: number, tool: object, title: string, updatedAt: string }[] }} works  the latest first
 */
export default function HubAtelier({
  backTo,
  plainTo,
  labRoot,
  scope,
  whiteboard = null,
  tools = [],
  isLocked = () => false,
  works,
}) {
  const { t } = useTranslation('mathlab');
  const [hat] = useHat();
  const [pointed, setPointed] = useState(null);
  const [open, setOpen] = useState(false);
  const spots = pegLayout(tools.length);
  const size = tools.length
    ? tagSize(
        tools.map((tool) => t(tool.labelKey)),
        spots[0].w,
      )
    : 18;
  const shown = [whiteboard, ...tools].find((tool) => tool && tool.id === pointed) ?? null;
  const lineOf = (tool) => T.line[tool.id] ?? t(toolCapabilities(tool, scope)?.descriptionKey ?? tool.descriptionKey);
  const nameOf = (tool) => `${t(tool.labelKey)}${isLocked(tool) ? ` (${T.closed})` : ''}`;
  /** what every tool of the room shares: it says its line when he points at it, or when the keyboard reaches it */
  const door = (tool) => ({
    'aria-label': `${nameOf(tool)}. ${lineOf(tool)}`,
    onMouseEnter: () => setPointed(tool.id),
    onMouseLeave: () => setPointed(null),
    onFocus: () => setPointed(tool.id),
    onBlur: () => setPointed(null),
    onClick: () => fx('open'),
    'data-ml-tool-card': tool.id,
    'data-ml-tool-locked': isLocked(tool) ? 'true' : undefined,
  });
  const turn = (on) => () => {
    fx(on ? 'open' : 'close');
    setOpen(on);
  };
  const count = works.works.length;
  const said =
    works.status === 'loading'
      ? t('myWorkLoading')
      : works.status === 'error'
        ? T.broken
        : count
          ? T.works(count)
          : T.empty;

  return (
    <PortStage screen="atelier" data-ml-home data-ml-home-view="hub">
      <Scene>
        <Draw html={workshop()} aria-hidden="true" />
        {whiteboard && (
          <g data-ml-common-tools>
            <Link className="pt-hot pt-easel" to={mathLabToolPath(whiteboard, null, labRoot)} {...door(whiteboard)}>
              <Draw
                html={easel({
                  name: t(whiteboard.labelKey),
                  key: isLocked(whiteboard) ? 'Accès complet' : t(whiteboard.newLabelKey),
                  locked: isLocked(whiteboard),
                })}
                aria-hidden="true"
              />
            </Link>
          </g>
        )}
        <g data-ml-lab-tools={scope}>
          {tools.map((tool, k) => (
            <Link
              key={tool.id}
              className="pt-hot pt-tool"
              to={mathLabToolPath(tool, null, labRoot, scope)}
              {...door(tool)}
            >
              <Draw
                html={hungTool({ ...spots[k], id: tool.id, name: t(tool.labelKey), size, locked: isLocked(tool) })}
                aria-hidden="true"
              />
            </Link>
          ))}
        </g>
        <g
          role="button"
          tabIndex={0}
          className="pt-hot pt-drawer"
          aria-label={`${t('myWork')}. ${said}`}
          onClick={turn(true)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            turn(true)();
          }}
          data-tour="mathlab.works"
          data-hub-open="works"
        >
          <Draw html={drawer({ name: t('myWork'), line: said, full: count > 0 })} aria-hidden="true" />
        </g>
      </Scene>
      <ZeroArt pose="hello" hat={hat} className="pt-smith" />

      <PortHead back={{ to: backTo, label: T.back }} title={t('title')}>
        <span className="pt-wall">{T.wall(tools.length, t(`labs.${scope}.grades`))}</span>
      </PortHead>
      <p className="pt-card pt-line" style={{ left: BOARD.x, width: BOARD.w }} data-hub-tool-desc>
        {shown ? (
          <>
            <b>{nameOf(shown)}</b> {lineOf(shown)}
          </>
        ) : (
          T.base
        )}
      </p>

      <Sheet open={open} onClose={turn(false)} title={t('myWork')} data-hub-works>
        {works.status === 'loading' && <p className="pt-mut">{t('myWorkLoading')}</p>}
        {works.status === 'error' && (
          <p role="alert" className="pt-err">
            {t('myWorkError')}
          </p>
        )}
        {works.status === 'ready' && count === 0 && <p>{T.noWork}</p>}
        {count > 0 && (
          <ul className="pt-works">
            {works.works.slice(0, 3).map((work) => (
              <li key={work.id} data-hub-work={work.id}>
                <Link
                  to={mathLabToolPath(work.tool, work.id, labRoot)}
                  aria-label={t('openDocument', { title: work.title || t('untitled') })}
                  onClick={() => fx('open')}
                >
                  <svg
                    viewBox="-64 -2 128 114"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: toolArt(work.tool.id) }}
                  />
                  <span>
                    <b className="pt-cut2">{work.title || t('untitled')}</b>
                    <small className="pt-cut2">
                      {t(work.tool.labelKey)}, {timeAgo(work.updatedAt)}
                    </small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link className={count ? 'pt-go' : 'pt-key'} to={plainTo} onClick={() => fx('press')} data-hub-list>
          {T.allWorks}
        </Link>
      </Sheet>
    </PortStage>
  );
}
