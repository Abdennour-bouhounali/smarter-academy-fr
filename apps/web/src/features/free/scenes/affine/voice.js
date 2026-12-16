/**
 * What Zéro says in the tank scene: `say` is spoken, `screen` is what his card shows when it differs. Recorded with:
 * node scripts/voice/generate-voice.mjs --script <this file> --out apps/web/public/sounds/affine/voice
 */
export const VOICE = {
  model: 'cloud-tts',
  voice: 'fr-FR-Chirp3-HD-Puck',
  style: '',
  lines: {
    time: {
      say: 'Le robinet est ouvert. Fais avancer le temps, et regarde l’eau et le point.',
    },
    line: {
      say: 'Chaque minute, l’eau monte d’autant. Les points dessinent une droite.',
    },
    start: {
      say: 'Change le niveau de départ. Que fait la droite ?',
    },
    slides: {
      say: 'Elle glisse, sans s’incliner. Le niveau de départ, c’est le nombre b.',
      screen: 'Elle glisse, sans s’incliner. Le niveau de départ, c’est le nombre $b$.',
    },
    tap: {
      say: 'Maintenant, ouvre le robinet : tire la roue jaune.',
    },
    steeper: {
      say: 'Plus l’eau coule vite, plus la droite monte. Ce qu’on gagne chaque minute, c’est le nombre a.',
      screen: 'Plus l’eau coule vite, plus la droite monte. Ce qu’on gagne chaque minute, c’est le nombre $a$.',
    },
    four: {
      say: 'La cuve contient deux décimètres d’eau. Règle le robinet pour la remplir, à huit, en quatre minutes pile.',
      screen:
        'La cuve contient $2\\text{ dm}$ d’eau. Règle le robinet pour la remplir, à $8\\text{ dm}$, en $4$ minutes pile.',
    },
    exact: {
      say: 'Pleine à quatre minutes pile ! Six décimètres à gagner en quatre minutes : un virgule cinq par minute.',
      screen: 'Pleine à $4$ minutes pile ! $6\\text{ dm}$ à gagner en $4$ minutes : $1{,}5$ par minute.',
    },
    slow: {
      say: 'Quatre minutes, et elle n’est pas pleine. Change le débit.',
    },
    fast: {
      say: 'Elle déborde avant quatre minutes ! Change le débit.',
    },
  },
};
