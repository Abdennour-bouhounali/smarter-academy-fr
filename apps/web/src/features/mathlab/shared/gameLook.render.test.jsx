import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import i18next from 'i18next';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import mathlab from '../../../i18n/locales/fr/mathlab.json';
import { LabLookContext, labLookAttrs } from '../labLook.js';
import StepPlayer from './StepPlayer.jsx';
import useStepReveal from './useStepReveal.js';
import LabSectionNav from './LabSectionNav.jsx';
import { DefiKey, DefiStrip } from '../defis/DefiStrip.jsx';

/**
 * Le look « jeu » de l'élève et la page claire rendent les MÊMES pièces
 * partagées, autrement : ce fichier garde ce qui les sépare (labLook.js).
 */
const missing = new Set();
const i18n = i18next.createInstance();
i18n.use(initReactI18next).init({
  lng: 'fr',
  fallbackLng: 'fr',
  resources: { fr: { mathlab } },
  ns: ['mathlab'],
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
  saveMissing: true,
  missingKeyHandler: (_lngs, _ns, key) => missing.add(key),
});

const render = (look, element) => renderToStaticMarkup(
  createElement(I18nextProvider, { i18n }, createElement(LabLookContext.Provider, { value: look }, element)),
);

const noop = () => {};
const player = (phase, cursor, total = 4) => ({
  cursor, total, phase, mode: 'manual', speed: 'normal', playing: false, started: cursor > 0, done: phase === 'completed',
  start: noop, next: noop, previous: noop, pause: noop, resume: noop, restart: noop, rewind: noop, revealAll: noop, setMode: noop, setSpeed: noop,
});

describe('labLookAttrs', () => {
  it('ne pose l’attribut que dans le look jeu', () => {
    expect(labLookAttrs('game')).toEqual({ 'data-ml-look': 'game' });
    expect(labLookAttrs('plain')).toEqual({});
  });
});

describe('StepPlayer', () => {
  it('look jeu : UNE touche pour lancer, pas de barre, ni mode ni vitesse ni pause', () => {
    const html = render('game', createElement(StepPlayer, { player: player('ready', 0), dataAttr: 'data-x-step' }));
    expect(html).toContain('sa-ml-kit-go');
    expect(html).toContain('data-x-step-player="ready"');
    expect(html).toContain('data-x-step-start');
    expect(html).toContain('Solution pas à pas');
    expect(html).not.toMatch(/class="sa-ml-kit-player[ "]/);
    for (const handle of ['-mode', '-speed', '-next', '-previous', '-pause', '-grip', '-minimize', '-reveal-all']) {
      expect(html).not.toContain(`data-x-step${handle}`);
    }
  });

  it('look jeu : pendant la lecture il ne reste aucune touche ; à la fin, « Rejouer »', () => {
    const playing = render('game', createElement(StepPlayer, { player: player('playing', 2), dataAttr: 'data-x-step' }));
    expect(playing).not.toContain('<button');
    expect(playing).toContain('data-x-step-position="2/4"');

    const ended = render('game', createElement(StepPlayer, { player: player('completed', 4), dataAttr: 'data-x-step' }));
    expect(ended).toContain('data-x-step-restart');
    expect(ended).not.toContain('data-x-step-start');
  });

  it('look jeu : un déroulé vide ne rend rien', () => {
    expect(render('game', createElement(StepPlayer, { player: player('empty', 0, 0) }))).toBe('');
  });

  it('page claire : la barre d’origine, avec ses poignées', () => {
    const html = render('plain', createElement(StepPlayer, { player: player('ready', 0), dataAttr: 'data-x-step' }));
    expect(html).toMatch(/class="sa-ml-kit-player[ "]/);
    expect(html).toContain('data-x-step-mode');
    expect(html).not.toContain('sa-ml-kit-go');
  });
});

describe('useStepReveal', () => {
  function Probe() {
    const p = useStepReveal(5);

    return createElement('i', { 'data-mode': p.mode, 'data-speed': p.speed, 'data-phase': p.phase });
  }

  it('look jeu : la solution se déroule seule, lentement', () => {
    const html = render('game', createElement(Probe));
    expect(html).toContain('data-mode="auto"');
    expect(html).toContain('data-speed="slow"');
    expect(html).toContain('data-phase="ready"');
  });

  it('page claire : le mode d’origine, pas à pas', () => {
    expect(render('plain', createElement(Probe))).toContain('data-mode="manual"');
  });
});

describe('LabSectionNav', () => {
  const sections = [
    { id: 'a', label: 'Équations', description: 'La balance.' },
    { id: 'b', label: 'Fonctions', description: 'La droite.' },
  ];
  const nav = (look) => render(look, createElement(LabSectionNav, { sections, active: 'a', onChange: noop, label: 'Sections' }));

  it('look jeu : c’est Zéro qui dit la description, sous le même attribut', () => {
    const html = nav('game');
    expect(html).toContain('sa-ml-zero');
    expect(html).toMatch(/data-ml-section-description[^>]*>La balance\./);
    expect(html).not.toContain('sa-ml-kit-nav__description');
  });

  it('page claire : le paragraphe d’origine, sans Zéro', () => {
    const html = nav('plain');
    expect(html).toContain('sa-ml-kit-nav__description');
    expect(html).not.toContain('sa-ml-zero');
  });

  it('les deux looks gardent les mêmes puces', () => {
    for (const look of ['game', 'plain']) {
      const html = nav(look);
      expect(html).toContain('data-ml-section="a"');
      expect(html).toContain('data-ml-section="b"');
      expect(html).toContain('aria-selected="true"');
    }
  });
});

describe('Les défis de Zéro', () => {
  const tool = { id: 'numberLab' };
  const defis = [{ id: 'premier-100' }, { id: 'pgcd-15' }, { id: 'cinq-quarts' }];
  const game = (over = {}) => ({ defis, earned: [], cheer: null, open: true, toggle: noop, ...over });

  it('la bande dit le premier défi qui reste et montre un rouage par défi', () => {
    const html = render('game', createElement(DefiStrip, { tool, game: game({ earned: ['premier-100'] }) }));
    expect(html).toContain('data-ml-defi-count="1"');
    expect(html).toContain('data-ml-defi-current="pgcd-15"');
    expect(html).toContain(mathlab.defis.tools.numberLab['pgcd-15']);
    expect(html.match(/data-ml-defi-gear=/g)).toHaveLength(3);
    expect(html.match(/data-ml-defi-earned/g)).toHaveLength(1);
  });

  it('un défi gagné est fêté, sans donner le suivant à sa place', () => {
    const html = render('game', createElement(DefiStrip, { tool, game: game({ earned: ['premier-100'], cheer: 'premier-100' }) }));
    expect(html).toContain('data-ml-defi-cheer="premier-100"');
    expect(html).toContain(mathlab.defis.wonGear);
  });

  it('les trois rouages gagnés : la bande le dit', () => {
    const html = render('game', createElement(DefiStrip, { tool, game: game({ earned: defis.map((d) => d.id) }) }));
    expect(html).toContain('data-ml-defi-count="3"');
    expect(html).toContain(mathlab.defis.allDone);
  });

  it('la touche de la barre porte le compte', () => {
    const html = render('game', createElement(DefiKey, { game: game({ earned: ['premier-100', 'pgcd-15'] }) }));
    expect(html).toContain('data-ml-defis-toggle');
    expect(html).toContain('2/3');
  });

  it('aucune phrase ne manque', () => {
    expect([...missing]).toEqual([]);
  });
});
