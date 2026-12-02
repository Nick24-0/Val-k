/* =========================================================
   V-alk · Lógica del sitio
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const IMG = (name) => `assets/img/${name}.jpg`;
  // Imagen de un producto según sus opciones elegidas (color, tapizado, madera, piedra).
  // Archivos: assets/img/variantes/<img>--<valor1>-<valor2>.jpg (valores en el orden de p.options)
  const VIMG = (img, opts) => {
    const p = PRODUCTS.find((x) => x.img === img), keys = Object.keys(p?.options || {});
    if (!keys.length) return IMG(img);
    return `assets/img/variantes/${img}--${keys.map((g) => (opts && opts[g]) || p.options[g][0]).join('-')}.jpg`;
  };
  // Si falta una variante, vuelve a la foto original
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t.tagName === 'IMG' && t.src.includes('/img/variantes/')) t.src = IMG(decodeURIComponent(t.src.split('/').pop()).split('--')[0]);
  }, true);
  const money = (n) => '$' + Math.round(n).toLocaleString('es-CO').replace(/,/g, '.');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const spaceName = (id) => (SPACES.find((s) => s.id === id) || {}).name || '';
  const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || '';
  const page = document.body.dataset.page;

  /* ---------- Iconos ---------- */
  const I = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 8h14l-1 12.5H6L5 8Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></svg>',
    arrow: '<svg class="arrow" viewBox="0 0 22 10" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M0 5h20M16 1l4 4-4 4"/></svg>',
    arrowL: '<svg viewBox="0 0 22 12" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M22 6H2M6 1 1 6l5 5"/></svg>',
    chevR: '<svg class="sep" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m4 2 4 4-4 4"/></svg>',
    chevL: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="m9 2-5 5 5 5"/></svg>',
    chevRight: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="m5 2 5 5-5 5"/></svg>',
    chevUp: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m3 10 5-5 5 5"/></svg>',
    chevDown: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m3 6 5 5 5-5"/></svg>',
    plus: '<svg class="plus" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 0v14M0 7h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.3"><path d="m5 5 14 14M19 5 5 19"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7"/><circle cx="6.5" cy="17" r="1.7"/><circle cx="17" cy="17" r="1.7"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/></svg>',
    hammer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check: '<svg viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="27" cy="27" r="25"/><path d="m17 27.5 7 7 13-14"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6" fill="currentColor"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z"/></svg>',
    pt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.6 1.3 1.4 0 .9-.5 2.1-.8 3.3-.2 1 .5 1.8 1.5 1.8 1.8 0 3.1-1.9 3.1-4.6 0-2.4-1.7-4.1-4.2-4.1-2.9 0-4.5 2.1-4.5 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.3-.6-2.1-2.5-2.1-4 0-3.3 2.4-6.3 6.9-6.3 3.6 0 6.4 2.6 6.4 6 0 3.6-2.3 6.5-5.4 6.5-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2Z"/></svg>',
    li: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 9h3.2v11H4.5V9Zm1.6-5.2a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM9.8 9h3.1v1.5c.4-.8 1.5-1.7 3.1-1.7 3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20H9.8V9Z"/></svg>',
  };

  /* ---------- Almacenamiento ----------
     Todo se guarda en localStorage. Si el sitio se abre con `python3 server.py`,
     las cuentas y los pedidos además se comparten con el servidor de pruebas
     (Sync), así la tienda y el panel ven lo mismo desde cualquier navegador. */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('valk:' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) {
      const prev = Sync.on && Sync.KEYS[k] ? this.get(k, []) : null;
      try { localStorage.setItem('valk:' + k, JSON.stringify(v)); } catch { /* sin almacenamiento */ }
      if (prev) Sync.push(k, prev, v);
    },
  };

  const Sync = {
    KEYS: { users: 'email', orders: 'order' }, // colección → campo identificador
    on: false, version: 0, pending: 0,
    // Al cargar: trae los datos compartidos (petición síncrona para que la página arranque ya actualizada)
    boot() {
      if (location.protocol === 'file:') return;
      try {
        const x = new XMLHttpRequest();
        x.open('GET', '/api/data', false); x.send();
        if (x.status !== 200) return;
        const d = JSON.parse(x.responseText);
        Object.keys(this.KEYS).forEach((k) => {
          // Lo creado en este navegador antes de usar el servidor se sube una vez
          const local = store.get(k, []), id = this.KEYS[k];
          const remoteIds = new Set((d[k] || []).map((i) => i[id]));
          const onlyLocal = local.filter((i) => i && i[id] && !remoteIds.has(i[id]));
          const merged = [...(d[k] || []), ...onlyLocal];
          try { localStorage.setItem('valk:' + k, JSON.stringify(merged)); } catch { /* */ }
          if (onlyLocal.length) this.send(k, { upsert: onlyLocal, delete: [] });
        });
        this.version = d.version; this.on = true;
        setInterval(() => this.poll(), 3000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) this.poll(); });
      } catch { /* sin servidor: modo solo navegador */ }
    },
    // Envía solo lo que cambió (altas/cambios y bajas) para no pisar cambios de otros navegadores
    push(k, prev, next) {
      const id = this.KEYS[k];
      const before = new Map(prev.map((i) => [i[id], JSON.stringify(i)]));
      const nextIds = new Set(next.map((i) => i[id]));
      const upsert = next.filter((i) => before.get(i[id]) !== JSON.stringify(i));
      const del = [...before.keys()].filter((x) => !nextIds.has(x));
      if (upsert.length || del.length) this.send(k, { upsert, delete: del });
    },
    send(k, body) {
      this.pending++;
      fetch('/api/' + k, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
        .then((r) => { if (!r.ok) throw new Error(r.status); })
        .catch(() => toast('Sin conexión con el servidor de pruebas'))
        .finally(() => { this.pending--; });
    },
    // Trae cambios hechos desde otros navegadores y avisa a la página como si fuera otra pestaña
    async poll() {
      if (this.pending) return;
      try {
        const r = await fetch('/api/data?since=' + this.version, { cache: 'no-store' });
        if (r.status !== 200 || this.pending) return;
        const d = await r.json();
        this.version = d.version;
        Object.keys(this.KEYS).forEach((k) => {
          const oldValue = localStorage.getItem('valk:' + k) || '[]', newValue = JSON.stringify(d[k] || []);
          if (oldValue === newValue) return;
          localStorage.setItem('valk:' + k, newValue);
          window.dispatchEvent(new StorageEvent('storage', { key: 'valk:' + k, oldValue, newValue }));
        });
      } catch { /* servidor detenido: se reintenta en el siguiente ciclo */ }
    },
  };
  Sync.boot();

  /* ---------- Carrito ---------- */
  const Cart = {
    items: store.get('cart', []),
    save() { store.set('cart', this.items); updateCartCount(); document.dispatchEvent(new CustomEvent('cart:change')); },
    defaultOpts(p) { const o = {}; Object.entries(p.options || {}).forEach(([g, vals]) => { o[g] = vals[0]; }); return o; },
    add(id, qty = 1, opts) {
      const p = byId(id); if (!p) return;
      opts = opts || this.defaultOpts(p);
      const key = id + '|' + Object.entries(opts).map(([k, v]) => k + ':' + v).join(',');
      const ex = this.items.find((i) => i.key === key);
      if (ex) ex.qty = Math.min(ex.qty + qty, 20); else this.items.push({ key, id, qty, opts });
      this.save();
      bumpCount();
      openMiniCart();
    },
    setQty(key, qty) { const it = this.items.find((i) => i.key === key); if (!it) return; it.qty = Math.max(1, Math.min(20, qty)); this.save(); },
    remove(key) { this.items = this.items.filter((i) => i.key !== key); this.save(); },
    clear() { this.items = []; this.save(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    total() { return this.items.reduce((s, i) => s + (byId(i.id)?.price || 0) * i.qty, 0); },
  };
  const variantText = (opts = {}) => Object.entries(opts).map(([g, v]) => {
    const grp = OPTION_GROUPS[g]; return grp ? `${grp.label.replace('Color de ', '').replace(/^./, (c) => c.toUpperCase())}: ${grp.values[v]?.name || v}` : '';
  }).filter(Boolean).join(' · ');

  /* ---------- Cuentas de cliente (SIMULADAS en el navegador) ----------
     Los usuarios viven en localStorage ('valk:users') y la sesión en 'valk:session'.
     Es solo para demo: no hay seguridad real. Al conectar la base de datos,
     reemplazar register/login/logout/update por llamadas al backend. */
  // Mismo resultado en cualquier navegador (crypto.subtle no existe en http://IP-de-la-red)
  const hashPass = async (pw) => {
    const str = 'valk:' + pw; let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'v2:' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  };
  // Cuentas creadas antes de este cambio usaban SHA-256
  const legacyHash = async (pw) => {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('valk:' + pw));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch { return null; }
  };
  // Administrador de DEMOSTRACIÓN: entra por el mismo "Ingresar" de Mi cuenta y va al panel.
  // Al conectar la base de datos: usuarios con rol 'admin' validados en el servidor.
  const ADMIN = { email: 'admin@valk.co', pass: 'valk2026', name: 'Equipo V-alk' };
  const Auth = {
    users() { return store.get('users', []); },
    admin() { return store.get('admin:session', null); },
    saveUser(email, data) { store.set('users', this.users().map((x) => (x.email === email ? { ...x, ...data } : x))); },
    adminLogout() { store.set('admin:session', null); updateAuthUI(); },
    current() { const e = store.get('session', null); return e ? this.users().find((u) => u.email === e) || null : null; },
    async register({ name, email, password, ship = {} }) {
      email = email.trim().toLowerCase();
      if (email === ADMIN.email || this.users().some((u) => u.email === email)) throw new Error('Ya existe una cuenta con ese correo.');
      if (password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
      const user = { email, name: name.trim(), pass: await hashPass(password), phone: '', doc: '', dept: '', city: '', addr: '', addr2: '', ...ship, created: new Date().toISOString() };
      store.set('users', [...this.users(), user]);
      this.start(email);
      return user;
    },
    async login(email, password) {
      email = email.trim().toLowerCase();
      if (email === ADMIN.email) {
        if (password !== ADMIN.pass) throw new Error('Correo o contraseña incorrectos.');
        if (store.get('session', null)) this.logout(); // una sola sesión a la vez
        store.set('admin:session', { email: ADMIN.email, name: ADMIN.name, at: new Date().toISOString() });
        updateAuthUI();
        return { name: ADMIN.name, admin: true };
      }
      const u = this.users().find((x) => x.email === email);
      if (!u) throw new Error('Correo o contraseña incorrectos.');
      if (u.pass !== await hashPass(password)) {
        if (u.pass !== await legacyHash(password)) throw new Error('Correo o contraseña incorrectos.');
        this.saveUser(email, { pass: await hashPass(password) }); // migra al hash nuevo
      }
      this.start(email);
      return u;
    },
    start(email) {
      store.set('admin:session', null);
      // Los favoritos hechos como invitado se suman a la cuenta
      const guest = store.get('favs', []), mine = store.get('favs:' + email, []);
      store.set('favs:' + email, [...new Set([...mine, ...guest])]);
      store.set('favs', []);
      store.set('session', email);
      Favs.load(); updateAuthUI();
    },
    logout() { store.set('session', null); Favs.load(); updateAuthUI(); },
    update(data) {
      const u = this.current(); if (!u) return;
      store.set('users', this.users().map((x) => (x.email === u.email ? { ...x, ...data } : x)));
      updateAuthUI();
    },
    orders() { const u = this.current(); return u ? store.get('orders', []).filter((o) => o.email === u.email).reverse() : []; },
  };

  /* ---------- Pedidos (SIMULADOS) ----------
     El estado lo cambiaría el equipo de V-alk desde el backend; aquí queda en 'recibido'
     hasta que el cliente lo cancele. */
  const ORDER_STEPS = [
    { id: 'recibido', label: 'Pedido recibido', note: 'Un asesor validará acabados y te enviará el enlace de pago.' },
    { id: 'confirmado', label: 'Pago confirmado', note: 'Tu pedido entra a la agenda del taller.' },
    { id: 'fabricacion', label: 'En fabricación', note: 'Tu pieza se fabrica a mano · 30–45 días hábiles.' },
    { id: 'despacho', label: 'En camino', note: 'Transportadora especializada en mobiliario.' },
    { id: 'entregado', label: 'Entregado', note: 'Instalación incluida en ciudades principales.' },
  ];
  const STATUS_LABEL = { ...Object.fromEntries(ORDER_STEPS.map((x) => [x.id, x.label])), cancelado: 'Cancelado' };
  const Orders = {
    all() { return store.get('orders', []); },
    get(id) { const u = Auth.current(); return this.all().find((o) => o.order === id && (!u || o.email === u.email || page === 'admin')) || null; },
    save(id, fn) { store.set('orders', this.all().map((o) => (o.order === id ? fn(o) : o))); },
    status(o) { return o.status || 'recibido'; },
    // Líneas del pedido: usa la copia guardada al comprar (precio/nombre de ese momento)
    lines(o) {
      return (o.lines || o.items.map((i) => { const p = byId(i.id); return p ? { id: p.id, name: p.name, img: p.img, price: p.price, qty: i.qty, opts: i.opts } : null; })).filter(Boolean);
    },
    // Cambia el estado y deja registro en el historial. by: 'cliente' | 'admin'
    // Los cambios hechos por el equipo quedan como "actualización sin leer" para el cliente.
    setStatus(id, status, extra = {}, note = '', by = 'cliente') {
      const now = new Date().toISOString();
      this.save(id, (o) => ({ ...o, ...extra, status, updated: now, unread: by === 'admin' || !!o.unread,
        history: [...(o.history || []).filter((h) => h.status !== status), { status, date: now, note, by }] }));
    },
    cancel(id, note = '', by = 'cliente') { this.setStatus(id, 'cancelado', {}, note, by); },
    markRead(id) { const o = this.all().find((x) => x.order === id); if (o?.unread) this.save(id, (x) => ({ ...x, unread: false })); },
    unreadCount() { return Auth.orders().filter((o) => o.unread).length; },
    // Solicitudes de ayuda como conversación: cliente y equipo escriben hasta que el equipo la finaliza
    claimMessage(id, claimId, from, text) {
      const now = new Date().toISOString();
      this.save(id, (o) => ({
        ...o, updated: now, unread: from === 'admin' ? true : o.unread,
        claims: (o.claims || []).map((c) => (c.id === claimId && c.status === 'abierta'
          ? { ...c, messages: [...claimMsgs(c), { from, text, date: now }], seen: from === 'admin' } : c)),
      }));
    },
    // Finaliza la solicitud (solo el equipo). El mensaje final es opcional
    resolveClaim(id, claimId, reply) {
      const now = new Date().toISOString();
      this.save(id, (o) => ({ ...o, unread: true, updated: now, claims: (o.claims || []).map((c) => (c.id === claimId
        ? { ...c, status: 'resuelta', seen: true, resolvedAt: now, messages: [...claimMsgs(c), ...(reply ? [{ from: 'admin', text: reply, date: now }] : [])] } : c)) }));
    },
    // Vuelve el pedido a "recibido" y borra pago/envío (para repetir la prueba)
    reset(id) {
      const now = new Date().toISOString();
      this.save(id, (o) => ({ ...o, status: 'recibido', payment: null, shipping: null, eta: null, receivedBy: null, payAttempts: [], claims: [], unread: false, history: [{ status: 'recibido', date: o.date || now }] }));
    },
    remove(id) { store.set('orders', this.all().filter((o) => o.order !== id)); },
    // Solicitudes de ayuda: consultas antes de la entrega o reclamos posventa
    addClaim(id, claim) {
      const date = new Date().toISOString();
      const c = { id: 'SOL-' + Date.now().toString().slice(-6), date, status: 'abierta', seen: false, ...claim, messages: claim.text ? [{ from: 'cliente', text: claim.text, date }] : [] };
      store.set('orders', this.all().map((o) => (o.order === id ? { ...o, updated: c.date, claims: [...(o.claims || []), c] } : o)));
      return c;
    },
    // Pasarela SIMULADA. Tarjetas de prueba: 4242 4242 4242 4242 aprueba · 4000 0000 0000 0002 rechaza
    pay(id, method, data) {
      return new Promise((resolve) => setTimeout(() => {
        const digits = (data.card || '').replace(/\D/g, '');
        const declined = method === 'card' && (digits === '4000000000000002' || !luhn(digits));
        const ref = 'PAY-' + Date.now().toString(36).toUpperCase();
        const attempt = { date: new Date().toISOString(), method, ok: !declined, ref };
        store.set('orders', this.all().map((o) => (o.order === id ? { ...o, payAttempts: [...(o.payAttempts || []), attempt] } : o)));
        if (declined) return resolve({ ok: false, msg: digits === '4000000000000002' ? 'Tu banco rechazó el pago. Prueba con otra tarjeta.' : 'El número de tarjeta no es válido.' });
        const label = { card: `Tarjeta •••• ${digits.slice(-4)}`, pse: `PSE · ${data.bank}` }[method];
        this.setStatus(id, 'confirmado', { payment: { method: label, ref } });
        resolve({ ok: true, ref });
      }, 1600));
    },
    reorder(id) {
      const o = this.get(id); if (!o) return;
      this.lines(o).forEach((l) => { if (byId(l.id)) Cart.add(l.id, l.qty, l.opts); });
    },
  };
  const luhn = (n) => { if (n.length < 13) return false; let sum = 0; [...n].reverse().forEach((d, i) => { let x = +d; if (i % 2) { x *= 2; if (x > 9) x -= 9; } sum += x; }); return sum % 10 === 0; };
  const CLAIM_REASONS = {
    danado: 'Producto en mal estado',
    equivocado: 'Producto equivocado (color o tipo de producto)',
    otro: 'Otro',
    consulta: 'Consulta sobre el pedido',
  };
  /* ---------- Departamento + ciudad con búsqueda (datos en colombia.js) ---------- */
  const norm = (v) => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const DEPTS = Object.keys(typeof COLOMBIA !== 'undefined' ? COLOMBIA : {});
  const Loc = {
    // Normaliza datos guardados antes de existir el campo departamento
    from(o = {}) {
      let { dept = '', city = '' } = o;
      if (city === 'Otra ciudad') city = '';
      if (/^bogot/i.test(norm(city))) { dept = 'Bogotá, D.C.'; city = 'Bogotá, D.C.'; }
      if (!dept && city) dept = DEPTS.find((d) => COLOMBIA[d].includes(city)) || '';
      return { dept, city };
    },
    label(o = {}) { const { dept, city } = this.from(o); return city && dept && city !== dept ? `${city}, ${dept}` : city || dept || ''; },
    isBogota(o = {}) { return this.from(o).dept === 'Bogotá, D.C.'; },
    match(list, v) { const n = norm(v); return list.find((x) => norm(x) === n) || ''; },
    fields(p, o = {}, full = false) {
      const { dept, city } = this.from(o), cls = full ? 'field full' : 'field';
      const box = (id, label, val, ph, dis) => `<div class="${cls}"><label for="${p}-${id}">${label}</label>
        <div class="combo"><input id="${p}-${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${p}-${id}-list"
          autocomplete="off" spellcheck="false" placeholder="${ph}" value="${esc(val)}" required ${dis ? 'disabled' : ''}>
          <ul class="combo__list" id="${p}-${id}-list" role="listbox" hidden></ul></div></div>`;
      return box('dept', 'Departamento', dept, 'Escribe para buscar…') + box('city', 'Ciudad o municipio', city, dept ? 'Escribe para buscar…' : 'Elige primero el departamento', !dept);
    },
    bind(p) {
      const d = $(`#${p}-dept`), c = $(`#${p}-city`); if (!d || !c) return;
      const cities = () => COLOMBIA[this.match(DEPTS, d.value)] || [];
      const check = () => {
        d.setCustomValidity(this.match(DEPTS, d.value) ? '' : 'Elige un departamento de la lista.');
        c.setCustomValidity(this.match(cities(), c.value) ? '' : 'Elige una ciudad o municipio de la lista.');
      };
      const syncCity = () => {
        const ok = !!this.match(DEPTS, d.value);
        c.disabled = !ok;
        c.placeholder = ok ? 'Escribe para buscar…' : 'Elige primero el departamento';
        if (!this.match(cities(), c.value)) c.value = '';
        // Departamentos con un solo municipio (Bogotá, Guainía): se completa solo
        if (ok && cities().length === 1) c.value = cities()[0];
        check();
      };
      combo(d, () => DEPTS, (v, fromBlur) => { syncCity(); if (!fromBlur && !c.disabled && !c.value) c.focus(); });
      combo(c, cities, check);
      d.addEventListener('input', syncCity);
      c.addEventListener('input', check);
      check();
    },
    read(p) {
      const dept = this.match(DEPTS, $(`#${p}-dept`).value);
      const city = dept ? this.match(COLOMBIA[dept], $(`#${p}-city`).value) : '';
      return { dept, city, ok: !!(dept && city) };
    },
  };
  // Lista desplegable con búsqueda (sin tildes ni mayúsculas), teclado y clic
  function combo(input, getOptions, onPick) {
    const list = $('#' + input.getAttribute('aria-controls'));
    let items = [], active = -1;
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
    const paint = () => $$('li', list).forEach((li, i) => { li.classList.toggle('is-active', i === active); li.setAttribute('aria-selected', i === active); if (i === active) li.scrollIntoView({ block: 'nearest' }); });
    const openList = () => {
      const q = norm(input.value), all = getOptions();
      const exact = all.some((x) => norm(x) === q);
      items = !q || exact ? all : all.filter((x) => norm(x).includes(q)).sort((a, b) => norm(b).startsWith(q) - norm(a).startsWith(q));
      list.innerHTML = items.length ? items.map((x, i) => `<li role="option" id="${list.id}-${i}" data-i="${i}" class="${norm(x) === q ? 'is-current' : ''}">${esc(x)}</li>`).join('')
        : '<li class="combo__empty" aria-disabled="true">Sin resultados</li>';
      list.hidden = false; input.setAttribute('aria-expanded', 'true'); active = -1;
    };
    const pick = (i) => { if (items[i] == null) return; input.value = items[i]; close(); onPick?.(items[i]); };
    input.addEventListener('focus', openList);
    input.addEventListener('click', openList);
    input.addEventListener('input', () => { openList(); if (items.length) { active = 0; paint(); } });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (list.hidden) openList();
        active = Math.max(0, Math.min(items.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))); paint();
      } else if (e.key === 'Enter' && !list.hidden && active >= 0) { e.preventDefault(); pick(active); }
      else if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); close(); }
      else if (e.key === 'Tab' && !list.hidden && active >= 0) pick(active);
    });
    list.addEventListener('mousedown', (e) => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); pick(+li.dataset.i); } });
    input.addEventListener('blur', () => {
      setTimeout(close, 120);
      const m = getOptions().find((x) => norm(x) === norm(input.value));
      if (m && m !== input.value) { input.value = m; onPick?.(m, true); }
    });
  }
  // Mensajes de una solicitud (las antiguas guardaban solo text + reply)
  function claimMsgs(c) {
    const ms = Array.isArray(c.messages) ? c.messages : [c.text && { from: 'cliente', text: c.text, date: c.date }].filter(Boolean);
    // Respuesta guardada con la versión anterior (campo reply): se muestra dentro del hilo
    if (c.reply && !ms.some((m) => m.from === 'admin' && m.text === c.reply)) return [...ms, { from: 'admin', text: c.reply, date: c.resolvedAt || c.date }];
    return ms;
  }
  const fmtDateTime = (d) => new Date(d).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  // Hilo de mensajes; `viewer` ('cliente' | 'admin') decide qué burbujas van a la derecha
  function claimThread(c, viewer) {
    const ms = claimMsgs(c);
    return `<div class="chat">${ms.length ? ms.map((m) => `<div class="chat__msg is-${m.from} ${m.from === viewer ? 'is-mine' : ''}">
        <p>${esc(m.text)}</p><small>${m.from === 'admin' ? 'Equipo V-alk' : viewer === 'admin' ? 'Cliente' : 'Tú'} · ${fmtDateTime(m.date)}</small></div>`).join('')
      : '<p class="chat__empty">Sin mensajes todavía.</p>'}
      ${c.status !== 'abierta' ? `<p class="chat__closed">Solicitud finalizada por el equipo V-alk${c.resolvedAt ? ' el ' + fmtDateTime(c.resolvedAt) : ''}.</p>` : ''}</div>`;
  }
  // Aviso: la fabricación empieza solo cuando se confirma el pago
  const payNotice = (extra = '') => `<div class="pay-notice" role="note">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10.5v6M12 7.4v.1"/></svg>
    <p><strong>Importante:</strong> tu mueble se fabrica a la medida, por eso <strong>no iniciaremos la fabricación hasta recibir el pago</strong> del pedido.${extra}</p></div>`;
  const fmtDate = (d, long) => new Date(d).toLocaleDateString('es-CO', long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' });
  function updateAuthUI() {
    const u = Auth.current();
    queueMicrotask(() => document.dispatchEvent(new CustomEvent('auth:change')));
    $$('[data-open="account"].icon-btn').forEach((b) => {
      b.classList.toggle('is-auth', !!u || !!Auth.admin());
      b.classList.toggle('has-news', !!u && Orders.unreadCount() > 0);
      b.setAttribute('aria-label', u ? `Mi cuenta (${u.name})` : 'Mi cuenta y favoritos');
    });
  }

  /* ---------- Favoritos ---------- */
  const favKey = () => { const e = store.get('session', null); return e ? 'favs:' + e : 'favs'; };
  const Favs = {
    ids: new Set(store.get(favKey(), [])),
    load() {
      this.ids = new Set(store.get(favKey(), []));
      $$('[data-fav]').forEach((b) => b.classList.toggle('is-on', this.ids.has(b.dataset.fav)));
    },
    toggle(id) {
      this.ids.has(id) ? this.ids.delete(id) : this.ids.add(id);
      store.set(favKey(), [...this.ids]);
      $$(`[data-fav="${id}"]`).forEach((b) => b.classList.toggle('is-on', this.ids.has(id)));
      toast(this.ids.has(id) ? 'Añadido a tus favoritos' : 'Eliminado de tus favoritos');
      renderAccount();
    },
    has(id) { return this.ids.has(id); },
  };

  /* ---------- Header / Footer ---------- */
  const NAV = [
    { label: 'Colecciones', href: 'colecciones.html#catalogo', key: 'colecciones' },
    { label: 'Espacios', href: 'espacios.html', key: 'espacios' },
    { label: 'Nosotros', href: 'nosotros.html', key: 'nosotros' },
    { label: 'Contacto', href: '#contacto', key: 'contacto', action: 'contact' },
  ];
  const activeKey = { colecciones: 'colecciones', producto: 'colecciones', nosotros: 'nosotros', espacios: 'espacios' }[page];
  const navLink = (n, extra = '') =>
    `<a class="opt ${n.key === activeKey ? 'is-active' : ''} ${extra}" href="${n.href}" ${n.action ? `data-open="${n.action}"` : ''}>${n.label}</a>`;
  const cartBtn = () => `<a class="icon-btn" href="carrito.html" aria-label="Carrito">${I.bag}<span class="cart-count" data-count="0">0</span></a>`;
  const actionsHTML = () => `
    <button class="icon-btn" data-open="search" aria-label="Buscar">${I.search}</button>
    <button class="icon-btn" data-open="account" aria-label="Mi cuenta y favoritos">${I.user}</button>
    ${cartBtn()}`;

  function renderHeader() {
    const h = $('#site-header'); if (!h) return;
    h.className = 'site-header';
    h.innerHTML = `
      <div class="container site-header__inner">
        <button class="icon-btn menu-toggle" data-open="menu" aria-label="Abrir menú">${I.menu}</button>
        <a class="logo" href="index.html" aria-label="V-alk inicio">V-alk</a>
        <nav class="main-nav" aria-label="Principal"><ul>${NAV.map((n) => `<li>${navLink(n)}</li>`).join('')}</ul></nav>
        <div class="header-actions">${actionsHTML()}</div>
      </div>`;
  }

  function renderHomeSide() {
    const nav = $('#side-nav'); if (nav) nav.innerHTML = NAV.map((n) => `<li>${navLink(n)}</li>`).join('');
    const act = $('#hero-actions'); if (act) act.innerHTML = actionsHTML();
  }

  function renderFooter() {
    const f = $('#site-footer'); if (!f) return;
    f.className = 'site-footer';
    f.id = 'contacto';
    const col = (title, links) => `<div><h4>${title}</h4><ul>${links.map(([t, h, a]) => `<li><a class="opt" href="${h}" ${a ? `data-open="${a}"` : ''}>${t}</a></li>`).join('')}</ul></div>`;
    f.innerHTML = `
      <div class="site-footer__main">
        <div>
          <a class="logo" href="index.html">V-alk</a>
          <div class="brand-rule"></div>
          <p class="brand-copy">Mobiliario que inspira espacios reales.</p>
          <div class="socials">
            <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a>
            <a href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook">${I.fb}</a>
            <a href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube">${I.yt}</a>
            <a href="https://pinterest.com" target="_blank" rel="noopener" aria-label="Pinterest">${I.pt}</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener" aria-label="LinkedIn">${I.li}</a>
          </div>
        </div>
        <div class="footer-cols">
          ${col('Navegación', [['Inicio', 'index.html'], ['Colecciones', 'colecciones.html'], ['Espacios', 'espacios.html'], ['Catálogo', 'colecciones.html#catalogo'], ['Nosotros', 'nosotros.html']])}
          ${col('Recursos', [['Descargables', '#', 'info:descargables'], ['Texturas y acabados', '#', 'info:texturas'], ['Preguntas frecuentes', '#', 'info:faq']])}
          ${col('Legal', [['Políticas de privacidad', '#', 'info:privacidad'], ['Políticas de garantía', '#', 'info:garantia'], ['Términos y condiciones', '#', 'info:terminos']])}
          <div>
            <h4>Contacto</h4>
            <div class="country-select">${I.pin}<label class="sr-only" for="country">País</label>
              <select id="country"><option>Colombia</option><option>Panamá</option><option>México</option></select></div>
            <ul style="margin-top:16px"><li><a class="opt" href="#" data-open="contact">Escríbenos</a></li></ul>
          </div>
        </div>
        <div class="newsletter">
          <p class="eyebrow">Sé parte de</p>
          <h3>Espacios que<br>inspiran.</h3>
          <p>Recibe inspiración, novedades<br>y contenido exclusivo.</p>
          <form id="newsletter-form" novalidate>
            <label class="sr-only" for="nl-email">Tu correo electrónico</label>
            <input id="nl-email" type="email" placeholder="Tu correo electrónico" required>
            <button type="submit" aria-label="Suscribirme">${I.arrow}</button>
          </form>
          <p class="msg" aria-live="polite"></p>
        </div>
      </div>
      <div class="site-footer__bottom"><div class="site-footer__bottom-inner">
        <span>© ${new Date().getFullYear()} V-alk. Todos los derechos reservados.</span>
        <ul>
          <li><span>Colombia</span></li>
          <li><a class="opt" href="#" data-open="info:cookies">Preferencias de cookies</a></li>
          <li><a class="opt" href="#" data-open="info:terminos">Términos y condiciones</a></li>
        </ul>
      </div></div>`;

    $('#newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('#nl-email'), msg = $('.newsletter .msg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim())) { msg.textContent = 'Ingresa un correo válido.'; return; }
      const subs = store.get('newsletter', []); subs.push(inp.value.trim()); store.set('newsletter', subs);
      msg.textContent = '¡Gracias! Pronto recibirás nuestras novedades.'; inp.value = '';
    });
  }

  /* ---------- Capas: drawers, modales, búsqueda ---------- */
  function renderLayers() {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="scrim" id="scrim"></div>
      <aside class="drawer drawer--left" id="drawer-menu" aria-label="Menú" aria-hidden="true">
        <div class="drawer__head"><span class="logo" style="font-size:34px">V-alk</span><button class="icon-btn" data-close aria-label="Cerrar">${I.close}</button></div>
        <ul class="mobile-nav">${NAV.map((n) => `<li>${navLink(n)}</li>`).join('')}
          <li><a class="opt" href="#" data-open="account">Mi cuenta</a></li></ul>
      </aside>
      <aside class="drawer" id="drawer-cart" aria-label="Carrito" aria-hidden="true">
        <div class="drawer__head"><h2>Tu carrito</h2><button class="icon-btn" data-close aria-label="Cerrar">${I.close}</button></div>
        <div class="drawer__body" id="mini-cart-body"></div>
        <div class="drawer__foot" id="mini-cart-foot"></div>
      </aside>
      <aside class="drawer" id="drawer-account" aria-label="Mi cuenta" aria-hidden="true">
        <div class="drawer__head"><h2>Mi cuenta</h2><button class="icon-btn" data-close aria-label="Cerrar">${I.close}</button></div>
        <div class="drawer__body" id="account-body"></div>
      </aside>
      <div class="search-overlay" id="search-overlay" aria-hidden="true">
        <div class="container">
          <form action="colecciones.html" method="get" role="search">
            ${I.search}<label class="sr-only" for="q-global">Buscar</label>
            <input id="q-global" name="q" placeholder="¿Qué estás buscando?" autocomplete="off">
            <button type="button" class="icon-btn" data-close aria-label="Cerrar">${I.close}</button>
          </form>
          <div class="search-suggest"><span>Sugerencias:</span>
            ${['Sofá', 'Nogal', 'Bouclé', 'Travertino', 'Taburete'].map((s) => `<a class="opt" href="colecciones.html?q=${encodeURIComponent(s)}">${s}</a>`).join('')}
          </div>
        </div>
      </div>
      <div class="modal" id="modal" role="dialog" aria-modal="true" aria-hidden="true">
        <button class="icon-btn close" data-close aria-label="Cerrar">${I.close}</button>
        <div id="modal-content"></div>
      </div>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
    document.body.append(...wrap.children);
  }

  let openLayer = null;
  function open(name, arg) {
    close(true);
    const scrim = $('#scrim');
    let el;
    if (name === 'menu') el = $('#drawer-menu');
    else if (name === 'cart') { renderMiniCart(); el = $('#drawer-cart'); }
    else if (name === 'account') { renderAccount(); el = $('#drawer-account'); }
    else if (name === 'search') { el = $('#search-overlay'); setTimeout(() => $('#q-global').focus(), 300); }
    else { renderModal(name, arg); el = $('#modal'); }
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    scrim.classList.add('is-open');
    document.body.classList.add('lock');
    openLayer = el;
  }
  function close(silent) {
    if (!openLayer) return;
    openLayer.classList.remove('is-open'); openLayer.setAttribute('aria-hidden', 'true');
    $('#scrim').classList.remove('is-open');
    document.body.classList.remove('lock');
    openLayer = null;
    document.dispatchEvent(new CustomEvent('modal:closed'));
  }
  const openMiniCart = () => open('cart');

  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) {
      e.preventDefault();
      const [name, arg] = o.dataset.open.split(':');
      open(name === 'info' ? 'info' : name, arg);
      return;
    }
    if (e.target.closest('[data-close]') || e.target.id === 'scrim') { e.preventDefault(); close(); return; }
    const add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); Cart.add(add.dataset.add, 1); return; }
    const fav = e.target.closest('[data-fav]');
    if (fav) { e.preventDefault(); Favs.toggle(fav.dataset.fav); return; }
    const rm = e.target.closest('[data-remove]');
    if (rm) { e.preventDefault(); Cart.remove(rm.dataset.remove); return; }
    // Cerrar el menú móvil al navegar a un ancla
    if (e.target.closest('#drawer-menu a[href]')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  function renderMiniCart() {
    const body = $('#mini-cart-body'), foot = $('#mini-cart-foot');
    const unpaid = Auth.orders().filter((o) => Orders.status(o) === 'recibido').length;
    const unpaidLink = unpaid ? `<a class="unpaid-link" href="carrito.html#sin-pagar">Tienes ${unpaid} ${unpaid === 1 ? 'pedido sin pagar' : 'pedidos sin pagar'} ${I.arrow}</a>` : '';
    if (!Cart.items.length) {
      body.innerHTML = `<div class="empty"><p>Tu carrito está vacío.</p></div>${unpaidLink}`;
      foot.innerHTML = `<a class="btn btn--block" href="colecciones.html"><span class="lbl">Explorar colecciones</span>${I.arrow}</a>`;
      return;
    }
    body.innerHTML = Cart.items.map((it) => {
      const p = byId(it.id); if (!p) return '';
      return `<div class="mini-item">
        <a href="producto.html?id=${p.id}"><img src="${VIMG(p.img, it.opts)}" alt="${esc(p.name)}"></a>
        <div><h3>${esc(p.name)}</h3><p>${esc(variantText(it.opts))}</p><p class="price">${it.qty} × ${money(p.price)}</p></div>
        <button class="x" data-remove="${it.key}" aria-label="Eliminar ${esc(p.name)}">${I.close}</button>
      </div>`;
    }).join('');
    foot.innerHTML = `
      ${unpaidLink}
      <div class="sum-row"><span>Subtotal</span><strong style="font-weight:400">${money(Cart.total())}</strong></div>
      <a class="btn btn--solid btn--block" href="carrito.html"><span class="lbl">Ver carrito</span>${I.arrow}</a>
      <button class="btn btn--block" data-close><span class="lbl">Seguir comprando</span></button>`;
  }
  document.addEventListener('cart:change', () => { if ($('#drawer-cart')?.classList.contains('is-open')) renderMiniCart(); });

  // Botón "mostrar / ocultar" en cada campo de contraseña
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="m3 3 18 18"/></svg>';
  function passwordToggles(root) {
    $$('input[type="password"]', root).forEach((inp) => {
      if (inp.parentElement.classList.contains('pw')) return;
      const wrap = document.createElement('div'); wrap.className = 'pw';
      inp.replaceWith(wrap); wrap.append(inp);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pw__toggle'; b.innerHTML = EYE;
      b.setAttribute('aria-label', 'Mostrar contraseña'); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        b.innerHTML = show ? EYE_OFF : EYE;
        b.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
        b.setAttribute('aria-pressed', String(show));
        inp.focus({ preventScroll: true });
        const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch { /* */ }
      });
      wrap.append(b);
    });
  }
  let accountTab = 'login';
  function renderAccount() {
    const el = $('#account-body'); if (!el) return;
    const u = Auth.current();
    const adm = Auth.admin();
    if (adm) {
      const pend = Orders.all().filter((o) => ['recibido', 'confirmado'].includes(Orders.status(o))).length;
      el.innerHTML = `
        <div class="acc-hello"><span class="acc-avatar">V</span>
          <div><p class="acc-name">${esc(adm.name)}</p><p class="acc-mail">${esc(adm.email)} · Administrador</p></div></div>
        <p class="acc-admin-note">${pend ? `Tienes <strong>${pend}</strong> pedido(s) por gestionar.` : 'No hay pedidos pendientes por gestionar.'}</p>
        <a class="btn btn--solid btn--block" href="admin.html"><span class="lbl">Ir al panel administrativo</span>${I.arrow}</a>
        <button class="btn btn--block acc-logout" id="logout-btn"><span class="lbl">Cerrar sesión</span></button>`;
      $('#logout-btn').addEventListener('click', () => { Auth.adminLogout(); toast('Cerraste sesión'); renderAccount(); });
      return;
    }
    const favs = [...Favs.ids].map(byId).filter(Boolean);
    const favsHTML = `
      <p class="eyebrow acc-title">Mis favoritos (${favs.length})</p>
      ${favs.length ? favs.map((p) => `<div class="mini-item">
          <a href="producto.html?id=${p.id}"><img src="${IMG(p.img)}" alt="${esc(p.name)}"></a>
          <div><h3><a class="opt" href="producto.html?id=${p.id}">${esc(p.name)}</a></h3><p class="price">${money(p.price)}</p></div>
          <button class="x" data-fav="${p.id}" aria-label="Quitar de favoritos">${I.close}</button></div>`).join('')
        : '<div class="empty"><p>Aún no tienes favoritos.<br>Toca el corazón en cualquier pieza para guardarla.</p></div>'}`;

    if (!u) {
      const isLogin = accountTab === 'login';
      el.innerHTML = `
        <div class="acc-tabs" role="tablist">
          <button class="opt ${isLogin ? 'is-active' : ''}" data-tab="login" role="tab" aria-selected="${isLogin}">Ingresar</button>
          <button class="opt ${!isLogin ? 'is-active' : ''}" data-tab="register" role="tab" aria-selected="${!isLogin}">Crear cuenta</button>
        </div>
        ${isLogin ? `
        <form class="form form--single" id="login-form" novalidate>
          <div class="field"><label for="lg-email">Correo electrónico</label><input id="lg-email" type="email" required autocomplete="email"></div>
          <div class="field"><label for="lg-pass">Contraseña</label><input id="lg-pass" type="password" required autocomplete="current-password"></div>
          <p class="form-error" id="acc-error" role="alert"></p>
          <button class="btn btn--solid"><span class="lbl">Ingresar</span></button>
          <p class="form-note"><a class="opt" href="#" id="forgot">¿Olvidaste tu contraseña?</a></p>
        </form>` : `
        <form class="form form--single" id="register-form" novalidate>
          <div class="field"><label for="rg-name">Nombre completo</label><input id="rg-name" required autocomplete="name"></div>
          <div class="field"><label for="rg-email">Correo electrónico</label><input id="rg-email" type="email" required autocomplete="email"></div>
          <div class="field"><label for="rg-pass">Contraseña</label><input id="rg-pass" type="password" required minlength="6" autocomplete="new-password" placeholder="Mínimo 6 caracteres"></div>
          <div class="field"><label for="rg-pass2">Confirmar contraseña</label><input id="rg-pass2" type="password" required autocomplete="new-password"></div>
          <p class="eyebrow form-sec">Datos de envío</p>
          <div class="form-row">
            <div class="field"><label for="rg-doc">Cédula / NIT</label><input id="rg-doc" required inputmode="numeric"></div>
            <div class="field"><label for="rg-phone">Teléfono</label><input id="rg-phone" type="tel" required autocomplete="tel" inputmode="tel"></div>
          </div>
          ${Loc.fields('rg')}
          <div class="field"><label for="rg-addr">Dirección</label><input id="rg-addr" required autocomplete="street-address" placeholder="Calle, carrera, número"></div>
          <div class="field"><label for="rg-addr2">Complemento <span class="opt-label">(opcional)</span></label><input id="rg-addr2" autocomplete="address-line2" placeholder="Apto, torre, interior, casa, conjunto…"></div>
          <label class="check"><input type="checkbox" id="rg-terms" required> Acepto la <a class="opt" href="#" data-open="info:privacidad">política de privacidad</a></label>
          <p class="form-error" id="acc-error" role="alert"></p>
          <button class="btn btn--solid"><span class="lbl">Crear cuenta</span></button>
        </form>`}
        ${favsHTML}`;

      $$('[data-tab]', el).forEach((b) => b.addEventListener('click', () => { accountTab = b.dataset.tab; renderAccount(); }));
      passwordToggles(el);
      const err = (m) => { $('#acc-error').textContent = m; };
      if (isLogin) {
        $('#forgot').addEventListener('click', (e) => { e.preventDefault(); toast('Escríbenos y un asesor te ayudará a recuperar tu acceso.'); });
        $('#login-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const email = $('#lg-email').value, pass = $('#lg-pass').value;
          if (!email || !pass) return err('Completa tu correo y contraseña.');
          try {
            const usr = await Auth.login(email, pass);
            if (usr.admin) { toast('Entrando al panel administrativo…'); setTimeout(() => { location.href = 'admin.html'; }, 600); return; }
            toast(`Hola de nuevo, ${usr.name.split(' ')[0]}`); renderAccount();
          }
          catch (x) { err(x.message); }
        });
      } else {
        Loc.bind('rg');
        $('#register-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = $('#rg-name').value.trim(), email = $('#rg-email').value.trim(), pass = $('#rg-pass').value;
          if (!name || !email || !pass) return err('Completa todos los campos.');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err('Escribe un correo válido.');
          if (pass !== $('#rg-pass2').value) return err('Las contraseñas no coinciden.');
          const loc = Loc.read('rg');
          const ship = { doc: $('#rg-doc').value.trim(), phone: $('#rg-phone').value.trim(), dept: loc.dept, city: loc.city, addr: $('#rg-addr').value.trim(), addr2: $('#rg-addr2').value.trim() };
          if (!ship.doc || !ship.phone || !ship.addr) return err('Completa tus datos de envío: cédula, teléfono y dirección.');
          if (!loc.dept) return err('Elige tu departamento de la lista.');
          if (!loc.city) return err('Elige tu ciudad o municipio de la lista.');
          if (ship.phone.replace(/\D/g, '').length < 7) return err('Escribe un teléfono válido.');
          if (!$('#rg-terms').checked) return err('Debes aceptar la política de privacidad.');
          try { await Auth.register({ name, email, password: pass, ship }); toast(`Bienvenido a V-alk, ${name.split(' ')[0]}`); renderAccount(); }
          catch (x) { err(x.message); }
        });
      }
      return;
    }

    const orders = Auth.orders();
    el.innerHTML = `
      <div class="acc-hello">
        <span class="acc-avatar">${esc(u.name.charAt(0).toUpperCase())}</span>
        <div><p class="acc-name">Hola, ${esc(u.name.split(' ')[0])}</p><p class="acc-mail">${esc(u.email)}</p></div>
      </div>

      <p class="eyebrow acc-title">Mis pedidos (${orders.length})</p>
      ${orders.length ? orders.map((o) => { const st = Orders.status(o); return `<button class="acc-order" data-open="order:${esc(o.order)}" aria-label="Ver pedido ${esc(o.order)}">
          <div><strong>${esc(o.order)}${o.unread ? ' <em class="acc-new">Actualizado</em>' : ''}</strong><span>${fmtDate(o.date)} · ${o.items.reduce((n, i) => n + i.qty, 0)} pieza(s)</span></div>
          <div class="acc-order__right"><span class="acc-status ${st === 'cancelado' ? 'is-cancel' : ''}">${STATUS_LABEL[st]}</span><strong>${money(o.total)}</strong></div>
          <span class="acc-order__go">${I.chevRight}</span>
        </button>`; }).join('')
        : '<div class="empty"><p>Aún no has hecho pedidos.</p><a class="btn" href="colecciones.html" style="margin-top:14px"><span class="lbl">Explorar colecciones</span></a></div>'}

      ${favsHTML}

      <details class="acc-item acc-profile">
        <summary><span class="eyebrow">Mis datos de entrega</span>${I.plus}</summary>
        <form class="form" id="profile-form">
          <div class="field full"><label for="pf-name">Nombre completo</label><input id="pf-name" required value="${esc(u.name)}"></div>
          <div class="field"><label for="pf-doc">Cédula / NIT</label><input id="pf-doc" value="${esc(u.doc)}"></div>
          <div class="field"><label for="pf-phone">Teléfono</label><input id="pf-phone" type="tel" value="${esc(u.phone)}"></div>
          ${Loc.fields('pf', u)}
          <div class="field full"><label for="pf-addr">Dirección</label><input id="pf-addr" value="${esc(u.addr)}" placeholder="Calle, carrera, número"></div>
          <div class="field full"><label for="pf-addr2">Complemento <span class="opt-label">(opcional)</span></label><input id="pf-addr2" value="${esc(u.addr2 || '')}" placeholder="Apto, torre, interior, casa, conjunto…" autocomplete="address-line2"></div>
          <button class="btn"><span class="lbl">Guardar cambios</span></button>
        </form>
      </details>

      <button class="btn btn--block acc-logout" id="logout-btn"><span class="lbl">Cerrar sesión</span></button>`;

    Loc.bind('pf');
    $('#profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const loc = Loc.read('pf');
      if (!loc.ok) { toast('Elige departamento y ciudad de la lista'); return; }
      Auth.update({ name: $('#pf-name').value.trim() || u.name, doc: $('#pf-doc').value.trim(), phone: $('#pf-phone').value.trim(), dept: loc.dept, city: loc.city, addr: $('#pf-addr').value.trim(), addr2: $('#pf-addr2').value.trim() });
      toast('Tus datos se guardaron');
      renderAccount();
    });
    $('#logout-btn').addEventListener('click', () => { Auth.logout(); accountTab = 'login'; toast('Cerraste sesión'); renderAccount(); });
  }

  /* ---------- Modales de información / contacto / checkout ---------- */
  const INFO = {
    descargables: ['Recursos', 'Descargables', 'Solicita nuestro catálogo PDF, fichas técnicas y modelos 3D para tus proyectos. Escríbenos y te los enviamos de inmediato.'],
    texturas: ['Recursos', 'Texturas y acabados', 'Trabajamos maderas de nogal, roble y ébano; tapizados en bouclé, lino y cuero curtido al vegetal; y piedras naturales como travertino y mármol crema. Agenda una asesoría para recibir muestras físicas.'],
    faq: ['Recursos', 'Preguntas frecuentes', '<strong>¿Cuánto tarda mi pedido?</strong><br>Cada pieza se fabrica a pedido: entre 30 y 45 días hábiles.<br><br><strong>¿Puedo personalizar medidas?</strong><br>Sí. Ajustamos medidas, maderas y tapizados con nuestros diseñadores.<br><br><strong>¿Hacen envíos nacionales?</strong><br>Sí, a toda Colombia. En Bogotá el envío es gratis desde $3.000.000.'],
    privacidad: ['Legal', 'Políticas de privacidad', 'Tus datos personales se tratan conforme a la Ley 1581 de 2012. Solo los usamos para gestionar tus pedidos y, si lo autorizas, enviarte novedades.'],
    garantia: ['Legal', 'Políticas de garantía', 'Todas nuestras piezas cuentan con 5 años de garantía en estructura y 1 año en tapizados y acabados, por defectos de fabricación.'],
    terminos: ['Legal', 'Términos y condiciones', 'Los pedidos se confirman con el 50% de anticipo. Los precios incluyen IVA. Por ser piezas fabricadas a medida, aplican condiciones especiales de retracto.'],
    cookies: ['Privacidad', 'Preferencias de cookies', 'Usamos únicamente almacenamiento local para recordar tu carrito y tus favoritos. No usamos cookies de terceros.'],
  };
  function renderModal(name, arg) {
    const c = $('#modal-content');
    $('#modal').dataset.order = '';
    if (name === 'info') {
      const [eb, t, body] = INFO[arg] || INFO.faq;
      c.innerHTML = `<p class="eyebrow">${eb}</p><h2>${t}</h2><p style="color:var(--ink-2);line-height:1.7">${body}</p>
        <div style="margin-top:26px"><button class="btn" data-open="contact"><span class="lbl">Hablar con un asesor</span>${I.arrow}</button></div>`;
    } else if (name === 'contact') {
      c.innerHTML = `<p class="eyebrow">Asesoría personalizada</p><h2>Hablemos de tu espacio</h2>
        <p>Cuéntanos qué tienes en mente y un diseñador te contactará en menos de 24 horas.</p>
        <form class="form" id="contact-form">
          <div class="field"><label for="c-name">Nombre</label><input id="c-name" required></div>
          <div class="field"><label for="c-phone">Teléfono</label><input id="c-phone" type="tel" required></div>
          <div class="field full"><label for="c-email">Correo electrónico</label><input id="c-email" type="email" required></div>
          <div class="field full"><label for="c-msg">Mensaje</label><textarea id="c-msg" placeholder="Espacio, medidas, piezas de interés…"></textarea></div>
          <button class="btn btn--solid"><span class="lbl">Enviar mensaje</span>${I.arrow}</button>
        </form>`;
      $('#contact-form').addEventListener('submit', (e) => {
        e.preventDefault();
        c.innerHTML = `<div class="success">${I.check}<h2>¡Gracias!</h2><p style="color:var(--muted)">Recibimos tu mensaje. Un diseñador de V-alk te contactará muy pronto.</p></div>`;
      });
    } else if (name === 'order') {
      const o = Orders.get(arg);
      $('#modal').dataset.order = o ? o.order : '';
      if (!o) { c.innerHTML = `<p class="eyebrow">Mis pedidos</p><h2>Pedido no encontrado</h2><p>Ingresa a tu cuenta para ver tus pedidos.</p>`; return; }
      const st = Orders.status(o), lines = Orders.lines(o);
      // Pedidos antiguos no guardaban la entrega: se usan los datos del perfil del cliente
      const me = Auth.current() || {};
      const sh = o.ship || { name: me.name, doc: me.doc, email: me.email, phone: me.phone, dept: me.dept, city: me.city, addr: me.addr, addr2: me.addr2 };
      const idx = ORDER_STEPS.findIndex((x) => x.id === st);
      const hist = (id) => (o.history || []).find((h) => h.status === id);
      const when = (id) => hist(id)?.date || (id === 'recibido' ? o.date : null);
      Orders.markRead(o.order); updateAuthUI();
      const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
      c.innerHTML = `
        <p class="eyebrow">Pedido ${esc(o.order)}</p>
        <h2>${st === 'cancelado' ? 'Pedido cancelado' : STATUS_LABEL[st]}</h2>
        <p>Realizado el ${fmtDate(o.date, true)}</p>
        ${st === 'recibido' ? payNotice(' Puedes pagar con tarjeta o PSE desde el botón «Pagar» de este pedido.') : ''}

        ${st === 'cancelado' ? `<div class="order-note">${hist('cancelado')?.by === 'admin' ? 'V-alk canceló' : 'Cancelaste'} este pedido el ${fmtDate(when('cancelado'), true)}.${hist('cancelado')?.note ? ' ' + esc(hist('cancelado').note) : ''} ${o.payment ? 'Un asesor gestionará la devolución de tu pago.' : 'No se realizó ningún cobro.'}</div>` : `
        <ol class="order-steps">${ORDER_STEPS.map((x, k) => `
          <li class="${k < idx ? 'is-done' : k === idx ? 'is-current' : ''}">
            <span class="dot">${k < idx ? '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m2.5 6.2 2.3 2.3 4.7-5"/></svg>' : ''}</span>
            <div><strong>${x.label}</strong>${when(x.id) ? `<span>${fmtDate(when(x.id))}</span>` : ''}
              ${k === idx && !hist(x.id)?.note ? `<span>${x.note}</span>` : ''}
              ${hist(x.id)?.note ? `<p class="step-msg">${esc(hist(x.id).note)}</p>` : ''}
              ${x.id === 'fabricacion' && o.eta && k <= idx && st !== 'entregado' ? `<span class="step-eta">Entrega estimada: ${fmtDate(o.eta, true)}</span>` : ''}
              ${x.id === 'despacho' && o.shipping && k <= idx ? `<span>${esc(o.shipping.carrier)} · Guía ${esc(o.shipping.guide)}</span>` : ''}
              ${x.id === 'entregado' && o.receivedBy && k === idx ? `<span>Recibió: ${esc(o.receivedBy)}</span>` : ''}</div>
          </li>`).join('')}</ol>`}

        <p class="eyebrow order-sec">Productos</p>
        ${lines.map((l) => `<div class="mini-item">
          <a href="producto.html?id=${l.id}"><img src="${VIMG(l.img, l.opts)}" alt="${esc(l.name)}"></a>
          <div><h3><a class="opt" href="producto.html?id=${l.id}">${esc(l.name)}</a></h3><p>${esc(variantText(l.opts))}</p><p class="price">${l.qty} × ${money(l.price)}</p></div>
          <strong class="order-line-total">${money(l.price * l.qty)}</strong></div>`).join('')}
        <div class="order-totals">
          <div class="sum-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
          <div class="sum-row"><span>Envío</span><span>${o.total >= FREE_SHIPPING_FROM && Loc.isBogota(sh) ? 'Gratis' : 'Lo confirma tu asesor'}</span></div>
          <div class="sum-row order-total"><span>Total</span><strong>${money(o.total)}</strong></div>
        </div>

        ${(o.claims || []).length ? `<p class="eyebrow order-sec">Solicitudes de ayuda</p>
        ${o.claims.map((cl) => `<div class="order-claim">
          <div class="order-claim__head"><strong>${esc(CLAIM_REASONS[cl.reason] || cl.reason)}</strong><span class="acc-status">${cl.status === 'abierta' ? 'En conversación' : 'Finalizada'}</span></div>
          <span>${esc(cl.id)} · ${fmtDate(cl.date)}${cl.products?.length ? ' · ' + cl.products.map(esc).join(', ') : ''}</span>
          ${claimThread(cl, 'cliente')}
          ${cl.status === 'abierta' ? `<form class="chat-form" data-claim="${esc(cl.id)}">
            <label class="sr-only" for="chat-${esc(cl.id)}">Responder</label>
            <textarea id="chat-${esc(cl.id)}" rows="2" required placeholder="Escribe un mensaje…"></textarea>
            <button class="btn btn--solid"><span class="lbl">Enviar</span></button></form>` : ''}
        </div>`).join('')}` : ''}

        ${o.payment || o.shipping ? `<p class="eyebrow order-sec">Pago y envío</p><dl class="order-ship">
          ${o.payment ? `<dt>Pago</dt><dd>${esc(o.payment.method)}</dd><dt>Referencia</dt><dd>${esc(o.payment.ref)}</dd>` : ''}
          ${o.shipping ? `<dt>Transportadora</dt><dd>${esc(o.shipping.carrier)}</dd><dt>Guía</dt><dd>${esc(o.shipping.guide)}</dd>` : ''}
        </dl>` : ''}

        <p class="eyebrow order-sec">Datos de entrega</p>
        ${sh.addr ? `<dl class="order-ship">
          <dt>Recibe</dt><dd>${esc(sh.name || '')}</dd>
          ${sh.doc ? `<dt>Cédula / NIT</dt><dd>${esc(sh.doc)}</dd>` : ''}
          <dt>Dirección</dt><dd>${esc(sh.addr)}</dd>
          ${sh.addr2 ? `<dt>Complemento</dt><dd>${esc(sh.addr2)}</dd>` : ''}
          <dt>Ciudad</dt><dd>${esc(Loc.label(sh))}</dd>
          ${sh.phone ? `<dt>Teléfono</dt><dd>${esc(sh.phone)}</dd>` : ''}
          ${sh.email ? `<dt>Correo</dt><dd>${esc(sh.email)}</dd>` : ''}
        </dl>` : `<p class="order-note">Aún no tenemos tu dirección. <a class="opt" href="#" data-open="account">Complétala en Mis datos de entrega</a>.</p>`}

        <div class="order-actions">
          ${st === 'recibido' ? `<button class="btn btn--brown" data-open="pay:${esc(o.order)}"><span class="lbl">Pagar ${money(o.total)}</span>${I.arrow}</button>` : ''}
          <a class="btn ${st === 'recibido' ? '' : 'btn--solid'}" href="colecciones.html"><span class="lbl">Combinaciones perfectas</span>${I.arrow}</a>
          <button class="btn" data-open="help:${esc(o.order)}"><span class="lbl">Ayuda con este pedido</span></button>
          ${st === 'recibido' ? '<button class="order-cancel opt" id="cancel-btn">Cancelar pedido</button>' : ''}
        </div>
        <div class="order-foot">
          <button class="order-back opt" data-open="account">${I.chevL} Volver a mi cuenta</button>
          <a class="test-link" href="admin.html#/pedido/${esc(o.order)}" target="_blank" rel="noopener">Abrir en panel admin</a>
        </div>`;

      $$('.chat-form', c).forEach((f) => f.addEventListener('submit', (e) => {
        e.preventDefault();
        const ta = $('textarea', f), txt = ta.value.trim();
        if (!txt) return ta.focus();
        Orders.claimMessage(o.order, f.dataset.claim, 'cliente', txt);
        renderModal('order', o.order);
        $(`.chat-form[data-claim="${f.dataset.claim}"] textarea`)?.focus();
      }));
      $$('.chat-form textarea', c).forEach((ta) => ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ta.form.requestSubmit(); } }));
      $('#cancel-btn')?.addEventListener('click', (e) => {
        const b = e.currentTarget;
        if (!b.classList.contains('is-confirm')) { b.classList.add('is-confirm'); b.textContent = '¿Seguro? Toca de nuevo para cancelar'; return; }
        Orders.cancel(o.order); toast('Tu pedido fue cancelado'); renderModal('order', o.order);
      });
    } else if (name === 'help') {
      const o = Orders.get(arg);
      if (!o) { renderModal('order', arg); return; }
      const lines = Orders.lines(o);
      // Antes de la entrega: solo un mensaje (ya tenemos los datos del cliente y del pedido)
      if (Orders.status(o) !== 'entregado') {
        c.innerHTML = `<p class="eyebrow">Pedido ${esc(o.order)} · ${STATUS_LABEL[Orders.status(o)]}</p><h2>¿En qué te ayudamos?</h2>
          <p>Escríbenos tu mensaje. Ya tenemos tus datos y los de tu pedido, así que un asesor te responderá por aquí y por correo.</p>
          <form class="form form--single" id="help-form" novalidate>
            <div class="field"><label for="help-text">Mensaje</label>
              <textarea id="help-text" required placeholder="Ej. ¿Pueden entregar en la tarde? / Quiero cambiar el color de la tela…"></textarea></div>
            <p class="form-error" id="help-error" role="alert"></p>
            <button class="btn btn--solid"><span class="lbl">Enviar mensaje</span>${I.arrow}</button>
          </form>
          <button class="order-back opt" data-open="order:${esc(o.order)}">${I.chevL} Volver al pedido</button>`;
        $('#help-text').focus();
        $('#help-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const text = $('#help-text').value.trim();
          if (!text) { $('#help-error').textContent = 'Escribe tu mensaje.'; $('#help-text').focus(); return; }
          const claim = Orders.addClaim(o.order, { reason: 'consulta', text, products: [] });
          c.innerHTML = `<div class="success">${I.check}<p class="eyebrow">Solicitud ${esc(claim.id)}</p><h2>Recibimos tu mensaje</h2>
            <p style="color:var(--muted);max-width:40ch;margin:0 auto 24px">Un asesor te responderá en menos de 24 horas. Verás la respuesta en el detalle de tu pedido.</p>
            <div class="success__actions"><button class="btn btn--solid" data-open="order:${esc(o.order)}"><span class="lbl">Volver al pedido</span></button></div></div>`;
        });
        return;
      }
      c.innerHTML = `<p class="eyebrow">Pedido ${esc(o.order)}</p><h2>¿Qué pasó con tu pedido?</h2>
        <p>Cuéntanos el problema y un asesor te contactará en menos de 24 horas para resolverlo.</p>
        <form class="form form--single" id="help-form" novalidate>
          <fieldset class="help-reasons"><legend class="field-legend">Motivo</legend>
            ${Object.entries(CLAIM_REASONS).filter(([k]) => k !== 'consulta').map(([k, l]) => `<label class="help-reason"><input type="radio" name="reason" value="${k}"><span>${l}</span></label>`).join('')}
          </fieldset>
          ${lines.length > 1 ? `<fieldset class="help-products"><legend class="field-legend">¿Qué producto?</legend>
            ${lines.map((l, i) => `<label class="check"><input type="checkbox" name="prod" value="${i}"> ${esc(l.name)}${l.opts ? ` <span class="muted">· ${esc(variantText(l.opts))}</span>` : ''}</label>`).join('')}
          </fieldset>` : ''}
          <div class="field" id="help-text-field"><label for="help-text">Descripción <span class="opt-label" id="help-text-hint">(opcional)</span></label>
            <textarea id="help-text" placeholder="Describe lo que ocurrió…"></textarea></div>
          <p class="form-error" id="help-error" role="alert"></p>
          <button class="btn btn--solid"><span class="lbl">Enviar solicitud</span>${I.arrow}</button>
        </form>
        <button class="order-back opt" data-open="order:${esc(o.order)}">${I.chevL} Volver al pedido</button>`;
      const form = $('#help-form');
      form.addEventListener('change', (e) => {
        if (e.target.name !== 'reason') return;
        const other = e.target.value === 'otro';
        $('#help-text-hint').textContent = other ? '(obligatorio)' : '(opcional)';
        $('#help-text').placeholder = other ? 'Cuéntanos qué necesitas…' : 'Describe lo que ocurrió…';
        if (other) $('#help-text').focus();
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const err = (m) => { $('#help-error').textContent = m; };
        const reason = form.querySelector('[name="reason"]:checked')?.value;
        const text = $('#help-text').value.trim();
        if (!reason) return err('Elige un motivo.');
        if (reason === 'otro' && !text) return err('Escribe una descripción para el motivo "Otro".');
        const picked = $$('[name="prod"]:checked', form).map((x) => lines[+x.value].name);
        if (lines.length > 1 && !picked.length) return err('Selecciona al menos un producto.');
        const claim = Orders.addClaim(o.order, { reason, text, products: lines.length > 1 ? picked : lines.map((l) => l.name) });
        c.innerHTML = `<div class="success">${I.check}<p class="eyebrow">Solicitud ${esc(claim.id)}</p><h2>Recibimos tu solicitud</h2>
          <p style="color:var(--muted);max-width:40ch;margin:0 auto 24px">Un asesor revisará tu caso y te contactará en menos de 24 horas.</p>
          <div class="success__actions"><button class="btn btn--solid" data-open="order:${esc(o.order)}"><span class="lbl">Volver al pedido</span></button></div></div>`;
      });
    } else if (name === 'pay') {
      const o = Orders.get(arg);
      if (!o || Orders.status(o) !== 'recibido') { renderModal('order', arg); return; }
      let method = 'card';
      const banks = ['Bancolombia', 'Davivienda', 'Banco de Bogotá', 'BBVA', 'Nu Colombia', 'Banco de Occidente'];
      const fields = () => ({
        card: `<div class="field full"><label for="pc-num">Número de tarjeta</label><input id="pc-num" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" maxlength="19" required></div>
          <div class="field full"><label for="pc-name">Nombre en la tarjeta</label><input id="pc-name" autocomplete="cc-name" required value="${esc(o.ship?.name || '')}"></div>
          <div class="field"><label for="pc-exp">Vencimiento</label><input id="pc-exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" maxlength="5" required></div>
          <div class="field"><label for="pc-cvc">CVC</label><input id="pc-cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" required></div>
          <p class="form-note test-cards">Pruebas: <button type="button" class="opt" data-fill="4242424242424242">4242 4242 4242 4242</button> aprueba · <button type="button" class="opt" data-fill="4000000000000002">4000 0000 0000 0002</button> rechaza</p>`,
        pse: `<div class="field full"><label for="pp-bank">Banco</label><select id="pp-bank">${banks.map((b) => `<option>${b}</option>`).join('')}</select></div>
          <div class="field full"><label for="pp-type">Tipo de persona</label><select id="pp-type"><option>Natural</option><option>Jurídica</option></select></div>
          <p class="form-note">Simulación: el banco aprueba el pago automáticamente.</p>`,
      }[method]);
      const draw = () => {
        c.innerHTML = `<p class="eyebrow">Pedido ${esc(o.order)}</p><h2>Pagar pedido</h2>
          <p>Total a pagar: <strong style="color:var(--ink);font-weight:400">${money(o.total)}</strong></p>
          <div class="pay-methods" role="radiogroup" aria-label="Medio de pago">
            ${[['card', 'Tarjeta'], ['pse', 'PSE']].map(([id, l]) => `<button type="button" role="radio" aria-checked="${id === method}" class="${id === method ? 'is-active' : ''}" data-method="${id}">${l}</button>`).join('')}
          </div>
          <form class="form" id="pay-form" novalidate>${fields()}
            <p class="form-error" id="pay-error" role="alert"></p>
            <button class="btn btn--brown btn--pill" id="pay-btn"><span class="lbl">Pagar ${money(o.total)}</span>${I.arrow}</button>
            <p class="form-note">Pago simulado para pruebas: no se realiza ningún cobro real.</p>
          </form>
          <button class="order-back opt" data-open="order:${esc(o.order)}">${I.chevL} Volver al pedido</button>`;
        $$('[data-method]', c).forEach((b) => b.addEventListener('click', () => { method = b.dataset.method; draw(); }));
        $$('[data-fill]', c).forEach((b) => b.addEventListener('click', () => {
          $('#pc-num').value = b.dataset.fill.replace(/(\d{4})(?=\d)/g, '$1 '); $('#pc-exp').value = '12/30'; $('#pc-cvc').value = '123';
        }));
        $('#pc-num')?.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); });
        $('#pc-exp')?.addEventListener('input', (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; });
        $('#pay-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = (m) => { $('#pay-error').textContent = m; };
          let data = {};
          if (method === 'card') {
            const [mm, yy] = $('#pc-exp').value.split('/').map(Number);
            const now = new Date(), expOk = mm >= 1 && mm <= 12 && (2000 + yy > now.getFullYear() || (2000 + yy === now.getFullYear() && mm >= now.getMonth() + 1));
            if (!$('#pc-num').value || !$('#pc-name').value.trim() || !$('#pc-exp').value || !$('#pc-cvc').value) return err('Completa los datos de la tarjeta.');
            if (!expOk) return err('La fecha de vencimiento no es válida.');
            if (!/^\d{3,4}$/.test($('#pc-cvc').value)) return err('El CVC no es válido.');
            data = { card: $('#pc-num').value };
          } else data = { bank: $('#pp-bank').value };
          err('');
          const btn = $('#pay-btn'); btn.disabled = true; btn.classList.add('is-loading'); $('.lbl', btn).textContent = 'Procesando pago…';
          const r = await Orders.pay(o.order, method, data);
          if (!r.ok) { btn.disabled = false; btn.classList.remove('is-loading'); $('.lbl', btn).textContent = `Pagar ${money(o.total)}`; return err(r.msg); }
          c.innerHTML = `<div class="success">${I.check}<p class="eyebrow">Pago aprobado · ${esc(r.ref)}</p><h2>¡Pago confirmado!</h2>
            <p style="color:var(--muted);max-width:40ch;margin:0 auto 24px">Tu pedido ${esc(o.order)} entra a la agenda del taller. Te avisaremos cuando empiece la fabricación.</p>
            <div class="success__actions"><button class="btn btn--solid" data-open="order:${esc(o.order)}"><span class="lbl">Ver seguimiento</span></button></div></div>`;
          if ($('#account-body')) renderAccount();
        });
      };
      draw();
    } else if (name === 'checkout') {
      const u = Auth.current() || {};
      c.innerHTML = `<p class="eyebrow">Finalizar compra</p><h2>Datos de entrega</h2>
        <p>Total del pedido: <strong style="color:var(--ink);font-weight:400">${money(Cart.total())}</strong> · Fabricación a pedido 30–45 días hábiles.</p>
        <form class="form" id="checkout-form">
          <div class="field"><label for="k-name">Nombre completo</label><input id="k-name" required autocomplete="name" value="${esc(u.name || '')}"></div>
          <div class="field"><label for="k-doc">Cédula / NIT</label><input id="k-doc" required value="${esc(u.doc || '')}"></div>
          <div class="field"><label for="k-email">Correo</label><input id="k-email" type="email" required autocomplete="email" value="${esc(u.email || '')}"></div>
          <div class="field"><label for="k-phone">Teléfono</label><input id="k-phone" type="tel" required autocomplete="tel" value="${esc(u.phone || '')}"></div>
          ${Loc.fields('k', u)}
          ${Auth.current() ? '' : '<p class="form-note">¿Ya tienes cuenta? <a class="opt" href="#" data-open="account">Ingresa</a> para autocompletar tus datos y ver tus pedidos.</p>'}
          <div class="field full"><label for="k-addr">Dirección</label><input id="k-addr" required autocomplete="street-address" value="${esc(u.addr || '')}"></div>
          <div class="field full"><label for="k-addr2">Complemento <span class="opt-label">(opcional)</span></label><input id="k-addr2" autocomplete="address-line2" placeholder="Apto, torre, interior, casa, conjunto…" value="${esc(u.addr2 || '')}"></div>
          <div class="field full">${payNotice(' Los 30–45 días hábiles de fabricación se cuentan desde la confirmación del pago.')}</div>
          <button class="btn btn--brown btn--pill"><span class="lbl">Confirmar pedido</span>${I.arrow}</button>
          <p class="form-note">Al confirmar podrás pagar de inmediato (tarjeta o PSE) o más tarde desde Mi cuenta.</p>
        </form>`;
      Loc.bind('k');
      $('#checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const loc = Loc.read('k');
        if (!loc.ok) { $('#k-' + (loc.dept ? 'city' : 'dept')).reportValidity(); return; }
        const order = 'VALK-' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
        const orders = store.get('orders', []);
        const cur = Auth.current();
        const now = new Date().toISOString();
        const ship = { name: $('#k-name').value.trim(), doc: $('#k-doc').value.trim(), email: $('#k-email').value.trim(), phone: $('#k-phone').value.trim(), dept: loc.dept, city: loc.city, addr: $('#k-addr').value.trim(), addr2: $('#k-addr2').value.trim() };
        const lines = Cart.items.map((i) => { const p = byId(i.id); return p ? { id: p.id, name: p.name, img: p.img, price: p.price, qty: i.qty, opts: i.opts } : null; }).filter(Boolean);
        orders.push({ order, date: now, items: Cart.items, lines, ship, total: Cart.total(), status: 'recibido', history: [{ status: 'recibido', date: now }], email: cur ? cur.email : ship.email.toLowerCase() });
        store.set('orders', orders);
        // Guardar los datos de entrega en la cuenta para la próxima compra
        if (cur) Auth.update({ doc: $('#k-doc').value.trim(), phone: $('#k-phone').value.trim(), dept: loc.dept, city: loc.city, addr: $('#k-addr').value.trim(), addr2: $('#k-addr2').value.trim() });
        Cart.clear();
        c.innerHTML = `<div class="success">${I.check}<p class="eyebrow">Pedido ${order}</p><h2>¡Gracias por elegir V-alk!</h2>
          <p style="color:var(--muted);max-width:40ch;margin:0 auto 18px">Recibimos tu pedido. Puedes pagarlo ahora o más tarde desde Mi cuenta → Mis pedidos.</p>
          ${payNotice()}
          <div class="success__actions"><button class="btn btn--brown" data-open="pay:${order}"><span class="lbl">Pagar ahora</span>${I.arrow}</button>
          <button class="btn" data-open="order:${order}"><span class="lbl">Ver mi pedido</span></button></div></div>`;
      });
    }
  }

  /* ---------- Utilidades UI ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-show'), 2400);
  }
  function updateCartCount() { $$('.cart-count').forEach((el) => { const n = Cart.count(); el.textContent = n; el.dataset.count = n; }); }
  function bumpCount() { $$('.cart-count').forEach((el) => { el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 300); }); }

  function reveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { threshold: .12 });
    els.forEach((e) => io.observe(e));
  }

  const productCard = (p, i = 0) => `
    <article class="product-card" style="animation-delay:${Math.min(i, 8) * 60}ms">
      <a class="product-card__media" href="producto.html?id=${p.id}" aria-label="${esc(p.name)}">
        <img src="${VIMG(p.img)}" alt="${esc(p.name)}" loading="lazy">
      </a>
      <div class="product-card__info">
        <a class="product-card__name opt" href="producto.html?id=${p.id}">${esc(p.name)}</a>
        <button class="fav-btn ${Favs.has(p.id) ? 'is-on' : ''}" data-fav="${p.id}" aria-label="Favorito">${I.heart}</button>
        <span class="product-card__price">${money(p.price)}</span>
      </div>
      <button class="btn" data-add="${p.id}"><span class="lbl">Añadir</span></button>
    </article>`;

  /* =========================================================
     PÁGINAS
     ========================================================= */
  /* ---------- Banner de cabecera con imágenes que cambian solas ---------- */
  function heroSlides(root, every = 6000) {
    if (!root) return;
    const slides = $$('.page-hero__slide', root), dots = $('.page-hero__dots', root);
    if (slides.length < 2) return;
    let idx = 0, timer;
    dots.innerHTML = slides.map((_, n) => `<button type="button" class="${n ? '' : 'is-active'}" aria-label="Imagen ${n + 1} de ${slides.length}" aria-pressed="${!n}"></button>`).join('');
    const btns = $$('button', dots);
    const go = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === idx));
      btns.forEach((b, k) => { b.classList.toggle('is-active', k === idx); b.setAttribute('aria-pressed', String(k === idx)); });
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = () => { clearInterval(timer); if (!still) timer = setInterval(() => { if (!document.hidden) go(idx + 1); }, every); };
    btns.forEach((b, k) => b.addEventListener('click', () => { go(k); start(); }));
    start();
  }

  const pages = {
    /* ---------- HOME ---------- */
    home() {
      // Slider del header: fundido cada 6 segundos (igual que los banners de Colecciones y Espacios)
      const slides = $$('.hero__slide'), dotsWrap = $('.hero__dots');
      let idx = 0, timer;
      dotsWrap.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Imagen ${i + 1} de ${slides.length}" class="${i === 0 ? 'is-active' : ''}"></button>`).join('');
      const dots = $$('button', dotsWrap);
      const go = (n) => {
        slides[idx].classList.remove('is-active'); dots[idx].classList.remove('is-active');
        idx = (n + slides.length) % slides.length;
        slides[idx].classList.add('is-active'); dots[idx].classList.add('is-active');
      };
      const start = () => { clearInterval(timer); timer = setInterval(() => go(idx + 1), 6000); };
      dots.forEach((d, i) => d.addEventListener('click', () => { go(i); start(); }));
      document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : start()));
      start();

      // Header fijo que aparece al salir del hero
      const header = $('#site-header'), hero = $('.hero');
      new IntersectionObserver(([en]) => header.classList.toggle('is-visible', !en.isIntersecting), { threshold: 0.05 }).observe(hero);

      // Colecciones destacadas
      $('#featured-cards').innerHTML = FEATURED_COLLECTIONS.map((c) => `
        <a class="col-card chamfer" href="colecciones.html?cat=${c.cat}#catalogo">
          <img src="${IMG(c.img)}" alt="" loading="lazy">
          <span class="col-card__label"><span class="name">${c.name}</span>
          <svg class="arrow" viewBox="0 0 22 10" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M0 5h20M16 1l4 4-4 4"/></svg></span>
        </a>`).join('');
    },

    /* ---------- COLECCIONES ---------- */
    colecciones() {
      heroSlides($('.page-hero--slides'));
      const params = new URLSearchParams(location.search);
      let cat = params.get('cat') || 'todos';
      let q = params.get('q') || '';
      let sort = 'featured';
      const filters = $('#filters'), grid = $('#products'), search = $('#search'), count = $('#result-count');
      search.value = q;
      filters.innerHTML = [{ id: 'todos', name: 'Todos' }, ...CATEGORIES].map((c) =>
        `<li><button class="opt ${c.id === cat ? 'is-active' : ''}" data-cat="${c.id}">${c.name}</button></li>`).join('');

      const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const render = () => {
        let list = PRODUCTS.filter((p) => cat === 'todos' || p.cat === cat);
        if (q.trim()) {
          const n = norm(q.trim());
          list = list.filter((p) => norm([p.name, p.short, p.materials, catName(p.cat)].join(' ')).includes(n));
        }
        if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
        if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
        if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
        count.textContent = `${list.length} ${list.length === 1 ? 'pieza' : 'piezas'}${cat !== 'todos' ? ' en ' + catName(cat) : ''}${q ? ` para “${q}”` : ''}`;
        grid.innerHTML = list.length ? list.map(productCard).join('') : `
          <div class="empty-state">
            <h3>${q ? 'Sin resultados' : 'Piezas a la medida'}</h3>
            <p>${q ? 'No encontramos piezas con esa búsqueda. Prueba con otra palabra o explora todas las colecciones.'
              : `Nuestra línea de ${catName(cat).toLowerCase()} se diseña y fabrica a pedido. Cuéntanos qué necesitas y creamos la pieza para tu espacio.`}</p>
            <button class="btn" data-open="contact"><span class="lbl">Solicitar asesoría</span>${I.arrow}</button>
          </div>`;
      };
      filters.addEventListener('click', (e) => {
        const b = e.target.closest('[data-cat]'); if (!b) return;
        cat = b.dataset.cat;
        $$('[data-cat]', filters).forEach((x) => x.classList.toggle('is-active', x === b));
        const u = new URL(location.href); cat === 'todos' ? u.searchParams.delete('cat') : u.searchParams.set('cat', cat);
        history.replaceState(null, '', u);
        render();
      });
      let t; search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { q = search.value; render(); }, 180); });
      $('#search-form').addEventListener('submit', (e) => { e.preventDefault(); q = search.value; render(); $('#catalogo').scrollIntoView({ behavior: 'smooth' }); });
      $('#sort').addEventListener('change', (e) => { sort = e.target.value; render(); });
      render();
    },

    /* ---------- PRODUCTO ---------- */
    producto() {
      const id = new URLSearchParams(location.search).get('id') || 'silla-aurel';
      const p = byId(id) || byId('silla-aurel');
      document.title = `${p.name} · V-alk`;
      const i = PRODUCTS.indexOf(p);
      const prev = PRODUCTS[(i - 1 + PRODUCTS.length) % PRODUCTS.length];
      const next = PRODUCTS[(i + 1) % PRODUCTS.length];

      // Vistas de galería: encuadres de la misma fotografía (detalle)
      const VIEWS = [
        { o: '50% 50%', s: 1 }, { o: '45% 55%', s: 1.45 }, { o: '25% 35%', s: 1.9 }, { o: '55% 70%', s: 2.2 },
      ];
      const sel = Cart.defaultOpts(p);
      let view = 0, qty = 1;

      const careHTML = p.care.map((k) => `<p style="margin-bottom:10px">${CARE[k]}</p>`).join('');
      $('#pdp').innerHTML = `
        <div class="pdp__bar">
          <nav class="crumbs" aria-label="Migas de pan">
            <a class="opt" href="index.html">Inicio</a>${I.chevR}
            <a class="opt" href="colecciones.html?cat=${p.cat}#catalogo">${catName(p.cat)}</a>${I.chevR}
            <span>${esc(p.name)}</span>
          </nav>
          <div class="pager">
            <a class="opt" href="producto.html?id=${prev.id}" title="${esc(prev.name)}">${I.chevL}<span>Anterior</span></a>
            <span class="divider"></span>
            <a class="opt" href="producto.html?id=${next.id}" title="${esc(next.name)}"><span>Siguiente</span>${I.chevRight}</a>
          </div>
        </div>
        <div class="pdp__grid">
          <div class="thumbs">
            <button class="thumbs__nav" data-step="-1" aria-label="Vista anterior">${I.chevUp}</button>
            <div class="thumbs__list">${VIEWS.map((v, n) => `<button class="thumb ${n === 0 ? 'is-active' : ''}" data-view="${n}" aria-label="Vista ${n + 1}">
              <img src="${VIMG(p.img, sel)}" alt="" style="object-position:${v.o};transform:scale(${v.s});transform-origin:${v.o}"></button>`).join('')}</div>
            <button class="thumbs__nav" data-step="1" aria-label="Vista siguiente">${I.chevDown}</button>
          </div>
          <div class="gallery-main" id="gallery-main"><img id="main-img" src="${VIMG(p.img, sel)}" alt="${esc(p.name)}"></div>
          <div class="pdp__info">
            <p class="eyebrow">${catName(p.cat).toUpperCase()}</p>
            <h1>${esc(p.name)}</h1>
            <p class="pdp__price">${money(p.price)} COP</p>
            <p class="pdp__desc">${esc(p.desc)}</p>
            <div class="made-to-order">${I.hammer}<span>Fabricado a pedido en nuestro taller · Entrega en 30–45 días hábiles. Medidas personalizables con asesoría.</span></div>
            ${Object.entries(p.options || {}).map(([g, vals]) => `
              <div class="opt-group" data-group="${g}">
                <p class="opt-group__label">${OPTION_GROUPS[g].label} <span>· ${OPTION_GROUPS[g].values[sel[g]].name}</span></p>
                <div class="swatches">${vals.map((v) => `<button class="swatch ${v === sel[g] ? 'is-active' : ''}" data-val="${v}"
                  style="background:${OPTION_GROUPS[g].values[v].hex}" title="${OPTION_GROUPS[g].values[v].name}" aria-label="${OPTION_GROUPS[g].values[v].name}"></button>`).join('')}</div>
              </div>`).join('')}
            <div class="buy-row">
              <div class="qty"><button data-q="-1" aria-label="Restar">−</button><input id="qty" type="number" min="1" max="20" value="1" aria-label="Cantidad"><button data-q="1" aria-label="Sumar">+</button></div>
              <button class="btn btn--solid" id="add-btn"><span class="lbl">Añadir al carrito</span></button>
              <button class="fav-square ${Favs.has(p.id) ? 'is-on' : ''}" data-fav="${p.id}" aria-label="Favorito">${I.heart}</button>
            </div>
            <div class="accordion">
              <details class="acc-item"><summary><span class="opt">Materiales</span>${I.plus}</summary>
                <div class="acc-body"><dl><dt>Materiales</dt><dd>${esc(p.materials)}</dd><dt>Medidas</dt><dd>${esc(p.dims)}</dd><dt>Fabricación</dt><dd>Hecho a mano en Colombia</dd></dl></div></details>
              <details class="acc-item"><summary><span class="opt">Cuidados</span>${I.plus}</summary><div class="acc-body">${careHTML}</div></details>
              <details class="acc-item"><summary><span class="opt">Envíos</span>${I.plus}</summary>
                <div class="acc-body">Envío gratis en Bogotá para compras desde ${money(FREE_SHIPPING_FROM)}. Despachos a toda Colombia con transportadora especializada en mobiliario e instalación incluida en ciudades principales.</div></details>
              <details class="acc-item"><summary><span class="opt">Devoluciones y garantías</span>${I.plus}</summary>
                <div class="acc-body">5 años de garantía en estructura y 1 año en tapizados y acabados. Por ser piezas fabricadas a pedido, los cambios se gestionan directamente con tu asesor.</div></details>
            </div>
          </div>
        </div>`;

      const main = $('#main-img'), gm = $('#gallery-main');
      const setView = (n) => {
        view = (n + VIEWS.length) % VIEWS.length;
        const v = VIEWS[view];
        // Cambio instantáneo, sin animación
        gm.classList.remove('is-zoom');
        main.style.transition = 'none';
        Object.assign(main.style, { objectPosition: v.o, transformOrigin: v.o, transform: `scale(${v.s})` });
        void main.offsetWidth;
        main.style.transition = '';
        $$('.thumb').forEach((t, k) => t.classList.toggle('is-active', k === view));
      };
      $$('.thumb').forEach((t) => t.addEventListener('click', () => setView(+t.dataset.view)));
      $$('.thumbs__nav').forEach((b) => b.addEventListener('click', () => setView(view + +b.dataset.step)));
      // Zoom con clic y seguimiento del cursor
      gm.addEventListener('click', (e) => {
        const z = gm.classList.toggle('is-zoom');
        const v = VIEWS[view];
        if (z) { moveZoom(e); main.style.transform = `scale(${v.s * 1.8})`; }
        else Object.assign(main.style, { transformOrigin: v.o, transform: `scale(${v.s})` });
      });
      const moveZoom = (e) => {
        const r = gm.getBoundingClientRect();
        main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      };
      gm.addEventListener('mousemove', (e) => { if (gm.classList.contains('is-zoom')) moveZoom(e); });
      gm.addEventListener('mouseleave', () => { if (gm.classList.contains('is-zoom')) gm.click(); });

      // Transición suave: la nueva foto aparece sobre la anterior (fundido cruzado de .3 s)
      let ghost = null, pending = '';
      const commit = () => { if (!ghost) return; main.src = pending; ghost.remove(); ghost = null; };
      const swapImage = (url) => {
        if (url === (ghost ? pending : main.getAttribute('src'))) return;
        const pre = new Image();
        pre.onload = () => {
          commit();                                   // si había un fundido en curso, ciérralo
          pending = url;
          ghost = main.cloneNode();
          ghost.removeAttribute('id');
          ghost.src = url;
          ghost.style.cssText = main.style.cssText + ';position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .3s ease';
          gm.appendChild(ghost);
          void ghost.offsetWidth;
          ghost.style.opacity = '1';
          const g = ghost;
          setTimeout(() => { if (ghost === g) commit(); }, 320);
          $$('.thumb img').forEach((im) => {          // miniaturas: fundido rápido
            im.style.transition = 'opacity .15s ease'; im.style.opacity = '0';
            setTimeout(() => { im.src = url; im.style.opacity = '1'; }, 150);
          });
        };
        pre.src = url;
      };
      $$('.opt-group').forEach((grp) => grp.addEventListener('click', (e) => {
        const s = e.target.closest('.swatch'); if (!s) return;
        const g = grp.dataset.group; sel[g] = s.dataset.val;
        $$('.swatch', grp).forEach((x) => x.classList.toggle('is-active', x === s));
        $('.opt-group__label span', grp).textContent = '· ' + OPTION_GROUPS[g].values[sel[g]].name;
        // Cambia la foto principal y las miniaturas al color elegido
        swapImage(VIMG(p.img, sel));
      }));
      const qtyInput = $('#qty');
      $$('[data-q]').forEach((b) => b.addEventListener('click', () => { qty = Math.max(1, Math.min(20, (+qtyInput.value || 1) + +b.dataset.q)); qtyInput.value = qty; }));
      qtyInput.addEventListener('change', () => { qty = Math.max(1, Math.min(20, +qtyInput.value || 1)); qtyInput.value = qty; });
      $('#add-btn').addEventListener('click', () => Cart.add(p.id, +qtyInput.value || 1, { ...sel }));

      // Relacionados: misma categoría primero
      const related = [...PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id), ...PRODUCTS.filter((x) => x.cat !== p.cat)].slice(0, 4);
      $('#related').innerHTML = related.map(productCard).join('');
    },

    /* ---------- CARRITO ---------- */
    carrito() {
      const body = $('#cart-body'), summary = $('#summary');
      const render = () => {
        const items = Cart.items.filter((it) => byId(it.id));
        if (!items.length) {
          body.innerHTML = `<div class="cart-empty"><h2>Tu carrito está vacío</h2><p>Descubre piezas diseñadas para durar y fabricadas a tu medida.</p>
            <a class="btn" href="colecciones.html"><span class="lbl">Explorar colecciones</span>${I.arrow}</a></div>`;
        } else {
          body.innerHTML = `<div class="cart-table__head"><span>Producto</span><span>Precio unitario</span><span>Cantidad</span><span>Subtotal</span></div>` +
            items.map((it) => {
              const p = byId(it.id);
              return `<div class="cart-row">
                <div class="cart-row__product">
                  <a class="cart-row__img" href="producto.html?id=${p.id}"><img src="${VIMG(p.img, it.opts)}" alt="${esc(p.name)}"></a>
                  <div><a class="cart-row__name opt" href="producto.html?id=${p.id}">${esc(p.name)}</a>
                    <p class="cart-row__desc">${esc(p.short)}</p>
                    <p class="cart-row__var">${esc(variantText(it.opts))}</p>
                    <span class="badge">A pedido · 30–45 días</span></div>
                </div>
                <div class="cart-row__unit">$ ${money(p.price).slice(1)}</div>
                <div class="cart-row__qty">
                  <div class="qty qty--sm"><button data-k="${it.key}" data-d="-1" aria-label="Restar">−</button><input value="${it.qty}" data-k="${it.key}" type="number" min="1" max="20" aria-label="Cantidad"><button data-k="${it.key}" data-d="1" aria-label="Sumar">+</button></div>
                  <button class="remove-link" data-remove="${it.key}">Eliminar</button>
                </div>
                <div class="cart-row__sub">$ ${money(p.price * it.qty).slice(1)}</div>
              </div>`;
            }).join('');
        }
        const total = Cart.total(), n = Cart.count();
        const missing = Math.max(0, FREE_SHIPPING_FROM - total);
        summary.innerHTML = `
          <h2>Resumen del pedido</h2>
          <div class="ship-note">${I.truck}<div>${missing && total ? `Te faltan <strong style="font-weight:500">${money(missing)}</strong> para envío gratis en Bogotá` : total ? '¡Tienes envío gratis en Bogotá!' : `Envío gratis en Bogotá para compras desde ${money(FREE_SHIPPING_FROM)}`}
            <div class="ship-progress"><span style="width:${Math.min(100, (total / FREE_SHIPPING_FROM) * 100)}%"></span></div></div></div>
          <div class="sum-row"><span>Subtotal <small>(${n} ${n === 1 ? 'producto' : 'productos'})</small></span><span>$ ${money(total).slice(1)}</span></div>
          <div class="sum-row" style="margin-top:16px"><span>Envío</span><span>Se calcula en el checkout</span></div>
          <p class="sum-note">Ingresa tu dirección para ver las opciones de envío.</p>
          <div class="sum-total"><span>Total:</span><strong>$ ${money(total).slice(1)}</strong></div>
          <button class="btn btn--brown btn--pill btn--block" data-open="checkout" ${n ? '' : 'disabled'}><span class="lbl">Finalizar compra</span>${I.arrow}</button>
          <div class="secure">${I.shield}<div><strong>Compra 100% segura</strong>Tus datos están protegidos con encriptación de nivel bancario.</div></div>`;

        // Combinaciones perfectas: piezas que no están en el carrito
        const inCart = new Set(items.map((i) => i.id));
        const cats = new Set(items.map((i) => byId(i.id).cat));
        const pool = PRODUCTS.filter((p) => !inCart.has(p.id));
        const ordered = [...pool.filter((p) => !cats.has(p.cat)), ...pool.filter((p) => cats.has(p.cat))];
        const onePerCat = ordered.filter((p, k) => ordered.findIndex((x) => x.cat === p.cat) === k);
        const combos = [...new Set([...onePerCat, ...ordered])].slice(0, 6);
        $('#combos').innerHTML = combos.map((p) => `
          <div class="combo">
            <div class="combo__media"><a href="producto.html?id=${p.id}"><img src="${IMG(p.img)}" alt="${esc(p.name)}" loading="lazy"></a>
              <button class="fav-btn ${Favs.has(p.id) ? 'is-on' : ''}" data-fav="${p.id}" aria-label="Favorito">${I.heart}</button></div>
            <a class="combo__name opt" href="producto.html?id=${p.id}">${esc(p.name)}</a>
            <span class="combo__price">$ ${money(p.price).slice(1)}</span>
            <button class="btn btn--brown btn--pill" data-add="${p.id}"><span class="lbl">Agregar al carrito</span></button>
            <a class="btn btn--pill btn--outline-pill" href="producto.html?id=${p.id}"><span class="lbl">Ver producto</span></a>
          </div>`).join('');
      };
      body.addEventListener('click', (e) => {
        const b = e.target.closest('[data-d]'); if (!b) return;
        const it = Cart.items.find((x) => x.key === b.dataset.k); if (it) Cart.setQty(it.key, it.qty + +b.dataset.d);
      });
      body.addEventListener('change', (e) => { if (e.target.matches('input[data-k]')) Cart.setQty(e.target.dataset.k, +e.target.value || 1); });
      document.addEventListener('cart:change', render);
      render();

      // Pestañas: carrito / pedidos sin pagar (#sin-pagar)
      const unpaidOrders = () => Auth.orders().filter((o) => Orders.status(o) === 'recibido');
      const tabs = () => {
        const onUnpaid = location.hash === '#sin-pagar', n = unpaidOrders().length;
        $('#cart-tabs').innerHTML = `
          <a role="tab" href="#carrito" aria-selected="${!onUnpaid}" class="${onUnpaid ? '' : 'is-active'}">Carrito <span>${Cart.count()}</span></a>
          <a role="tab" href="#sin-pagar" aria-selected="${onUnpaid}" class="${onUnpaid ? 'is-active' : ''}">Pedidos sin pagar <span class="${n ? 'is-alert' : ''}">${n}</span></a>`;
        $('#cart-panel').hidden = onUnpaid;
        $('#unpaid').hidden = !onUnpaid;
        $('.combos').hidden = onUnpaid;
        if (onUnpaid) renderUnpaid();
      };
      function renderUnpaid() {
        const box = $('#unpaid');
        if (!Auth.current()) {
          box.innerHTML = `<div class="panel cart-empty"><h2>Ingresa para ver tus pedidos</h2><p>Tus pedidos sin pagar se guardan en tu cuenta.</p>
            <button class="btn" data-open="account"><span class="lbl">Ingresar</span>${I.arrow}</button></div>`;
          return;
        }
        const list = unpaidOrders();
        box.innerHTML = list.length ? `${payNotice(' Paga con tarjeta o PSE y empezamos a fabricar tu pedido.')}
          <div class="unpaid__list">${list.map((o) => { const ls = Orders.lines(o), pcs = ls.reduce((n, l) => n + l.qty, 0); return `
            <article class="panel unpaid-card">
              <div class="unpaid-card__imgs">${ls.slice(0, 3).map((l) => `<img src="${VIMG(l.img, l.opts)}" alt="" loading="lazy">`).join('')}${ls.length > 3 ? `<span>+${ls.length - 3}</span>` : ''}</div>
              <div class="unpaid-card__info">
                <p class="eyebrow">Pedido ${esc(o.order)}</p>
                <h3>${esc(ls.map((l) => l.name).slice(0, 2).join(', '))}${ls.length > 2 ? '…' : ''}</h3>
                <p>Realizado el ${fmtDate(o.date, true)} · ${pcs} ${pcs === 1 ? 'pieza' : 'piezas'}</p>
              </div>
              <div class="unpaid-card__total"><span>Total</span><strong>${money(o.total)}</strong></div>
              <div class="unpaid-card__actions">
                <button class="btn btn--brown btn--pill" data-open="pay:${esc(o.order)}"><span class="lbl">Pagar</span>${I.arrow}</button>
                <button class="btn btn--pill btn--outline-pill" data-open="order:${esc(o.order)}"><span class="lbl">Ver pedido</span></button>
              </div>
            </article>`; }).join('')}</div>`
          : `<div class="panel cart-empty"><h2>No tienes pedidos pendientes de pago</h2><p>Cuando confirmes un pedido sin pagarlo, aparecerá aquí para que lo pagues cuando quieras.</p>
            <button class="btn" data-open="account"><span class="lbl">Ver mis pedidos</span>${I.arrow}</button></div>`;
      }
      tabs();
      window.addEventListener('hashchange', tabs);
      document.addEventListener('cart:change', tabs);
      document.addEventListener('auth:change', tabs);
      window.addEventListener('storage', (e) => { if (e.key === 'valk:orders' || e.key === 'valk:session') tabs(); });
      // Al cerrar el pago u otro modal, refrescar la lista
      document.addEventListener('modal:closed', tabs);
    },

    nosotros() {},

    /* ---------- ESPACIOS: galería ---------- */
    espacios() {
      heroSlides($('.page-hero--slides'));
      const MAX_PER_SPACE = 6;
      const wrap = $('#space-sections');

      // Fotos de ambientes primero, luego fotos de producto (sin repetir imagen)
      const ALL = [
        ...GALLERY,
        ...PRODUCTS.map((p) => ({ img: p.img, title: p.name, space: PRODUCT_SPACE[p.cat] || 'sala', product: p.id, text: p.short })),
      ];
      const seen = new Set();
      const BY_SPACE = SPACES.map((sp) => ({
        ...sp,
        items: ALL.filter((it) => it.space === sp.id && !seen.has(it.img) && seen.add(it.img)).slice(0, MAX_PER_SPACE),
      })).filter((sp) => sp.items.length);
      let list = [];

      // Lightbox
      const lb = document.createElement('div');
      lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-hidden', 'true');
      lb.innerHTML = `
        <button class="lightbox__close icon-btn" aria-label="Cerrar">${I.close}</button>
        <button class="lightbox__nav lightbox__nav--prev" aria-label="Anterior">${I.chevL}</button>
        <figure class="lightbox__figure"><img alt=""><figcaption class="lightbox__cap"></figcaption></figure>
        <button class="lightbox__nav lightbox__nav--next" aria-label="Siguiente">${I.chevRight}</button>`;
      document.body.append(lb);
      let cur = 0;
      const show = (n) => {
        cur = (n + list.length) % list.length;
        const it = list[cur], p = it.product && byId(it.product);
        const img = $('img', lb);
        img.style.opacity = 0;
        img.onload = () => { img.style.opacity = 1; };
        img.src = IMG(it.img); img.alt = it.title;
        $('.lightbox__cap', lb).innerHTML = `
          <div><p class="eyebrow">${spaceName(it.space)} · ${cur + 1} / ${list.length}</p><h3>${esc(it.title)}</h3>${it.text ? `<p>${esc(it.text)}</p>` : ''}</div>
          ${p ? `<a class="btn btn--light" href="producto.html?id=${p.id}"><span class="lbl">Ver pieza · ${money(p.price)}</span>${I.arrow}</a>`
              : `<button class="btn btn--light" data-lb-contact><span class="lbl">Quiero un espacio así</span>${I.arrow}</button>`}`;
      };
      const openLb = (n) => { show(n); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock'); };
      const closeLb = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); };
      lb.addEventListener('click', (e) => {
        if (e.target.closest('.lightbox__nav--prev')) return show(cur - 1);
        if (e.target.closest('.lightbox__nav--next')) return show(cur + 1);
        if (e.target.closest('[data-lb-contact]')) { closeLb(); return open('contact'); }
        if (e.target.closest('.lightbox__close') || e.target === lb) closeLb();
      });
      document.addEventListener('keydown', (e) => {
        if (!lb.classList.contains('is-open')) return;
        if (e.key === 'ArrowLeft') show(cur - 1);
        if (e.key === 'ArrowRight') show(cur + 1);
        if (e.key === 'Escape') closeLb();
      });
      let tx = null;
      lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', (e) => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); tx = null; });

      // Una sección por espacio, apiladas; máximo 6 fotos por espacio
      wrap.innerHTML = BY_SPACE.map((sp) => `
        <section class="space-block reveal" id="${sp.id}" aria-labelledby="sp-${sp.id}">
          <div class="space-block__head"><h2 class="title-caps" id="sp-${sp.id}">${sp.name}</h2>
            <div class="space-nav"><span>${sp.items.length} fotografías</span>
              <button class="space-nav__btn" data-scroll="-1" aria-label="Fotos anteriores de ${sp.name}">${I.chevL}</button>
              <button class="space-nav__btn" data-scroll="1" aria-label="Fotos siguientes de ${sp.name}">${I.chevRight}</button></div></div>
          <div class="space-grid">${sp.items.map((it, n) => `
            <figure class="g-item">
              <button class="g-item__btn" data-space="${sp.id}" data-idx="${n}" aria-label="Ampliar: ${esc(it.title)}">
                <img src="${IMG(it.img)}" alt="${esc(it.title)}" loading="lazy">
                <figcaption class="g-item__cap"><span class="eyebrow">${sp.name}</span><span class="g-item__title">${esc(it.title)}</span></figcaption>
              </button>
            </figure>`).join('')}</div>
        </section>`).join('');
      // Carrusel: una fila de 3 fotos; las flechas avanzan una foto
      const updateNav = (block) => {
        const g = $('.space-grid', block), [prev, next] = $$('[data-scroll]', block);
        prev.disabled = g.scrollLeft <= 2;
        next.disabled = g.scrollLeft + g.clientWidth >= g.scrollWidth - 2;
        $('.space-nav', block).classList.toggle('is-static', prev.disabled && next.disabled);
      };
      $$('.space-block', wrap).forEach((block) => {
        const g = $('.space-grid', block);
        g.addEventListener('scroll', () => updateNav(block), { passive: true });
        updateNav(block);
      });
      window.addEventListener('resize', () => $$('.space-block', wrap).forEach(updateNav));
      // El visor recorre solo las fotos del espacio elegido
      wrap.addEventListener('click', (e) => {
        const sc = e.target.closest('[data-scroll]');
        if (sc) {
          const g = $('.space-grid', sc.closest('.space-block')), item = $('.g-item', g);
          const step = item.getBoundingClientRect().width + parseFloat(getComputedStyle(g).columnGap || 0);
          g.scrollBy({ left: step * +sc.dataset.scroll, behavior: 'smooth' });
          return;
        }
        const b = e.target.closest('[data-idx]'); if (!b) return;
        list = BY_SPACE.find((sp) => sp.id === b.dataset.space).items;
        openLb(+b.dataset.idx);
      });
      // Compatibilidad con enlaces antiguos ?espacio=sala → baja a esa sección
      const deep = new URLSearchParams(location.search).get('espacio');
      if (deep && $('#' + CSS.escape(deep))) setTimeout(() => $('#' + CSS.escape(deep)).scrollIntoView({ behavior: 'smooth' }), 300);
    },
  };

  /* ---------- Init ---------- */
  renderHeader();
  renderHomeSide();
  renderFooter();
  renderLayers();
  updateCartCount();
  updateAuthUI();
  pages[page]?.();
  if (new URLSearchParams(location.search).get('login') === 'admin' && page !== 'admin') {
    setTimeout(() => { open('account'); toast('Ingresa con tu usuario administrador'); }, 300);
  }
  // Si el panel administrativo (otra pestaña) cambia un pedido, refrescar lo que ve el cliente
  window.addEventListener('storage', (e) => {
    if (e.key !== 'valk:orders' || page === 'admin') return;
    updateAuthUI();
    if ($('#drawer-account')?.classList.contains('is-open')) renderAccount();
    const m = $('#modal'), oid = m?.dataset.order;
    if (m?.classList.contains('is-open') && oid) {
      // Conservar lo que el cliente esté escribiendo en una conversación
      const drafts = $$('.chat-form textarea', m).map((t) => [t.id, t.value]), active = document.activeElement?.id;
      renderModal('order', oid);
      drafts.forEach(([tid, v]) => { const t = document.getElementById(tid); if (t) t.value = v; });
      if (active) document.getElementById(active)?.focus();
    }
  });
  // API interna para el panel administrativo (assets/js/admin.js)
  window.VALK = { ADMIN, $, $$, esc, money, IMG, VIMG, byId, store, Auth, Orders, ORDER_STEPS, STATUS_LABEL, CLAIM_REASONS, Loc, variantText, fmtDate, fmtDateTime, claimMsgs, claimThread, toast, open, close, I, norm };
  reveal();
  window.addEventListener('pageshow', (e) => { if (e.persisted) { Cart.items = store.get('cart', []); updateCartCount(); } });
})();
