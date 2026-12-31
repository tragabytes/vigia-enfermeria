/* Panel de vigia (spec 005). Sin dependencias.
   Lee panel.json, procesos.json y, solo si hacen falta, cerrados.json.
   Cada proceso trae lo que se dice de él hasta cada día (`dice`, vigia/porque.py);
   aquí se elige con el día de hoy en Madrid y se cuentan los días: así un panel
   abierto el domingo no enseña los del viernes. */
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ANCHO = matchMedia('(min-width: 900px)');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const GLIFOS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789';
const ESTELA = ['#dcffd2', '#bdffac', '#98ff80', '#6dff4d', '#4dff2b'];
const KANA = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎ0123456789'; // de media anchura: caben en el hueco de una letra

/* ---------- piezas ---------- */
function h(tag, at, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat().filter((x) => x != null && x !== false));
  return e;
}
const enlace = (u) => (/^https?:\/\//i.test(u || '') ? u : null);
const llano = (t) => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const num = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/* ---------- fechas ---------- */
const enMadrid = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
let HOY = enMadrid(new Date());
const utc = (f) => { const [a, m, d] = f.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d)); };
const faltan = (f) => Math.round((utc(f) - utc(HOY)) / 864e5);
const conAno = (f, sep) => (f.slice(0, 4) === HOY.slice(0, 4) ? '' : sep + f.slice(0, 4));
const larga = (f) => { const d = utc(f); return `${SEMANA[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}${Math.abs(faltan(f)) > 300 ? ' de ' + f.slice(0, 4) : ''}`; };
const corta = (f) => { const d = utc(f); return `${d.getUTCDate()} ${MESES[d.getUTCMonth()].slice(0, 3)}${conAno(f, ' ')}`; };
const hace = (f) => { const n = -faltan(f); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : n < 45 ? `hace ${n} días` : `el ${corta(f)}`; };

