/**
 * Flattens the course hierarchy into a single ordered list of available lessons.
 * 
 * @param {Array} courseLevels - The full curriculum hierarchy from coursesData.js
 * @returns {Array} Flat list of lesson objects enriched with level, grade, and chapter.
 */
export function getFlatAvailableLessons(courseLevels) {
  const allAvailableLessons = [];
  courseLevels.forEach(lvl => {
    lvl.grades.forEach(gr => {
      gr.chapters.forEach(ch => {
        ch.lessons.forEach(l => {
          if (l.status === 'available') {
            allAvailableLessons.push({ lesson: l, chapter: ch, grade: gr, level: lvl });
          }
        });
      });
    });
  });
  return allAvailableLessons;
}
