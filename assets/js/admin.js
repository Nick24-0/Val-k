/* =========================================================
   V-alk · Panel administrativo (SIMULADO)
   Lee y escribe los mismos pedidos que la tienda (localStorage 'valk:orders').
   Al conectar la base de datos, reemplazar Orders/Auth por llamadas al backend
   y el acceso de demo por usuarios reales con roles.
   ========================================================= */
(() => {
  'use strict';
  const V = window.VALK; if (!V) return;
  const { $, $$, esc, money, IMG, VIMG, store, Auth, Orders, ORDER_STEPS, STATUS_LABEL, CLAIM_REASONS, Loc, variantText, fmtDate, claimMsgs, claimThread, toast, I, norm } = V;
  const app = $('#admin-app');

  // El ingreso se hace desde "Mi cuenta" en la tienda (ver ADMIN en app.js)
  const session = () => Auth.admin();

  const CARRIERS = ['Transportes Mobiliario Andino', 'Servientrega Carga', 'Coordinadora Mercantil', 'TCC Mobiliario', 'Entrega propia V-alk'];
  const PAY_METHODS = ['Transferencia bancaria', 'Link de pago', 'Datáfono en showroom', 'Efectivo en showroom'];
  const STATUS_ORDER = [...ORDER_STEPS.map((s) => s.id), 'cancelado'];
  // Texto del botón de acción según la etapa a la que se pasa
  const NEXT_ACTION = {
    confirmado: 'Confirmar pago',
    fabricacion: 'Iniciar fabricación',
    despacho: 'Despachar pedido',
    entregado: 'Confirmar entrega',
  };

  const status = (o) => Orders.status(o);
  const nextStep = (o) => { const k = ORDER_STEPS.findIndex((s) => s.id === status(o)); return status(o) === 'cancelado' ? null : ORDER_STEPS[k + 1] || null; };
  const customerName = (o) => o.ship?.name || Auth.users().find((u) => u.email === o.email)?.name || 'Cliente';
  const openClaims = (o) => (o.claims || []).filter((c) => c.status === 'abierta').length;
  // Novedad = solicitud que el equipo aún no ha abierto
  const lastMsg = (c) => claimMsgs(c).slice(-1)[0];
  const newClaims = (o) => (o.claims || []).filter((c) => c.seen === false).length;
  const novedades = () => Orders.all().flatMap((o) => (o.claims || []).filter((c) => c.status === 'abierta').map((c) => ({ ...c, o })))
    .sort((a, b) => (b.seen === false) - (a.seen === false) || new Date(b.date) - new Date(a.date));
  // Iconos propios del panel
  const svg = (d, w = 1.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const AI = {
    cart: svg('<path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.1"/><circle cx="9.5" cy="19.3" r="1.3"/><circle cx="17" cy="19.3" r="1.3"/>'),
    card: svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 9.5h18M6.5 14.5h4"/>'),
    clip: svg('<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3.5h6v1M8.5 12.5l2.3 2.3 4.7-4.8"/>'),
    box: svg('<path d="M12 3 20 7.3v9.4L12 21l-8-4.3V7.3L12 3Z"/><path d="m4 7.3 8 4.3 8-4.3M12 11.6V21"/>'),
    truck: svg('<path d="M2.5 6.5h11.5v9.5H2.5zM14 9.5h4l3.5 3.5v3H14"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>'),
    done: svg('<circle cx="12" cy="12" r="8.8"/><path d="m8.2 12.3 2.6 2.6 5-5.3"/>'),
    ext: svg('<path d="M14 4h6v6M20 4l-8.5 8.5M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>'),
    bag: svg('<path d="M5 8h14l-1 12.5H6L5 8Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>'),
    bell: svg('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    user: svg('<circle cx="12" cy="12" r="9.3"/><circle cx="12" cy="10" r="3.2"/><path d="M6.2 18.6c1.3-2.3 3.4-3.5 5.8-3.5s4.5 1.2 5.8 3.5"/>', 1.2),
    more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18.5" r="1.6"/></svg>',
    tick: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m3 6.2 2 2 4-4.4"/></svg>',
  };
  const STATUS_ICON = { recibido: AI.card, confirmado: AI.clip, fabricacion: AI.box, despacho: AI.truck, entregado: AI.done };
  const badge = (st) => `<span class="adm-badge is-${st}"><i>${st === 'entregado' ? AI.tick : ''}</i>${STATUS_LABEL[st]}</span>`;
  const isoDay = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const fmtTime = (d) => new Date(d).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  // Rango de facturación (días locales AAAA-MM-DD). Por defecto: el mes en curso
  const today = () => isoDay(new Date());
  const monthStart = (d = new Date()) => isoDay(new Date(d.getFullYear(), d.getMonth(), 1));
  let state = { filter: 'todos', q: '', from: monthStart(), to: today(), preset: 'mes' };

  /* ---------- Sin sesión: ir a la tienda e ingresar desde Mi cuenta ---------- */
  function login() { location.replace('index.html?login=admin'); }

  /* ---------- Estructura ---------- */
  function shell(active, inner) {
    const all = Orders.all();
    const claims = all.reduce((n, o) => n + openClaims(o), 0);
    const nuevos = all.filter((o) => status(o) === 'recibido' || status(o) === 'confirmado').length;
    const fresh = all.reduce((n, o) => n + newClaims(o), 0);
    const notes = novedades().slice(0, 6);
    const admin = session() || {};
    app.innerHTML = `
      <header class="adm-top">
        <div class="adm-top__inner">
          <a class="adm-logo" href="#/pedidos">V-alk</a>
          <span class="adm-sep" aria-hidden="true"></span>
          <nav class="adm-nav" aria-label="Panel">
            <a href="#/pedidos" class="${active === 'pedidos' ? 'is-active' : ''}">Pedidos</a>
            <a href="#/solicitudes" class="${active === 'solicitudes' ? 'is-active' : ''}">Solicitudes${claims ? `<em>${claims}</em>` : ''}</a>
          </nav>
          <div class="adm-top__right">
            <a class="adm-ico" href="index.html" target="_blank" rel="noopener" title="Ver tienda"><span class="sr-only">Ver tienda</span>${AI.ext}</a>
            <a class="adm-ico" href="#/pedidos" data-go="nuevos" title="${nuevos} pedido(s) por gestionar"><span class="sr-only">Pedidos por gestionar</span>${AI.bag}${nuevos ? `<em>${nuevos}</em>` : ''}</a>
            <div class="adm-notif">
              <button class="adm-ico" id="adm-bell" aria-expanded="false" aria-haspopup="true" title="Novedades"><span class="sr-only">Novedades${fresh ? ` (${fresh} nuevas)` : ''}</span>${AI.bell}${fresh ? `<em>${fresh}</em>` : claims ? '<i class="adm-dot"></i>' : ''}</button>
              <div class="adm-pop adm-notif__menu" id="adm-bell-menu" hidden>
                <p class="adm-pop__title">Novedades${fresh ? ` · ${fresh} nueva(s)` : ''}</p>
                ${notes.length ? notes.map((c) => `<a class="adm-note ${c.seen === false ? 'is-new' : ''}" href="#/pedido/${encodeURIComponent(c.o.order)}">
                  <strong>${esc(c.o.order)} · ${esc(customerName(c.o))}</strong>
                  <span>${esc(CLAIM_REASONS[c.reason] || c.reason)}${lastMsg(c) ? ': ' + esc(lastMsg(c).text.slice(0, 70)) + (lastMsg(c).text.length > 70 ? '…' : '') : ''}</span>
                  <small>${fmtTime(c.date)}</small></a>`).join('') : '<p class="adm-note adm-note--empty">Sin solicitudes abiertas.</p>'}
                <a class="adm-pop__all" href="#/solicitudes">Ver todas las solicitudes</a>
              </div>
            </div>
            <span class="adm-sep" aria-hidden="true"></span>
            <div class="adm-user">
              <button class="adm-user__btn" id="adm-user" aria-expanded="false" aria-haspopup="true"><span class="sr-only">Cuenta</span>${AI.user}${I.chevDown}</button>
              <div class="adm-pop adm-user__menu" id="adm-user-menu" hidden>
                <strong>${esc(admin.name || 'Equipo V-alk')}</strong><small>${esc(admin.email || '')}</small>
                <a href="index.html" target="_blank" rel="noopener">Ver tienda</a>
                <button id="adm-logout">Cerrar sesión</button>
              </div>
            </div>
          </div>
        </div>
      </header>
      <main class="adm-main">${inner}</main>`;
    $('#adm-logout').addEventListener('click', () => { Auth.adminLogout(); location.href = 'index.html'; });
    [['#adm-user', '#adm-user-menu'], ['#adm-bell', '#adm-bell-menu']].forEach(([b, m]) => $(b).addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $(m), show = menu.hidden;
      closePops(); menu.hidden = !show; $(b).setAttribute('aria-expanded', String(show));
    }));
    $('[data-go="nuevos"]').addEventListener('click', () => { state.filter = 'recibido'; state.q = ''; if (location.hash.startsWith('#/pedidos')) list(); });
  }
  function closePops() { $$('.adm-pop').forEach((m) => { m.hidden = true; }); $$('#adm-user, #adm-bell').forEach((b) => b.setAttribute('aria-expanded', 'false')); }
  document.addEventListener('click', (e) => { if (!e.target.closest('.adm-pop')) closePops(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePops(); });

  /* ---------- Facturación por rango de fechas ---------- */
  // Fecha en que se factura: cuando el pago quedó confirmado
  const billedAt = (o) => new Date((o.history || []).find((h) => h.status === 'confirmado')?.date || o.date);
  const dayOf = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const shortDay = (d) => d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
  const PRESETS = {
    hoy: ['Hoy', () => [today(), today()]],
    '7d': ['7 días', () => [isoDay(new Date(Date.now() - 6 * 864e5)), today()]],
    mes: ['Este mes', () => [monthStart(), today()]],
    pasado: ['Mes pasado', () => { const n = new Date(); return [isoDay(new Date(n.getFullYear(), n.getMonth() - 1, 1)), isoDay(new Date(n.getFullYear(), n.getMonth(), 0))]; }],
    anio: ['Este año', () => [isoDay(new Date(new Date().getFullYear(), 0, 1)), today()]],
  };

  function billing(all) {
    const from = dayOf(state.from), to = new Date(dayOf(state.to).getTime() + 864e5); // "hasta" incluye todo ese día
    const paid = all.filter((o) => o.payment && status(o) !== 'cancelado' && billedAt(o) >= from && billedAt(o) < to);
    const total = paid.reduce((n, o) => n + o.total, 0);
    // Barras: hasta 14 grupos de días dentro del rango
    const days = Math.max(1, Math.round((to - from) / 864e5));
    const count = Math.min(days, 14), span = Math.ceil(days / count);
    const buckets = Array.from({ length: Math.ceil(days / span) }, (_, i) => {
      const start = new Date(from.getTime() + i * span * 864e5);
      const end = new Date(Math.min(start.getTime() + span * 864e5, to.getTime()));
      return { start, end, total: paid.filter((o) => billedAt(o) >= start && billedAt(o) < end).reduce((n, o) => n + o.total, 0) };
    });
    const max = Math.max(...buckets.map((b) => b.total), 1);
    const bars = buckets.map((b) => {
      const lbl = span === 1 ? shortDay(b.start) : `${shortDay(b.start)} – ${shortDay(new Date(b.end - 864e5))}`;
      return `<span style="--h:${Math.max(10, Math.round(b.total / max * 100))}%" class="${b.total ? 'has-value' : ''}" title="${lbl}: ${money(b.total)}"></span>`;
    }).join('');
    const range = state.from === state.to ? shortDay(from) : `${shortDay(from)} – ${shortDay(dayOf(state.to))}${from.getFullYear() !== dayOf(state.to).getFullYear() || from.getFullYear() !== new Date().getFullYear() ? ' ' + dayOf(state.to).getFullYear() : ''}`;
    return { paid, total, bars, range };
  }

  /* ---------- Lista de pedidos ---------- */
  function list() {
    const all = Orders.all().slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const count = (st) => all.filter((o) => status(o) === st).length;
    const bill = billing(all);
    // Mismos nombres que las pestañas y las etiquetas de estado
    const kpis = ORDER_STEPS.map((x) => [x.id, STATUS_LABEL[x.id]]);
    const q = norm(state.q);
    const rows = all.filter((o) => (state.filter === 'todos' || status(o) === state.filter)
      && (!q || norm([o.order, customerName(o), o.email, o.ship?.phone, Loc.label(o.ship || {})].join(' ')).includes(q)));

    shell('pedidos', `
      <div class="adm-head"><div><span class="adm-rule" aria-hidden="true"></span><h1>Pedidos</h1>
        <p class="adm-lead">Confirma cada etapa y el cliente verá el avance en su seguimiento.</p></div></div>
      <div class="adm-overview">
        <section class="adm-hero" aria-label="Facturación">
          <span class="adm-hero__icon">${AI.cart}</span>
          <div class="adm-hero__txt"><span class="adm-hero__lbl">Facturado · ${bill.range}</span><strong>${money(bill.total)}</strong>
            <span>${bill.paid.length} pedido(s) pagado(s)${bill.paid.length ? ` · ticket promedio ${money(Math.round(bill.total / bill.paid.length))}` : ''}</span></div>
          <div class="adm-bars" role="img" aria-label="Facturación por día del rango seleccionado">${bill.bars}</div>
          <div class="adm-range">
            <div class="adm-presets">${Object.entries(PRESETS).map(([k, [l]]) => `<button type="button" data-preset="${k}" class="${state.preset === k ? 'is-active' : ''}">${l}</button>`).join('')}</div>
            <div class="adm-dates">
              <label><span>Desde</span><input type="date" id="adm-from" value="${state.from}" max="${state.to}"></label>
              <label><span>Hasta</span><input type="date" id="adm-to" value="${state.to}" min="${state.from}" max="${today()}"></label>
            </div>
          </div>
          <img class="adm-hero__img" src="assets/img/sofa-2.jpg" alt="">
        </section>
        ${kpis.map(([id, l]) => `
        <button class="adm-kpi ${state.filter === id ? 'is-active' : ''}" data-filter="${id}" aria-pressed="${state.filter === id}">
          <span class="adm-kpi__icon">${STATUS_ICON[id]}</span><strong>${count(id)}</strong><span>${l}</span></button>`).join('')}
      </div>
      <div class="adm-tools">
        <div class="adm-tabs" role="tablist">${['todos', ...STATUS_ORDER].map((id) => `
          <button role="tab" aria-selected="${state.filter === id}" class="${state.filter === id ? 'is-active' : ''}" data-filter="${id}">${id === 'todos' ? 'Todos' : STATUS_LABEL[id]} <span>${id === 'todos' ? all.length : count(id)}</span></button>`).join('')}
        </div>
        <label class="adm-search">${I.search}<span class="sr-only">Buscar pedidos</span>
          <input id="adm-q" type="search" placeholder="Buscar por pedido, cliente, correo o ciudad" value="${esc(state.q)}"></label>
      </div>
      ${rows.length ? `<div class="adm-table" role="table">
        <div class="adm-tr adm-th" role="row"><span></span><span>Pedido</span><span>Cliente</span><span>Ciudad</span><span>Total</span><span>Estado</span><span>Pago · envío</span><span></span></div>
        ${rows.map((o) => { const ls = Orders.lines(o), st = status(o); return `<a class="adm-tr ${o.adminSeen && !newClaims(o) ? '' : 'is-new'}" role="row" href="#/pedido/${encodeURIComponent(o.order)}">
          <span class="adm-thumb">${ls[0]?.img ? `<img src="${VIMG(ls[0].img, ls[0].opts)}" alt="" loading="lazy">` : ''}${ls.length > 1 ? `<em>+${ls.length - 1}</em>` : ''}</span>
          <span><strong>${esc(o.order)}</strong><small>${fmtTime(o.date)}</small></span>
          <span>${esc(customerName(o))}<small>${esc(o.email || '')}</small></span>
          <span>${esc(Loc.label(o.ship || {})) || '—'}</span>
          <span><strong>${money(o.total)}</strong><small>${ls.reduce((n, l) => n + l.qty, 0)} pieza(s)</small></span>
          <span>${badge(st)}${newClaims(o) ? `<small class="adm-alert adm-novedad">● Novedad del cliente</small>` : openClaims(o) ? `<small class="adm-alert">${openClaims(o)} solicitud(es)</small>` : ''}</span>
          <span>${o.shipping && st !== 'cancelado' ? `<span class="adm-chip">${AI.truck}${esc(o.shipping.guide)}</span>`
            : `<span class="adm-chip ${o.payment ? 'is-ok' : ''}">${AI.card}${o.payment ? 'Pagado' : 'Pendiente'}</span>`}</span>
          <span class="adm-more">${AI.more}</span>
        </a>`; }).join('')}
      </div>` : `<div class="empty-state adm-empty"><h3>${all.length ? 'Sin resultados' : 'Aún no hay pedidos'}</h3><p>${all.length ? 'Prueba con otro filtro o búsqueda.' : 'Los pedidos que hagan los clientes en la tienda aparecerán aquí al instante.'}</p></div>`}`);

    $$('[data-filter]').forEach((b) => b.addEventListener('click', () => { state.filter = state.filter === b.dataset.filter && b.classList.contains('adm-kpi') ? 'todos' : b.dataset.filter; list(); }));
    $$('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      [state.from, state.to] = PRESETS[b.dataset.preset][1](); state.preset = b.dataset.preset; list();
    }));
    ['from', 'to'].forEach((k) => $('#adm-' + k).addEventListener('change', (e) => {
      if (!e.target.value) return;
      state[k] = e.target.value; state.preset = '';
      if (state.from > state.to) [state.from, state.to] = [state.to, state.from];
      list(); $('#adm-' + k).focus();
    }));
    const qi = $('#adm-q');
    qi.addEventListener('input', () => { state.q = qi.value; const pos = qi.selectionStart; list(); const n = $('#adm-q'); n.focus(); n.setSelectionRange(pos, pos); });
  }

  /* ---------- Detalle de pedido ---------- */
  function detail(id) {
    const o = Orders.all().find((x) => x.order === id);
    if (!o) { shell('pedidos', `<div class="empty-state"><h3>Pedido no encontrado</h3><p>Es posible que se haya eliminado.</p><a class="btn" href="#/pedidos"><span class="lbl">Volver a pedidos</span></a></div>`); return; }
    const hadNew = newClaims(o) > 0;
    if (!o.adminSeen || hadNew) Orders.save(id, (x) => ({ ...x, adminSeen: true, claims: (x.claims || []).map((c) => (c.seen === false ? { ...c, seen: true } : c)) }));
    const st = status(o), next = nextStep(o), lines = Orders.lines(o), sh = o.ship || {};
    const hist = (sid) => (o.history || []).find((h) => h.status === sid);
    const k = ORDER_STEPS.findIndex((s) => s.id === st);
    const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);

    // Campos según la etapa siguiente
    const etaDefault = isoDay(new Date(Date.now() + 40 * 864e5));
    const stepFields = !next ? '' : {
      confirmado: o.payment ? `<p class="adm-hint">El cliente ya pagó en línea (${esc(o.payment.method)}).</p>` : `
        <div class="field"><label for="a-method">Medio de pago</label><select id="a-method">${PAY_METHODS.map((m) => `<option>${m}</option>`).join('')}</select></div>
        <div class="field"><label for="a-ref">Referencia / comprobante</label><input id="a-ref" required placeholder="Nº de transacción"></div>`,
      fabricacion: `<div class="field full"><label for="a-eta">Fecha estimada de entrega</label><input id="a-eta" type="date" required min="${isoDay(new Date())}" value="${o.eta ? o.eta.slice(0, 10) : etaDefault}"></div>`,
      despacho: `
        <div class="field"><label for="a-carrier">Transportadora</label><select id="a-carrier">${CARRIERS.map((c) => `<option>${c}</option>`).join('')}</select></div>
        <div class="field"><label for="a-guide">Número de guía</label><input id="a-guide" required placeholder="Ej. TMA123456789"></div>`,
      entregado: `<div class="field full"><label for="a-received">Recibido por</label><input id="a-received" required value="${esc(sh.name || '')}"></div>`,
    }[next.id];

    shell('pedidos', `
      <a class="adm-back opt" href="#/pedidos">${I.chevL} Todos los pedidos</a>
      <div class="adm-head">
        <div><span class="adm-rule" aria-hidden="true"></span><h1>${esc(o.order)} ${badge(st)}</h1><p class="adm-lead">Recibido el ${fmtTime(o.date)} · ${esc(customerName(o))}</p></div>
        <div class="adm-sales"><span>Total</span><strong>${money(o.total)}</strong><small>${o.payment ? 'Pagado' : 'Pago pendiente'}</small></div>
      </div>

      <div class="adm-grid">
        <div class="adm-col">
          ${next ? `<section class="adm-card adm-action">
            <p class="eyebrow">Siguiente etapa</p>
            <h2>${NEXT_ACTION[next.id]}</h2>
            <p class="adm-hint">El pedido pasará a <strong>${next.label}</strong> y el cliente lo verá en su seguimiento.</p>
            <form class="form" id="adm-step" novalidate>
              ${stepFields}
              <div class="field full"><label for="a-note">Mensaje para el cliente <span class="opt-label">(opcional)</span></label>
                <textarea id="a-note" placeholder="Ej. Tu sofá ya está en el taller; te enviaremos fotos del avance."></textarea></div>
              <p class="form-error" id="a-error" role="alert"></p>
              <button class="btn btn--brown"><span class="lbl">${NEXT_ACTION[next.id]}</span>${I.arrow}</button>
            </form>
          </section>` : `<section class="adm-card adm-done"><p class="eyebrow">${st === 'cancelado' ? 'Pedido cancelado' : 'Pedido completado'}</p>
            <p>${st === 'cancelado' ? `Cancelado el ${fmtDate(hist('cancelado')?.date || o.updated || o.date, true)}${hist('cancelado')?.by === 'admin' ? ' por el equipo' : ' por el cliente'}.` : `Entregado el ${fmtDate(hist('entregado').date, true)}${o.receivedBy ? ` · recibió ${esc(o.receivedBy)}` : ''}.`}</p></section>`}

          <section class="adm-card">
            <p class="eyebrow">Seguimiento</p>
            <ol class="order-steps adm-steps">${ORDER_STEPS.map((s, i) => { const h = hist(s.id) || (s.id === 'recibido' ? { date: o.date } : null); return `
              <li class="${st !== 'cancelado' && i < k ? 'is-done' : st !== 'cancelado' && i === k ? 'is-current' : h ? 'is-done' : ''}">
                <span class="dot">${h && (i < k || st === 'cancelado') ? '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m2.5 6.2 2.3 2.3 4.7-5"/></svg>' : ''}</span>
                <div><strong>${s.label}</strong>${h ? `<span>${fmtTime(h.date)}${h.by ? ` · ${h.by === 'admin' ? 'Equipo V-alk' : 'Cliente'}` : ''}</span>` : ''}
                  ${h?.note ? `<p class="step-msg">${esc(h.note)}</p>` : ''}</div>
              </li>`; }).join('')}
              ${st === 'cancelado' ? `<li class="is-cancel"><span class="dot">×</span><div><strong>Cancelado</strong><span>${fmtTime(hist('cancelado').date)} · ${hist('cancelado').by === 'admin' ? 'Equipo V-alk' : 'Cliente'}</span>${hist('cancelado').note ? `<p class="step-msg">${esc(hist('cancelado').note)}</p>` : ''}</div></li>` : ''}
            </ol>
          </section>

          <section class="adm-card">
            <p class="eyebrow">Productos</p>
            ${lines.map((l) => `<div class="mini-item">
              <img src="${VIMG(l.img, l.opts)}" alt="">
              <div><h3>${esc(l.name)}</h3><p>${esc(variantText(l.opts))}</p><p class="price">${l.qty} × ${money(l.price)}</p></div>
              <strong class="order-line-total">${money(l.price * l.qty)}</strong></div>`).join('')}
            <div class="order-totals"><div class="sum-row order-total"><span>Total</span><strong>${money(subtotal)}</strong></div></div>
          </section>

          ${(o.claims || []).length ? `<section class="adm-card ${hadNew ? 'adm-card--new' : ''}" id="claims">
            <p class="eyebrow">Solicitudes de ayuda</p>
            ${o.claims.map((c) => `<div class="order-claim">
              <div class="order-claim__head"><strong>${esc(CLAIM_REASONS[c.reason] || c.reason)}</strong>${c.status === 'abierta' ? '<span class="adm-badge is-recibido"><i></i>En conversación</span>' : `<span class="adm-badge is-entregado"><i>${AI.tick}</i>Finalizada</span>`}</div>
              <span>${esc(c.id)} · ${fmtTime(c.date)}${c.products?.length ? ' · ' + c.products.map(esc).join(', ') : ''}</span>
              ${claimThread(c, 'admin')}
              ${c.status === 'abierta' ? `
              <form class="adm-reply" data-claim="${esc(c.id)}"><textarea placeholder="Escribe al cliente: solución, visita técnica, cambio…"></textarea>
                <div class="adm-reply__actions">
                  <button class="btn btn--solid"><span class="lbl">Enviar mensaje</span></button>
                  <button type="button" class="btn adm-finish" data-finish="${esc(c.id)}"><span class="lbl">Finalizar solicitud</span></button>
                </div></form>` : ''}
            </div>`).join('')}
          </section>` : ''}
        </div>

        <aside class="adm-col adm-side">
          <section class="adm-card">
            <p class="eyebrow">Cliente</p>
            <dl class="order-ship">
              <dt>Nombre</dt><dd>${esc(customerName(o))}</dd>
              ${sh.doc ? `<dt>Cédula / NIT</dt><dd>${esc(sh.doc)}</dd>` : ''}
              <dt>Correo</dt><dd><a class="opt" href="mailto:${esc(o.email || '')}">${esc(o.email || '—')}</a></dd>
              ${sh.phone ? `<dt>Teléfono</dt><dd><a class="opt" href="tel:${esc(sh.phone)}">${esc(sh.phone)}</a></dd>` : ''}
              <dt>Cuenta</dt><dd>${Auth.users().some((u) => u.email === o.email) ? 'Registrado' : 'Invitado'}</dd>
            </dl>
          </section>
          <section class="adm-card">
            <p class="eyebrow">Entrega</p>
            <dl class="order-ship">
              <dt>Dirección</dt><dd>${esc(sh.addr || '—')}</dd>
              ${sh.addr2 ? `<dt>Complemento</dt><dd>${esc(sh.addr2)}</dd>` : ''}
              <dt>Ciudad</dt><dd>${esc(Loc.label(sh)) || '—'}</dd>
              ${o.eta ? `<dt>Entrega estimada</dt><dd>${fmtDate(o.eta, true)}</dd>` : ''}
              ${o.shipping ? `<dt>Transportadora</dt><dd>${esc(o.shipping.carrier)}</dd><dt>Guía</dt><dd>${esc(o.shipping.guide)}</dd>` : ''}
            </dl>
          </section>
          <section class="adm-card">
            <p class="eyebrow">Pago</p>
            ${o.payment ? `<dl class="order-ship"><dt>Medio</dt><dd>${esc(o.payment.method)}</dd><dt>Referencia</dt><dd>${esc(o.payment.ref)}</dd></dl>` : '<p class="adm-hint">Sin pago registrado.</p>'}
            ${(o.payAttempts || []).length ? `<p class="adm-sub">Intentos en línea</p><ul class="adm-attempts">${o.payAttempts.map((a) => `<li><span>${fmtTime(a.date)} · ${a.method === 'card' ? 'Tarjeta' : 'PSE'}</span>${a.ok ? '<b class="is-ok">Aprobado</b>' : '<b>Rechazado</b>'}</li>`).join('')}</ul>` : ''}
          </section>
          ${st !== 'cancelado' && st !== 'entregado' ? `<section class="adm-card">
            <p class="eyebrow">Cancelar pedido</p>
            <form id="adm-cancel" class="adm-reply"><textarea required placeholder="Motivo (lo verá el cliente)"></textarea>
              <button class="btn adm-danger"><span class="lbl">Cancelar pedido</span></button></form>
          </section>` : ''}
          <section class="adm-card adm-testing">
            <p class="eyebrow">Herramientas de prueba</p>
            <div class="adm-test-actions"><button class="opt" id="adm-reset">Reiniciar a "Pedido recibido"</button><button class="opt adm-del" id="adm-delete">Eliminar pedido</button></div>
          </section>
        </aside>
      </div>`);

    // Avanzar etapa
    $('#adm-step')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = (m) => { $('#a-error').textContent = m; };
      const note = $('#a-note').value.trim();
      const extra = {};
      if (next.id === 'confirmado' && !o.payment) {
        if (!$('#a-ref').value.trim()) return err('Escribe la referencia del pago.');
        extra.payment = { method: $('#a-method').value, ref: $('#a-ref').value.trim() };
      }
      if (next.id === 'fabricacion') {
        if (!$('#a-eta').value) return err('Indica la fecha estimada de entrega.');
        extra.eta = $('#a-eta').value + 'T12:00:00';
      }
      if (next.id === 'despacho') {
        if (!$('#a-guide').value.trim()) return err('Escribe el número de guía.');
        extra.shipping = { carrier: $('#a-carrier').value, guide: $('#a-guide').value.trim() };
      }
      if (next.id === 'entregado') {
        if (!$('#a-received').value.trim()) return err('Indica quién recibió el pedido.');
        extra.receivedBy = $('#a-received').value.trim();
      }
      Orders.setStatus(id, next.id, extra, note, 'admin');
      toast(`${id}: ${next.label}`);
      detail(id);
    });
    // Conversación de solicitudes: responder (sigue abierta) o finalizar
    $$('.adm-reply[data-claim]').forEach((f) => {
      const ta = $('textarea', f);
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const txt = ta.value.trim(); if (!txt) return ta.focus();
        Orders.claimMessage(id, f.dataset.claim, 'admin', txt); toast('Mensaje enviado al cliente'); detail(id);
        $(`.adm-reply[data-claim="${f.dataset.claim}"] textarea`)?.focus();
      });
      $('[data-finish]', f).addEventListener('click', () => {
        const txt = ta.value.trim();
        if (!confirm(txt ? '¿Enviar este mensaje y finalizar la solicitud? El cliente ya no podrá responder.' : '¿Finalizar la solicitud? El cliente ya no podrá responder.')) return;
        Orders.resolveClaim(id, f.dataset.claim, txt); toast('Solicitud finalizada'); detail(id);
      });
    });
    $('#adm-cancel')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = $('textarea', e.target).value.trim(); if (!txt) return $('textarea', e.target).focus();
      if (!confirm(`¿Cancelar el pedido ${id}? El cliente verá el motivo.`)) return;
      Orders.cancel(id, txt, 'admin'); toast(`${id} cancelado`); detail(id);
    });
    $('#adm-reset').addEventListener('click', () => { if (confirm('¿Reiniciar el pedido a "Pedido recibido"? Se borran pago, envío y solicitudes.')) { Orders.reset(id); detail(id); } });
    $('#adm-delete').addEventListener('click', () => { if (confirm(`¿Eliminar definitivamente ${id}?`)) { Orders.remove(id); location.hash = '#/pedidos'; } });
  }

  /* ---------- Solicitudes ---------- */
  function claims() {
    const all = Orders.all().flatMap((o) => (o.claims || []).map((c) => ({ ...c, o })))
      .sort((a, b) => (b.status === 'abierta') - (a.status === 'abierta') || new Date(b.date) - new Date(a.date));
    shell('solicitudes', `
      <div class="adm-head"><div><span class="adm-rule" aria-hidden="true"></span><h1>Solicitudes de ayuda</h1>
        <p class="adm-lead">Reportes de clientes sobre pedidos entregados.</p></div></div>
      ${all.length ? `<div class="adm-table" role="table">
        <div class="adm-tr adm-th adm-tr--claims" role="row"><span>Solicitud</span><span>Pedido · Cliente</span><span>Motivo</span><span>Estado</span></div>
        ${all.map((c) => `<a class="adm-tr adm-tr--claims ${c.seen === false ? 'is-new' : ''}" role="row" href="#/pedido/${encodeURIComponent(c.o.order)}">
          <span><strong>${esc(c.id)}</strong><small>${fmtTime(c.date)}</small></span>
          <span>${esc(c.o.order)}<small>${esc(customerName(c.o))}</small></span>
          <span>${esc(CLAIM_REASONS[c.reason] || c.reason)}${lastMsg(c) ? `<small>${lastMsg(c).from === 'admin' ? 'Tú: ' : ''}${esc(lastMsg(c).text.slice(0, 80))}${lastMsg(c).text.length > 80 ? '…' : ''}</small>` : ''}</span>
          <span>${c.status !== 'abierta' ? `<span class="adm-badge is-entregado"><i>${AI.tick}</i>Finalizada</span>`
            : lastMsg(c)?.from === 'admin' ? '<span class="adm-badge is-despacho"><i></i>Esperando al cliente</span>' : '<span class="adm-badge is-recibido"><i></i>Por responder</span>'}</span>
        </a>`).join('')}</div>`
        : '<div class="empty-state adm-empty"><h3>Sin solicitudes</h3><p>Cuando un cliente reporte un problema con un pedido entregado, aparecerá aquí.</p></div>'}`);
  }

  /* ---------- Router ---------- */
  function route() {
    if (!session()) return login();
    const h = location.hash.replace(/^#\/?/, '');
    const [view, id] = h.split('/');
    if (view === 'pedido' && id) detail(decodeURIComponent(id));
    else if (view === 'solicitudes') claims();
    else list();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // Pedidos nuevos o pagos hechos desde la tienda (otra pestaña) aparecen al instante
  window.addEventListener('storage', (e) => {
    if (e.key !== 'valk:orders' || !session()) return;
    const before = JSON.parse(e.oldValue || '[]'), after = JSON.parse(e.newValue || '[]');
    if (after.length > before.length) toast(`Nuevo pedido ${after[after.length - 1].order}`);
    const prev = new Map(before.flatMap((o) => (o.claims || []).map((c) => [c.id, claimMsgs(c).length])));
    after.forEach((o) => (o.claims || []).forEach((c) => {
      if (c.seen !== false) return;
      if (!prev.has(c.id)) toast(`Novedad en ${o.order}: ${CLAIM_REASONS[c.reason] || 'mensaje del cliente'}`);
      else if (claimMsgs(c).length > prev.get(c.id)) toast(`Nuevo mensaje del cliente en ${o.order}`);
    }));
    // No re-dibujar si el equipo está escribiendo en un formulario
    if (document.activeElement?.matches('input, textarea, select')) return;
    route();
  });

  route();
})();
