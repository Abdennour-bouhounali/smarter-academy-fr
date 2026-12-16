/**
 * What Zéro says in the land scene: `say` is spoken, `screen` is what his card shows when it differs. Recorded with:
 * node scripts/voice/generate-voice.mjs --script <this file> --out apps/web/public/sounds/litteral/voice
 */
export const VOICE = {
  model: 'cloud-tts',
  voice: 'fr-FR-Chirp3-HD-Puck',
  style: '',
  lines: {
    right: {
      say: 'Voici un terrain carré, de côté x. On l’agrandit de trois mètres. Tire la clôture de droite.',
      screen: 'Voici un terrain carré, de côté $x$. On l’agrandit de $3\\text{ m}$. Tire la clôture de droite.',
    },
    band: {
      say: 'Une bande de plus : trois mètres sur x. Son aire est trois x.',
      screen: 'Une bande de plus : $3$ sur $x$. Son aire est $3x$.',
    },
    down: {
      say: 'Encore deux mètres, vers le bas cette fois.',
      screen: 'Encore $2\\text{ m}$, vers le bas cette fois.',
    },
    four: {
      say: 'Quatre parcelles : x carré, trois x, deux x et six. Tu viens de développer un produit !',
      screen: 'Quatre parcelles : $x^2$, $3x$, $2x$ et $6$. Tu viens de développer un produit !',
    },
    pond: {
      say: 'Ici, on a creusé un bassin dans le coin. Attrape la bande qui est sous le bassin et pose-la en haut.',
    },
    rectangle: {
      say: 'Un rectangle ! Un côté mesure a moins b, l’autre a plus b. Tu viens de factoriser.',
      screen: 'Un rectangle ! Un côté mesure $a - b$, l’autre $a + b$. Tu viens de factoriser.',
    },
    dig: {
      say: 'Mon terrain est un carré de dix mètres. Il doit rester quatre-vingt-quatre mètres carrés autour du bassin. Donne-lui la bonne taille.',
      screen:
        'Mon terrain est un carré de $10\\text{ m}$. Il doit rester $84\\text{ m}^2$ autour du bassin. Donne-lui la bonne taille.',
    },
    exact: {
      say: 'Quatre-vingt-quatre ! Six fois quatorze, et le calcul se fait de tête.',
      screen: '$84$ ! $6 \\times 14$, et le calcul se fait de tête.',
    },
    less: {
      say: 'Il ne reste pas assez de terrain. Change le bassin.',
    },
    more: {
      say: 'Il reste trop de terrain. Change le bassin.',
    },
  },
};
