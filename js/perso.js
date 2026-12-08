// Easter eggs personnalisés (à compléter avec Suzanne). Les prénoms sont comparés sans accents ni majuscules.
window.PERSO = {
  host: 'Éric',
  // Message d'accueil spécial quand un invité rejoint avec ce prénom : { 'suzanne': 'Texte' }
  welcome: {},
  // Phrase affichée quand la réponse est d'un de ces artistes : { 'joe dassin': 'Texte' }
  artists: {},
  // Pénalités et bonus que papa peut distribuer : [points, motif]
  penalties: [
    [-2, 'demande de titre'],
    [-1, 'avoir raconté de la merde'],
    [-1, 'râlage'],
    [-1, 'mauvaise foi'],
    [-2, 'chanter faux'],
    [1, 'bonne humeur'],
    [2, 'danse sur la chaise']
  ],
  // Phrases au hasard sur l'écran d'accueil (5 touches sur le titre)
  secrets: ['Ce blind test a été fabriqué avec amour pour Éric. Joyeux Noël !', 'Comment ça va ? Impeccable de frein.', 'Éric Records : que des tubes, zéro râlage.']
};
