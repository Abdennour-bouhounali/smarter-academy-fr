import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const { marked } = await import('./tex');

/** The formulas a sentence holds are found by themselves (tex.js › marked): what becomes `$…$`, and what stays text. */
describe('the formulas of a sentence, found by themselves', () => {
  const cases = [
    ['Le client annule 2x + 3. Prépare le lot.', 'Le client annule $2x + 3$. Prépare le lot.'],
    [
      'Trois clients rendent chacun le lot (x + 2) : −3(x + 2). Construis la commande.',
      'Trois clients rendent chacun le lot $(x + 2)$ : $−3(x + 2)$. Construis la commande.',
    ],
    ['développer k(a + b) quand k est négatif', 'développer $k(a + b)$ quand $k$ est négatif'],
    ['a − (b + c) = a − b − c', '$a − (b + c) = a − b − c$'],
    ['x² − 64 = (x + 8)(x − 8) ?', '$x² − 64 = (x + 8)(x − 8)$ ?'],
    ['remplace x par 2', 'remplace $x$ par 2'],
    ['a − (b + c) = a − b − c     a − (b − c) = a − b + c', '$a − (b + c) = a − b − c$     $a − (b − c) = a − b + c$'],
    ['−k(a − b) = −ka + kb', '$−k(a − b) = −ka + kb$'],
    ['il manque les deux rectangles 2ab.', 'il manque les deux rectangles $2ab$.'],
    ['−(a + b) = ? −(a − b) = ?', '$−(a + b) = ?$ $−(a − b) = ?$'],
  ];
  it.each(cases)('« %s »', (from, to) => expect(marked(from)).toBe(to));

  const kept = [
    '60 secondes, un calcul à la fois',
    'il y a 3 dalles sur la table',
    'Manche 1 sur 4 réussie',
    'Soixante secondes de signes : opposé, parenthèse.',
    '6 pour passer, 14 pour les trois étoiles.',
    'dans un an, il y en a 12',
  ];
  it.each(kept)('stays text: « %s »', (s) => expect(marked(s)).toBe(s));

  it('leaves what a lesson marked, and the tags of a sentence, alone', () => {
    expect(marked('Contrôle avec $x = 2$ : fini')).toBe('Contrôle avec $x = 2$ : fini');
    expect(marked('<b class="x">Titre</b> fini')).toBe('<b class="x">Titre</b> fini');
  });
});
