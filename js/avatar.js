// Avatars des joueurs : une tête en SVG + des accessoires rigolos.
(function () {
  const SKIN = ['#f6d3b3', '#e9b48c', '#c98e62', '#9a6440', '#6b4428', '#9fd36b'];
  const HATS = [
    ['Rien', ''],
    ['Chapka rouge', `<path d="M22 40 Q22 12 50 12 Q78 12 78 40 Z" fill="#8b1e1e"/><rect x="16" y="34" width="68" height="12" rx="6" fill="#5a3b2a"/><path d="M50 18 l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffd23f"/>`],
    ['Béret révolutionnaire', `<ellipse cx="48" cy="28" rx="34" ry="13" fill="#232323"/><rect x="22" y="30" width="54" height="8" rx="4" fill="#111"/><path d="M62 20 l2 4 4.5 .6 -3.2 3 .8 4.4 -4.1 -2.1 -4.1 2.1 .8 -4.4 -3.2 -3 4.5 -.6z" fill="#e03131"/>`],
    ['Couronne', `<path d="M24 36 L28 14 L39 26 L50 10 L61 26 L72 14 L76 36 Z" fill="#ffc83d" stroke="#c99400" stroke-width="2"/><circle cx="50" cy="28" r="3.5" fill="#e03131"/><circle cx="36" cy="31" r="2.5" fill="#2f8bff"/><circle cx="64" cy="31" r="2.5" fill="#22c55e"/>`],
    ['Bonnet de Noël', `<path d="M22 38 Q30 10 58 12 Q80 14 86 34 L80 36 Q72 22 60 24 Q70 30 76 38 Z" fill="#d62828"/><rect x="18" y="33" width="64" height="10" rx="5" fill="#fff"/><circle cx="84" cy="36" r="7" fill="#fff"/>`],
    ['Cowboy', `<ellipse cx="50" cy="34" rx="44" ry="8" fill="#8a5a2b"/><path d="M30 34 Q30 10 50 12 Q70 10 70 34 Z" fill="#a0692f"/><rect x="30" y="27" width="40" height="5" fill="#5a3b1a"/>`],
    ['Haut-de-forme', `<rect x="32" y="2" width="36" height="32" rx="3" fill="#1b1b1b"/><rect x="32" y="24" width="36" height="6" fill="#b5172f"/><ellipse cx="50" cy="35" rx="30" ry="5" fill="#1b1b1b"/>`],
    ['Casque viking', `<path d="M24 40 Q24 14 50 14 Q76 14 76 40 Z" fill="#9aa4ad"/><rect x="47" y="14" width="6" height="26" fill="#7d8790"/><path d="M24 34 Q10 30 8 12 Q18 24 26 26 Z" fill="#f4ecd8"/><path d="M76 34 Q90 30 92 12 Q82 24 74 26 Z" fill="#f4ecd8"/>`],
    ['Perruque disco', `<path d="M27 44 Q28 26 50 26 Q72 26 73 44 Q66 34 50 34 Q34 34 27 44 Z" fill="#3b2314"/>`, `<circle cx="50" cy="36" r="31" fill="#3b2314"/><circle cx="22" cy="56" r="14" fill="#3b2314"/><circle cx="78" cy="56" r="14" fill="#3b2314"/>`],
    ['Casquette', `<path d="M24 38 Q24 14 50 14 Q76 14 76 38 Z" fill="#2f8bff"/><path d="M50 36 Q80 34 92 42 Q74 44 50 42 Z" fill="#1c64c4"/><circle cx="50" cy="15" r="3" fill="#1c64c4"/>`],
    ['Bandeau rock', `<rect x="20" y="30" width="60" height="9" rx="3" fill="#e03131"/><path d="M78 34 l12 -4 -4 10z" fill="#e03131"/><circle cx="36" cy="34" r="1.6" fill="#fff"/><circle cx="50" cy="34" r="1.6" fill="#fff"/><circle cx="64" cy="34" r="1.6" fill="#fff"/>`],
    ['Couronne de fleurs', `<g>${[22, 34, 46, 58, 70, 80].map((x, i) => `<circle cx="${x}" cy="${33 - (i % 2) * 3}" r="6" fill="${['#ff6b9a', '#ffd23f', '#9b5de5', '#ff6b9a', '#ffd23f', '#9b5de5'][i]}"/><circle cx="${x}" cy="${33 - (i % 2) * 3}" r="2" fill="#fff"/>`).join('')}</g>`]
  ];
  const FACE = [
    ['Rien', ''],
    ['Moustache', `<path d="M36 66 Q43 60 50 65 Q57 60 64 66 Q58 71 50 67 Q42 71 36 66 Z" fill="#2b1a10"/>`],
    ['Lunettes de star', `<rect x="27" y="45" width="19" height="12" rx="5" fill="#111"/><rect x="54" y="45" width="19" height="12" rx="5" fill="#111"/><rect x="45" y="48" width="10" height="3" fill="#111"/><path d="M30 48 l5 0" stroke="#fff8" stroke-width="2"/>`],
    ['Monocle', `<circle cx="61" cy="51" r="8" fill="#ffffff22" stroke="#c99400" stroke-width="2.5"/><path d="M68 56 Q74 70 70 84" stroke="#c99400" stroke-width="1.5" fill="none"/>`],
    ['Barbe', `<path d="M28 58 Q30 90 50 92 Q70 90 72 58 Q66 74 50 74 Q34 74 28 58 Z" fill="#5a3b1a"/>`],
    ['Lunettes cœur', `<path d="M37 56 l-9 -8 a5 5 0 0 1 9 -4 a5 5 0 0 1 9 4z" fill="#ff3b78"/><path d="M63 56 l-9 -8 a5 5 0 0 1 9 -4 a5 5 0 0 1 9 4z" fill="#ff3b78"/><rect x="45" y="47" width="10" height="2.5" fill="#ff3b78"/>`],
    ['Moustache + barbichette', `<path d="M36 66 Q43 61 50 65 Q57 61 64 66 Q58 70 50 67 Q42 70 36 66 Z" fill="#2b1a10"/><path d="M45 74 Q50 86 55 74 Z" fill="#2b1a10"/>`],
    ['Nez de clown', `<circle cx="50" cy="60" r="6" fill="#e03131"/><circle cx="48" cy="58" r="1.8" fill="#fff8"/>`]
  ];
  const NECK = [
    ['Rien', ''],
    ['Nœud papillon', `<path d="M50 92 L36 85 L36 99 Z M50 92 L64 85 L64 99 Z" fill="#e03131"/><circle cx="50" cy="92" r="3.5" fill="#a01919"/>`],
    ['Écharpe tricolore', `<path d="M14 100 L40 84 L46 92 L22 100 Z" fill="#1d4ed8"/><path d="M40 84 L60 84 L58 92 L46 92 Z" fill="#fff"/><path d="M60 84 L86 100 L78 100 L58 92 Z" fill="#e03131"/>`],
    ['Collier de fleurs', `<g>${[26, 36, 46, 56, 66, 76].map((x, i) => `<circle cx="${x}" cy="${92 - Math.sin(i / 5 * Math.PI) * 4}" r="5" fill="${['#ff6b9a', '#ffd23f', '#22c55e', '#ff6b9a', '#ffd23f', '#22c55e'][i]}"/>`).join('')}</g>`],
    ['Médaille d\'or', `<path d="M42 82 L50 94 L58 82" stroke="#2f8bff" stroke-width="5" fill="none"/><circle cx="50" cy="96" r="6" fill="#ffc83d" stroke="#c99400" stroke-width="1.5"/>`],
    ['Chaîne en or', `<path d="M30 84 Q50 100 70 84" stroke="#ffc83d" stroke-width="3" fill="none" stroke-dasharray="3 2"/><text x="50" y="99" font-family="Arial Black,Arial" font-size="8" text-anchor="middle" fill="#ffc83d">$</text>`]
  ];
  // Cheveux : [nom, devant, derrière]. Couleur via « C ».
  const HAIRCOL = [['Brun', '#4a2c17'], ['Noir', '#1b1b1b'], ['Blond', '#e8c25a'], ['Roux', '#c4541c'], ['Gris', '#b8b8be'], ['Blanc', '#f1f1f1'], ['Rose', '#ff6bb5'], ['Bleu', '#3d7dff'], ['Vert', '#2fc46b']];
  const HAIR = [
    ['Chauve', '', ''],
    ['Court', '<path d="M26 52 Q22 24 50 22 Q78 24 74 52 Q72 38 62 33 Q50 30 38 33 Q28 38 26 52 Z" fill="C"/>', ''],
    ['Raie sur le côté', '<path d="M25 56 Q20 22 52 20 Q80 22 76 54 Q72 34 58 30 Q42 34 30 42 Q27 47 25 56 Z" fill="C"/><path d="M58 30 Q48 24 36 30" stroke="#0003" stroke-width="2" fill="none"/>', ''],
    ['Coiffé en arrière', '<path d="M26 54 Q20 20 52 16 Q82 18 76 54 Q74 36 66 30 Q52 24 38 30 Q30 38 26 54 Z" fill="C"/><path d="M34 30 Q50 18 70 26 M40 28 Q56 20 72 34" stroke="#0002" stroke-width="2" fill="none"/>', ''],
    ['Banane rock', '<path d="M26 54 Q22 30 34 24 Q30 8 56 8 Q82 10 76 30 Q78 40 74 54 Q72 36 60 32 Q44 30 34 36 Q28 42 26 54 Z" fill="C"/>', ''],
    ['Cheveux longs', '<path d="M26 54 Q22 22 50 20 Q78 22 74 54 Q70 34 50 32 Q30 34 26 54 Z" fill="C"/>', '<path d="M24 50 Q20 18 50 18 Q80 18 76 50 L80 92 Q70 96 66 82 L34 82 Q30 96 20 92 Z" fill="C"/>'],
    ['Afro', '<path d="M26 54 Q24 30 50 28 Q76 30 74 54 Q70 40 50 38 Q30 40 26 54 Z" fill="C"/>', '<circle cx="50" cy="40" r="34" fill="C"/>'],
    ['Crête punk', '<path d="M40 34 L36 6 L44 22 L48 2 L52 22 L58 4 L60 24 L68 10 L64 34 Z" fill="C"/>', ''],
    ['Chignon', '<path d="M26 52 Q22 24 50 22 Q78 24 74 52 Q70 34 50 32 Q30 34 26 52 Z" fill="C"/>', '<circle cx="50" cy="16" r="11" fill="C"/>'],
    ['Couettes', '<path d="M26 52 Q22 24 50 22 Q78 24 74 52 Q70 34 50 32 Q30 34 26 52 Z" fill="C"/>', '<ellipse cx="16" cy="54" rx="9" ry="16" fill="C"/><ellipse cx="84" cy="54" rx="9" ry="16" fill="C"/>'],
    ['Mulet', '<path d="M26 52 Q22 24 50 22 Q78 24 74 52 Q72 38 62 33 Q50 30 38 33 Q28 38 26 52 Z" fill="C"/>', '<path d="M24 50 L22 84 Q30 88 34 78 L66 78 Q70 88 78 84 L76 50 Z" fill="C"/>']
  ];
  const MOUTH = ['<path d="M41 70 Q50 78 59 70" stroke="#5a2a1a" stroke-width="3" fill="none" stroke-linecap="round"/>',
    '<ellipse cx="50" cy="72" rx="6" ry="5" fill="#5a2a1a"/>',
    '<path d="M40 72 Q50 66 60 72" stroke="#5a2a1a" stroke-width="3" fill="none" stroke-linecap="round"/>'];
  function svg(av, size) {
    av = av || {};
    const s = SKIN[av.s % SKIN.length] || SKIN[0];
    const H = HATS[av.h] || HATS[0], hat = H[1], behind = H[2] || '', face = (FACE[av.f] || FACE[0])[1], neck = (NECK[av.n] || NECK[0])[1];
    const mouth = MOUTH[(av.m || 0) % MOUTH.length];
    const hc = (HAIRCOL[av.k || 0] || HAIRCOL[0])[1], HR = HAIR[av.c || 0] || HAIR[0];
    const hairF = HR[1].replace(/"C"/g, '"' + hc + '"'), hairB = HR[2].replace(/"C"/g, '"' + hc + '"');
    return `<svg class="avatar" viewBox="0 0 100 100" width="${size || 48}" height="${size || 48}" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="var(--team,#3a3554)" opacity=".35"/>
      ${behind}${hairB}<rect x="34" y="78" width="32" height="22" rx="10" fill="${s}"/>
      <ellipse cx="50" cy="54" rx="24" ry="27" fill="${s}"/>
      <ellipse cx="25" cy="56" rx="4" ry="6" fill="${s}"/><ellipse cx="75" cy="56" rx="4" ry="6" fill="${s}"/>
      <circle cx="41" cy="51" r="3.2" fill="#1b1b1b"/><circle cx="59" cy="51" r="3.2" fill="#1b1b1b"/>
      <circle cx="40" cy="50" r="1" fill="#fff"/><circle cx="58" cy="50" r="1" fill="#fff"/>
      <path d="M50 54 Q47 61 51 62" stroke="#0003" stroke-width="2" fill="none"/>
      ${hairF}${mouth}${neck}${face}${hat}</svg>`;
  }
  const random = () => ({ s: Math.floor(Math.random() * (SKIN.length - 1)), h: Math.random() < .5 ? 0 : 1 + Math.floor(Math.random() * (HATS.length - 1)), f: Math.floor(Math.random() * FACE.length), n: Math.floor(Math.random() * NECK.length), m: Math.floor(Math.random() * 3), c: Math.floor(Math.random() * HAIR.length), k: Math.floor(Math.random() * 6) });
  window.Avatar = { svg, random, SKIN, HATS, FACE, NECK, HAIR, HAIRCOL };
})();
