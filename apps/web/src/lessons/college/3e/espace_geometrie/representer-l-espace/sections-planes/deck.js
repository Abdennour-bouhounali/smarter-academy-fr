/**
 * « Révision » of lesson `sections-planes` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): four stops,
 * one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a beam, a log, a decorative globe, a marble, an ice-cream cone, a
 * pyramid, a shoe box — none is the world's, none the bank's, none a textbook's). Every number is re-computed by
 * `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'nature',
      name: 'La nature',
      title: 'La section d’un pavé, d’un cylindre',
      cards: [
        {
          kind: 'rule',
          ask: 'Quelle est la section d’un pavé droit ou d’un cylindre ?',
          body: [
            'Un pavé coupé parallèlement à une face : un rectangle égal à cette face. Parallèlement à une arête : un rectangle dont un côté est cette arête.',
            'Un cylindre coupé perpendiculairement à son axe : un disque égal à la base. Parallèlement à son axe : un rectangle.',
          ],
          formula:
            '$\\parallel \\text{face} : \\text{la face} \\qquad \\parallel \\text{arête} : \\text{un côté} = \\text{l’arête}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une poutre est un pavé droit de $3$ m de long, $18$ cm de large et $7$ cm d’épaisseur. On la scie perpendiculairement à sa longueur.',
            '1) Quelle est la nature de la section ?',
            '2) Quelles sont ses dimensions ?',
            '3) Calcule son aire.',
          ],
          lines: [
            '1) Le plan est parallèle à la face de $18$ cm sur $7$ cm : un rectangle.',
            '2) Il est égal à cette face : $18$ cm sur $7$ cm.',
            '3) $18 \\times 7 = 126$',
            'La section est un rectangle de $126$ cm².',
          ],
        },
        {
          kind: 'trap',
          ask: '« Un cylindre coupé parallèlement à son axe donne un disque. »',
          why: [
            'Non : parallèle à l’axe, le plan traverse le cylindre sur toute sa hauteur.',
            'La section est un rectangle, et un de ses côtés est la hauteur du cylindre.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Un rondin de bois, un cylindre, est scié perpendiculairement à son axe. La section est…',
          options: ['un disque égal à la base', 'un rectangle', 'un disque plus petit que la base', 'un triangle'],
          correct: 0,
          wrong: {
            1: 'Un rectangle, c’est en sciant le long de l’axe.',
            2: 'Perpendiculaire à l’axe, le plan est parallèle aux bases : rien ne rétrécit.',
            3: 'Un cylindre n’a pas d’arête qui ferait un coin.',
          },
          miss: 'Pas encore. À quoi le plan est-il parallèle ?',
          ok: 'Parallèle aux bases : la base elle-même.',
        },
      ],
    },
    {
      id: 'boule',
      name: 'Une boule',
      title: 'La section d’une boule',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calculer le rayon du cercle de section d’une boule ?',
          body: [
            'La section est un cercle de centre H, le pied de la perpendiculaire au plan passant par le centre O.',
            'Le triangle OHM est rectangle en H. Si le plan passe par O, c’est un grand cercle, de rayon $R$.',
          ],
          formula: '$r^2 = R^2 - OH^2$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un globe de décoration est une boule de centre O et de rayon $50$ cm. Un anneau le tient dans un plan situé à $14$ cm de O.',
            '1) Quelle est la nature de la section de la sphère par ce plan ?',
            '2) Justifie que le triangle OHM est rectangle en H.',
            '3) Calcule le rayon de l’anneau.',
          ],
          lines: [
            '1) Un cercle de centre H, pied de la perpendiculaire au plan passant par O.',
            '2) (OH) est perpendiculaire au plan, qui contient [HM].',
            '3) $HM^2 = 50^2 - 14^2 = 2\\,500 - 196 = 2\\,304$, $HM = 48$',
            'L’anneau a un rayon de $48$ cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Une boule de rayon $5$ cm trempée de $2$ cm : $r^2 = 5^2 - 2^2 = 21$. »',
          why: [
            'Non : $2$ cm, c’est la profondeur de la coupe, pas la distance OH.',
            '$OH = 5 - 2 = 3$, donc $r^2 = 25 - 9 = 16$ et $r = 4$ cm.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Une bille de rayon $6{,}5$ mm est coupée par un plan à $2{,}5$ mm de son centre.',
            'Quel est le rayon de la section ?',
          ],
          before: 'rayon, en mm :',
          answer: 6,
          wrong: [
            { is: 4, why: 'Tu as soustrait les rayons : Pythagore travaille sur les carrés.' },
            { is: 36, why: 'C’est $r^2$ : il reste à prendre la racine carrée.' },
          ],
          miss: 'Pas encore. OHM est rectangle en H : écris Pythagore.',
          ok: 'OHM est rectangle en H, et Pythagore donne le rayon.',
          done: '$r^2 = 6{,}5^2 - 2{,}5^2 = 42{,}25 - 6{,}25 = 36$, $r = 6$ mm',
        },
      ],
    },
    {
      id: 'red',
      name: 'La réduction',
      title: 'Une pyramide, un cône coupés',
      cards: [
        {
          kind: 'rule',
          ask: 'Que donne une pyramide ou un cône coupé parallèlement à sa base ?',
          body: [
            'La section est une réduction de la base : un polygone de même forme pour la pyramide, un disque pour le cône.',
            'Le coefficient $k$ : la distance du sommet au plan divisée par la hauteur. Les longueurs sont multipliées par $k$, les aires par $k^2$.',
          ],
          formula: '$k = \\dfrac{\\text{distance au sommet}}{\\text{hauteur}} \\qquad \\text{aire} \\times k^2$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un cornet de glace est un cône de sommet S, de base un disque de rayon $3$ cm et de hauteur $12$ cm. On le coupe parallèlement à sa base, à $8$ cm de S.',
            '1) Quelle est la nature de la section ?',
            '2) Calcule le coefficient de réduction.',
            '3) Calcule le rayon de la section.',
          ],
          lines: [
            '1) Un disque, réduction de la base.',
            '2) $k = \\dfrac{8}{12} = \\dfrac{2}{3}$',
            '3) $3 \\times \\dfrac{2}{3} = 2$',
            'La section est un disque de rayon $2$ cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Coupée à mi-hauteur, une pyramide donne une section d’aire la moitié de sa base. »',
          why: [
            'Non : à mi-hauteur, $k = \\dfrac{1}{2}$, ce sont les longueurs qui sont divisées par $2$.',
            'L’aire est multipliée par $k^2 = \\dfrac{1}{4}$ : c’est le quart de la base.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Une pyramide de hauteur $20$ cm a une base d’aire $125$ cm². On la coupe parallèlement à sa base, à $4$ cm du sommet.',
            'Quelle est l’aire de la section ?',
          ],
          before: 'aire, en cm² :',
          answer: 5,
          wrong: [
            { is: 25, why: 'Tu as multiplié l’aire par $k$ : une aire est multipliée par $k^2$.' },
            { is: 80, why: 'Tu as pris la distance à la base : $k$ se mesure depuis le sommet.' },
          ],
          miss: 'Pas encore. Calcule $k$, puis multiplie l’aire de la base par $k^2$.',
          ok: 'Une aire se réduit avec $k^2$.',
          done: '$k = \\dfrac{4}{20} = 0{,}2$, $125 \\times 0{,}2^2 = 125 \\times 0{,}04 = 5$ : $5$ cm²',
        },
      ],
    },
    {
      id: 'dessin',
      name: 'En perspective',
      title: 'Dessiner une section en perspective',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment dessiner la section d’un pavé en perspective cavalière ?',
          body: [
            'Je place chaque sommet de la section sur son arête. Sur une fuyante, la longueur se dessine réduite, souvent de moitié.',
            'Les côtés parallèles à l’arête coupée se dessinent parallèles à elle ; ceux posés sur une face cachée, en pointillés.',
          ],
          formula: '$\\text{fuyante} : \\text{longueur dessinée} = 0{,}5 \\times \\text{longueur vraie}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une boîte à chaussures est un pavé droit ABCDEFGH avec $AB = 32$ cm, $AD = 18$ cm et $AE = 14$ cm. Le plan passant par M sur [AD] et N sur [AE], parallèle à (AB), la coupe ; $AM = 16$ cm et $AN = 12$ cm.',
            '1) Quelle est la nature de la section ?',
            '2) Calcule MN.',
            '3) Sur le dessin, [AD] est une fuyante réduite de moitié : à quelle distance de A dessiner M ?',
          ],
          lines: [
            '1) Le plan est parallèle à (AB) : un rectangle dont un côté mesure $32$ cm.',
            '2) AMN est rectangle en A : $MN^2 = 16^2 + 12^2 = 400$, $MN = 20$',
            '3) $16 \\times 0{,}5 = 8$ : M est dessiné à $8$ cm de A.',
            'La section est un rectangle de $32$ cm sur $20$ cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Sur la fuyante [AD], réduite de moitié, je dessine M à $7$ cm de A, comme dans la réalité. »',
          why: [
            'Non : sur une fuyante, les longueurs se dessinent réduites.',
            'Il faut $7 \\times 0{,}5 = 3{,}5$ cm : à $7$ cm, M part deux fois trop loin.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Sur un pavé dessiné en perspective cavalière, un côté de la section est posé sur une face cachée. Ce côté se dessine…',
          options: ['en pointillés', 'en trait plein', 'il ne se dessine pas'],
          correct: 0,
          wrong: {
            1: 'Un trait plein dit qu’on le voit : il est derrière une face.',
            2: 'Il fait partie de la section : on le dessine, mais autrement.',
          },
          miss: 'Pas encore. Le voit-on, ce côté ?',
          ok: 'Caché : en pointillés.',
        },
      ],
    },
  ],
};
