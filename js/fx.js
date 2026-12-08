// Effets et petites surprises : confettis, phrases rigolotes, vinyle.
(function () {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LINES = {
    falseStart: ['Trop pressé !', 'Faux départ ! On se calme…', 'Hé ho, la musique n\'a même pas commencé !', 'Le buzzer, ça se mérite.', 'Doucement sur le bouton !'],
    wrong: ['Raté ! Tout le monde peut rebuzzer', 'Non non non… À vous les autres !', 'Presque ! (non, pas du tout)', 'Mauvaise réponse ! Ça repart', 'Bien tenté. Suivant !'],
    nobody: ['Personne ? Vraiment personne ?', 'Silence dans la salle…', 'Celle-là, c\'était pour Éric.', 'Même pas un petit indice ?'],
    open: ['BUZZE !', 'À toi de jouer !', 'Ça te dit quelque chose ?', 'Vas-y, buzze !'],
    waiting: ['Attends la musique… (trop tôt = faux départ)', 'Prêt ? Attends que ça démarre…', 'Doigt sur le bouton… mais pas trop vite !'],
    first: ['Tu as buzzé en premier ! Donne ta réponse', 'À toi ! Tout le monde t\'écoute…', 'C\'est ton moment, réponds !'],
    joker: ['JOKER ! Tu es bloqué·e pour ce morceau', 'Joker ! Tu regardes les autres jouer…', 'Joker ! Interdit de buzzer, on t\'a eu'],
    golden: ['Titre gagnant : points multipliés !', 'Attention, ça rapporte gros !'],
    streak: ['en feu', 'intenable', 'on ne les arrête plus', 'en mode champions']
  };
  // Vinyle en SVG (le label prend la couleur de la pochette quand on en a une)
  function vinyl(spinning, label) {
    const grooves = Array.from({ length: 9 }, (_, i) => `<circle cx="100" cy="100" r="${44 + i * 6}" fill="none" stroke="#ffffff10" stroke-width="1"/>`).join('');
    return `<svg class="vinyl ${spinning ? 'spin' : ''}" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="98" fill="#0b0a10"/>${grooves}
      <path d="M100 4 A96 96 0 0 1 190 70" stroke="#ffffff22" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="100" r="34" fill="${label || '#c21a3a'}"/><circle cx="100" cy="100" r="34" fill="url(#lg)"/>
      <defs><radialGradient id="lg"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></radialGradient></defs>
      <text x="100" y="97" text-anchor="middle" font-family="Bungee,sans-serif" font-size="11" fill="#fff">ÉRIC</text>
      <text x="100" y="111" text-anchor="middle" font-family="Nunito,sans-serif" font-size="7" font-weight="900" fill="#fff">RECORDS</text>
      <circle cx="100" cy="100" r="4" fill="#0b0a10"/></svg>`;
  }
  // Confettis sur un canvas plein écran, ~2 secondes.
  function confetti(colors) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
    const ctx = c.getContext('2d'); const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
    const cols = colors || ['#ff5532', '#0f9c90', '#ffc93c', '#fff3dc', '#c21a3a'];
    const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 26 * devicePixelRatio, vy: (-Math.random() * 22 - 8) * devicePixelRatio, r: (4 + Math.random() * 6) * devicePixelRatio, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy += .7 * devicePixelRatio; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
      if (t - t0 < 2600) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }
  window.FX = { pick, LINES, vinyl, confetti };
})();
