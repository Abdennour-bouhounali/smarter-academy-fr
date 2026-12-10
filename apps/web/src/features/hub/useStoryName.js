/**
 * THE NAME OF A LESSON'S STORY (« Ligne Express », « La tour panoramique ») — it lives in the lesson's own world content
 * (`world › text.subtitle`), never in a list: the hub asks the lesson for it. The content is the chunk the world plays
 * with (`worldPreload › loadWorldContent`, fetched once), so asking here is also what makes the door open at once.
 * A lesson with no world, or whose content has no such line, has no story name: the hub shows its title.
 */
import { useEffect, useState } from 'react';
import { lessonPackFlags } from '../../lessons/registry';
import { loadWorldContent } from '../../lessons/worldPreload';

const known = new Map();
const nameOf = (content) => {
  const name = content?.text?.subtitle;
  return typeof name === 'string' && name.trim() ? name.trim() : null;
};

/** @returns {Record<string, string>} the story names known so far, by lesson id (it fills as the contents arrive). */
export function useStoryNames(lessonIds, enabled = true) {
  const key = lessonIds.join('|');
  const [, bump] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    key
      .split('|')
      .filter((id) => id && !known.has(id) && lessonPackFlags(id).world)
      .forEach((id) =>
        loadWorldContent(id)
          .then((content) => {
            known.set(id, nameOf(content));
            if (alive) bump((n) => n + 1);
          })
          .catch(() => {}),
      );
    return () => {
      alive = false;
    };
  }, [key, enabled]);
  return Object.fromEntries(lessonIds.filter((id) => known.get(id)).map((id) => [id, known.get(id)]));
}

export const useStoryName = (lessonId) => useStoryNames(lessonId ? [lessonId] : [])[lessonId] ?? null;
