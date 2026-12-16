/**
 * Ce que trouve « Aller à… » (Ctrl + K) : les pages dont l'espace ou le titre contient chaque mot tapé, accents et
 * majuscules ignorés. Un titre qui COMMENCE par la saisie passe devant. Pur.
 */
const plain = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** @param {{space: string, title: string, path: string}[]} pages */
export function findPages(pages, typed) {
  const words = plain(typed).split(/\s+/).filter(Boolean);
  if (words.length === 0) return pages;
  const start = plain(typed).trim();
  return pages
    .filter((page) => words.every((word) => plain(`${page.space} ${page.title}`).includes(word)))
    .map((page, i) => ({ page, i, first: plain(page.title).startsWith(start) ? 0 : 1 }))
    .sort((a, b) => a.first - b.first || a.i - b.i)
    .map(({ page }) => page);
}
