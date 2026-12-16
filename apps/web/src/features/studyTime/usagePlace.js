/**
 * LE LIEU d'une adresse (docs/architecture/USAGE_TRACKING.md §2) : { space, item, part } — pur, sans DOM.
 *
 * `space` est une des listes fermées du serveur (App\Models\UsagePlaceDay::SPACES) ; `item` le code d'une leçon, d'un
 * jeu, d'une énigme ou d'un instrument ; `part` l'endroit DANS une leçon : la page d'accueil, une étape du monde (dite
 * par `livePart.js`), le labo, l'espace brevet. `null` = hors de l'espace d'apprentissage : rien n'est compté.
 */
import { levelAsked, opensWorldNow, toolAsked } from '../../lessons/lessonEntry';

const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const place = (space, item = '', part = '') => ({ space, item: ID.test(item) ? item : '', part });

/** @param {string} pathname @param {string} search @param {string|null} live l'étape que le monde ouvert annonce */
export function placeFor(pathname, search = '', live = null) {
  const seg = pathname.split('/').filter(Boolean);
  if (seg[0] === 'courses') {
    if (seg.length < 5 || seg[4] === 'units') return place('catalogue');
    const params = new URLSearchParams(search);
    const tool = toolAsked(params);
    if (tool) return place('lesson', seg[4], tool);
    if (!opensWorldNow(params)) return place('lesson', seg[4], 'accueil');
    return place('lesson', seg[4], levelAsked(params) ? 'niveau' : (live ?? 'monde'));
  }
  if (seg[0] !== 'espace') return null;
  const [, door = '', item = '', sub = ''] = seg;
  switch (door) {
    case '':
      return place('home');
    case 'cours':
    case 'explorer':
      return place('catalogue');
    case 'pratique':
      return place('practice', item);
    case 'revision':
      return item === 'unite' ? place('revision') : place('revision', item);
    case 'enigmes':
      // une méthode n'est pas un défi : son code est préfixé ; l'échelle, les niveaux et « n° » ne sont pas un contenu
      if (item === 'methode') return place('riddle', sub && `methode-${sub}`);
      return place('riddle', ['echelle', 'programme', 'n'].includes(item) ? '' : item);
    case 'jeux':
      return place('game', item);
    case 'atelier':
      return place('lab', item);
    case 'boussole':
    case 'plan':
      return place('compass');
    case 'brevet-blanc':
    case 'controle':
      return place('exam', door);
    case 'cahier':
      return place('notebook');
    case 'moi':
    case 'profil':
    case 'progression':
    case 'classe':
      return place('me');
    default:
      return place('other');
  }
}

/** La clé d'un lieu dans l'horloge, et son retour. */
export const placeKey = (p) => (p ? `${p.space}|${p.item}|${p.part}` : null);
export const placeOfKey = (key) => {
  const [space, item, part] = key.split('|');
  return { space, item, part };
};

/** Le genre d'écran, par sa largeur : jamais l'agent du navigateur. */
export const deviceOf = (width) => (width < 640 ? 'phone' : width < 1024 ? 'tablet' : 'computer');
