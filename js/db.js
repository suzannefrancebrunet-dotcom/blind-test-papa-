// Petite couche d'accès aux données : Firebase Realtime Database, ou mode démo local (BroadcastChannel).
(function(){
  const cfg = /[?&]demo\b/.test(location.search) ? null : window.FIREBASE_CONFIG;
  if (cfg && window.firebase) {
    firebase.initializeApp(cfg);
    const d = firebase.database();
    let offset = 0;
    d.ref('.info/serverTimeOffset').on('value', s => { offset = s.val() || 0; });
    window.DB = {
      kind: 'firebase',
      set: (p, v) => d.ref(p).set(v),
      update: (p, v) => d.ref(p).update(v),
      push: (p, v) => d.ref(p).push(v),
      remove: p => d.ref(p).remove(),
      get: p => d.ref(p).get().then(s => s.val()),
      on: (p, cb) => { const r = d.ref(p); const h = s => cb(s.val()); r.on('value', h); return () => r.off('value', h); },
      onAdd: (p, cb) => { const r = d.ref(p); const h = s => cb(s.key, s.val()); r.on('child_added', h); return () => r.off('child_added', h); },
      ts: () => firebase.database.ServerValue.TIMESTAMP,
      now: () => Date.now() + offset,
      onDisconnectRemove: p => d.ref(p).onDisconnect().remove(),
      connected: cb => d.ref('.info/connected').on('value', s => cb(!!s.val()))
    };
    return;
  }
  // Mode démo : chaque onglet garde l'arbre en mémoire ; les écritures sont diffusées aux autres onglets (BroadcastChannel)
  // et une copie est gardée dans localStorage pour les onglets ouverts plus tard.
  const KEY = 'bt-demo-db', bc = new BroadcastChannel('bt-demo');
  let tree; try { tree = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { tree = {}; }
  const subs = [];
  const parts = p => p.split('/').filter(Boolean);
  const getAt = (t, p) => parts(p).reduce((o, k) => (o == null ? undefined : o[k]), t);
  const setAt = (t, p, v) => { const ks = parts(p); let o = t; ks.slice(0, -1).forEach(k => { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; }); if (v === null || v === undefined) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v)); };
  const fire = () => subs.forEach(s => s.run());
  const apply = ops => { ops.forEach(([p, v]) => setAt(tree, p, v)); try { localStorage.setItem(KEY, JSON.stringify(tree)); } catch (e) {} fire(); };
  const write = ops => { apply(ops); bc.postMessage(ops); return Promise.resolve(); };
  bc.onmessage = e => apply(e.data);
  const fill = v => JSON.parse(JSON.stringify(v, (k, x) => (x && x['.sv'] === 'timestamp' ? Date.now() : x)));
  let n = 0;
  window.DB = {
    kind: 'demo',
    set: (p, v) => write([[p, fill(v)]]),
    update: (p, v) => write(Object.entries(v).map(([k, x]) => [p + '/' + k, fill(x)])),
    push: (p, v) => { const k = Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6); return write([[p + '/' + k, fill(v)]]).then(() => ({ key: k })); },
    remove: p => write([[p, null]]),
    get: p => Promise.resolve(getAt(tree, p) ?? null),
    on: (p, cb) => { let last; const s = { run: () => { const v = getAt(tree, p) ?? null; const j = JSON.stringify(v); if (j !== last) { last = j; cb(v == null ? null : JSON.parse(j)); } } }; subs.push(s); s.run(); return () => subs.splice(subs.indexOf(s), 1); },
    onAdd: (p, cb) => { const seen = new Set(); const s = { run: () => { const v = getAt(tree, p) || {}; Object.keys(v).sort().forEach(k => { if (!seen.has(k)) { seen.add(k); cb(k, v[k]); } }); } }; subs.push(s); s.run(); return () => subs.splice(subs.indexOf(s), 1); },
    ts: () => ({ '.sv': 'timestamp' }),
    now: () => Date.now(),
    onDisconnectRemove: () => {},
    connected: cb => cb(true)
  };
})();
