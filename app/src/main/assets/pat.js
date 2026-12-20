// pat.js — pantalla "Patologías": tratamiento antibiótico sugerido por
// patología (datos en patologias.js). Cada antibiótico abre la calculadora de
// Dosis con la dosis y la frecuencia de la tabla ya cargadas.
'use strict';

(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
  };

  const state = { sp: store.get('uv.sp', 'p'), sis: 'all', q: '', sec: null };
  const EF = { MB: 'Muy buena', B: 'Buena', M: 'Moderada' };

  // Texto de búsqueda de cada patología: título, palabras clave y fármacos.
  const indice = Object.fromEntries(PATOLOGIAS.map((s) => {
    const farms = new Set();
    for (const r of Pat.filas(s)) (r.combo ? r.comps : [r]).forEach((c) => farms.add(c.nombre));
    return [s.id, norm([s.t, s.kw, ...farms].join(' '))];
  }));

  function secciones() {
    const q = norm(state.q.trim());
    return PATOLOGIAS.filter((s) => s.sp === state.sp)
      .filter((s) => state.sis === 'all' || s.sis === state.sis)
      .filter((s) => !q || q.split(/\s+/).every((w) => indice[s.id].includes(w)));
  }

  function renderChips() {
    const presentes = new Set(PATOLOGIAS.filter((s) => s.sp === state.sp).map((s) => s.sis));
    if (state.sis !== 'all' && !presentes.has(state.sis)) state.sis = 'all';
    const chips = [{ id: 'all', name: 'Todas' }, ...PAT_SISTEMAS.filter((s) => presentes.has(s.id))];
    $('#chips').innerHTML = chips.map((c) =>
      `<button class="chip ${state.sis === c.id ? 'on' : ''}" data-s="${c.id}">${esc(c.name.replace(/^Aparato /, '').replace(/^(\w)/, (m) => m.toUpperCase()))}</button>`).join('');
  }

  function renderList() {
    const lista = secciones();
    let html = '';
    for (const sis of PAT_SISTEMAS) {
      const items = lista.filter((s) => s.sis === sis.id);
      if (!items.length) continue;
      html += `<h3 class="group">${esc(sis.name)}</h3>` + items.map((s) => {
        const n = new Set(Pat.filas(s).flatMap((r) => (r.combo ? r.comps : [r]).map((c) => c.farm))).size;
        return `<button class="drug" data-id="${s.id}"><span class="dn">${esc(s.t)}</span><span class="ds">${n} fármacos${s.g.combo ? ' · con combinaciones' : ''}</span></button>`;
      }).join('');
    }
    $('#pat-list').innerHTML = html || '<p class="empty">Sin resultados para esta especie.</p>';
  }

  function efBadge(ef) {
    return ef ? `<span class="ef ef-${ef}" title="Eficacia ${EF[ef]}">${ef}</span>` : '<span class="ef ef-sd" title="Sin dato de eficacia">s/d</span>';
  }

  const calcHref = (sec, c) => `index.html?pat=${encodeURIComponent(sec.id)}&k=${encodeURIComponent(c.key)}`;

  function filaHtml(sec, r, enCombo) {
    const meta = [r.nivel ? `<span class="tag">${r.nivel}</span>` : '', r.via ? esc(r.via) : '', r.dur ? '⏱ ' + esc(r.dur) : ''].filter(Boolean).join(' · ');
    return `<div class="pat-row${enCombo ? ' in-combo' : ''}">
      <div class="pat-head"><b>${esc(r.nombre)}</b>${enCombo ? '' : efBadge(r.ef)}</div>
      ${r.txt ? `<div class="pat-dose">${esc(r.txt)}</div>` : ''}
      ${meta ? `<div class="pat-meta">${meta}</div>` : ''}
      ${r.n ? `<div class="pat-note">${esc(r.n)}</div>` : ''}
      ${r.warns.map((w) => `<div class="alert warn">⚠ ${esc(w.replace(/^⚠\s*/, ''))}</div>`).join('')}
      ${r.calc ? `<a class="pat-calc" href="${calcHref(sec, r)}">🧮 Calcular ml / comprimidos ›</a>` : ''}
    </div>`;
  }

  function renderDetail() {
    const sec = state.sec;
    $('#p-title').textContent = sec.t;
    const filas = Pat.filas(sec);
    let html = `<div class="pat-sub">${sec.sp === 'g' ? '🐱 Gato' : '🐶 Perro'} · Doti, pág. ${sec.pag}</div>`;
    if (sec.nota) html += `<div class="alert info-note">${esc(sec.nota)}</div>`;
    for (const via of Object.keys(PAT_VIAS)) {
      const rs = filas.filter((r) => (r.combo ? r.via : r.via0) === via);
      if (!rs.length) continue;
      html += `<h3 class="group">${PAT_VIAS[via]}</h3>`;
      if (via === 'otros') html += '<div class="hint pat-hint">Figuran en el cuadro de la patología, sin eficacia indicada.</div>';
      html += rs.map((r) => {
        if (!r.combo) return `<div class="card pat-card">${filaHtml(sec, r)}</div>`;
        return `<div class="card pat-card combo">
          <div class="pat-head"><span class="combo-t">Combinación${r.viaTxt ? ' · ' + esc(r.viaTxt) : ''}</span>${efBadge(r.ef)}</div>
          ${r.comps.map((c, i) => (i ? '<div class="plus">+</div>' : '') + filaHtml(sec, c, true)).join('')}
        </div>`;
      }).join('');
    }
    html += `<p class="disclaimer">Eficacia in vitro esperada: MB muy buena (&gt; 93 %) · B buena (80-93 %) · M moderada (50-79 %). DA dosis alta · DB dosis baja.</p>`;
    $('#p-body').innerHTML = html;
  }

  function abrir(id, push = true) {
    const sec = PATOLOGIAS.find((s) => s.id === id);
    if (!sec) return;
    state.sec = sec;
    if (sec.sp !== state.sp) { state.sp = sec.sp; store.set('uv.sp', state.sp); syncSpecies(); }
    $('#list-view').hidden = true;
    $('#detail-view').hidden = false;
    if (push) history.pushState({ pat: id }, '', '#' + id);
    window.scrollTo(0, 0);
    renderDetail();
  }

  function cerrar() {
    state.sec = null;
    $('#detail-view').hidden = true;
    $('#list-view').hidden = false;
    renderChips();
    renderList();
  }

  function syncSpecies() {
    document.querySelectorAll('#species button').forEach((b) => b.classList.toggle('on', b.dataset.sp === state.sp));
  }

  function bind() {
    document.querySelectorAll('#species button').forEach((b) => b.addEventListener('click', () => {
      state.sp = b.dataset.sp;
      store.set('uv.sp', state.sp);
      syncSpecies();
      if (state.sec) history.back(); else { renderChips(); renderList(); }
    }));
    $('#search').addEventListener('input', (e) => { state.q = e.target.value; renderList(); });
    $('#chips').addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      state.sis = b.dataset.s; renderChips(); renderList();
    });
    $('#pat-list').addEventListener('click', (e) => {
      const b = e.target.closest('.drug'); if (b) abrir(b.dataset.id);
    });
    $('#back').addEventListener('click', () => history.back());
    window.addEventListener('popstate', () => {
      const id = location.hash.slice(1);
      if (id && PATOLOGIAS.some((s) => s.id === id)) abrir(id, false); else cerrar();
    });
  }

  // Llamado desde Android al presionar "atrás": devuelve true si lo manejó la app.
  window.appBack = function () {
    if (state.sec) { history.back(); return true; }
    return false;
  };

  $('#pat-general').insertAdjacentHTML('beforeend', '<ul>' + PAT_GENERAL.map((t) => `<li>${esc(t)}</li>`).join('') + '</ul>');
  syncSpecies();
  bind();
  // Al volver desde la calculadora, reabrir la patología que se estaba viendo.
  const inicial = location.hash.slice(1);
  if (inicial && PATOLOGIAS.some((s) => s.id === inicial)) {
    history.replaceState(null, '', location.pathname);
    history.pushState({ pat: inicial }, '', '#' + inicial);
    abrir(inicial, false);
  } else {
    renderChips();
    renderList();
  }
})();