/* ---------- lo que se recuerda en este teléfono ---------- */
let LLAVE = 'vigia';
const guarda = (k, v) => { try { localStorage.setItem(`${LLAVE}.${k}`, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
const recuerda = (k, d) => { try { return JSON.parse(localStorage.getItem(`${LLAVE}.${k}`)) ?? d; } catch (e) { return d; } };
const yaEntro = () => { try { return sessionStorage.getItem(LLAVE); } catch (e) { return null; } };

/* ---------- datos ---------- */
let CFG = {}, VIVOS = [], CERRADOS = null, fijos = [], mios = [], desde = null;

const tramo = (p) => p.dice.find((t) => !t.h || t.h >= HOY) || p.dice[p.dice.length - 1];
const grupo = (p) => (p.estado === 'sinfecha' ? 'abierta' : p.estado);
function prepara(p) {
  const t = tramo(p);
  p.estado = t.e; p.color = { si: 'si', nolose: 'duda' }[t.k] || 'otro';
  p.frase = t.d; p.manda = t.m; p.fecha = t.f || null;
  p.dias = p.fecha ? faltan(p.fecha) : null;
  p.nuevo = !!desde && p.visto > desde;
  p.encaja = mios.length > 0 && (p.encaje || []).some((k) => mios.includes(k));
  p.txt = llano([p.titulo, p.quien, p.corto, p.lugar, p.tipo, p.resumen].join(' '));
  return p;
}
const porFecha = (a, b) => (a.dias ?? 999) - (b.dias ?? 999) || (a.movido < b.movido ? 1 : -1);
const porOrden = (a, b) => (b.encaja - a.encaja) || porFecha(a, b);
const GRUPO = (g) => VIVOS.filter((p) => grupo(p) === g).sort(porOrden);
const busca = (id) => [...VIVOS, ...(CERRADOS || [])].find((p) => p.id === id || (p.ids || []).includes(id));
async function trae(n, sello) {
  const r = await fetch(`data/${n}.json${sello || ''}`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${n}: ${r.status}`);
  return r.json();
}
let pidiendo = null;
const cargaCerrados = () => (pidiendo = pidiendo || trae('cerrados').then((l) => { CERRADOS = l.map(prepara); }).catch(() => { pidiendo = null; }));

/* ---------- qué se dice de cada proceso ---------- */
// Lo nuevo: si acaba de aparecer, eso; si ya estaba, qué ha cambiado.
const novedad = (p) => ((p.pasos || []).length > 1 ? `Cambio: ${p.pasos[0].t}` : `Nueva, publicada ${hace(p.movido)}.`);
function cifra(p) {
  if (p.estado === 'sinfecha') return p.sin_cierre ? ['∞', 'sin cierre'] : ['—', 'sin fecha'];
  if (p.estado === 'nolose') return ['?', 'no lo sé'];
  if (p.dias === 0) return ['Hoy', p.estado === 'abierta' ? 'cierra' : 'acaba', 'fecha'];
  if (p.dias != null) return [p.dias, p.dias === 1 ? 'día' : 'días'];
  if (p.estado === 'venir' && p.plazas) return [p.plazas, p.plazas === 1 ? 'plaza' : 'plazas'];
  // Con un solo paso no ha cambiado nada: lo que cuenta es cuándo cerró.
  if (p.pide && (p.estado === 'cerrada' || (p.pasos || []).length < 2)) return [corta(p.pide), 'cerró', 'fecha'];
  return [corta(p.movido), 'último cambio', 'fecha'];
}
// La misma frase que en el aviso de Telegram.
const ahora = (p) => [h('b', null, p.frase[0]), ` ${p.frase[1]}`];
const sitio = (p) => {
  const q = p.quien || '', l = p.lugar || '';
  return !l || llano(q).includes(llano(l.split(',')[0])) ? q : [q, l].filter(Boolean).join(' · ');
};
const nodoCifra = (p) => { const [n, u, c] = cifra(p); return h('span', { class: `cifra ${p.color}` }, h('b', { class: c }, String(n)), u); };

/* ---------- texto tecleado ----------
   El bloque verde ocupa el hueco de la letra que viene y las recién escritas se
   apagan. El hueco de todo el texto está reservado: nada salta al escribirse. */
const escribiendo = new Map();
function escribe(e, texto, tope, fin) {
  const antes = escribiendo.get(e);
  if (antes) cancelAnimationFrame(antes.r);
  escribiendo.delete(e);
  const v = h('span', { 'aria-hidden': 'true', class: 'tec' });
  e.replaceChildren(h('span', { class: 'sr' }, texto), v);
  const acaba = () => { escribiendo.delete(e); v.textContent = texto; if (fin) v.classList.add('fin'); };
  if (QUIETO || !tope || !texto) return acaba();
  const T = [0];
  for (const l of texto) T.push(T[T.length - 1] + .7 + Math.random() * .6 + (/[.:?]/.test(l) ? 5 : l === ',' ? 2 : 0));
  const N = texto.length, ms = Math.min(34, tope / T[N]), t0 = performance.now(), yo = { acaba };
  const paso = (t) => {
    let n = 0; const u = (t - t0) / ms;
    while (n < N && T[n + 1] <= u) n++;
    const cola = Math.max(0, Math.floor((u - T[N]) / 1.5)), a = Math.max(0, n - Math.max(0, 5 - cola));
    if (n >= N && cola >= 5) return acaba();
    v.replaceChildren(texto.slice(0, a), ...[...texto.slice(a, n)].map((l, i, L) => { const s = h('span', null, l); s.style.color = ESTELA[Math.min(4, i + 5 - L.length)]; return s; }),
      ...(n < N ? [h('b', null, texto[n]), h('i', null, texto.slice(n + 1))] : []));
    yo.r = requestAnimationFrame(paso);
  };
  escribiendo.set(e, yo); paso(t0);
}
addEventListener('pointerdown', () => [...escribiendo.values()].forEach((x) => { cancelAnimationFrame(x.r); x.acaba(); }), true);

// El nombre se teclea con su errata de siempre, se borra y se corrige.
function firma() {
  const e = $('marca'), { nombre, errata, queda } = CFG, F = [];
  e.replaceChildren(h('span', { class: 'sr' }, nombre), h('span', { 'aria-hidden': 'true' }, nombre));
  if (QUIETO || yaEntro()) return;
  let t = ''; const v = e.lastChild; v.className = 'tec'; v.textContent = '';
  for (const c of errata) F.push([t += c, 60]);
  F[F.length - 1][1] = 450;
  while (t !== queda && t) F.push([t = t.slice(0, -1), 55]);
  while (t !== nombre) F.push([t = nombre.slice(0, t.length + 1), 65]);
  const paso = (i) => {
    const u = i === F.length - 1;
    v.replaceChildren(F[i][0], ...(u ? [] : [h('b', null, '\u00a0')]));
    if (!u) setTimeout(paso, F[i][1], i + 1);
  };
  paso(0);
}

/* ---------- lluvia ---------- */
let brisa = 0, calma = 1;
function lluvia() {
  const cv = $('lluvia'), c = cv.getContext('2d'), P = 15, L = 17;
  let W, H, K = [], t0 = 0;
  const nueva = (y) => ({ y, v: .8 + Math.random() * 1.9, f: .09 + Math.random() * .13, s: Math.floor(Math.random() * 40) });
  const mide = () => {
    const z = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = W * z; cv.height = H * z;
    c.setTransform(z, 0, 0, z, 0, 0); c.font = "13px 'JetBrains Mono', monospace";
    const n = Math.ceil(W / P);
    while (K.length < n) K.push(nueva(Math.random() * (H + 200)));
    K.length = n; pinta();
  };
  const pinta = () => {
    c.clearRect(0, 0, W, H); brisa *= .96; calma += ((enPorque ? .25 : 1) - calma) * .05;
    K.forEach((k, i) => {
      const F = k.f * (1 + brisa * .9) * calma;
      for (let j = 0; j < L; j++) {
        const y = Math.floor(k.y / 16) * 16 - j * 16;
        if (y < 0 || y > H + 16) continue;
        c.fillStyle = j ? `rgba(57,255,20,${(1 - j / L) * F})` : `rgba(217,255,208,${Math.min(.42, F * 1.9)})`;
        c.fillText(GLIFOS[(k.s + Math.floor(y / 16) * 7 + (j ? 0 : Math.floor(k.y / 5))) % GLIFOS.length], i * P, y);
      }
      k.y += k.v * (1 + brisa * 2.2);
      if (k.y - L * 16 > H) K[i] = nueva(-Math.random() * 160);
    });
  };
  mide(); addEventListener('resize', mide);
  if (QUIETO) return;
  // requestAnimationFrame ya se para solo con la pestaña o la pantalla apagada.
  const paso = (t) => { if (t - t0 > 48) { t0 = t; pinta(); } requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

/* ---------- radar ---------- */
let filtro = 'abierta', sel = null, vista = 'radar', arranque = true;
const FILTROS = [['abierta', 'Abiertas'], ['nolose', 'No lo sé'], ['marcha', 'En marcha'], ['venir', 'Por venir']];

function titular() {
  const L = GRUPO(filtro), con = L.filter((p) => p.dias != null).sort(porFecha), n = con.length;
  if (filtro === 'venir') return `${num(L.length, 'proceso aprobado', 'procesos aprobados')} sin convocar todavía.`;
  if (filtro === 'nolose') return L.length === 1 ? 'Hay una que no sé si se puede pedir.' : `Hay ${L.length} que no sé si se pueden pedir.`;
  if (filtro === 'marcha') {
    const u = [...L].sort((a, b) => (a.movido < b.movido ? 1 : -1))[0];
    const nada = !GRUPO('abierta').length && !GRUPO('nolose').length;
    return `${nada ? 'Ningún plazo abierto hoy' : num(L.length, 'proceso en marcha', 'procesos en marcha')}. Lo último: ${u.corto}, ${hace(u.movido)}.`;
  }
  if (!L.length) return 'Nada que pedir hoy.';
  if (!n) return `${L.length === 1 ? 'Una se puede' : L.length + ' se pueden'} pedir, sin fecha de cierre.`;
  const pronto = con.filter((p) => p.dias <= 7).length, p = con[0];
  const cuando = p.dias === 0 ? 'hoy' : p.dias === 1 ? 'mañana' : `en ${p.dias} días`;
  return `${n} con plazo abierto. ${pronto > 1 ? pronto + ' cierran esta semana.' : `${n > 1 ? 'La primera, ' + p.corto + ',' : p.corto} cierra ${cuando}.`}`;
}
// Distancia al centro: días que quedan o, si no se cuentan, días desde el último cambio.
const alReves = () => ['marcha', 'nolose'].includes(filtro);
function radio(p) {
  const d = alReves() ? -faltan(p.movido) : p.dias;
  if (d == null || filtro === 'venir') return 88;
  return d <= 7 ? 13 + Math.max(0, d) * 3.6 : d <= 30 ? 43 + (d - 7) * 1.08 : Math.min(86, 73 + (d - 30) * .07);
}
function pintaRadar() {
  const L = GRUPO(filtro), caja = $('radar'), W = caja.clientWidth, z = W / 200, P = $('puntos');
  if (!W) return; // escondido: se pinta al volver
  $('cerca').textContent = alReves() ? 'hace 7 días' : filtro === 'venir' ? '' : '7 días';
  $('lejos').textContent = alReves() ? 'hace 30 días' : filtro === 'venir' ? '' : '30 días';
  for (const id of ['cerca', 'lejos']) $(id).hidden = filtro === 'venir';
  const t = performance.now() / 1000; $('barrido').style.animationDelay = `${-(t % 10)}s`;
  [...L].sort(porFecha).forEach((p, i) => {
    const a = (205 + i * 137.508) % 360, r = radio(p);
    p.a = a; p.x = (100 + r * Math.cos(a * Math.PI / 180)) * z; p.y = (100 + r * Math.sin(a * Math.PI / 180)) * z;
  });
  const peso = (p) => (p === sel ? 3 : p.dias != null && p.dias <= 7 ? 2 : 1);
  P.replaceChildren(...L.map((p) => {
    const d = [0, 10, 13, 15][peso(p)];
    const e = h('span', { class: `punto ${p.color}${['sinfecha', 'nolose'].includes(p.estado) ? '' : ' lleno'}${p.nuevo ? ' nuevo' : ''}${p === sel ? ' sel' : ''}${mios.length && !p.encaja ? ' ajeno' : ''}` });
    e.style.cssText = `left:${p.x}px;top:${p.y}px;width:${d}px;height:${d}px;animation-delay:${-(((t - ((p.a + 90) % 360) / 36) % 10 + 10) % 10)}s`;
    return e;
  }));
  $('hilo').setAttribute('d', sel && L.includes(sel) ? `M0 0L${sel.x / z - 100} ${sel.y / z - 100}` : '');
  // La escala, donde menos puntos tape.
  let otra = [-99, -99];
  const s = sel && L.includes(sel) && [sel.x - sel.corto.length * 4 - 6, sel.x + sel.corto.length * 4 + 6, sel.y - 9, sel.y + 30];
  [['cerca', 40], ['lejos', 70]].forEach(([k, r]) => {
    if ($(k).hidden) return;
    const e = $(k), w = e.offsetWidth, mejor = [90, 60, 120, 270, 300, 240, 30, 150].map((g) => {
      const x = (100 + r * Math.cos(g * Math.PI / 180)) * z - w / 2, y = (100 + r * Math.sin(g * Math.PI / 180)) * z - 8;
      return [L.filter((p) => p.x > x - 9 && p.x < x + w + 9 && p.y > y - 9 && p.y < y + 25).length + (Math.abs(x - otra[0]) < w && Math.abs(y - otra[1]) < 20 ? 99 : 0)
        + (s && x < s[1] && x + w > s[0] && y < s[3] && y + 17 > s[2] ? 50 : 0), x, y];
    }).sort((a, b) => a[0] - b[0])[0];
    otra = [mejor[1], mejor[2]]; e.style.left = `${mejor[1]}px`; e.style.top = `${mejor[2]}px`;
  });
  // Rótulos: el elegido siempre; los demás, por orden y solo si caben sin pisarse.
  const cajas = filtro === 'venir' ? [] : ['cerca', 'lejos'].map((k) => [$(k).offsetLeft, $(k).offsetTop, $(k).offsetWidth, 17]);
  let puestos = 0;
  for (const p of [...L.filter((q) => q === sel), ...L.filter((q) => q !== sel)]) {
    if (puestos > 7) break;
    const w = p.corto.length * 7.9 + 8;
    for (const dy of [11, -28]) {
      const l = Math.max(0, Math.min(W - w, p.x - w / 2)), y = p.y + dy;
      if (y < 0 || y > W - 17) continue;
      const choca = ([a, b, c, d]) => l < a + c && l + w > a && y < b + d && y + 17 > b;
      if (p !== sel && (cajas.some(choca) || L.some((q) => q !== p && choca([q.x - 6, q.y - 6, 12, 12])))) continue;
      const e = h('span', { class: `rotulo${p === sel ? ' sel' : ''}` }, p.corto);
      e.style.cssText = `left:${l}px;top:${y}px;width:${w}px`;
      P.append(e); cajas.push([l, y, w, 17]); puestos++; break;
    }
  }
}
function pintaFiltros() {
  const F = FILTROS.map(([g, t]) => [g, t, GRUPO(g).length]).filter(([, , n]) => n);
  $('filtros').hidden = F.length < 2;
  $('filtros').replaceChildren(...F.map(([g, t, n]) => h('button', { type: 'button', 'aria-pressed': String(g === filtro), onclick: () => filtra(g) }, h('b', null, String(n)), t)));
}
function filtra(g) {
  if (g === filtro) return;
  filtro = g; brisa = .5;
  elige(GRUPO(g)[0] || null, true); pintaFiltros(); escribe($('titular'), titular(), 700, true);
}
function pintaFicha() {
  const f = $('ficha'), p = sel;
  f.hidden = !p; if (!p) return;
  const t = h('h2'), u = (p.pasos || [])[0];
  const extra = p.estado === 'marcha' ? u && `${corta(u.f)}: ${u.t}` : p.nuevo ? novedad(p) : p.resumen;
  f.replaceChildren(
    h('div', { class: 'cabeza', onclick: () => abre(p, GRUPO(filtro)) }, h('div', null, t, h('div', { class: 'quien' }, sitio(p))), nodoCifra(p)),
    h('p', { class: 'ahora' }, h('span', null, ahora(p)), extra && h('span', { class: 'dos' }, extra)),
    h('div', { class: 'mandos' },
      h('button', { type: 'button', 'aria-label': 'Anterior', onclick: () => salta(-1) }, '<'),
      h('button', { type: 'button', class: 'fuerte', onclick: () => abre(p, GRUPO(filtro)) }, 'Ver detalles'),
      h('button', { type: 'button', 'aria-label': 'Siguiente', onclick: () => salta(1) }, '>')));
  escribe(t, p.titulo, 420);
}
function elige(p, siempre) {
  if (p === sel && !siempre) return;
  sel = p; pintaRadar(); pintaFicha();
  if (ANCHO.matches && p) { cola = GRUPO(filtro); pintaDetalle(p); }
}
function salta(n) { const L = GRUPO(filtro); if (L.length) elige(L[(L.indexOf(sel) + n + L.length) % L.length]); }
function dedoEnRadar() {
  const c = $('radar'); let barre = false;
  const cerca = (e) => {
    const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, d = (p) => Math.hypot(p.x - x, p.y - y);
    const p = GRUPO(filtro).sort((a, q) => d(a) - d(q))[0];
    if (p && d(p) < 60) elige(p);
  };
  c.addEventListener('pointerdown', (e) => { barre = true; cerca(e); });
  c.addEventListener('pointermove', (e) => { if (barre) cerca(e); });
  for (const s of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(s, () => { barre = false; });
}

/* ---------- lista ---------- */
let tipo = '', verCerradas = false;
function fila(p, L, que, i) {
  const e = h('button', { type: 'button', class: `fila${p.encaja ? ' encaja' : ''}`, onclick: () => abre(p, L) },
    h('span', null, h('span', { class: 't' }, p.titulo), h('span', { class: 'quien' }, sitio(p)), que && h('span', { class: 'que' }, que)), nodoCifra(p));
  if (i != null) e.style.animationDelay = `${.2 + i * .14}s`;
  return e;
}
function pintaTipos() {
  const T = [...new Set(VIVOS.map((p) => p.tipo))].filter(Boolean).sort();
  const uno = (k, t) => h('button', { type: 'button', 'aria-pressed': String(tipo === k), onclick: () => { tipo = k; pintaTipos(); pintaLista(); } }, t);
  $('tipos').replaceChildren(uno('', 'Todas'), ...(mios.length ? [uno('*', 'Me encajan')] : []), ...(T.length > 1 ? T.map((t) => uno(t, t)) : []));
}
function pintaLista() {
  const q = llano($('busca').value.trim()).split(/\s+/).filter(Boolean);
  if ((q.length || verCerradas || fijos.some((id) => !busca(id))) && !CERRADOS) cargaCerrados().then(() => CERRADOS && pintaLista());
  const va = (p) => (!tipo || (tipo === '*' ? p.encaja : p.tipo === tipo)) && q.every((w) => p.txt.includes(w));
  const vivos = VIVOS.filter(va), cerr = (CERRADOS || []).filter(va), fijo = (p) => p.ids.some((i) => fijos.includes(i));
  const A = (f) => (p) => !fijo(p) && p.estado === 'abierta' && f(p.dias), E = (s) => (p) => !fijo(p) && p.estado === s;
  const B = [
    ['Fijadas', '', [...vivos, ...cerr].filter(fijo)],
    ['Cierran esta semana', 'si', vivos.filter(A((d) => d <= 7))],
    ['Cierran en un mes', 'si', vivos.filter(A((d) => d > 7 && d <= 30))],
    ['Más adelante', 'si', vivos.filter(A((d) => d > 30))],
    ['Sin fecha de cierre', 'si', vivos.filter(E('sinfecha'))],
    ['No lo sé seguro', 'duda', vivos.filter(E('nolose'))],
    ['En marcha', 'otro', vivos.filter(E('marcha'))],
    ['Por venir', 'otro', vivos.filter(E('venir'))],
    ['Cerradas', 'otro', q.length || verCerradas ? [...vivos.filter(E('cerrada')), ...cerr.filter((p) => !fijo(p))] : []],
  ].filter((b) => b[2].length);
  B.forEach((b) => b[2].sort(b[0] === 'Cerradas' ? (a, c) => (a.movido < c.movido ? 1 : -1) : porFecha));
  const partes = B.map(([t, c, L]) => h('section', null, h('h2', { class: c }, `${t} (${L.length})`), L.map((p) => fila(p, L))));
  if (!B.length) partes.push(h('p', { class: 'nota' }, CERRADOS || !q.length ? 'Nada con esas palabras. Prueba con otra o cambia el filtro.' : 'Buscando en las cerradas…'));
  if (!q.length && !verCerradas) partes.push(h('button', { type: 'button', class: 'mas', onclick: () => { verCerradas = true; pintaLista(); } }, 'Ver las cerradas'));
  partes.push(h('a', { class: 'pie', href: 'clasico.html' }, 'Panel anterior: avisos uno a uno, descartados y fuentes'));
  $('bloques').replaceChildren(...partes);
}

/* ---------- pregunta ---------- */
let hablando = 0;
const PREGUNTAS = {
  cambio: '¿Qué ha cambiado desde mi última visita?', encaja: '¿Cuál me encaja?',
  pronto: '¿Qué fechas vienen en lo que está en marcha?', leido: '¿Se ha leído todo?',
};
// Lo que no se ha podido leer: fuentes enteras, o números sueltos del BOE y del BOCM.
const menos = (F) => {
  const enteras = F.filter((f) => !f.faltan).length, numeros = F.flatMap((f) => f.faltan || []).length;
  return `Todo menos ${[enteras && `${num(enteras, 'fuente', 'fuentes')} de ${CFG.fuentes}`, numeros && num(numeros, 'boletín', 'boletines')].filter(Boolean).join(' y ')}.`;
};
const falta = (f) => (!f.faltan ? `${f.nombre} no se lee desde el ${larga(f.desde)}.`
  : `No se ha podido leer el ${f.nombre} ${f.faltan.length === 1 ? `del ${larga(f.desde)}` : `de ${f.faltan.length} días: ${f.faltan.map(corta).join(', ').replace(/, ([^,]*)$/, ' y $1')}`}.`);
const conFecha = () => GRUPO('marcha').filter((p) => p.fecha).sort(porFecha);
const porVisto = (a, b) => (a.visto < b.visto ? 1 : -1);
function pregunta(k) {
  let dice = '', filas = [], opciones = null;
  if (k === 'cambio') {
    const d = desde || new Date(Date.now() - 7 * 864e5).toISOString(), dia = larga(enMadrid(new Date(d)));
    const L = VIVOS.filter((p) => p.visto > d).sort(porVisto);
    dice = `${L.length ? num(L.length, 'cambio', 'cambios') : 'Nada nuevo'} desde ${desde ? `tu última visita, el ${dia}` : `el ${dia}`}.`;
    filas = L.slice(0, 20).map((p, i) => fila(p, L, novedad(p), i));
  } else if (k === 'encaja') {
    const L = GRUPO('abierta').filter((p) => p.encaja), sin = GRUPO('abierta').filter((p) => !(p.encaje || []).length).length;
    dice = !mios.length ? CFG.pregunta : `${L.length ? num(L.length, 'abierta te encaja', 'abiertas te encajan') : 'Ninguna abierta te encaja'}.${sin ? ` ${num(sin, 'no lo aclara', 'no lo aclaran')}.` : ''}`;
    filas = L.slice(0, 20).map((p, i) => fila(p, L, null, i));
    if (L.length > 20) filas.push(h('p', { class: 'nota' }, `Las ${L.length} están en la Lista, con el filtro «Me encajan».`));
    opciones = (CFG.opciones || []).map((o) => h('button', { type: 'button', 'aria-pressed': String(mios.includes(o.k)), onclick: () => {
      mios = mios.includes(o.k) ? mios.filter((x) => x !== o.k) : [...mios, o.k];
      guarda('encaja', mios); VIVOS.forEach(prepara); (CERRADOS || []).forEach(prepara); pregunta('encaja'); pintaRadar();
    } }, o.t));
    opciones.push(h('button', { type: 'button', onclick: () => pregunta('') }, '< Otras preguntas'));
  } else if (k === 'pronto') {
    const L = conFecha(); dice = `${num(L.length, 'fecha publicada', 'fechas publicadas')}.`;
    filas = L.map((p, i) => fila(p, L, ahora(p), i));
  } else if (k === 'leido') {
    const F = CFG.fallan || [], tarde = sinLeer();
    dice = tarde ? `No. La última lectura es del ${larga(CFG.leido)}.` : F.length ? menos(F) : `Sí, las ${CFG.fuentes} fuentes.${CFG.leido ? ` Última lectura: ${larga(CFG.leido)}.` : ''}`;
    filas = F.map((f) => h('p', { class: 'linea' }, falta(f), f.faltan && ' Se pide otra vez en la próxima lectura.'));
  }
  brisa = Math.max(brisa, .5);
  $('voz').hidden = !dice; escribe($('voz'), dice, 1000, true); hablando = performance.now() + Math.min(1000, dice.length * 34);
  $('respuestas').replaceChildren(...filas);
  $('v-pregunta').querySelector('.corre').scrollTop = 0;
  const sobra = (q) => (q === 'encaja' && !(CFG.opciones || []).length) || (q === 'pronto' && !conFecha().length);
  $('preguntas').replaceChildren(...(opciones || Object.entries(PREGUNTAS).filter(([q]) => !sobra(q))
    .map(([q, t]) => h('button', { type: 'button', 'aria-pressed': String(q === k), onclick: () => pregunta(q) }, t))));
}
function esfera() {
  const cv = $('orbe'), c = cv.getContext('2d'), N = 300;
  const pt = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r, i * 13]; });
  let g = 0, k = 0, t0 = 0, W = 0, H = 0;
  const pinta = (t) => {
    if (cv.clientWidth !== W || cv.clientHeight !== H) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * 2; cv.height = H * 2; c.setTransform(2, 0, 0, 2, 0, 0); c.textAlign = 'center'; }
    c.clearRect(0, 0, W, H); k += ((t < hablando ? 1 : 0) - k) * .05; g += .0042 + k * .009;
    pt.forEach(([x, y, z, s]) => {
      const X = x * Math.cos(g) + z * Math.sin(g), Z = z * Math.cos(g) - x * Math.sin(g), R = H * .4 * (1 + k * .13 * Math.sin(y * 7 + t * .004)), f = 1.55 / (1.9 - Z * .6), al = Math.pow((Z + 1) / 2, 1.7);
      c.font = `${Math.round(8 + al * 6)}px 'JetBrains Mono', monospace`;
      c.fillStyle = al > .86 ? `rgba(225,255,216,${al})` : `rgba(57,255,20,${.06 + al * .85})`;
      c.fillText(GLIFOS[(s + Math.floor(t / 900 + s)) % GLIFOS.length], W / 2 + X * R * f, H * .52 + y * R * f);
    });
  };
  if (QUIETO) return pinta(0);
  const paso = (t) => { if (vista !== 'pregunta') return; if (t - t0 > 40) { t0 = t; pinta(t); } requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

/* ---------- detalle ---------- */
let cola = null, visto = null, empujado = false, volverA = null;
function abre(p, L) {
  cola = L; brisa = 1; volverA = document.activeElement;
  if (ANCHO.matches) { history.replaceState(history.state, '', `#p/${p.id}`); if (grupo(p) === filtro && vista === 'radar') { sel = p; pintaRadar(); } return pintaDetalle(p); }
  empujado = true; location.hash = `p/${p.id}`;
}
function cierra() {
  if (empujado) { empujado = false; return history.back(); }
  history.replaceState(null, '', vista === 'radar' ? location.pathname : `#${vista}`); ruta();
}
function conEnlaces(t) {
  return t.split(/(https?:\/\/[^\s)]+[^\s).,;]|[\w.+-]+@[\w-]+\.[\w.-]*\w)/).map((x, i) => (i % 2 ? h('a', x.includes('@') && !/^http/.test(x) ? { href: `mailto:${x}` } : { href: x, target: '_blank', rel: 'noopener' }, x) : x));
}
// Lo leído en las bases: cada dato se abre y enseña la frase de donde sale. Si no se ha
// podido decir en corto, el principio de la frase.
const sinHttp = (t) => t.replace(/https?:\/\//g, '').replace(/\/(?=[\s).,;]|$)/g, '');
function leido(d, t) {
  const dice = t || d.t || `«${d.f[0].length > 70 ? `${d.f[0].slice(0, 60).replace(/\s+\S*$/, '')}…` : d.f[0]}»`;
  return h('details', null, h('summary', null, h('span', null, sinHttp(dice), d.s && h('i', null, ` · ${d.s}`))),
    ...d.f.map((x) => h('q', null, ...conEnlaces(x))));
}
// Qué tipo de plaza es y cuánto se cobra. Lo que no dicen no tiene frase que enseñar.
const cobra = (d) => [d.f ? leido(d) : h('div', null, d.t), fuera('Verlo allí', d.u)];
const fuera = (t, url, clase) => enlace(url) && h('a', { class: clase, href: url, target: '_blank', rel: 'noopener' }, t);
const viva = (p) => p.estado === 'abierta' || p.estado === 'sinfecha';
const faltanBases = (p) => p.sin_leer && (viva(p) || p.estado === 'venir' || p.color === 'duda');
const alli = (p) => ((viva(p) && enlace(p.inscripcion)) ? ['Inscribirme', p.inscripcion] : p.url ? ['Convocatoria', p.url] : p.bases ? ['Bases', p.bases] : null);
function pintaDetalle(p) {
  const D = $('detalle'), otro = visto !== p;
  visto = p; enPorque = false; const [n, u, c] = cifra(p), i = cola ? cola.indexOf(p) : -1;
  const dato = (t, ...v) => v.some(Boolean) && [h('dt', null, t), h('dd', null, ...v)];
  const principal = alli(p);
  const L = p.leido || {}, euros = p.tasa != null && (p.tasa ? `${p.tasa.toFixed(2).replace('.00', '').replace('.', ',')} €` : 'Gratis');
  const datos = [
    dato('Plazas', p.estado !== 'venir' && p.plazas && String(p.plazas)),
    ...(p.cobra ? [dato('Tipo de plaza', ...cobra(p.cobra.plaza)), dato('Sueldo', ...cobra(p.cobra.sueldo))] : []),
    dato('Piden', ...(L.exige ? L.exige.map((x) => leido(x)) : (p.requisitos || []).map((r) => h('div', null, r)))),
    dato('Tasa', L.tasa ? leido(L.tasa, euros) : euros),
    dato('Se pide', p.manda && L.donde && leido(L.donde)),
    dato('Examen', ...(L.examen || []).map((x) => leido(x))),
    dato('Después', L.siguiente && leido(L.siguiente, L.siguiente.t && `saldrá ${L.siguiente.t}`)),
    dato('Enlaces', p.url && principal && principal[1] !== p.url && fuera('Convocatoria', p.url), principal && principal[1] !== p.bases && fuera('Bases', p.bases)),
  ].filter(Boolean).flat();
  const h1 = h('h1', { tabindex: '-1' }), pin = p.ids.some((x) => fijos.includes(x));
  const pasos = h('ol', { id: 'pasos' }, p.sigue && p.estado === 'marcha' && h('li', { class: 'espera' }, h('span', { class: 'f' }, 'Lo siguiente suele ser'), h('span', { class: 't' }, p.sigue)),
    (p.pasos || []).map((x, j) => h('li', { class: j ? '' : `ultimo ${p.color}` }, h('time', { datetime: x.f }, corta(x.f)),
      enlace(x.u) ? h('a', { class: 't', href: x.u, target: '_blank', rel: 'noopener' }, x.t) : h('span', { class: 't' }, x.t))));
  const hoja = h('div', { id: 'hoja', class: 'corre' }, h1, h('div', { class: 'quien' }, sitio(p)),
    h('div', { class: `grande ${p.color}` }, h('b', { class: c }, String(n)), h('span', null, p.dias > 0 ? (p.estado === 'abierta' ? `${u} para pedirla` : `${u} de plazo`) : u)),
    h('p', { class: 'ahora' }, ahora(p)),
    p.frase[1].includes('(calculado)') && h('p', { class: 'calculada' }, 'Sale de contar los días desde que se publicó: confírmala en la convocatoria.'),
    p.porque && h('button', { type: 'button', class: 'porque', onclick: () => porQue(p) }, '¿Por qué me llega?'),
    p.ojo && h('p', { class: 'ojo' }, p.ojo),
    p.manda && !(L.donde && L.donde.t) && h('p', { class: 'texto' }, ...conEnlaces(p.manda)),
    p.resumen && h('p', { class: 'texto' }, p.resumen),
    faltanBases(p) && h('p', { class: 'bases' }, 'No he leído las bases: ', fuera(p.sin_leer.t, p.sin_leer.u) || p.sin_leer.t, '.'),
    p.leido && h('p', { class: 'bases' }, 'He leído las bases. Toca un dato y verás la frase de donde sale.'),
    datos.length > 0 && h('dl', null, datos),
    p.generales && h('p', { class: 'bases' }, 'Remiten a otras que no he leído: ', fuera(p.generales.t, p.generales.u) || p.generales.t, '.'),
    pasos);
  const fijar = h('button', { type: 'button', 'aria-pressed': String(pin), onclick: () => {
    const ya = p.ids.some((x) => fijos.includes(x));
    fijos = ya ? fijos.filter((x) => !p.ids.includes(x)) : [...fijos, p.id];
    guarda('fijos', fijos); fijar.setAttribute('aria-pressed', String(!ya)); fijar.textContent = ya ? 'Fijar' : 'Fijada'; if (vista === 'lista') pintaLista();
  } }, pin ? 'Fijada' : 'Fijar');
  const comparte = h('button', { type: 'button', onclick: async () => {
    const url = `${location.origin}${location.pathname}#p/${p.id}`;
    try {
      if (navigator.share) return await navigator.share({ title: p.titulo, text: `${p.titulo} · ${sitio(p)}`, url });
      await navigator.clipboard.writeText(url); comparte.textContent = 'Enlace copiado';
    } catch (e) { if (e.name !== 'AbortError') comparte.textContent = 'No se ha podido'; }
    setTimeout(() => { comparte.textContent = 'Compartir'; }, 2200);
  } }, 'Compartir');
  const mueve = (d) => () => { const q = cola[(i + d + cola.length) % cola.length]; history.replaceState(history.state, '', `#p/${q.id}`); if (vista === 'radar' && grupo(q) === filtro) { sel = q; pintaRadar(); pintaFicha(); } pintaDetalle(q); };
  D.replaceChildren(
    h('div', { class: 'barra' }, h('button', { type: 'button', class: 'cierra', onclick: cierra }, '< Volver'), h('span', null, i >= 0 && cola.length > 1 ? `${i + 1} de ${cola.length}` : ''),
      h('span', { class: 'par' }, i >= 0 && cola.length > 1 && [h('button', { type: 'button', 'aria-label': 'Anterior', onclick: mueve(-1) }, '<'), h('button', { type: 'button', 'aria-label': 'Siguiente', onclick: mueve(1) }, '>')])),
    hoja, h('div', { class: 'pies' }, fijar, comparte, principal && fuera(principal[0], principal[1], 'boton fuerte')), h('canvas', { id: 'gotas', 'aria-hidden': 'true' }));
  D.classList.remove('sale'); D.hidden = false; D.setAttribute('aria-label', p.titulo);
  if (!ANCHO.matches) D.setAttribute('role', 'dialog');
  escribe(h1, p.titulo, otro ? 600 : 0, true);
  if (i >= 0 && cola.length > 1) {
    let d0; // deslizar de lado pasa a la siguiente
    hoja.addEventListener('touchstart', (e) => { d0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    hoja.addEventListener('touchend', (e) => { const t = e.changedTouches[0], x = t.clientX - d0[0], y = t.clientY - d0[1]; if (Math.abs(x) > 70 && Math.abs(x) > Math.abs(y) * 2) mueve(x < 0 ? 1 : -1)(); }, { passive: true });
  }
  if (otro) gotas();
}
// Una gota por cada cambio de verdad: cae y se posa en su punto de la línea.
function gotas() {
  const cv = $('gotas'); if (QUIETO || !cv) return;
  const b = cv.getBoundingClientRect(), c = cv.getContext('2d'), z = Math.min(2, devicePixelRatio || 1);
  cv.width = b.width * z; cv.height = b.height * z; c.scale(z, z); c.font = "14px 'JetBrains Mono', monospace";
  const K = [...document.querySelectorAll('#pasos li:not(.espera)')].map((li, i) => ({ li, d: i * 140, x: 60 + Math.random() * (b.width - 80), s: Math.floor(Math.random() * GLIFOS.length) }));
  const t0 = performance.now();
  const paso = (t) => {
    if (!cv.isConnected) return;
    c.clearRect(0, 0, b.width, b.height); let vivo = false;
    for (const k of K) {
      const p = (t - t0 - k.d) / 1300;
      if (p >= 1) { if (!k.ya) { k.ya = true; k.li.classList.add('cae'); } continue; }
      vivo = true; if (p <= 0) continue;
      const fy = k.li.getBoundingClientRect().top - b.top + 12;
      for (let j = 0; j < 9; j++) {
        const q = Math.max(0, p - j * .022), e = q * q * (3 - 2 * q), fin = Math.min(1, (1 - p) * 5);
        c.fillStyle = j ? `rgba(57,255,20,${(1 - j / 9) * .5 * fin})` : `rgba(217,255,208,${.9 * fin})`;
        c.fillText(GLIFOS[(k.s + j) % GLIFOS.length], k.x + (22 - k.x) * Math.pow(e, 1.8), -30 + (fy + 30) * e);
      }
    }
    if (vivo) requestAnimationFrame(paso); else c.clearRect(0, 0, b.width, b.height);
  };
  requestAnimationFrame(paso);
}

/* ---------- ¿por qué me llega? ----------
   Una luz baja por el anuncio: a su paso las letras sueltas se vuelven las suyas, y se
   para en las palabras que cuentan. La respuesta está escrita desde el principio; la luz
   solo la enciende. Las letras se dibujan, y para quien lo oye van aparte. */
let enPorque = false, preguntado = false;
function porQue(p) {
  brisa = 1;
  if (ANCHO.matches) { history.replaceState(history.state, '', `#p/${p.id}/porque`); return pintaPorque(p); }
  preguntado = true; location.hash = `p/${p.id}/porque`;
}
function vuelve() {
  if (preguntado) { preguntado = false; return history.back(); }
  history.replaceState(history.state, '', `#p/${visto.id}`); ruta();
}
const suave = (v) => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
// «Hoy ha salido en el BOE.», «El lunes salió en el BOE.»
function queDia({ f, t }) {
  const n = -faltan(f), d = utc(f);
  if (n < 1) return ['Hoy', t[0]];
  return [n === 1 ? 'Ayer' : n < 7 ? `El ${SEMANA[d.getUTCDay()]}` : `El ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}${n > 300 ? ` de ${f.slice(0, 4)}` : ''}`, t[1]];
}
// Lo que no se ha leído también se dice, y la luz no pasa de ahí.
const muro = (p) => (p.frase[1].includes('no he podido leer el anuncio') ? 'El anuncio: no lo he podido leer'
  : faltanBases(p) ? 'Las bases: no las he leído' : p.porque.c.length ? '' : 'El anuncio: no guardé su texto');
// Cada línea en su sitio y el recorrido de la luz, [segundo, altura]. `r`: rótulo; `x`: sin leer.
function guion(citas, tapia, ancho, letra) {
  const F = [], P = [[.4, 0]], M = []; let y = 0, t = .4, y0 = 0, choca = 0;
  const pon = (texto, tipo, m, k) => {
    const T = [...texto], L = tipo === 'r' ? 13 : letra, paso = L * .6, alto = tipo === 'r' ? 22 : Math.round(L * 1.6), caben = Math.max(9, Math.floor(ancho / paso));
    for (let a = 0, b; a < T.length; a = T[b] === ' ' ? b + 1 : b) {
      b = Math.min(T.length, a + caben);
      const e = b < T.length ? T.lastIndexOf(' ', b) : b;
      if (e > a) b = e;
      const de = m ? Math.max(m[0], a) : 0, n = m ? Math.min(m[1], b) - de : 0;
      F.push({ tipo, k, L, paso, alto, y, T: T.slice(a, b), azar: T.slice(a, b).map(Math.random), m: n > 0 && [de - a, n], para: n > 0 && m[1] <= b });
      y += alto;
    }
  };
  const rotulo = (s) => { if (F.length) y += 12; pon(s, 'r'); };
  for (const c of citas) { if (c.s) rotulo(c.s); else y += 6; pon(c.t, '', c.m, c.k); }
  if (tapia) { rotulo(tapia); pon('xxxxxxx xx xxxxxxxxx xxx xxxxxx xx xxxxxxxx x xxxxx', 'x'); }
  const baja = (a) => { P.push([t += Math.max(.6, (a - y0) / 88), a]); y0 = a; };
  for (const f of F) {
    if (f.tipo === 'x') { baja(f.y - 3); choca = t; break; }
    if (f.para) { baja(f.y + f.alto + 1); f.c = t; M[f.k] = M[f.k] ?? t; P.push([t += .75, y0]); }
  }
  if (!choca) baja(y + 8);
  const donde = (q) => { const j = P.findIndex((x) => x[0] > q); if (j < 1) return j ? y0 : 0; const [a, b] = P[j - 1], [c, d] = P[j]; return b + (d - b) * suave((q - a) / (c - a)); };
  // Al revés: en qué momento pasa por una altura.
  const pasa = (Y) => { const j = P.findIndex((x) => x[1] >= Y); if (j < 1) return j ? 1e9 : .4; const [a, b] = P[j - 1], [c, d] = P[j]; return a + (c - a) * (.5 - Math.sin(Math.asin(1 - 2 * (Y - b) / (d - b)) / 3)); };
  for (const f of F) { f.t = f.tipo === 'x' ? 1e9 : pasa(f.y + f.alto / 2); f.c = f.c || f.t; }
  return { F, M, donde, choca, fin: t, alto: y + 12 };
}
function pintaPorque(p) {
  const D = $('detalle'), q = p.porque, tapia = muro(p), [v, ...si] = p.frase[0].replace(/[,:]$/, '').split(', ');
  visto = p; enPorque = true;
  const cv = h('canvas', { 'aria-hidden': 'true' }), c = cv.getContext('2d'), leyendo = tramo(p).n || '';
  const caja = h('div', { class: 'corre anuncio' }, cv, h('p', { class: 'sr' }, q.c.map((x) => `${x.s ? `${x.s}: ` : ''}«${x.t}» `).join('') + tapia));
  const h1 = h('h1', { tabindex: '-1', class: v.length > 44 ? 'larga' : null }, v);
  const plazo = h('p', { class: 'plazo' }, mayus([...si, p.frase[1]].join(', ')) + (p.color === 'si' && p.dias > 1 ? ` Quedan\u00a0${p.dias}\u00a0días.` : ''));
  const frases = [q.p.split(/ (.*)/), q.h && queDia(q.h), leyendo.split(/ (.*)/)].filter((x) => x && x[0]).map(([a, b]) => h('p', null, h('b', null, a), ` ${b}`));
  const ir = faltanBases(p) && enlace(p.sin_leer.u) ? ['Abrir las bases', p.sin_leer.u] : alli(p);
  const aqui = `${location.origin}${location.pathname}#p/${p.id}/porque`;
  const escena = h('div', { class: `escena ${p.color}` }, h('div', { class: 'quien' }, `${p.titulo} · ${sitio(p)}`), h1, plazo, caja, h('div', { class: 'frases' }, frases));
  D.replaceChildren(h('div', { class: 'barra' }, h('button', { type: 'button', onclick: vuelve }, '< Volver')), escena,
    h('div', { class: 'pies' }, fuera('No me cuadra', `https://t.me/share/url?url=${encodeURIComponent(aqui)}&text=${encodeURIComponent(`No me cuadra este aviso: ${p.titulo}.`)}`, 'boton'),
      ir && fuera(ir[0] === 'Convocatoria' ? 'Abrir el anuncio' : ir[0], ir[1], 'boton fuerte')));
  D.classList.remove('sale'); D.hidden = false; D.setAttribute('aria-label', `¿Por qué me llega? ${p.titulo}`);
  if (!ANCHO.matches) D.setAttribute('role', 'dialog');

  const TONO = { si: '#39ff14', duda: '#ffb000', otro: '#c3d0b7' }[p.color];
  let G, W, X, s = QUIETO ? 1e4 : 0, salto = 0, t0 = performance.now(), antes = 0;
  const pinta = () => {
    const golpe = G.choca && s > G.choca, rgb = golpe ? '255,176,0' : '57,255,20', y = G.donde(s);
    const luz = suave(s / .6) * (golpe ? .78 + .22 * Math.cos((s - G.choca) * 1.8) : 1 - suave((s - G.fin) / 1.1));
    c.clearRect(0, 0, W, G.alto);
    if (luz > .01) {
      for (const [a, b, o] of [[y - 96, y, .2], [y + 16, y, .3]]) {
        const g = c.createLinearGradient(0, a, 0, b); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${o * luz})`);
        c.fillStyle = g; c.fillRect(0, Math.min(a, b), W, Math.abs(b - a));
      }
      c.fillStyle = `rgba(${rgb},${luz})`; c.fillRect(0, y, W, 2);
    }
    for (const f of G.F) {
      c.font = `${f.L}px 'JetBrains Mono', monospace`;
      const tapa = f.m ? suave((s - f.c) / .85) : 0, color = f.k ? TONO : '#39ff14';
      if (tapa) { c.fillStyle = color; c.fillRect(X + f.m[0] * f.paso - 4, f.y + 1, (f.m[1] * f.paso + 8) * tapa, f.alto - 2); }
      f.T.forEach((l, i) => {
        if (l === ' ') return;
        const falta = f.t + (f.azar[i] - .5) * .5 - s, j = f.m ? i - f.m[0] : -1, suya = j >= 0 && j < f.m[1];
        c.fillStyle = falta > 0 ? (f.tipo === 'x' && golpe ? 'rgba(255,176,0,.5)' : `rgba(57,255,20,${.26 + .5 * Math.max(0, 1 - falta / .7)})`)
          : suya && tapa * (f.m[1] + 1) > j + .5 ? '#041004' : falta > -.35 ? '#fff' : f.tipo ? '#a9b79c' : suya ? color : '#c6e8bb';
        c.fillText(falta > 0 ? KANA[Math.floor(f.azar[i] * 40 + s * 2.4) % KANA.length] : l, X + (i + .5) * f.paso, f.y + f.alto / 2 + 1);
      });
    }
    const M0 = G.M[0] ?? G.fin, on = [M0, M0 + .8, G.M[2] ?? G.fin];
    if (frases.length < 3) on.splice(1, 1);
    frases.forEach((e, i) => e.classList.toggle('on', s > on[i] + .15));
    plazo.classList.toggle('on', s > (G.M[1] ?? G.fin) + .15);
    if (s < G.fin && G.alto > caja.clientHeight) caja.scrollTop = y - caja.clientHeight * .6; // la hoja sigue a la luz
  };
  const orilla = () => { // por donde sigue, se difumina
    caja.style.setProperty('--arriba', caja.scrollTop > 2 ? '22px' : '0px');
    caja.style.setProperty('--abajo', caja.scrollTop + caja.clientHeight < G.alto - 2 ? '22px' : '0px');
  };
  // Letra grande si cabe entera; si no, más pequeña, y si tampoco, se desplaza.
  const mide = () => {
    W = caja.clientWidth; X = ANCHO.matches ? 32 : 20; if (!W) return;
    for (const letra of [19, 17, 15]) { G = guion(q.c, tapia, W - X - 14, letra); if (G.alto <= caja.clientHeight) break; }
    const z = Math.min(2, devicePixelRatio || 1);
    cv.width = W * z; cv.height = G.alto * z; cv.style.height = `${G.alto}px`;
    c.setTransform(z, 0, 0, z, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; pinta(); orilla();
  };
  new ResizeObserver(mide).observe(caja); mide(); caja.addEventListener('scroll', orilla, { passive: true });
  if (QUIETO) return document.fonts.ready.then(() => G && pinta());
  for (const e of ['pointerdown', 'wheel']) escena.addEventListener(e, () => { salto += Math.max(0, G.fin + 1.5 - s); }, { once: true, passive: true });
  const paso = (t) => {
    if (!cv.isConnected) return;
    const acabado = s > G.fin + 1.5;
    if (t - antes > (acabado ? 120 : 30)) { antes = t; s = (t - t0) / 1e3 + salto; pinta(); }
    if (!acabado || G.choca) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* ---------- direcciones: cada pantalla y cada proceso tienen la suya ---------- */
function ensena(v) {
  const cambia = v !== vista || arranque; vista = v;
  for (const k of ['radar', 'lista', 'pregunta']) $(`v-${k}`).hidden = k !== v;
  document.querySelectorAll('#nav a').forEach((a) => (a.dataset.v === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (!cambia) return;
  if (!arranque) brisa = 1;
  if (v === 'radar') { pintaRadar(); if (!arranque) escribe($('titular'), titular(), 0); }
  if (v === 'lista') { pintaTipos(); pintaLista(); }
  if (v === 'pregunta') { pregunta(''); esfera(); }
}
// El mensaje de Telegram sale un par de minutos antes de que esto se publique.
// La primera vez se pide todo, que cada fichero lleva su caché; luego, solo si es otro.
let esperando = 0;
function espera(id, veces, hecho) {
  aviso('La estoy buscando. Si acaba de salir, tarda uno o dos minutos.');
  esperando = setTimeout(async () => {
    const pide = (...F) => Promise.all(F.map((f) => trae(f, `?${Date.now()}`)));
    let C, L = [], M = [];
    try {
      [C] = await pide('panel');
      if (C.hecho !== hecho) [L, M] = (await pide('procesos', 'cerrados')).map((l) => l.map(prepara));
    } catch (e) { C = { hecho }; }
    if (!esperando) return;
    if ([...L, ...M].some((p) => p.ids.includes(id))) {
      CFG = C; VIVOS = L; CERRADOS = M; sel = L.find((p) => sel && p.id === sel.id) || null;
      pintaFiltros(); pintaRadar(); pintaFicha(); escribe($('titular'), titular(), 0);
      return ruta();
    }
    if (veces) return espera(id, veces - 1, C.hecho);
    esperando = 0; aviso('Esa convocatoria ya no está en el panel.'); history.replaceState(null, '', location.pathname);
  }, 1e4);
}
async function ruta() {
  const m = location.hash.slice(1), D = $('detalle'), porque = m.endsWith('/porque');
  if (esperando) { clearTimeout(esperando); esperando = 0; aviso(); avisaDeLecturas(); }
  if (!porque) preguntado = false;
  if (m.startsWith('p/')) {
    const id = m.slice(2, 12);
    if (!busca(id)) await cargaCerrados();
    const p = busca(id);
    if (arranque) ensena('radar');
    if (p) {
      if (!cola || !cola.includes(p)) cola = p.estado === 'cerrada' ? [p] : GRUPO(grupo(p));
      if (p.estado !== 'cerrada' && vista === 'radar' && sel !== p) { filtro = grupo(p); sel = p; pintaRadar(); pintaFicha(); pintaFiltros(); escribe($('titular'), titular(), 0); }
      const pinta = porque && p.porque ? pintaPorque : pintaDetalle;
      if (p !== visto || D.hidden || enPorque !== (pinta === pintaPorque)) pinta(p);
      if (!ANCHO.matches) { document.body.classList.add('conDetalle'); $('fondo').inert = true; D.querySelector('h1').focus({ preventScroll: true }); }
      return;
    }
    espera(id, 17);
  }
  enPorque = false; document.body.classList.remove('conDetalle'); $('fondo').inert = false;
  if (!ANCHO.matches && !D.hidden) {
    D.classList.add('sale'); empujado = false;
    setTimeout(() => { if (D.classList.contains('sale')) { D.hidden = true; visto = null; } }, QUIETO ? 0 : 400);
    if (volverA && volverA.isConnected) volverA.focus({ preventScroll: true });
  }
  ensena(['lista', 'pregunta'].includes(m) ? m : 'radar');
}

/* ---------- ¿se ha leído todo? ---------- */
// El bot lee de lunes a viernes por la mañana. Si a mediodía falta la de hoy, se dice.
function sinLeer() {
  if (!CFG.leido) return false;
  const d = utc(HOY), hora = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hour12: false }).format(new Date());
  if (hora < 12) d.setUTCDate(d.getUTCDate() - 1);
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() - 1);
  return CFG.leido < d.toISOString().slice(0, 10);
}
function aviso(texto, ve) {
  const a = $('aviso'); a.hidden = !texto; a.textContent = texto || '';
  a.onclick = () => (ve ? ve() : (a.hidden = true));
}
function avisaDeLecturas() {
  const F = (CFG.fallan || []).filter((f) => f.dias >= 3);
  const ve = () => { location.hash = 'pregunta'; setTimeout(() => pregunta('leido'), 60); };
  if (sinLeer()) aviso(`Sin datos nuevos desde el ${larga(CFG.leido)}. Puede faltar algo.`, ve);
  else if (F.length) aviso(F.length === 1 ? `${falta(F[0])} Puede faltar algo.` : `${F.length} fuentes llevan días sin leerse. Puede faltar algo.`, ve);
}

/* ---------- arranque ---------- */
async function empieza() {
  let L;
  try { [CFG, L] = await Promise.all([trae('panel'), trae('procesos')]); } catch (e) {
    $('app').classList.add('listo'); $('nav').hidden = true; $('radar').hidden = true;
    $('titular').textContent = 'No se han podido cargar los datos.';
    $('ficha').style.display = 'block'; // en escritorio va escondida
    $('ficha').replaceChildren(h('p', { class: 'ahora' }, 'Mira si tienes conexión y vuelve a probar.'), h('button', { type: 'button', class: 'mas fuerte', onclick: () => location.reload() }, 'Volver a probar'), h('a', { class: 'pie', href: 'clasico.html' }, 'Abrir el panel anterior'));
    return;
  }
  LLAVE = `vigia.${CFG.nombre}`; document.title = CFG.nombre;
  // Una visita acaba tras media hora sin mirar: lo nuevo se cuenta desde la anterior.
  const v = recuerda('visita', null), ya = Date.now();
  desde = v ? (ya - v.ultima > 18e5 ? new Date(v.ultima).toISOString() : v.desde) : null;
  const apunta = () => guarda('visita', { ultima: Date.now(), desde });
  apunta(); document.addEventListener('visibilitychange', apunta); setInterval(() => document.hidden || apunta(), 6e4);
  fijos = recuerda('fijos', []); mios = recuerda('encaja', []);
  VIVOS = L.map(prepara);
  const nuevos = VIVOS.filter((p) => p.nuevo && p.estado !== 'cerrada').sort(porVisto), plazo = GRUPO('abierta').filter((p) => p.dias != null);
  const movido = [...GRUPO('marcha')].sort((a, b) => (a.movido < b.movido ? 1 : -1))[0];
  sel = nuevos.find((p) => p.estado === 'abierta') || nuevos[0] || plazo[0] || GRUPO('nolose')[0] || movido || GRUPO('abierta')[0] || GRUPO('venir')[0] || null;
  filtro = sel ? grupo(sel) : 'abierta';
  $('busca').placeholder = VIVOS[0] ? `Ej.: ${(plazo[0] || VIVOS[0]).corto}` : '';
  const primera = !yaEntro();
  firma(); lluvia(); dedoEnRadar(); avisaDeLecturas(); pintaFiltros(); pintaFicha();
  $('app').classList.add('listo');
  const T = titular(), n = nuevos.length;
  escribe($('titular'), n && !T.startsWith('Nada') ? `${num(n, 'novedad', 'novedades')}. ${T}` : T, primera ? 1150 : 0, true);
  try { sessionStorage.setItem(LLAVE, '1'); } catch (e) { /* modo privado */ }
  await ruta(); arranque = false;
  if (ANCHO.matches && sel && !visto) { cola = GRUPO(filtro); pintaDetalle(sel); }
  addEventListener('hashchange', ruta);
  addEventListener('resize', () => vista === 'radar' && pintaRadar());
  ANCHO.addEventListener('change', () => { visto = null; if (ANCHO.matches) { document.body.classList.remove('conDetalle'); $('fondo').inert = false; if (sel) { cola = GRUPO(filtro); pintaDetalle(sel); } } else { $('detalle').hidden = true; ruta(); } });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (enPorque) vuelve(); else if (document.body.classList.contains('conDetalle')) cierra(); }
    if (vista === 'radar' && !/INPUT/.test(e.target.tagName) && !document.body.classList.contains('conDetalle')) { if (e.key === 'ArrowRight') salta(1); if (e.key === 'ArrowLeft') salta(-1); }
  });
  let t; $('busca').addEventListener('input', () => { clearTimeout(t); t = setTimeout(pintaLista, 90); });
  // Panel abierto de un día para otro: recalcular al volver.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && HOY !== enMadrid(new Date())) location.reload(); });
}
empieza();
})();
