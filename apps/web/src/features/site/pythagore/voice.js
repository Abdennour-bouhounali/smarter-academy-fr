/**
 * What Zéro says in the Pythagoras scene: `say` is spoken, `screen` is what his card shows when it differs (the
 * formulas). Recorded with: node scripts/voice/generate-voice.mjs --script <this file> --out apps/web/public/sounds/pythagore/voice
 */
export const VOICE = {
  model: 'cloud-tts',
  voice: 'fr-FR-Chirp3-HD-Puck',
  style: '',
  lines: {
    cut: {
      say: 'Deux carrés pleins, un grand carré vide. Prends l’étincelle et coupe le carré du bas.',
    },
    'cut-again': {
      say: 'Encore un coup, dans l’autre sens !',
    },
    slide: {
      say: 'Quatre morceaux ! Fais-les glisser dans le grand carré.',
    },
    'wrong-place': {
      say: 'Pas à cette place. Le morceau glisse, il ne tourne pas.',
    },
    hole: {
      say: 'Il reste un trou au milieu. Le petit carré va-t-il y entrer ?',
    },
    full: {
      say: 'Plein, sans un trou ! Les deux carrés remplissent exactement le grand. C’est la règle de Pythagore.',
    },
    change: {
      say: 'Change le triangle avec les points jaunes, puis lâche. Est-ce que ça remplit encore ?',
    },
    'full-again': {
      say: 'Encore plein ! Essaie une autre forme.',
    },
    always: {
      say: 'Toujours plein ! Ça marche avec tous les triangles rectangles.',
    },
    ladder: {
      say: 'Mon cube est sur le toit, derrière l’eau. Règle l’échelle juste à la bonne longueur, puis penche-la.',
    },
    'ladder-again': {
      say: 'Change sa longueur, puis penche-la encore.',
    },
    upright: {
      say: 'Debout, elle était à la bonne hauteur. Penchée, elle ne l’est plus !',
    },
    short: {
      say: 'Trop courte : elle touche le mur avant le toit.',
    },
    long: {
      say: 'Trop longue : elle dépasse du toit.',
    },
    exact: {
      say: 'Pile au bord du toit ! Trente-six plus soixante-quatre, ça fait cent. Et cent, c’est dix fois dix.',
      screen: 'Pile au bord du toit ! $36 + 64 = 100$, et $100$, c’est $10 \\times 10$.',
    },
  },
};
