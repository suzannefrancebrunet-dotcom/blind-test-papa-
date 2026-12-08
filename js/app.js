// Le Blind Test d'Éric — écran du maître du jeu (iPad) et téléphones des joueurs.
(function () {
  'use strict';
  const $app = document.getElementById('app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (msg, ms = 2600) => { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), ms); };
  const ls = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const params = new URLSearchParams(location.search);
  const baseUrl = location.origin + location.pathname.replace(/index\.html$/, '');

  // Petits sons (WebAudio), activés après un premier toucher.
  let actx = null;
  const unlockAudio = () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); };
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
  function beep(kind) {
    if (!actx) return;
    const seq = { buzz: [[880, .09], [1320, .14]], ok: [[660, .1], [880, .1], [1320, .22]], ko: [[220, .25], [160, .3]], tick: [[1000, .05]] }[kind] || [[600, .1]];
    let t = actx.currentTime;
    seq.forEach(([f, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === 'ko' ? 'sawtooth' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d); t += d * .9; });
  }
  const vibrate = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  const say = (k, seed) => { const a = FX.LINES[k]; return a[Math.abs(seed | 0) % a.length]; };
  const persoArtist = artist => (window.PERSO && PERSO.artists[Deezer.norm(artist)]) || '';
  const DEFAULT_TEAMS = [{ id: 'a', name: 'Équipe Rouge' }, { id: 'b', name: 'Équipe Bleue' }];
  const teamOf = (st, id) => (st.teams || []).find(t => t.id === id) || { id, name: '?' };
  const other = id => (id === 'a' ? 'b' : 'a');
  const newCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');

  function scoresBar(st) {
    const [a, b] = st.teams;
    const r = st.round || {};
    const gold = r.golden ? '<span class="goldbadge">★ Titre gagnant ★</span>' : '';
    return `<div class="scores">
      <div class="score team-a"><span class="nm">${esc(a.name)}</span><span class="n">${a.score || 0}</span></div>
      <div class="roundinfo"><span>Morceau</span><span class="display">${r.n || 0}</span>${gold}</div>
      <div class="score b team-b"><span class="nm">${esc(b.name)}</span><span class="n">${b.score || 0}</span></div>
    </div>`;
  }

  function revealHtml(st, forHost) {
    const ans = st.answer; if (!ans) return '';
    const tm = ans.team ? teamOf(st, ans.team) : null;
    const who = ans.pid && st.players && st.players[ans.pid] ? st.players[ans.pid].name : '';
    const winLine = tm ? `<div class="team-${tm.id}"><span class="teamtag">${esc(who ? who + ' · ' : '')}${esc(tm.name)} +${ans.points}</span></div>` : `<div class="dim">${esc(say('nobody', (st.round || {}).n))}</div>`;
    const anec = ans.anecdote ? `<div class="anec">💡 ${esc(ans.anecdote)}</div>` : '';
    const pa = persoArtist(ans.artist); const perso = pa ? `<div class="perso">${esc(pa)}</div>` : '';
    const sk = st.streak && st.streak.n >= 3 && tm && st.streak.team === tm.id ? `<div class="streak">🔥 ${esc(tm.name)} : ${st.streak.n} d'affilée, ${esc(say('streak', st.streak.n))} !</div>` : '';
    const img = ans.cover ? `<img src="${esc(ans.cover)}" alt="">` : '';
    const link = !forHost && ans.id ? `<a class="btn ghost" href="https://www.deezer.com/track/${encodeURIComponent(ans.id)}" target="_blank" rel="noopener">Écouter sur Deezer</a>` : '';
    return `<div class="reveal">${img}<div class="t">${esc(ans.title)}</div><div class="a">${esc(ans.artist || '')}</div>${winLine}${sk}${anec}${perso}${link}</div>`;
  }

  // ---------------------------------------------------------------- ACCUEIL
  function home() {
    $app.innerHTML = `<div class="center">
      <div class="marquee" id="title"><h1>Le Blind Test<br>d'Éric</h1></div>
      <p class="dim">${DB.kind === 'demo' ? 'Mode démo (un seul appareil)' : ''}</p>
      <div class="card" style="width:min(460px,100%)">
        <label for="code">Rejoindre une partie</label>
        <div class="row"><input id="code" class="grow" maxlength="4" placeholder="Code (ex. KLMR)" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;letter-spacing:4px;font-weight:900">
        <button class="primary" id="join">Go</button></div>
      </div>
      <button class="ghost" id="host">Je suis le maître du jeu</button>
    </div>`;
    const go = () => { const c = document.getElementById('code').value.trim().toUpperCase(); if (c.length === 4) location.search = '?r=' + c; else toast('Le code fait 4 lettres'); };
    document.getElementById('join').onclick = go;
    document.getElementById('code').onkeydown = e => { if (e.key === 'Enter') go(); };
    document.getElementById('host').onclick = () => { location.search = '?host'; };
    let taps = 0; document.getElementById('title').onclick = () => { if (++taps % 5 === 0) { toast(FX.pick(PERSO.secrets), 5000); FX.confetti(); } };
  }

  // ---------------------------------------------------------------- MAÎTRE DU JEU
  function Host() {
    let code = ls.get('bt-host-room', null);
    let st = null, players = {}, tracks = (Deezer.cached() || {}).tracks || [];
    let plFilter = '', unsubs = [], tickH = null, ui = { panel: null, q: '', pending: null };
    const R = () => 'rooms/' + code;
    const save = () => { st.updatedAt = DB.ts(); return DB.set(R() + '/state', st); };

    function loadTracks(btn) {
      const info = document.getElementById('plinfo');
      if (btn) btn.disabled = true;
      Deezer.refresh((name, n, total) => { if (info) info.textContent = `Chargement ${name} : ${n}/${total}…`; })
        .then(d => { tracks = d.tracks; if (info) info.textContent = plSummary(); toast(tracks.length + ' titres chargés'); })
        .catch(e => { if (info) info.textContent = (tracks.length ? plSummary() + ' — ' : '') + 'Mise à jour impossible (' + e.message + ')'; })
        .finally(() => { if (btn) btn.disabled = false; });
    }
    const plSummary = () => {
      if (!tracks.length) return 'Playlists pas encore chargées.';
      const c = Deezer.PLAYLISTS.map(p => p.name + ' : ' + tracks.filter(t => t.pls.includes(p.name)).length).join(' · ');
      const at = (Deezer.cached() || {}).at;
      return c + (at ? ' — à jour du ' + new Date(at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
    };

    function setup() {
      const saved = ls.get('bt-host-setup', {});
      const teams = saved.teams || DEFAULT_TEAMS.map(t => t.name);
      $app.innerHTML = `<div class="wrap">
        <h1>Nouvelle partie</h1>
        <div class="grid2" style="margin-top:16px">
          <div class="card team-a"><label><span class="teamtag">Équipe 1</span></label><input id="ta" value="${esc(teams[0])}"></div>
          <div class="card team-b"><label><span class="teamtag">Équipe 2</span></label><input id="tb" value="${esc(teams[1])}"></div>
        </div>
        <div class="card" style="margin-top:14px">
          <label>Mode de jeu</label>
          <div class="chips" id="mode"><button class="chip" data-v="buzzer">Buzzers</button><button class="chip" data-v="libre">Libre (sans buzzer)</button></div>
          <label>Titres gagnants (valent beaucoup plus)</label>
          <div class="row"><div class="chips" id="gold"><button class="chip" data-v="0">Aucun</button><button class="chip" data-v="3">3 titres</button></div>
          <span class="dim">valent</span><div class="chips" id="goldx"><button class="chip" data-v="3">×3</button><button class="chip" data-v="5">×5</button><button class="chip" data-v="10">×10</button></div></div>
          <label>Faux départ (buzz avant que les buzzers s'ouvrent)</label>
          <div class="chips" id="fs"><button class="chip" data-v="0">Pas de pénalité</button><button class="chip" data-v="5">Bloqué 5 s</button><button class="chip" data-v="10">Bloqué 10 s</button></div>
          <label>Joker (bloque les buzzers de l'autre équipe pendant un morceau)</label>
          <div class="chips" id="jk"><button class="chip" data-v="0">Non</button><button class="chip" data-v="1">1 par équipe</button><button class="chip" data-v="2">2 par équipe</button></div>
        </div>
        <div class="card" style="margin-top:14px">
          <div class="row"><div class="grow"><b>Playlists Deezer</b><div class="dim small" id="plinfo">${esc(plSummary())}</div></div><button id="refresh">Mettre à jour</button></div>
        </div>
        <div class="row" style="margin-top:18px;justify-content:flex-end"><button class="primary big" id="create">Créer la partie</button></div>
      </div>`;
      const opts = Object.assign({ mode: 'buzzer', gold: 3, goldx: 5, fs: 5, jk: 1 }, saved.opts || {});
      const bindChips = (id, key) => { const box = document.getElementById(id); const paint = () => box.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', String(opts[key]) === c.dataset.v)); box.onclick = e => { const c = e.target.closest('.chip'); if (!c) return; opts[key] = isNaN(+c.dataset.v) ? c.dataset.v : +c.dataset.v; paint(); }; paint(); };
      bindChips('mode', 'mode'); bindChips('gold', 'gold'); bindChips('goldx', 'goldx'); bindChips('fs', 'fs'); bindChips('jk', 'jk');
      document.getElementById('refresh').onclick = e => loadTracks(e.currentTarget);
      if (!tracks.length || Date.now() - ((Deezer.cached() || {}).at || 0) > 6 * 3600e3) loadTracks(document.getElementById('refresh'));
      document.getElementById('create').onclick = async () => {
        const names = [document.getElementById('ta').value.trim() || 'Équipe Rouge', document.getElementById('tb').value.trim() || 'Équipe Bleue'];
        ls.set('bt-host-setup', { teams: names, opts });
        code = newCode();
        ls.set('bt-host-room', code);
        st = {
          phase: 'lobby', mode: opts.mode, createdAt: DB.ts(),
          settings: { goldMax: opts.gold, goldX: opts.goldx, falseStart: opts.fs, jokers: opts.jk },
          teams: [{ id: 'a', name: names[0], score: 0, jokers: opts.jk }, { id: 'b', name: names[1], score: 0, jokers: opts.jk }],
          goldUsed: 0, players: {}, stats: {},
          round: { n: 0, status: 'idle' }, answer: null
        };
        await save();
        start();
      };
    }

    function start() {
      unsubs.forEach(u => u()); unsubs = [];
      unsubs.push(DB.on(R() + '/state', v => {
        if (!v) { ls.set('bt-host-room', null); code = null; setup(); return; }
        const first = !st; st = v; st.players = st.players || {}; st.stats = st.stats || {}; st.round = st.round || { n: 0, status: 'idle' };
        st.round.buzzes = st.round.buzzes || []; st.round.wrong = st.round.wrong || []; st.round.lock = st.round.lock || {};
        if (first) render(); else render();
      }));
      unsubs.push(DB.on(R() + '/players', v => { players = v || {}; if (st) render(); }));
      unsubs.push(DB.onAdd(R() + '/inbox', (k, ev) => { if (st && ev) handle(ev); }));
      clearInterval(tickH); tickH = setInterval(() => { const el = document.getElementById('locks'); if (el && st) el.textContent = lockText(); }, 1000);
    }

    // Événements envoyés par les téléphones
    function handle(ev) {
      const r = st.round;
      const p = players[ev.pid]; if (!p) return;
      if (ev.type === 'buzz') {
        if (st.phase !== 'playing' || st.mode !== 'buzzer' || ev.round !== r.n) return;
        if (r.blocked === p.team) return;
        const now = DB.now();
        if ((r.lock[ev.pid] || 0) > now) return;
        if (r.status === 'ready') {
          if (st.settings.falseStart > 0) { r.lock[ev.pid] = now + st.settings.falseStart * 1000; r.falseStarts = (r.falseStarts || 0) + 1; save(); beep('ko'); }
          return;
        }
        if (r.status !== 'open' && r.status !== 'judging') return;
        if (r.buzzes.some(b => b.pid === ev.pid)) return;
        r.buzzes.push({ pid: ev.pid, team: p.team, t: ev.t || now, ms: Math.max(0, (ev.t || now) - (r.openedAt || now)) });
        r.buzzes.sort((x, y) => x.t - y.t);
        if (r.status === 'open') { r.status = 'judging'; beep('buzz'); }
        save();
      } else if (ev.type === 'joker') {
        if (st.phase !== 'playing') return;
        const tm = teamOf(st, p.team);
        if (!(tm.jokers > 0) || r.blocked || !['ready', 'open'].includes(r.status)) return;
        tm.jokers--; r.blocked = other(p.team); r.jokerBy = ev.pid;
        save(); toast('JOKER ! ' + tm.name + ' bloque l\'autre équipe', 4000);
      }
    }

    // Actions de papa
    const act = {
      begin() { st.phase = 'playing'; act.next(true); },
      next(first) {
        const n = (st.round.n || 0) + 1;
        st.round = { n, status: 'ready', golden: false, buzzes: [], wrong: [], lock: {}, blocked: null };
        st.answer = null; ui = { panel: null, q: '', pending: null }; save();
      },
      open() { const r = st.round; r.status = 'open'; r.openedAt = DB.now(); r.buzzes = []; save(); },
      golden() {
        const r = st.round; if (r.status !== 'ready') return;
        if (r.golden) { r.golden = false; st.goldUsed--; } else if (st.goldUsed < st.settings.goldMax) { r.golden = true; st.goldUsed++; } else return toast('Les ' + st.settings.goldMax + ' titres gagnants ont été joués');
        save();
      },
      wrong() {
        const r = st.round; const b = r.buzzes[0]; if (b) r.wrong.push(b.pid);
        r.status = 'open'; r.openedAt = DB.now(); r.buzzes = []; beep('ko'); save();
      },
      correct() { const b = st.round.buzzes[0]; ui.pending = { team: b.team, pid: b.pid, ms: b.ms }; ui.panel = 'points'; render(); },
      libre(team) { ui.pending = { team, pid: null }; ui.panel = team ? 'points' : 'search'; if (!team) ui.pending.points = 0; render(); },
      nobody() { ui.pending = { team: null, pid: null, points: 0 }; ui.panel = 'search'; render(); },
      points(base) { ui.pending.points = base * (st.round.golden ? st.settings.goldX : 1); ui.panel = 'search'; render(); },
      reveal(t) {
        const pd = ui.pending || {};
        st.answer = { id: t.id || null, title: t.title, artist: t.artist || '', cover: t.cover || '', anecdote: (window.ANECDOTES || {})[t.id] || '', team: pd.team || null, pid: pd.pid || null, points: pd.points || 0 };
        if (pd.team) teamOf(st, pd.team).score = (teamOf(st, pd.team).score || 0) + (pd.points || 0);
        st.streak = pd.team ? (st.streak && st.streak.team === pd.team ? { team: pd.team, n: st.streak.n + 1 } : { team: pd.team, n: 1 }) : null;
        if (pd.team) FX.confetti([pd.team === 'a' ? '#ff3b5c' : '#2f8bff', '#ffc83d', '#ffffff']);
        if (pd.pid) { const s = st.stats[pd.pid] || { ok: 0, best: null }; s.ok++; if (pd.ms != null && (s.best == null || pd.ms < s.best)) s.best = pd.ms; st.stats[pd.pid] = s; }
        st.round.status = 'revealed'; ui = { panel: null, q: '', pending: null }; beep('ok'); save();
      },
      adjust(team, d) { const t = teamOf(st, team); t.score = (t.score || 0) + d; save(); },
      end() { st.phase = 'end'; save(); },
      quit() { if (!window.confirmQuit) { window.confirmQuit = true; toast('Touche encore pour quitter la partie'); setTimeout(() => (window.confirmQuit = false), 3000); return; } DB.remove(R()); ls.set('bt-host-room', null); location.search = '?host'; },
      move(pid) { const p = players[pid]; if (p) DB.update(R() + '/players/' + pid, { team: other(p.team) }); },
      kick(pid) { DB.remove(R() + '/players/' + pid); }
    };

    function playerList(team) {
      const list = Object.entries(players).filter(([, p]) => p.team === team);
      if (!list.length) return '<p class="dim small">Personne pour l\'instant</p>';
      return list.map(([id, p]) => `<div class="player team-${team}"><span class="dot"></span><span class="grow">${esc(p.name)}</span><button class="chip" data-move="${esc(id)}">Changer d'équipe</button></div>`).join('');
    }

    function render() {
      if (!st) return;
      st.players = players; // pour l'affichage des noms côté téléphones
      if (st.phase === 'lobby') return lobby();
      if (st.phase === 'end') return endScreen();
      game();
    }

    function lobby() {
      const url = baseUrl + '?r=' + code + (DB.kind === 'demo' ? '&demo' : '');
      let svg = '';
      try { const q = qrcode(0, 'M'); q.addData(url); q.make(); svg = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) { svg = ''; }
      const n = Object.keys(players).length;
      $app.innerHTML = `<div class="wrap">
        <div class="row"><h1 class="grow">Rejoignez la partie !</h1><button class="ghost" id="quit">Annuler</button></div>
        <div class="grid2" style="margin-top:14px;align-items:start">
          <div class="card center" style="padding:24px"><div class="qr">${svg}</div><p class="dim">Scannez avec l'appareil photo, ou allez sur<br><b>${esc(baseUrl.replace(/^https?:\/\//, ''))}</b> avec le code</p><div class="code">${esc(code)}</div></div>
          <div class="card">
            <h2>${n} joueur${n > 1 ? 's' : ''}</h2>
            <div class="team-a" style="margin-top:12px"><span class="teamtag">${esc(st.teams[0].name)}</span><div class="players" style="margin-top:8px">${playerList('a')}</div></div>
            <div class="team-b" style="margin-top:16px"><span class="teamtag">${esc(st.teams[1].name)}</span><div class="players" style="margin-top:8px">${playerList('b')}</div></div>
          </div>
        </div>
        <div class="row" style="margin-top:18px;justify-content:space-between"><span class="dim">Mode : ${st.mode === 'buzzer' ? 'buzzers' : 'libre'} · ${st.settings.goldMax ? st.settings.goldMax + ' titres gagnants ×' + st.settings.goldX : 'pas de titre gagnant'}</span>
        <button class="primary big" id="begin" ${n ? '' : 'disabled'}>C'est parti !</button></div>
      </div>`;
      document.getElementById('begin').onclick = act.begin;
      document.getElementById('quit').onclick = act.quit;
      $app.querySelectorAll('[data-move]').forEach(b => (b.onclick = () => act.move(b.dataset.move)));
      DB.set(R() + '/state/players', players);
    }

    function stageHtml() {
      const r = st.round;
      const nm = pid => esc((players[pid] || {}).name || '?');
      const blocked = r.blocked ? `<p class="team-${r.blocked}"><span class="teamtag">${esc(teamOf(st, r.blocked).name)} bloquée par un joker</span></p>` : '';
      const lockLine = `<p class="dim" id="locks">${esc(lockText())}</p>`;
      if (r.status === 'revealed') return revealHtml(st, true) + `<button class="primary big" data-a="next">Morceau suivant</button>`;
      if (ui.panel) return '';
      if (st.mode === 'libre') {
        return `${FX.vinyl(true)}<div class="display huge">Morceau ${r.n}${r.golden ? ' <span class="goldbadge">★</span>' : ''}</div><p class="dim">Lance la musique dans Deezer. Qui a trouvé ?</p>
          <div class="row" style="justify-content:center"><button class="big team-a" style="background:var(--a);color:#fff" data-a="libre" data-t="a">${esc(st.teams[0].name)}</button><button class="big team-b" style="background:var(--b);color:#fff" data-a="libre" data-t="b">${esc(st.teams[1].name)}</button></div>
          <button class="ghost" data-a="nobody">Personne</button>${goldBtn()}`;
      }
      if (r.status === 'ready') {
        return `<div class="display huge">Morceau ${r.n}${r.golden ? ' <span class="goldbadge">★</span>' : ''}</div>${FX.vinyl(false)}<p class="dim">Lance la musique dans Deezer, puis ouvre les buzzers.<br>Un buzz avant = faux départ !</p>${blocked}${lockLine}
          <button class="primary big" data-a="open">Ouvrir les buzzers</button>${goldBtn()}`;
      }
      if (r.status === 'open') {
        return `${FX.vinyl(true)}<div class="display huge">À vos buzzers !</div><p class="dim">${r.wrong.length ? 'Mauvaise réponse : tout le monde peut rebuzzer.' : 'En attente du premier buzz…'}</p>${blocked}${lockLine}<button class="ghost" data-a="nobody">Personne ne trouve</button>`;
      }
      if (r.status === 'judging') {
        const items = r.buzzes.map((b, i) => `<div class="it team-${b.team} ${i === 0 ? 'first' : ''}"><span class="rank">${i + 1}</span><span>${nm(b.pid)}</span><span class="ms">${esc(teamOf(st, b.team).name)} · ${(b.ms / 1000).toFixed(2)} s</span></div>`).join('');
        return `<div class="order">${items}</div>
          <div class="row" style="justify-content:center"><button class="ok big" data-a="correct">✅ Bonne réponse</button><button class="ko big" data-a="wrong">❌ Mauvaise</button></div>`;
      }
      return '';
    }
    function lockText() {
      const locks = Object.entries(st.round.lock || {}).filter(([, u]) => u > DB.now()).map(([pid, u]) => `${(players[pid] || {}).name || '?'} (${Math.ceil((u - DB.now()) / 1000)} s)`);
      return locks.length ? 'Faux départ : ' + locks.join(', ') : '';
    }
    const goldBtn = () => st.settings.goldMax ? `<button class="${st.round.golden ? 'gold' : 'ghost'}" data-a="golden">★ Titre gagnant (${st.goldUsed}/${st.settings.goldMax}) ×${st.settings.goldX}</button>` : '';

    function panelHtml() {
      if (ui.panel === 'points') {
        const x = st.round.golden ? st.settings.goldX : 1;
        const tm = teamOf(st, ui.pending.team);
        return `<div class="card team-${tm.id}" style="width:100%"><h2>Qu'a trouvé ${ui.pending.pid ? esc((players[ui.pending.pid] || {}).name) : esc(tm.name)} ?</h2>${x > 1 ? '<p class="goldbadge">Titre gagnant : points ×' + x + '</p>' : ''}
          <div class="row" style="margin-top:12px"><button class="big grow" data-pts="1">Artiste (+${x})</button><button class="big grow" data-pts="1">Titre (+${x})</button><button class="primary big grow" data-pts="2">Les deux (+${2 * x})</button></div>
          <button class="ghost" data-a="cancel" style="margin-top:10px">Retour</button></div>`;
      }
      if (ui.panel === 'search') {
        const tabs = [['', 'Toutes']].concat(Deezer.PLAYLISTS.map(p => [p.name, p.name])).map(([v, l]) => `<button class="chip ${plFilter === v ? 'on' : ''}" data-pl="${esc(v)}">${esc(l)}</button>`).join('');
        return `<div class="card" style="width:100%;text-align:left"><h2>Quel morceau ?</h2>
          <div class="tabs" style="margin:10px 0">${tabs}</div>
          <input id="q" placeholder="Tape 2 ou 3 lettres du titre ou de l'artiste" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(ui.q)}">
          <div class="results" id="results"></div>
          <div class="row" style="margin-top:10px"><button class="ghost" data-a="free">Afficher ce que j'ai tapé</button><button class="ghost" data-a="cancel">Retour</button></div></div>`;
      }
      return '';
    }

    function game() {
      const r = st.round;
      const side = `<div class="card"><h2>Joueurs</h2>
          <div class="team-a" style="margin-top:10px"><div class="row"><span class="teamtag">${esc(st.teams[0].name)}</span><span class="dim small">${st.settings.jokers ? 'Jokers : ' + st.teams[0].jokers : ''}</span></div><div class="players" style="margin-top:6px">${playerStats('a')}</div></div>
          <div class="team-b" style="margin-top:14px"><div class="row"><span class="teamtag">${esc(st.teams[1].name)}</span><span class="dim small">${st.settings.jokers ? 'Jokers : ' + st.teams[1].jokers : ''}</span></div><div class="players" style="margin-top:6px">${playerStats('b')}</div></div>
          <div class="row" style="margin-top:16px"><span class="dim small grow">Corriger le score</span>
            <button class="chip team-a" data-adj="a:-1">− ${esc(st.teams[0].name)}</button><button class="chip team-a" data-adj="a:1">+</button>
            <button class="chip team-b" data-adj="b:-1">− ${esc(st.teams[1].name)}</button><button class="chip team-b" data-adj="b:1">+</button></div>
          <div class="row" style="margin-top:16px;justify-content:space-between"><span class="dim small">Code : <b>${esc(code)}</b></span><button class="ghost" data-a="end">Fin de partie</button></div>
        </div>`;
      $app.innerHTML = scoresBar(st) + `<div class="host"><div class="card stage" id="stage">${stageHtml()}${panelHtml()}</div>${side}</div>`;
      bindGame();
    }
    function playerStats(team) {
      const list = Object.entries(players).filter(([, p]) => p.team === team);
      if (!list.length) return '<p class="dim small">Personne</p>';
      return list.map(([id, p]) => { const s = st.stats[id]; return `<div class="player team-${team}"><span class="dot"></span><span class="grow">${esc(p.name)}</span><span class="dim small">${s ? s.ok + ' trouvé' + (s.ok > 1 ? 's' : '') : ''}</span></div>`; }).join('');
    }
    function bindGame() {
      $app.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'libre') return act.libre(b.dataset.t);
        if (a === 'cancel') { ui = { panel: null, q: '', pending: null }; return render(); }
        if (a === 'free') { const q = (document.getElementById('q') || {}).value || ''; if (!q.trim()) return toast('Tape le titre d\'abord'); return act.reveal({ title: q.trim(), artist: '' }); }
        act[a] && act[a]();
      }));
      $app.querySelectorAll('[data-pts]').forEach(b => (b.onclick = () => act.points(+b.dataset.pts)));
      $app.querySelectorAll('[data-adj]').forEach(b => (b.onclick = () => { const [t, d] = b.dataset.adj.split(':'); act.adjust(t, +d); }));
      $app.querySelectorAll('[data-pl]').forEach(b => (b.onclick = () => { plFilter = b.dataset.pl; ui.q = (document.getElementById('q') || {}).value || ''; render(); }));
      const q = document.getElementById('q');
      if (q) {
        const show = () => {
          ui.q = q.value;
          const res = Deezer.search(tracks, q.value, plFilter);
          const box = document.getElementById('results');
          box.innerHTML = res.map((t, i) => `<button class="res" data-i="${i}"><img src="${esc((t.cover || '').replace('/500x500-', '/120x120-'))}" alt="" loading="lazy"><span><span class="tt">${esc(t.title)}</span><br><span class="aa">${esc(t.artist)} · ${esc(t.pls.join(', '))}</span></span></button>`).join('') || (q.value.trim().length > 1 ? `<p class="dim">Aucun titre trouvé${tracks.length ? '' : ' (playlists pas chargées)'}.</p>` : '');
          box.querySelectorAll('.res').forEach(b => (b.onclick = () => act.reveal(res[+b.dataset.i])));
        };
        q.oninput = show; show(); q.focus();
      }
    }

    function endScreen() {
      const [a, b] = st.teams;
      const win = (a.score || 0) === (b.score || 0) ? null : (a.score || 0) > (b.score || 0) ? a : b;
      const stats = Object.entries(st.stats || {});
      const best = stats.slice().sort((x, y) => y[1].ok - x[1].ok)[0];
      const fast = stats.filter(s => s[1].best != null).sort((x, y) => x[1].best - y[1].best)[0];
      const nm = pid => esc((players[pid] || (st.players || {})[pid] || {}).name || '?');
      $app.innerHTML = scoresBar(st) + `<div class="center">
        <h1>${win ? esc(win.name) + '<br>a gagné !' : 'Égalité !'}</h1>
        <div class="podium"><div class="col team-a" style="height:${80 + 160 * (a.score || 0) / Math.max(1, a.score || 0, b.score || 0)}px">${esc(a.name)}<span class="display" style="font-size:36px">${a.score || 0}</span></div>
        <div class="col team-b" style="height:${80 + 160 * (b.score || 0) / Math.max(1, a.score || 0, b.score || 0)}px">${esc(b.name)}<span class="display" style="font-size:36px">${b.score || 0}</span></div></div>
        ${best ? `<p>🏆 Meilleur buzzeur : <b>${nm(best[0])}</b> (${best[1].ok} trouvé${best[1].ok > 1 ? 's' : ''})</p>` : ''}
        ${fast ? `<p>⚡ Buzz le plus rapide : <b>${nm(fast[0])}</b> en ${(fast[1].best / 1000).toFixed(2)} s</p>` : ''}
        <div class="row"><button class="ghost" id="back">Reprendre la partie</button><button class="primary" id="newg">Nouvelle partie</button></div>
      </div>`;
      document.getElementById('back').onclick = () => { st.phase = 'playing'; save(); };
      document.getElementById('newg').onclick = () => { DB.remove(R()); ls.set('bt-host-room', null); location.search = '?host'; };
    }

    if (code) { DB.get(R() + '/state').then(v => { if (v) start(); else { code = null; ls.set('bt-host-room', null); setup(); } }); }
    else setup();
  }

  // ---------------------------------------------------------------- JOUEUR
  function Player(code) {
    code = code.toUpperCase();
    const R = 'rooms/' + code;
    // En mode démo, chaque onglet est un joueur différent : l'identifiant est gardé par onglet.
    const idStore = DB.kind === 'demo' ? { get: k => sessionStorage.getItem(k), set: (k, v) => (v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k)) } : { get: k => ls.get(k, null), set: (k, v) => ls.set(k, v) };
    let pid = idStore.get('bt-pid-' + code);
    let st = null, me = null, tickH = null, lastStatus = '', lastAnswer = '';

    function join() {
      const name = ls.get('bt-name', '');
      DB.get(R + '/state').then(s => {
        if (!s) { $app.innerHTML = `<div class="center"><h2>Partie ${esc(code)} introuvable</h2><p class="dim">Vérifie le code auprès du maître du jeu.</p><button onclick="location.search=''">Retour</button></div>`; return; }
        $app.innerHTML = `<div class="center">
          <h1>Le Blind Test<br>d'Éric</h1>
          <div class="card" style="width:min(460px,100%);text-align:left">
            <label for="nm">Ton prénom</label><input id="nm" maxlength="16" value="${esc(name)}" autocomplete="given-name">
            <label>Ton équipe</label>
            <div class="grid2"><button class="big team-a" style="background:var(--a);color:#fff" data-t="a">${esc(s.teams[0].name)}</button><button class="big team-b" style="background:var(--b);color:#fff" data-t="b">${esc(s.teams[1].name)}</button></div>
          </div></div>`;
        $app.querySelectorAll('[data-t]').forEach(b => (b.onclick = async () => {
          const nm = document.getElementById('nm').value.trim();
          if (!nm) return toast('Écris ton prénom');
          ls.set('bt-name', nm);
          if (!pid) { pid = Math.random().toString(36).slice(2, 10); idStore.set('bt-pid-' + code, pid); }
          await DB.set(R + '/players/' + pid, { name: nm, team: b.dataset.t, at: DB.ts() });
          listen();
        }));
      });
    }

    function listen() {
      DB.on(R + '/players/' + pid, v => { me = v; if (!v) { pid = null; idStore.set('bt-pid-' + code, null); join(); } else render(); });
      DB.on(R + '/state', v => { st = v; if (!v) { $app.innerHTML = '<div class="center"><h2>La partie est terminée</h2><button onclick="location.search=\'\'">Retour</button></div>'; return; } render(); });
      clearInterval(tickH); tickH = setInterval(() => { if (st && st.round && st.round.lock && st.round.lock[pid] > DB.now() - 1500) render(); }, 500);
    }

    const send = (type) => DB.push(R + '/inbox', { type, pid, round: st.round.n, t: DB.ts() });

    function render() {
      if (!st || !me) return;
      document.body.className = 'team-' + me.team + (st.round && st.round.golden && st.round.status !== 'revealed' ? ' golden-round' : '');
      const team = teamOf(st, me.team);
      const r = st.round || { n: 0, status: 'idle' };
      const players = st.players || {};
      if (st.phase === 'lobby') {
        $app.innerHTML = `<div class="center team-${me.team}"><span class="teamtag">${esc(team.name)}</span><h1>Salut ${esc(me.name)} !</h1>${(PERSO.welcome[Deezer.norm(me.name)] ? `<div class="perso">${esc(PERSO.welcome[Deezer.norm(me.name)])}</div>` : '')}<p class="dim">La partie va bientôt commencer.</p>
          <button class="ghost" id="chg">Changer d'équipe</button></div>`;
        document.getElementById('chg').onclick = () => DB.update(R + '/players/' + pid, { team: other(me.team) });
        return;
      }
      if (st.phase === 'end') {
        const [a, b] = st.teams; const win = (a.score || 0) === (b.score || 0) ? null : (a.score || 0) > (b.score || 0) ? a : b;
        $app.innerHTML = scoresBar(st) + `<div class="center"><h1>${win ? esc(win.name) + ' a gagné !' : 'Égalité !'}</h1>${win && win.id === me.team ? '<p style="font-size:40px">🎉</p>' : ''}<p class="dim">Merci d'avoir joué !</p></div>`;
        return;
      }
      if (r.status === 'revealed') {
        if (lastAnswer !== r.n + ':' + (st.answer && st.answer.title)) { lastAnswer = r.n + ':' + (st.answer && st.answer.title); vibrate([60, 40, 60]); beep('ok'); if (st.answer && st.answer.team === me.team) FX.confetti([me.team === 'a' ? '#ff3b5c' : '#2f8bff', '#ffc83d', '#ffffff']); }
        $app.innerHTML = scoresBar(st) + `<div class="center">${revealHtml(st, false)}<p class="dim small">Prochain morceau dans un instant…</p></div>`;
        return;
      }
      const now = DB.now();
      const lockLeft = Math.ceil(((r.lock || {})[pid] - now) / 1000);
      const blocked = r.blocked === me.team;
      const buzzes = r.buzzes || [];
      const myRank = buzzes.findIndex(b => b.pid === pid);
      let status = '', enabled = false, extra = '';
      if (st.mode === 'libre') status = 'Mode libre : criez la réponse !';
      else if (blocked) status = '🔒 ' + say('joker', r.n);
      else if (lockLeft > 0) { status = say('falseStart', r.n + (r.falseStarts || 0)); extra = `<div class="lockout">${lockLeft}</div>`; }
      else if (r.status === 'ready') { status = say('waiting', r.n); enabled = true; }
      else if (r.status === 'open') { status = (r.wrong || []).length ? say('wrong', r.n + r.wrong.length) : say('open', r.n); enabled = true; }
      else if (r.status === 'judging') {
        const first = buzzes[0];
        status = first ? (first.pid === pid ? say('first', r.n) : esc((players[first.pid] || {}).name || '?') + ' a buzzé en premier') : '';
        enabled = myRank < 0;
        extra = `<div class="order">${buzzes.slice(0, 4).map((b, i) => `<div class="it team-${b.team} ${i === 0 ? 'first' : ''}"><span class="rank">${i + 1}</span><span>${esc((players[b.pid] || {}).name || '?')}</span><span class="ms">${(b.ms / 1000).toFixed(2)} s</span></div>`).join('')}</div>`;
      }
      if (myRank >= 0 && r.status !== 'judging') enabled = false;
      if (lastStatus !== r.status + r.n && r.status === 'judging' && buzzes[0] && buzzes[0].pid === pid) vibrate(200);
      lastStatus = r.status + r.n;
      const jokerBtn = st.settings && st.settings.jokers && team.jokers > 0 && !r.blocked && ['ready', 'open'].includes(r.status) && st.mode === 'buzzer'
        ? `<button class="gold" id="joker">🃏 Joker (${team.jokers}) : bloquer l'autre équipe</button>` : '';
      const gold = r.golden ? '<p class="goldbadge display" style="font-size:22px">★ Titre gagnant ★</p>' : '';
      $app.innerHTML = scoresBar(st) + `<div class="center team-${me.team}">
        ${gold}<div class="status">${status}</div>
        ${st.mode === 'buzzer' ? `<button class="buzzer" id="buzz" ${enabled ? '' : 'disabled'}>BUZZ</button>` : ''}
        ${extra}${jokerBtn}
        <p class="dim small">${esc(me.name)} · ${esc(team.name)}</p></div>`;
      const bz = document.getElementById('buzz');
      if (bz) bz.addEventListener('pointerdown', e => { e.preventDefault(); if (bz.disabled) return; bz.disabled = true; unlockAudio(); beep('buzz'); vibrate(80); send('buzz'); }, { once: true });
      const jk = document.getElementById('joker');
      if (jk) jk.onclick = () => { jk.disabled = true; send('joker'); };
    }

    if (pid) DB.get(R + '/players/' + pid).then(v => { if (v) listen(); else { pid = null; join(); } });
    else join();
  }

  // ---------------------------------------------------------------- ROUTAGE
  try {
    if (params.has('r')) Player(params.get('r'));
    else if (params.has('host')) Host();
    else home();
  } catch (e) {
    $app.innerHTML = '<div class="center"><h2>Oups</h2><p class="dim">' + esc(e.message) + '</p></div>';
  }
})();
