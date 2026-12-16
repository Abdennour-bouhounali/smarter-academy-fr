/**
 * What Zéro says in the kite scene: `say` is spoken, `screen` is what his card shows when it differs. Recorded with:
 * node scripts/voice/generate-voice.mjs --script <this file> --out apps/web/public/sounds/trigonometrie/voice
 */
export const VOICE = {
  model: 'cloud-tts',
  voice: 'fr-FR-Chirp3-HD-Puck',
  style: '',
  lines: {
    bring: {
      say: 'Mon fil mesure dix mètres. Amène le cerf-volant à cinq mètres de haut.',
      screen: 'Mon fil mesure $10\\text{ m}$. Amène le cerf-volant à $5\\text{ m}$ de haut.',
    },
    half: {
      say: 'Cinq mètres de haut pour dix mètres de fil : la moitié. Et l’angle mesure trente degrés.',
      screen: '$5\\text{ m}$ de haut pour $10\\text{ m}$ de fil : la moitié. Et l’angle mesure $30°$.',
    },
    longer: {
      say: 'Garde le même angle et donne-lui du fil. Regarde la hauteur divisée par le fil.',
    },
    same: {
      say: 'Toujours un demi ! Ce nombre dépend seulement de l’angle. C’est le sinus de trente degrés.',
      screen: 'Toujours $0{,}5$ ! Ce nombre dépend seulement de l’angle. C’est le sinus de $30°$.',
    },
    sides: {
      say: 'Change l’angle. Chaque côté a son nom, vu de l’angle.',
    },
    three: {
      say: 'Opposé sur hypoténuse : le sinus. Adjacent sur hypoténuse : le cosinus. Opposé sur adjacent : la tangente.',
      screen:
        '$\\sin = \\text{opposé} \\div \\text{hypoténuse}$ $\\cos = \\text{adjacent} \\div \\text{hypoténuse}$ $\\tan = \\text{opposé} \\div \\text{adjacent}$',
    },
    lamp: {
      say: 'Le vent tient le cerf-volant à trente-sept degrés. Je veux toucher la lampe du phare, à douze mètres. Tire la bonne longueur de fil.',
      screen:
        'Le vent le tient à $37°$. Je veux toucher la lampe du phare, à $12\\text{ m}$. Tire la bonne longueur de fil.',
    },
    exact: {
      say: 'Pile sur la lampe ! Douze divisé par zéro virgule six : vingt mètres de fil.',
      screen: 'Pile sur la lampe ! $12 \\div 0{,}6 = 20$ : il fallait $20\\text{ m}$ de fil.',
    },
    low: {
      say: 'Trop bas : il manque du fil. Change la longueur.',
    },
    high: {
      say: 'Trop haut : il y a trop de fil. Change la longueur.',
    },
  },
};
