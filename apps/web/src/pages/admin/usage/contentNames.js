import { useTranslation } from 'react-i18next';
import { getMathLabToolBySlug } from '../../../features/mathlab/toolRegistry';

/**
 * Le nom d'un contenu mesuré : une leçon et une énigme sont nommées par le serveur ; un jeu par `madar.json`, un
 * instrument par `mathlab.json` ; une méthode du labo des énigmes sans titre, et tout contenu retiré, par son code.
 */
export function useContentName() {
  const { t } = useTranslation(['admin', 'madar', 'mathlab']);
  const known = (key) => {
    const text = t(key);
    return text === key || text === key.split(':')[1] ? null : text;
  };
  return ({ space, item, title }) => {
    if (title) return title;
    if (space === 'game') return known(`madar:games.${item}.name`) ?? item;
    if (space === 'lab') return known(`mathlab:tools.${getMathLabToolBySlug(item)?.id}.name`) ?? item;
    if (space === 'exam') return known(`admin:usage.exam.${item}`) ?? item;
    return item;
  };
}

/** Où une ligne mène : la leçon à son détail, partie par partie ; le reste n'a pas de fiche. */
export const usageLink = ({ space, item }, days) =>
  (['lesson', 'practice', 'revision'].includes(space) ? `/admin/usage/lecons/${item}?jours=${days}` : null);
