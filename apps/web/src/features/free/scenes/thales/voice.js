/**
 * What Zéro says in the Thalès scene: `say` is spoken, `screen` is what his card shows when it differs. Recorded with:
 * node scripts/voice/generate-voice.mjs --script <this file> --out apps/web/public/sounds/thales/voice
 */
export const VOICE = {
  model: 'cloud-tts',
  voice: 'fr-FR-Chirp3-HD-Puck',
  style: '',
  lines: {
    sun: {
      say: 'La pyramide est trop haute pour mon mètre. Tire le soleil : je veux une ombre aussi longue que moi.',
    },
    same: {
      say: 'Stop ! Mon ombre est aussi longue que moi.',
    },
    lay: {
      say: 'C’est le même soleil pour elle. Attrape le haut de la pyramide et couche sa hauteur par terre.',
    },
    measured: {
      say: 'Sa hauteur tombe pile au bout de son ombre. Tu viens de mesurer une pyramide sans grimper !',
    },
    fractions: {
      say: 'Tire encore le soleil. Regarde les deux fractions.',
    },
    rule: {
      say: 'L’ombre divisée par la hauteur : le même nombre pour les deux. C’est la règle de Thalès.',
    },
    lighthouse: {
      say: 'Mon ombre mesure trois mètres. Celle du phare va jusqu’au drapeau : dix-huit mètres. Construis le phare à la bonne hauteur.',
      screen:
        'Mon ombre mesure $3\\text{ m}$. Celle du phare va jusqu’au drapeau : $18\\text{ m}$. Construis le phare à la bonne hauteur.',
    },
    exact: {
      say: 'Pile sur le drapeau ! Ombre fois six, hauteur fois six : c’est Thalès.',
      screen: 'Pile sur le drapeau ! Ombre $\\times 6$, hauteur $\\times 6$ : c’est Thalès.',
    },
    short: {
      say: 'Son ombre s’arrête avant le drapeau. Change la hauteur.',
    },
    long: {
      say: 'Son ombre dépasse le drapeau. Change la hauteur.',
    },
  },
};
