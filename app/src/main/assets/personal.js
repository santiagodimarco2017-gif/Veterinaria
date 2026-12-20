// personal.js — fármacos y dosis agregados por el usuario en la calculadora.
// Se guardan en localStorage ('uv.custom') y se suman a DRUGS antes de que
// app.js arme la lista. Se incluyen en la copia de seguridad de Fichas.
//
// Formato: { v: 1,
//   drugs:   [{ id: 'u_…', name, g, conc?: { a, au, ml }, info?: { tipo }, p: [dosis] }],
//   presets: { <id de fármaco>: [dosis] } }       // dosis agregadas a fármacos de la app
// dosis: { id, l, sp: 'p'|'g'|'pg', d: [mín, máx], u, f, v, n, tomas? }
'use strict';

const Personal = (() => {
  const KEY = 'uv.custom';
  const vacio = () => ({ v: 1, drugs: [], presets: {} });

  function datos() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && Array.isArray(d.drugs) && d.presets && typeof d.presets === 'object') return d;
    } catch (e) { /* dato dañado o sin almacenamiento */ }
    return vacio();
  }

  function guardar(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  }

  const nuevoId = (pref) => pref + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Dosis lista para la calculadora (marca de usuario e infusión continua).
  function preparar(p) {
    const time = (p.u || '').split('/')[2];
    return { ...p, user: true, cri: time === 'min' || time === 'h' };
  }

  // Quita lo agregado antes y vuelve a sumar lo guardado.
  function aplicar(lista) {
    const d = datos();
    for (let i = lista.length - 1; i >= 0; i--) if (lista[i].user) lista.splice(i, 1);
    for (const drug of lista) drug.p = drug.p.filter((p) => !p.user);
    for (const u of d.drugs) lista.push({ ...u, user: true, p: (u.p || []).map(preparar) });
    for (const [id, ps] of Object.entries(d.presets)) {
      const drug = lista.find((x) => x.id === id);
      if (drug) drug.p.push(...ps.map(preparar));
    }
  }

  // ───────── altas, cambios y bajas ─────────
  function agregarFarmaco(f, dosis) {
    const d = datos();
    const id = nuevoId('u_');
    d.drugs.push({ ...f, id, p: [{ ...dosis, id: nuevoId('d_') }] });
    guardar(d);
    return id;
  }

  function editarFarmaco(id, cambios) {
    const d = datos();
    const f = d.drugs.find((x) => x.id === id);
    if (f) Object.assign(f, cambios);
    guardar(d);
  }

  function borrarFarmaco(id) {
    const d = datos();
    d.drugs = d.drugs.filter((x) => x.id !== id);
    guardar(d);
    try { localStorage.removeItem('uv.pres.' + id); } catch (e) { /* */ }
  }

  // Devuelve la lista de dosis donde vive esta dosis (fármaco propio o agregado).
  function listaDe(d, drugId) {
    const propio = d.drugs.find((x) => x.id === drugId);
    if (propio) return propio.p;
    d.presets[drugId] = d.presets[drugId] || [];
    return d.presets[drugId];
  }

  function agregarDosis(drugId, dosis) {
    const d = datos();
    const pid = nuevoId('d_');
    listaDe(d, drugId).push({ ...dosis, id: pid });
    guardar(d);
    return pid;
  }

  function editarDosis(drugId, pid, cambios) {
    const d = datos();
    const p = listaDe(d, drugId).find((x) => x.id === pid);
    if (p) Object.assign(p, cambios);
    guardar(d);
  }

  function borrarDosis(drugId, pid) {
    const d = datos();
    const propio = d.drugs.find((x) => x.id === drugId);
    if (propio) propio.p = propio.p.filter((x) => x.id !== pid);
    else if (d.presets[drugId]) {
      d.presets[drugId] = d.presets[drugId].filter((x) => x.id !== pid);
      if (!d.presets[drugId].length) delete d.presets[drugId];
    }
    guardar(d);
  }

  const esPropio = (drugId) => datos().drugs.some((x) => x.id === drugId);

  return { datos, aplicar, agregarFarmaco, editarFarmaco, borrarFarmaco, agregarDosis, editarDosis, borrarDosis, esPropio };
})();

Personal.aplicar(DRUGS);
