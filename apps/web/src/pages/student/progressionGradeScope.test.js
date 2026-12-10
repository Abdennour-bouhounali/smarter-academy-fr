import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(resolve(here, 'Progression.jsx'), 'utf8');
// Since 2026-12-09 the page's data (activity, mastery, the tree) is read by a hook its game screen shares: the framing
// lives there, and the page reads it.
const data = readFileSync(resolve(here, '../../features/progression/useProgressionData.js'), 'utf8');

// Le catalogue arabe : c'est lui qui porte désormais les libellés.
const studentAr = JSON.parse(
  readFileSync(new URL('../../i18n/locales/fr/student.json', import.meta.url), 'utf8'),
);
const home = readFileSync(resolve(here, 'StudentHome.jsx'), 'utf8');
// La tuile des compétences vit dans son propre composant depuis la refonte
// de la page en arbre (thème → chapitre → leçon → savoir-faire).
const stats = readFileSync(resolve(here, '../../features/progression/components/ProgressionStats.jsx'), 'utf8');

/**
 * « Ma progression » ne montre que la classe courante de l'élève.
 *
 * L'accueil de l'espace appelait déjà `getStudentActivity` avec `gradeId` ;
 * cette page ne le faisait pas, et les deux racontaient donc deux histoires
 * différentes du même parcours.
 *
 * Ce cadrage ne contredit pas ARCHITECTURE.md §10 : la mise en garde y vise
 * `getResumeLesson` — ce qu'on PROPOSE de faire — et non ce qu'un tableau de
 * bord AFFICHE. La progression reste indexée par leçon : changer de classe
 * n'efface rien, le travail réapparaît quand on y revient.
 */
describe('Ma progression est cadrée sur la classe de l’élève', () => {
  it('l’activité est demandée pour la classe courante', () => {
    expect(data).toMatch(/getStudentActivity\(\s*courseLevels,\s*gradeId \? \{ gradeId \} : undefined/);
    expect(src).toMatch(/= useProgressionData\(\)/);
  });

  it('la classe vient de AuthContext, pas d’un état local', () => {
    expect(data).toMatch(/const \{ user \} = useContext\(AuthContext\)/);
    expect(data).toMatch(/const gradeId = user\?\.grade \|\| null/);
  });

  it('la maîtrise est filtrée sur la même classe', () => {
    // Sinon le compteur « compétences maîtrisées » compterait des acquis
    // invisibles sur la page.
    expect(data).toMatch(/all\.filter\(\(g\) => g\.grade === gradeId\)/);
  });

  it('le cadrage est le même que celui de l’accueil de l’espace', () => {
    expect(home).toMatch(/getStudentActivity\(courseLevels, \{ gradeId: user\?\.grade \}\)/);
  });

  it('un élève sans classe voit tout, plutôt qu’une page vide', () => {
    // `gradeId ? … : undefined` — un compte neuf (grade null) n'est pas
    // enfermé dans un cadre qui n'existe pas encore.
    expect(data).toMatch(/gradeId \? \{ gradeId \} : undefined/);
    expect(data).toMatch(/gradeId \? all\.filter/);
  });

  it('l’interface annonce la classe affichée', () => {
    // Sans cela, un élève qui a travaillé ailleurs croirait ce travail perdu.
    // L'interface étant ARABE, la classe n'est plus nommée par une phrase
    // française dans le JSX : elle est INTERPOLÉE dans deux libellés traduits.
    // Ce qui doit tenir, c'est que `gradeLabel` atteigne bien l'écran — le
    // sous-titre ET la tuile des compétences.
    expect(src).toMatch(/progression\.subtitleWithGrade/);
    expect(src).toMatch(/values=\{\{ grade: gradeLabel \}\}/);
    expect(src).toMatch(/<ProgressionStats [^>]*gradeLabel=\{gradeLabel\}/);
    expect(stats).toMatch(/progression\.statMasteredWithGrade', \{ grade: gradeLabel \}/);
    expect(studentAr.progression.subtitleWithGrade).toContain('{{grade}}');
    expect(studentAr.progression.statMasteredWithGrade).toContain('{{grade}}');
    expect(src).not.toMatch(/toutes leçons/);
  });
});
