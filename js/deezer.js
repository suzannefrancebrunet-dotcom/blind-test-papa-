// Chargement des playlists Deezer de papa (API publique, JSONP, sans clé) + cache local.
(function(){
  const PLAYLISTS = [
    { id: 856687861, name: 'Eric' },
    { id: 4441059242, name: 'Eric 2' },
    { id: 9837778582, name: 'Eric 3' }
  ];
  const CACHE = 'bt-tracks-v1';
  let n = 0;
  function jsonp(url) {
    return new Promise((res, rej) => {
      const cb = '__dz' + (++n) + '_' + Date.now();
      const s = document.createElement('script');
      const t = setTimeout(() => { cleanup(); rej(new Error('délai dépassé')); }, 15000);
      function cleanup() { clearTimeout(t); delete window[cb]; s.remove(); }
      window[cb] = d => { cleanup(); res(d); };
      s.onerror = () => { cleanup(); rej(new Error('réseau')); };
      s.src = url + (url.includes('?') ? '&' : '?') + 'output=jsonp&callback=' + cb;
      document.head.appendChild(s);
    });
  }
  const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  async function loadOne(pl, onProgress) {
    const out = [];
    let url = 'https://api.deezer.com/playlist/' + pl.id + '/tracks?limit=100&index=0';
    while (url) {
      const d = await jsonp(url);
      if (d.error) throw new Error(d.error.message || 'Deezer');
      (d.data || []).forEach(t => out.push({
        id: t.id, title: t.title_short || t.title, artist: t.artist && t.artist.name,
        album: t.album && t.album.title, cover: t.album && (t.album.cover_big || t.album.cover_medium), pl: pl.name
      }));
      onProgress && onProgress(pl.name, out.length, d.total);
      url = d.next ? d.next.replace(/[?&]output=jsonp[^&]*/, '').replace(/[?&]callback=[^&]*/, '') : null;
    }
    return out;
  }
  function cached() { try { return JSON.parse(localStorage.getItem(CACHE)); } catch (e) { return null; } }
  async function refresh(onProgress) {
    const all = [];
    for (const pl of PLAYLISTS) all.push(...await loadOne(pl, onProgress));
    // Un titre présent dans plusieurs playlists : une seule entrée, avec la liste des playlists.
    const byId = new Map();
    all.forEach(t => { const e = byId.get(t.id); if (e) { if (!e.pls.includes(t.pl)) e.pls.push(t.pl); } else byId.set(t.id, { ...t, pls: [t.pl] }); });
    const tracks = [...byId.values()].map(t => { delete t.pl; return t; });
    const data = { at: Date.now(), tracks };
    try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch (e) {}
    return data;
  }
  function search(tracks, q, pl) {
    const nq = norm(q); if (!nq) return [];
    const words = nq.split(' ');
    const res = [];
    for (const t of tracks) {
      if (pl && !t.pls.includes(pl)) continue;
      const hay = t._n || (t._n = norm(t.title + ' ' + t.artist));
      if (words.every(w => hay.includes(w))) {
        const nt = t._t || (t._t = norm(t.title)), na = t._a || (t._a = norm(t.artist));
        const score = (nt.startsWith(nq) ? 0 : na.startsWith(nq) ? 1 : nt.includes(' ' + words[0]) ? 2 : 3);
        res.push([score, t]);
        if (res.length > 400) break;
      }
    }
    return res.sort((a, b) => a[0] - b[0] || a[1].title.localeCompare(b[1].title)).slice(0, 30).map(x => x[1]);
  }
  window.Deezer = { PLAYLISTS, cached, refresh, search, norm };
})();
