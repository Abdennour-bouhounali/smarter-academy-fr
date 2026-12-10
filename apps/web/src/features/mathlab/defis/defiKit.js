import { scopedStorage, storage } from '../../../utils/storage';

/**
 * LES DÉFIS DE ZÉRO — la part de JEU d'un instrument de l’atelier (owner,
 * 2026-12-09 : « a lot of them still need to be really gamifyed »).
 *
 * Un instrument peut proposer quelques DÉFIS (`tools/<outil>/defis.js`, chargé
 * par `tool.loadDefis`). Un défi, c'est :
 *
 *     { id: 'cube-27', check: (data) => boolean }
 *
 * — une phrase (`defis.tools.<outil>.<id>` dans mathlab.json) et une fonction
 * PURE qui lit le document de l'instrument, celui-là même qu'il enregistre.
 * Rien n'est donc déclaré « réussi » par un clic : c'est CE QUE L'ÉLÈVE A FAIT
 * dans l'instrument qui est jugé, à chaque changement. La phrase ne dit jamais
 * la réponse, et un défi raté ne dit rien du tout — l'instrument reste libre.
 *
 * Un défi réussi donne un ROUAGE D'OR (pas une étoile : les étoiles du hub sont
 * celles des leçons, STUDENT_HUB.md §4). Les rouages sont gardés sur
 * l'appareil, par compte (`scopedStorage`) : ce n'est ni une preuve
 * d'apprentissage ni une note, le serveur n'en sait rien.
 */

const EARNED_KEY = 'sa_ml_defis';
const OPEN_KEY = 'sa_ml_defis_open';

/**
 * Le fil par lequel l'instrument dit son document à la bande des défis SANS
 * faire re-rendre la page : `emit` à chaque changement, `subscribe` pour qui
 * veut les lire.
 */
export function createDefiBus() {
  const listeners = new Set();

  return {
    emit(data) {
      listeners.forEach((listener) => listener(data));
    },
    subscribe(listener) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
  };
}

/**
 * Les défis qu'un document remplit. Un `check` qui jette (un document plus
 * ancien, une forme inattendue) ne remplit rien : un défi ne casse jamais
 * l'instrument.
 *
 * @param {ReadonlyArray<{id: string, check: (data: object) => boolean}>} defis
 * @param {object} data
 * @returns {string[]}
 */
export function passedDefis(defis, data) {
  if (!Array.isArray(defis) || data == null || typeof data !== 'object') return [];

  return defis.filter((defi) => {
    try {
      return defi.check(data) === true;
    } catch {
      return false;
    }
  }).map((defi) => defi.id);
}

function readAll() {
  try {
    const parsed = JSON.parse(scopedStorage.getItem(EARNED_KEY) || '{}');

    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/** Les défis déjà réussis dans cet instrument, par ce compte, sur cet appareil. */
export function readEarned(toolId) {
  const list = readAll()[toolId];

  return Array.isArray(list) ? list.filter((id) => typeof id === 'string') : [];
}

export function writeEarned(toolId, ids) {
  try {
    scopedStorage.setItem(EARNED_KEY, JSON.stringify({ ...readAll(), [toolId]: [...new Set(ids)] }));
  } catch {
    // Un stockage plein ou fermé : le rouage reste gagné pour cette visite.
  }
}

/** La bande des défis est-elle dépliée ? Une préférence de l'appareil ; dépliée par défaut. */
export function readStripOpen() {
  return storage.getItem(OPEN_KEY) !== '0';
}

export function writeStripOpen(open) {
  storage.setItem(OPEN_KEY, open ? '1' : '0');
}
