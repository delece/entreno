{
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
const DN = ['lun','mar','mie','jue','vie','sab','dom'], DS = ['L','M','X','J','V','S','D'];
const DL = {lun:'Lunes',mar:'Martes',mie:'Miércoles',jue:'Jueves',vie:'Viernes',sab:'Sábado',dom:'Domingo'};
const WORK = ['lun','mar','jue','vie'];
const dk = d => DN[(d.getDay() + 6) % 7];
const monday = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const IC = {
  pause:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>',
  on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
};

// ---------- Almacenamiento (solo en este móvil) ----------
const LK = 'entreno.logs', RK = 'entreno.run', CK = 'entreno.cfg';
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('No se ha podido guardar en el móvil'); } };
let logs = lsGet(LK) || [];
const cfg = Object.assign({goal:4, snd:true, notif:false, lastBackup:null, lv:{}, lastMode:'full', deloadWeek:null, lastDeload:null}, lsGet(CK) || {});
const saveCfg = () => { lsSet(CK, cfg); syncSW(); };
const sortL = () => logs.sort((a, b) => (b.start || 0) - (a.start || 0)); sortL();
const saveLogs = () => { lsSet(LK, logs); syncSW(); };
function putLog(l) { logs.unshift(JSON.parse(JSON.stringify(l))); sortL(); saveLogs(); }
function delLog(id) { logs = logs.filter(l => l.id !== id); saveLogs(); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

// ---------- Rachas y objetivo semanal ----------
const datesSet = () => new Set(logs.map(l => l.date));
function weekCount(mon, ds = datesSet()) { let n = 0; for (let i = 0; i < 7; i++) if (ds.has(ymd(addDays(mon, i)))) n++; return n; }
function streak() {
  const ds = datesSet(), m0 = monday(new Date());
  let s = weekCount(m0, ds) >= cfg.goal ? 1 : 0, w = addDays(m0, -7);
  while (weekCount(w, ds) >= cfg.goal) { s++; w = addDays(w, -7); }
  return s;
}
function bestStreak() {
  if (!logs.length) return 0;
  const ds = datesSet(); let w = monday(parseYmd(logs[logs.length - 1].date)), end = monday(new Date()), best = 0, cur = 0;
  while (w <= end) { if (weekCount(w, ds) >= cfg.goal) { cur++; best = Math.max(best, cur); } else if (+w !== +end) cur = 0; w = addDays(w, 7); }
  return best;
}
function motivation() {
  const today = new Date(), m0 = monday(today), n = weekCount(m0), left = cfg.goal - n;
  const daysLeft = 7 - (today.getDay() + 6) % 7, doneToday = datesSet().has(ymd(today)), st = streak();
  if (left <= 0) return n > cfg.goal ? `¡Objetivo superado! Llevas ${n} sesiones esta semana.` : `¡Objetivo cumplido! ${st > 1 ? '🔥 ' + st + ' semanas seguidas.' : 'Primera semana de la racha.'}`;
  const avail = daysLeft - (doneToday ? 1 : 0);
  if (left > avail) return `Esta semana ya no llegas a ${cfg.goal}, pero cada sesión cuenta. ¡A por la siguiente!`;
  if (left === avail) return `Te ${left == 1 ? 'falta 1 sesión' : 'faltan ' + left + ' sesiones'} y ${avail == 1 ? 'queda 1 día' : 'quedan ' + avail + ' días'}: no puedes fallar ninguno.`;
  if (doneToday) return `Hoy ya está hecho 💪 Te ${left == 1 ? 'falta 1 sesión' : 'faltan ' + left} esta semana.`;
  return `Te ${left == 1 ? 'falta 1 sesión' : 'faltan ' + left + ' sesiones'} para cumplir la semana.`;
}

// ---------- Planes ----------
const deloadOn = () => cfg.deloadWeek === ymd(monday(new Date()));
const planOf = (day, mode) => PLANS[mode][day];
const isAct = day => !!PLANS.full[day].act;
const lvOf = k => Math.min(3, Math.max(0, cfg.lv[k] ?? 0));
const rmax = e => { const n = +String(e.reps || '').split('-').pop(); return isNaN(n) ? 0 : n; };
const tot = p => p.reduce((a, x) => a + x.s, 0);
const exOf = (b, mode) => ([id, o]) => {
  const e = {id, sets:1, ...X[id], ...o};
  if (deloadOn() && mode !== 'expres' && (b.k === 'straight' || b.k === 'super' || b.k === 'opt') && e.sets > 2) e.sets = 2;
  if (mode === 'full') delete e.lad;
  return e;
};
function spec(e) {
  if (e.ph) return Math.round(tot(e.ph) / 60) + ' min';
  if (e.t) return e.sets > 1 ? e.sets + ' × ' + (e.rg || e.t + ' s') : e.t >= 120 ? Math.round(e.t / 60) + ' min' : e.t + ' s';
  return e.sets + ' × ' + e.reps + (e.sd ? ' ' + e.sd : '');
}

// ---------- Dibujos ----------
// Ilustraciones nuevas (webp). Las que aún no tienen versión nueva siguen en jpg.
const WEBP = new Set('abd apert bici bulg colum extp crunch1 crunch2 crunch3 curl curl2 deadbug eli flex fondos goblet hollow paseo plancha plflex plremo pm press puente remo remou rot90 rotgoma sent step sumo wrot wsent zanc'.split(' '));
const IMG = {weli:'eli', eli2:'eli', elint:'eli', elsab:'eli', puentew:'puente'};
[...WEBP].forEach(k => IMG[k] = k);
const BAND = 'stroke="#2b8fe0" stroke-width="3" fill="none" stroke-linecap="round"', ARW = 'stroke="#ff5a1f" stroke-width="3" fill="none" stroke-linecap="round"';
const PG = {
  wsent:{d:'M59 40L84 44M60 37L50 60L70 64L66 90L76 90',h:[61,29]},
  puente:{d:'M24 86L55 62L76 58L80 90L88 90M26 90L48 91',h:[15,85],x:`<path d="M55 50v-8M51 46l4-5 4 5" ${ARW}/>`},
  apert:{d:'M60 26V58L52 90M60 58L68 90M60 32L24 32M60 32L96 32',h:[60,17],x:`<path d="M24 32Q60 40 96 32" ${BAND}/>`},
  paseo:{d:'M50 26L48 56L36 89M48 56L62 89M50 32L40 50M50 32L63 48M82 76L98 76M84 76L82 89M96 76L98 89',h:[51,17],x:'<path d="M63 48L83 72" stroke="#ff5a1f" stroke-width="2.5"/><circle cx="101" cy="72" r="5" fill="#1b1c22"/>'},
  bulg:{d:'M55 28V56L40 70L40 90M55 56L70 84L88 80M55 32L50 56',h:[55,19],x:'<rect x="80" y="80" width="26" height="12" fill="#d8d8d3"/>'},
  pike:{d:'M30 90L44 62L68 38L100 90',h:[37,70],x:`<path d="M70 26v-8M66 22l4-5 4 5" ${ARW}/>`},
  diam:{d:'M16 90L54 75L86 64L76 90',h:[96,60],x:'<path d="M70 91l6-6 6 6" stroke="#ff5a1f" stroke-width="2.5" fill="none"/>'},
  burpee:{d:'M60 30V58L52 84M60 58L68 84M60 34L46 14M60 34L74 14',h:[60,20],x:`<path d="M44 92h32" ${ARW} stroke-dasharray="4 4"/>`},
  remogoma:{d:'M58 90L60 56L66 90M60 56L40 38L52 62',h:[31,32],x:`<path d="M52 62L60 90" ${BAND}/>`},
  ytw:{d:'M16 88H78L106 74M78 88L104 92',h:[88,84]},
  superman:{d:'M16 74L54 88L82 84L108 70',h:[91,78]},
  pllat:{d:'M18 90L58 74L88 62L86 90H100M88 62L90 38',h:[97,57]},
  hollow:{d:'M18 72L60 89L88 78L112 68',h:[96,72]},
  mclimb:{d:'M18 90L55 72L86 62L86 90M55 72L74 80L64 90',h:[96,58]},
  cuad:{d:'M55 22V54V90M55 54L58 72L46 58M55 28L46 57M55 28L76 22',h:[55,13]},
  glut:{d:'M24 86L56 86L64 64L84 68M56 86L74 76L64 66M28 85L60 72',h:[15,85]},
  isq:{d:'M40 87H92L94 78M40 87L52 76L58 88M40 87L62 62M60 64L90 80',h:[68,56]},
  pect:{d:'M62 24V56L56 90M62 56L70 90M62 28H44V12M62 28L70 50',h:[63,15],x:'<path d="M38 6V92" stroke="#9a9aa2" stroke-width="5"/>'},
  gem:{d:'M38 34L60 58L48 72L46 90M60 58L92 90M38 34L22 36',h:[33,25],x:'<path d="M16 6V92" stroke="#9a9aa2" stroke-width="5"/>'},
  dors:{d:'M100 90H78L76 68L44 76L20 68',h:[36,82],x:'<rect x="8" y="70" width="26" height="20" fill="#d8d8d3"/>'},
  homb:{d:'M60 24V58L52 90M60 58L68 90M66 30L38 36M54 30L46 44L50 36',h:[60,15]},
  tric:{d:'M60 24V58L54 90M60 58L66 90M60 28L63 8L52 28M58 30L70 14L64 9',h:[56,15]},
  flexc:{d:'M30 90L32 68L56 72L80 90H100M56 72L54 40M54 46L36 66',h:[54,31]},
  gato:{d:'M30 90V64Q54 42 78 64V90',h:[23,60],x:'<path d="M32 68Q54 84 76 68" stroke="#9a9aa2" stroke-width="2.5" stroke-dasharray="4 4" fill="none"/>'}
};
function pic(e, c = 'pic') {
  const k = String(e.id).replace(/^s_/, ''), im = e.img || IMG[k];
  if (im) return `<span class="${c}"><img src="img/${im}.${WEBP.has(im) ? 'webp' : 'jpg'}" alt="${esc(e.n)}" loading="lazy"></span>`;
  const p = PG[e.pg || k]; if (!p) return `<span class="${c} none"></span>`;
  return `<span class="${c}"><svg viewBox="0 0 120 100" role="img" aria-label="${esc(e.n)}"><path d="M4 92H116" stroke="#e2e2dd" stroke-width="2"/>${p.x || ''}<path d="${p.d}" fill="none" stroke="#1b1c22" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p.h[0]}" cy="${p.h[1]}" r="7" fill="#1b1c22"/></svg></span>`;
}

// ---------- Construcción de la sesión paso a paso ----------
function build(day, mode) {
  const st = [];
  planOf(day, mode).b.forEach((b, bi) => {
    const one = (e, set, of, rd, R) => st.push({k: e.ph ? 'int' : e.t ? 'time' : 'rep', e, bi, b, set, of, rd, R, dur: e.ph ? tot(e.ph) : e.t ? e.t * (e.sdT ? 2 : 1) : 0});
    if (b.k === 'stretch') { b.it.forEach(id => { const s = S[id]; st.push({k:'str', e:{id:'s_' + id, ...s}, bi, b, dur: s.t || (s.sd ? 70 : 35)}); }); return; }
    const es = b.it.map(exOf(b, mode));
    if (b.k === 'straight' || b.k === 'opt') {
      es.forEach((e, j) => { for (let s = 1; s <= e.sets; s++) { one(e, s, e.sets); if (!(j === es.length - 1 && s === e.sets)) st.push({k:'rest', bi, b, dur: b.rest || 60, l:'Descanso'}); } });
      return;
    }
    if (b.k === 'super') {
      const R = Math.max(...es.map(e => e.sets));
      for (let r = 1; r <= R; r++) {
        const l = es.filter(e => e.sets >= r);
        l.forEach((e, j) => { one(e, r, e.sets, r, R); if (j < l.length - 1) st.push({k:'rest', bi, b, dur:10, l:'Cambio'}); else if (r < R) st.push({k:'rest', bi, b, dur: b.rest || 60, l:'Descanso · fin de vuelta ' + r}); });
      }
      return;
    }
    es.forEach(e => one(e, 1, 1));
  });
  return st;
}

// ---------- Historial de cada ejercicio ----------
const setsFor = id => logs.filter(l => l.sets && l.sets[id] && l.sets[id].some(x => x && x.r != null)).map(l => l.sets[id]);
const lastFor = id => setsFor(id)[0] || null;
const lastTxt = (e, a) => { const v = a.filter(x => x && x.r != null); if (!v.length) return ''; const kg = v.map(x => x.kg).filter(x => x != null && x !== ''); return v.map(x => x.r).join(' · ') + (e.w && kg.length ? ' — ' + [...new Set(kg)].join('/') + ' kg' : ''); };
const allMax = (e, a) => a && rmax(e) > 0 && a.filter(x => x && x.r != null).length >= e.sets && a.every(x => !x || x.r >= rmax(e));
const goUp = (e, a) => e.w && !e.lad && allMax(e, a);
// Escalera: todas las series al máximo dos sesiones seguidas
const ladUp = e => { if (!e.lad || lvOf(e.lad) >= 3) return false; const h = setsFor(e.id); return h.length >= 2 && allMax(e, h[0]) && allMax(e, h[1]); };
const lvTxt = e => e.lad ? `Nivel ${lvOf(e.lad) + 1} · ${LAD[e.lad].l[lvOf(e.lad)]}` : '';

// ---------- Vista Hoy ----------
let sel = dk(new Date()), selMode = cfg.lastMode || 'full', INFO = [];
function renderTop() {
  const st = streak();
  $('#streak').innerHTML = `🔥 ${st}<small style="font:600 13px Barlow;color:var(--mut)">${st == 1 ? 'semana' : 'semanas'}</small>`;
  const n = weekCount(monday(new Date()));
  $('#goal').innerHTML = `<div class="gt"><b>${n} de ${cfg.goal}</b><span>sesiones esta semana${deloadOn() ? ' · descarga' : ''}</span></div>
   <div class="segs">${Array.from({length: Math.max(cfg.goal, n)}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div><p>${esc(motivation())}</p>`;
}
function modeOfDay(date) { const l = logs.find(x => x.date === date); return l ? (l.mode || 'full') : null; }
function renderHome() {
  renderTop();
  const td = ymd(new Date()), m0 = monday(new Date());
  $('#week').innerHTML = DN.map((k, i) => { const d = addDays(m0, i), md = modeOfDay(ymd(d));
    return `<button data-d="${k}" class="${k === sel ? 'sel ' : ''}${ymd(d) === td ? 'td' : ''}" aria-label="${DL[k]}${md ? ', hecho' : ''}">${DS[i]}<small>${d.getDate()}</small><i style="${md ? 'background:' + MODES[md].c : ''}"></i></button>`; }).join('');
  // Avisos
  let bn = '';
  const rs = lsGet(RK);
  if (rs && PLANS[rs.mode || 'full'] && PLANS[rs.mode || 'full'][rs.day]) bn += `<div class="banner"><b>Tienes a medias: ${esc(planOf(rs.day, rs.mode || 'full').t)}</b><button class="btn" data-a="resume">Continuar</button><button class="btn ghost" data-a="drop">Descartar</button></div>`;
  if (deferredInstall) bn += `<div class="banner"><b>Instala la app en tu móvil para abrirla como una app más</b><button class="btn" data-a="install">Instalar</button></div>`;
  if (needsDeload() && !deloadOn()) bn += `<div class="banner"><b>Llevas 5 semanas entrenando: toca semana de descarga (2 series en lugar de 3)</b><button class="btn" data-a="deloadon">Activar esta semana</button></div>`;
  const bd = cfg.lastBackup ? Math.floor((Date.now() - cfg.lastBackup) / 864e5) : null;
  if (logs.length >= 3 && (bd == null || bd >= 30)) bn += `<div class="banner"><b>${bd == null ? 'Aún no has hecho ninguna copia de seguridad' : 'Tu última copia es de hace ' + bd + ' días'}</b><button class="btn" data-a="export">Hacer copia</button></div>`;
  $('#banners').innerHTML = bn;
  // Tarjeta principal
  const act = isAct(sel), mode = act ? 'full' : selMode, p = planOf(sel, mode), isT = sel === dk(new Date());
  const dDate = ymd(addDays(m0, DN.indexOf(sel))), doneHere = logs.filter(l => l.date === dDate);
  let h = `<div class="k">${DL[sel]}${isT ? ' · hoy' : ''}${p.min ? ' · ' + p.min : ''}</div>`;
  if (!act) h += `<div class="modes" role="group" aria-label="Modalidad">${['full','expres','cali'].map(m => `<button data-mode="${m}" aria-pressed="${m === mode}">${MODES[m].n}</button>`).join('')}</div>`;
  h += `<h2>${esc(p.t)}</h2><p>${esc(p.sub)}</p>`;
  if (!act && sel === 'lun' && mode === 'cali') h += `<p class="note">El Circuito total es igual en las dos versiones del plan.</p>`;
  if (p.note) h += `<p class="note">${esc(p.note)}</p>`;
  if (doneHere.length) h += `<span class="done-tag">✓ Hecho: ${doneHere.map(l => esc(l.title)).join(', ')}</span>`;
  if (p.b.length && sel !== 'sab') h += `<div class="chips">${p.b.map(b => `<span>${esc(b.l)}</span>`).join('')}</div><button class="big" data-a="start">Empezar</button>`;
  if (sel === 'sab') h += `<div class="row"><button class="big" data-a="start">Elíptica</button><button class="big" data-a="act" data-n="MTB">MTB</button><button class="big" data-a="act" data-n="Pádel">Pádel</button></div>`;
  if (sel === 'dom') h += `<div class="row"><button class="big" data-a="act" data-n="Paseo tranquilo">Apuntar paseo</button></div>`;
  const H = $('#hero'); H.className = 'hero' + (act ? ' calm' : ' m-' + mode); H.innerHTML = h;
  // Lista de ejercicios
  INFO = [];
  const row = (e, sp, sm) => { INFO.push({e, sp}); return `<button class="ex" data-a="info" data-i="${INFO.length - 1}">${pic(e, 'th')}<span class="tx"><b>${esc(e.n)}${e.nw ? '<span class="new">NUEVO</span>' : ''}</b>${sm}</span><span class="sp">${esc(sp)}</span></button>`; };
  $('#plan').innerHTML = p.b.map(b => {
    const rows = b.k === 'stretch'
      ? b.it.map(id => row({id:'s_' + id, ...S[id]}, S[id].sd ? '35 s/lado' : (S[id].t || 35) + ' s', `<small>${esc(S[id].tip)}</small>`)).join('')
      : b.it.map(exOf(b, mode)).map(e => {
          const a = lastFor(e.id), lt = a ? lastTxt(e, a) : '';
          let sm = e.lad ? `<span class="lv">${esc(lvTxt(e))}${ladUp(e) ? ' · <span class="up">toca subir de nivel</span>' : ''}</span>` : '';
          sm += lt ? `<small>Última vez: ${esc(lt)}${goUp(e, a) ? ' · <span class="up">toca subir peso</span>' : ''}</small>` : e.tip && !e.lad ? `<small>${esc(e.tip)}</small>` : '';
          return row(e, spec(e), sm);
        }).join('');
    const nt = b.k === 'super' ? 'uno tras otro, descanso al final de la vuelta' : b.k === 'straight' ? '60 s de descanso entre series' : b.k === 'warm' || b.k === 'stretch' || b.k === 'opt' ? 'se puede saltar' : '';
    return `<div class="blk"><h3>${esc(b.l)}<small>${nt}</small></h3>${rows}</div>`;
  }).join('');
}

// ---------- Semana de descarga (cada 5 semanas) ----------
function needsDeload() {
  if (!logs.length) return false;
  const from = cfg.lastDeload ? addDays(parseYmd(cfg.lastDeload), 7) : monday(parseYmd(logs[logs.length - 1].date));
  return (monday(new Date()) - from) / 864e5 / 7 >= 5;
}

// ---------- Calendario ----------
let calMode = 'month', calRef = new Date(), calSel = ymd(new Date());
function legend() { return ['full','expres','cali','act'].map(m => `<span><i style="background:${MODES[m].c}"></i>${MODES[m].n}</span>`).join(''); }
function renderCal() {
  document.querySelectorAll('#calmode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cm === calMode));
  $('#legend').innerHTML = legend();
  const td = ymd(new Date()), byDate = {};
  logs.forEach(l => (byDate[l.date] = byDate[l.date] || []).push(l));
  const col = d => { const a = byDate[d]; return a ? MODES[a[a.length - 1].mode || 'full'].c : null; };
  if (calMode === 'month') {
    const y = calRef.getFullYear(), m = calRef.getMonth(), first = new Date(y, m, 1, 12), start = monday(first);
    $('#callabel').textContent = first.toLocaleDateString('es-ES', {month:'long', year:'numeric'});
    let h = DS.map(d => `<div class="h">${d}</div>`).join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), k = ymd(d), c = col(k), n = (byDate[k] || []).length;
      if (i >= 35 && d.getMonth() !== m) break;
      h += `<button data-day="${k}" class="${d.getMonth() !== m ? 'out ' : ''}${c ? 'done ' : ''}${k === td ? 'td ' : ''}${k === calSel ? 'sel' : ''}" style="${c ? 'background:' + c : ''}" aria-label="${d.getDate()}${c ? ', hecho' : ''}">${d.getDate()}${n > 1 ? `<em>${'<i></i>'.repeat(Math.min(n, 3))}</em>` : ''}</button>`;
    }
    $('#calgrid').innerHTML = `<div class="month">${h}</div>`;
    const inMonth = logs.filter(l => { const d = parseYmd(l.date); return d.getMonth() === m && d.getFullYear() === y; });
    $('#cstats').innerHTML = `<div><b>${new Set(inMonth.map(l => l.date)).size}</b><span>días entrenados este mes</span></div><div><b>${Math.round(inMonth.reduce((a, l) => a + (l.dur || 0), 0) / 60)}</b><span>minutos este mes</span></div><div><b>${bestStreak()}</b><span>mejor racha (semanas)</span></div>`;
  } else {
    const m0 = monday(calRef), m6 = addDays(m0, 6);
    $('#callabel').textContent = m0.getDate() + ' ' + m0.toLocaleDateString('es-ES', {month:'short'}) + ' – ' + m6.getDate() + ' ' + m6.toLocaleDateString('es-ES', {month:'short'});
    $('#calgrid').innerHTML = `<div class="wk">${DN.map((k, i) => {
      const d = addDays(m0, i), ds = ymd(d), a = byDate[ds] || [], c = col(ds), plan = PLANS.full[k];
      const t = a.length ? a.map(l => esc(l.title)).join(' + ') : esc(plan.t);
      const sub = a.length ? a.map(l => MODES[l.mode || 'full'].n).join(' · ') : ds > td ? 'Pendiente' : ds === td ? 'Hoy' : (plan.act && k === 'dom' ? 'Descanso' : 'Sin hacer');
      const st = a.length ? Math.round(a.reduce((x, l) => x + (l.dur || 0), 0) / 60) + ' min' : '';
      return `<button data-day="${ds}" class="${ds === td ? 'td ' : ''}${ds === calSel ? 'sel' : ''}" style="${c ? 'border-left-color:' + c : ''}"><span class="dn">${DS[i]}<small>${d.getDate()}</small></span><span class="t"><b>${t}</b><span>${sub}</span></span><span class="st">${a.length ? '✓ ' + st : ''}</span></button>`;
    }).join('')}</div>`;
    const wl = logs.filter(l => l.date >= ymd(m0) && l.date <= ymd(m6));
    $('#cstats').innerHTML = `<div><b>${weekCount(m0)}/${cfg.goal}</b><span>sesiones de la semana</span></div><div><b>${Math.round(wl.reduce((a, l) => a + (l.dur || 0), 0) / 60)}</b><span>minutos</span></div><div><b>${streak()}</b><span>racha actual (semanas)</span></div>`;
  }
  renderDay();
}
function logItem(l) {
  const det = Object.entries(l.sets || {}).map(([id, a]) => { const v = (a || []).filter(Boolean); if (!v.length) return ''; const e = X[id] || {}; const t = v.map(x => x.s != null ? mmss(x.s) : x.r + (x.kg != null && x.kg !== '' && e.w ? '×' + x.kg + 'kg' : '')).join(' · '); return `<div><b>${esc((l.names && l.names[id]) || e.n || id)}</b><span>${esc(t)}</span></div>`; }).join('');
  return `<li><details><summary><i style="background:${MODES[l.mode || 'full'].c}"></i><b>${esc(l.title)}</b><span class="d">${Math.round((l.dur || 0) / 60)} min</span><small>${esc(MODES[l.mode || 'full'].n)}${l.n ? ' · ' + l.n + ' series/bloques' : ''}${l.manual ? ' · apuntado a mano' : ''}</small></summary><div class="det">${det || '<div><span>Sin detalle de series</span></div>'}<button class="btn ghost" data-a="del" data-id="${esc(l.id)}">Borrar este registro</button></div></details></li>`;
}
function renderDay() {
  const a = logs.filter(l => l.date === calSel), d = parseYmd(calSel), future = calSel > ymd(new Date());
  $('#dayd').innerHTML = `<h3>${esc(d.toLocaleDateString('es-ES', {weekday:'long', day:'numeric', month:'long'}))}</h3>${a.length ? `<ul class="hist">${a.map(logItem).join('')}</ul>` : `<p class="empty">${future ? 'Este día aún no ha llegado.' : 'Sin entreno este día.'}</p>`}${future ? '' : `<button class="btn ghost" data-a="manual" style="width:100%;margin-top:8px">+ Marcar como hecho</button>`}`;
}

// ---------- Ajustes ----------
let deferredInstall = null;
function renderSet() {
  const bd = cfg.lastBackup ? new Date(cfg.lastBackup).toLocaleDateString('es-ES', {day:'numeric', month:'long', year:'numeric'}) : 'nunca';
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const notifTxt = perm === 'unsupported' ? 'Este navegador no permite notificaciones.' : perm === 'denied' ? 'Las notificaciones están bloqueadas. Actívalas en los ajustes de Android para esta app.' : cfg.notif && perm === 'granted' ? 'Activadas. Te avisaremos si un día de entreno no has entrenado (Android decide el momento exacto).' : 'Desactivadas.';
  $('#vset').innerHTML = `
  <div class="set"><h3>Objetivo semanal</h3><p>Sesiones por semana para mantener la racha. Cuentan también el paseo, el cardio largo, MTB y pádel.</p>
    <div class="stepper"><button data-a="goal" data-d="-1" aria-label="Menos">−</button><b>${cfg.goal}</b><button data-a="goal" data-d="1" aria-label="Más">+</button><span style="color:var(--mut)">sesiones / semana</span></div></div>
  <div class="set"><h3>Recordatorio diario</h3><p>Lunes a viernes a las 8:00, en tu Google Calendar. Es lo más fiable: avisa aunque no abras la app.</p>
    <div class="acts"><a class="btn" href="${gcalUrl()}" target="_blank" rel="noopener">Añadir a Google Calendar</a><button class="btn ghost" data-a="ics">Descargar .ics</button></div>
    <p style="font-size:13px">Al guardarlo en Google Calendar, revisa que la notificación esté en «a la hora del evento».</p></div>
  <div class="set"><div class="sw"><span><h3>Avisos de la app</h3></span><button role="switch" aria-checked="${!!(cfg.notif && perm === 'granted')}" data-a="notif" aria-label="Avisos de la app"></button></div><p>${notifTxt}</p></div>
  <div class="set"><div class="sw"><span><h3>Semana de descarga</h3></span><button role="switch" aria-checked="${deloadOn()}" data-a="deload" aria-label="Semana de descarga"></button></div><p>Las mismas sesiones con 2 series en lugar de 3, sin subir nivel ni peso. Recomendada cada 5 semanas o si te notas muy cansado. Se desactiva sola al acabar la semana.</p></div>
  <div class="set"><h3>Niveles de calistenia</h3><p>Sube de nivel cuando hagas todas las series al máximo dos sesiones seguidas. La app te avisa.</p>
    ${Object.entries(LAD).map(([k, L]) => `<div class="ladr"><span><b>${esc(L.n)}</b><small>Nivel ${lvOf(k) + 1} · ${esc(L.l[lvOf(k)])}</small></span><div class="stepper"><button data-a="lv" data-k="${k}" data-d="-1" aria-label="Bajar nivel">−</button><button data-a="lv" data-k="${k}" data-d="1" aria-label="Subir nivel">+</button></div></div>`).join('')}</div>
  <div class="set"><h3>Copia de seguridad</h3><p>Tus datos viven solo en este móvil. Guarda una copia en Google Drive o envíatela; con ella lo recuperas todo en otro móvil.</p><p><b style="color:var(--ink)">Última copia:</b> ${esc(bd)} · ${logs.length} registros</p>
    <div class="acts"><button class="btn" data-a="export">Exportar copia</button><button class="btn ghost" data-a="import">Importar copia</button></div></div>
  <div class="set"><div class="sw"><span><h3>Sonido</h3></span><button role="switch" aria-checked="${cfg.snd}" data-a="snd" aria-label="Sonido"></button></div><p>Pitidos en la cuenta atrás y al cambiar de fase.</p></div>
  <div class="set"><h3>Actualizaciones</h3><p>La app no cambia sola: solo se actualiza cuando tú lo pides aquí. Versión instalada: <b style="color:var(--ink)">${verNum(verNow)}</b></p>
    ${verNew ? `<p><b style="color:var(--ink)">Hay una versión nueva (${verNum(verNew)}).</b></p><div class="acts"><button class="btn" data-a="updgo">Actualizar ahora</button></div>` : '<div class="acts"><button class="btn ghost" data-a="updchk">Buscar actualización</button></div>'}</div>
  ${deferredInstall ? '<div class="set"><h3>Instalar</h3><p>Añade la app a tu pantalla de inicio.</p><button class="btn" data-a="install">Instalar app</button></div>' : ''}`;
}

// ---------- Recordatorio en el calendario ----------
function nextWeekday() { const d = new Date(); d.setHours(12); if (new Date().getHours() >= 8) d.setDate(d.getDate() + 1); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return d; }
const appUrl = () => location.origin + location.pathname;
function gcalUrl() {
  const d = nextWeekday(), ds = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Madrid';
  const q = new URLSearchParams({action:'TEMPLATE', text:'🏋️ Entreno · Mi entreno', dates:`${ds}T080000/${ds}T081500`, ctz:tz, recur:'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', details:'Abre tu app y elige: Tengo tiempo, No tengo tiempo o Calistenia.\n' + appUrl()});
  return 'https://calendar.google.com/calendar/render?' + q.toString();
}
function downloadIcs() {
  const d = nextWeekday(), ds = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()), now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mi entreno//ES','BEGIN:VEVENT','UID:mi-entreno-recordatorio@app','DTSTAMP:' + now,'DTSTART:' + ds + 'T080000','DTEND:' + ds + 'T081500','RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR','SUMMARY:🏋️ Entreno · Mi entreno','DESCRIPTION:Abre tu app: ' + appUrl(),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Hora de entrenar','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  dl(new Blob([ics], {type:'text/calendar'}), 'recordatorio-entreno.ics');
}
function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }

// ---------- Copia de seguridad ----------
async function exportData() {
  const data = {app:'mi-entreno', v:1, exported:new Date().toISOString(), logs, cfg:{...cfg, lastBackup:null}};
  const name = 'mi-entreno-copia-' + ymd(new Date()) + '.json', blob = new Blob([JSON.stringify(data)], {type:'application/json'});
  const file = new File([blob], name, {type:'application/json'});
  let ok = false;
  if (navigator.canShare && navigator.canShare({files:[file]})) {
    try { await navigator.share({files:[file], title:'Copia de Mi entreno'}); ok = true; } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (!ok) dl(blob, name);
  cfg.lastBackup = Date.now(); saveCfg(); toast('Copia creada'); renderAll();
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result); if (d.app !== 'mi-entreno' || !Array.isArray(d.logs)) throw 0;
      const ids = new Set(logs.map(l => l.id)), add = d.logs.filter(l => l && l.id && !ids.has(l.id));
      modal(`<h3>Importar copia</h3><p>La copia tiene ${d.logs.length} registros (${add.length} nuevos para este móvil). Se añadirán a los que ya tienes y se recuperarán tus ajustes y niveles.</p><div class="acts"><button class="btn" data-a="impok">Importar</button><button class="btn ghost" data-a="mx">Cancelar</button></div>`);
      pendingImport = {add, cfg:d.cfg};
    } catch (e) { toast('Ese archivo no es una copia de Mi entreno'); }
  };
  r.readAsText(file);
}
let pendingImport = null;

// ---------- Sonido, vibración, pantalla encendida ----------
let ac;
const beep = (f = 880, d = .12, v = .3) => { if (!cfg.snd) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .03); } catch (e) {} };
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let wl = null; const wake = async () => { try { wl = await navigator.wakeLock.request('screen'); } catch (e) {} };

// ---------- Entreno a pantalla completa ----------
let R = null, tk = null; const C = 2 * Math.PI * 45;
const runMode = s => s.k === 'rest' ? 'rest' : (s.b.k === 'warm' || s.b.k === 'stretch' || s.b.k === 'act') ? 'calm' : 'go';
function startRun(day, mode, saved) {
  if (isAct(day)) mode = 'full';
  R = {day, mode, i:0, log:{sets:{}, n:0, names:{}}, start:Date.now(), ...(saved || {})};
  R.st = build(day, R.mode);
  if (R.i >= R.st.length) R.i = 0;
  $('#run').hidden = false; document.body.style.overflow = 'hidden'; beep(660, .01, .001); wake();
  clearInterval(tk); tk = setInterval(tick, 200); enter(R.i);
}
function persist() { lsSet(RK, {day:R.day, mode:R.mode, i:R.i, log:R.log, start:R.start}); }
function enter(i) {
  R.i = i; const s = R.st[i]; R.bk = null; R.sw = 0; R.ph = -1; R.paused = false;
  R.lead = s.k === 'time' && !s.e.c ? 3 : 0; R.endAt = s.dur ? Date.now() + (s.dur + R.lead) * 1000 : null;
  $('#run').dataset.m = runMode(s);
  $('#rblk').textContent = s.b.l; $('#rpos').textContent = (i + 1) + ' de ' + R.st.length; $('#rprog').style.width = (i / R.st.length * 100) + '%';
  const skip = $('#rskip'); skip.hidden = !(s.b.k === 'warm' || s.b.k === 'stretch' || s.b.k === 'opt');
  skip.textContent = s.b.k === 'warm' ? 'Saltar calentamiento' : s.b.k === 'opt' ? 'Saltar lo opcional' : 'Saltar estiramientos';
  $('#roktx').textContent = {rep:'Serie hecha', time:'Hecho', rest:'Saltar descanso', str:'Siguiente', int:'Terminar'}[s.k];
  if (s.k === 'rep' && s.of === 1) $('#roktx').textContent = 'Hecho';
  const kick = s.rd ? `Vuelta ${s.rd} de ${s.R}` : s.of > 1 ? `Serie ${s.set} de ${s.of}` : '';
  const ring = `<div class="ring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="45"/><circle class="fg" id="rg" cx="50" cy="50" r="45" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div class="rc"><b id="big"></b><span id="sub"></span></div></div>`;
  let h = '';
  if (s.k === 'rep') {
    const e = s.e, a = lastFor(e.id), cur = R.log.sets[e.id] || [], prev = cur[s.set - 2];
    const r0 = cur[s.set - 1]?.r ?? a?.[s.set - 1]?.r ?? (rmax(e) || '');
    const kg0 = cur[s.set - 1]?.kg ?? prev?.kg ?? a?.[s.set - 1]?.kg ?? a?.find(x => x && x.kg != null)?.kg ?? (e.w ? 5 : '');
    h = `<div class="kick">${kick}</div>${rpic(e)}<h2>${esc(e.n)}</h2>${e.lad ? `<p class="lvr">${esc(lvTxt(e))}</p>` : ''}<div class="tgt"><b>${esc(e.reps)}</b><span>reps${e.sd ? ' ' + esc(e.sd) : ''}</span></div>${e.tip ? `<p class="tip">${esc(e.tip)}</p>` : ''}
    <div class="logs"><label>Reps hechas<div class="num"><button data-f="ir" data-d="-1" aria-label="Menos">−</button><input id="ir" inputmode="numeric" value="${esc(r0)}"><button data-f="ir" data-d="1" aria-label="Más">+</button></div></label>${e.w ? `<label>Kg<div class="num"><button data-f="ik" data-d="-1" aria-label="Menos">−</button><input id="ik" inputmode="decimal" value="${esc(kg0)}"><button data-f="ik" data-d="1" aria-label="Más">+</button></div></label>` : ''}</div>
    ${a ? `<p class="last">Última vez: ${esc(lastTxt(e, a))}</p>` : ''}${goUp(e, a) ? '<p class="hint">Llegaste al máximo en todas: prueba a subir peso</p>' : ''}${ladUp(e) ? '<p class="hint">Dos sesiones al máximo: toca subir de nivel (en Ajustes)</p>' : ''}`;
  } else if (s.k === 'rest') {
    const n = R.st[i + 1];
    h = `<div class="kick">${esc(s.l)}</div>${ring}${n ? `<div class="next nx">${pic(n.e, 'th')}<span>Siguiente<b>${esc(n.e.n)}</b>${n.k === 'rep' ? esc(n.e.reps + ' reps' + (n.e.sd ? ' ' + n.e.sd : '')) : n.dur ? mmss(n.dur) : ''}${n.rd ? ' · vuelta ' + n.rd : n.of > 1 ? ' · serie ' + n.set + '/' + n.of : ''}</span></div>` : ''}<button class="pill" data-a="plus">+15 s</button>`;
  } else {
    const e = s.e;
    h = `<div class="kick">${kick || (s.k === 'str' ? 'Estiramiento' : s.k === 'int' ? 'Intervalos' : esc(s.b.l))}</div>${rpic(e, 'pic sm')}<h2>${esc(e.n)}</h2>${e.lad ? `<p class="lvr">${esc(lvTxt(e))}</p>` : ''}${ring}${e.tip ? `<p class="tip">${esc(e.tip)}</p>` : ''}`;
  }
  $('#rmain').innerHTML = h; $('#rmain').scrollTop = 0;
  if (s.k !== 'rep' && s.k !== 'rest' && R.st[i - 1]?.k !== 'rest' && i > 0) vib(150);
  setPause(); tick(); persist();
}
// Imagen del entreno: al tocarla abre la ficha (vídeo y animación); al cerrarla se vuelve al contador
const rpic = (e, c) => `<button class="picb" data-a="rinfo" aria-label="Ver ficha de ${esc(e.n)}">${pic(e, c)}<span class="ib" aria-hidden="true">i</span></button>`;
function setPause() { const s = R.st[R.i]; $('#rpause').innerHTML = R.paused ? IC.play : IC.pause; $('#rpause').style.visibility = s.dur ? 'visible' : 'hidden'; $('#rsnd').innerHTML = cfg.snd ? IC.on : IC.off; }
function tick() {
  if (!R) return; const s = R.st[R.i]; $('#relap').textContent = mmss((Date.now() - R.start) / 1000);
  if (!s.dur) return;
  const rem = R.paused ? R.pl : (R.endAt - Date.now()) / 1000, big = $('#big'), sub = $('#sub'), rg = $('#rg'); if (!big) return;
  if (rem > s.dur) { const l = Math.ceil(rem - s.dur); big.textContent = l; sub.textContent = 'Prepárate'; rg.style.strokeDashoffset = 0; if (!R.paused && R.bk !== 'L' + l) { R.bk = 'L' + l; beep(520); } return; }
  let left = rem, frac = rem / s.dur, label = s.k === 'time' && !s.e.c ? '¡Dale!' : s.k === 'rest' ? 'de descanso' : '';
  if (s.k === 'int') { const el = s.dur - rem; let acc = 0, k = 0; for (; k < s.e.ph.length - 1 && el >= acc + s.e.ph[k].s; k++) acc += s.e.ph[k].s; const p = s.e.ph[k]; left = acc + p.s - el; frac = left / p.s; label = `${p.l} · ${k + 1} de ${s.e.ph.length} · quedan ${mmss(rem)}`; if (R.ph !== k) { if (R.ph >= 0) { beep(990, .35); vib([200, 100, 200]); } R.ph = k; } }
  if ((s.k === 'str' && s.e.sd) || (s.k === 'time' && s.e.sdT)) { const hf = s.dur / 2; if (rem > hf) { left = rem - hf; frac = left / hf; label = 'Primer lado'; } else { left = rem; frac = rem / hf; label = 'Cambia de lado'; if (!R.sw) { R.sw = 1; beep(880); setTimeout(() => beep(880), 220); vib(200); } } }
  big.textContent = mmss(left); sub.textContent = label; rg.style.strokeDashoffset = C * (1 - Math.max(0, Math.min(1, frac)));
  const sec = Math.ceil(rem); if (!R.paused && sec <= 3 && sec >= 1 && R.bk !== sec) { R.bk = sec; beep(660); }
  if (!R.paused && rem <= 0) { beep(990, .45); vib([300, 100, 300]); record(s, s.dur); next(); }
}
function record(s, secs) {
  const e = s.e; if (s.k === 'rest' || s.k === 'str') return;
  const a = R.log.sets[e.id] = R.log.sets[e.id] || []; R.log.names[e.id] = e.n;
  if (s.k === 'rep') { const r = parseFloat($('#ir').value), kg = $('#ik') ? parseFloat(String($('#ik').value).replace(',', '.')) : null; a[s.set - 1] = {r: isNaN(r) ? rmax(e) : r, kg: kg == null || isNaN(kg) ? null : kg}; }
  else a[s.set - 1] = {s: Math.round(secs)};
  R.log.n = Object.values(R.log.sets).reduce((t, x) => t + x.filter(Boolean).length, 0);
}
function next() { if (R.i + 1 >= R.st.length) return finish(); enter(R.i + 1); }
function done() { const s = R.st[R.i]; if (s.dur) { const rem = R.paused ? R.pl : (R.endAt - Date.now()) / 1000; record(s, Math.max(0, Math.min(s.dur, s.dur - rem))); } else record(s); beep(990, .1); next(); }
function finish(save = true) {
  clearInterval(tk); const r = R; R = null; lsSet(RK, null);
  const p = planOf(r.day, r.mode), mode = isAct(r.day) ? 'act' : r.mode, before = streak();
  if (save && r.log.n > 0) putLog({id:'L' + Date.now(), date:ymd(new Date(r.start)), day:r.day, mode, title:p.t, start:r.start, end:Date.now(), dur:Math.round((Date.now() - r.start) / 1000), n:r.log.n, sets:r.log.sets, names:r.log.names});
  try { wl && wl.release(); } catch (e) {}
  if (save && r.log.n > 0) {
    const n = weekCount(monday(new Date())), st = streak();
    $('#run').dataset.m = 'go'; $('#rctl').hidden = true; $('#rskip').hidden = true; $('#rpause').style.visibility = 'hidden';
    $('#rmain').innerHTML = `<div class="sum"><div class="kick">Sesión terminada · ${esc(MODES[mode].n)}</div><h2>¡Hecho! ${esc(p.t)}</h2><div class="stats"><div><b>${Math.round((Date.now() - r.start) / 60000)}</b><span>minutos</span></div><div><b>${n}/${cfg.goal}</b><span>sesiones esta semana</span></div><div><b>🔥 ${st}</b><span>semanas de racha</span></div></div>${st > before ? '<p class="hint">¡Objetivo de la semana cumplido!</p>' : ''}<button class="big" data-a="close">Volver al inicio</button></div>`;
  } else closeRun();
  renderAll();
}
function closeRun() { $('#run').hidden = true; $('#rctl').hidden = false; document.body.style.overflow = ''; }

// ---------- Utilidades de interfaz ----------
function modal(h) { $('#mbox').innerHTML = h; $('#modal').hidden = false; }
const hideModal = () => { $('#modal').hidden = true; $('#mbox').innerHTML = ''; };
// Ficha del ejercicio: imagen y, deslizando, el muñeco animado; botón de vídeo de técnica
const ytUrl = e => 'https://www.youtube.com/results?search_query=' + encodeURIComponent((String(e.id).startsWith('s_') ? 'estiramiento ' : '') + e.n.replace(/ ·.*$/, '') + ' técnica correcta');
function infoModal(f) {
  const e = f.e, anim = window.Fig && Fig.has(e.id);
  modal(`<div class="car"><div class="track" id="ctrack"><div class="sl">${pic(e, 'pv')}<span class="tag">Imagen</span></div>${anim ? `<div class="sl"><svg class="pv" id="canim" role="img" aria-label="Animación: ${esc(e.n)}"></svg><span class="tag">Animación</span></div>` : ''}</div>
   ${anim ? `<button class="arr l" data-a="car" data-d="0" aria-label="Ver imagen" disabled>‹</button><button class="arr r" data-a="car" data-d="1" aria-label="Ver animación">›</button><div class="dots" aria-hidden="true"><i class="on"></i><i></i></div>` : ''}</div>
   <h3>${esc(e.n)}</h3><p><b>${esc(f.sp)}</b>${e.tip ? ' · ' + esc(e.tip) : ''}</p>
   <a class="btn vid" href="${ytUrl(e)}" target="_blank" rel="noopener">▶ Ver vídeo de técnica</a>
   ${e.lad ? `<p><b style="color:var(--cali)">${esc(lvTxt(e))}</b>${ladUp(e) ? ' · <span class="up">toca subir de nivel</span>' : ''}</p><div class="acts"><button class="btn ghost" data-a="lv" data-k="${e.lad}" data-d="1">Subir de nivel</button></div>` : ''}
   <div class="acts"><button class="btn ghost" data-a="mx">Cerrar</button></div>`);
  if (!anim) return;
  Fig.mount($('#canim'), e.id);
  const tr = $('#ctrack');
  tr.addEventListener('scroll', () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); document.querySelectorAll('#mbox .dots i').forEach((d, j) => d.classList.toggle('on', i === j)); document.querySelectorAll('#mbox .arr').forEach(b => b.disabled = +b.dataset.d === i); }, {passive: true});
}
let tt; function toast(m) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2600); }
let view = 'hoy';
function show(v) { view = v; document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('#vhoy').hidden = v !== 'hoy'; $('#vcal').hidden = v !== 'cal'; $('#vset').hidden = v !== 'set'; renderAll(); scrollTo(0, 0); }
function renderAll() { renderHome(); if (view === 'cal') renderCal(); if (view === 'set') renderSet(); }
let manualMode = 'full';
function manualModal() {
  const d = parseYmd(calSel), def = isAct(dk(d)) ? 'act' : manualMode;
  manualMode = def;
  modal(`<h3>Marcar como hecho</h3><p>${esc(d.toLocaleDateString('es-ES', {weekday:'long', day:'numeric', month:'long'}))}</p><div class="pick" id="mpick">${['full','expres','cali','act'].map(m => `<button data-a="mpick" data-m="${m}" aria-pressed="${m === def}"><i style="background:${MODES[m].c}"></i>${MODES[m].n}</button>`).join('')}</div><label>Minutos<input id="amin" inputmode="numeric" value="${def === 'expres' ? 30 : def === 'act' ? 45 : 40}"></label><div class="acts"><button class="btn" data-a="manok">Guardar</button><button class="btn ghost" data-a="mx">Cancelar</button></div>`);
}

// ---------- Eventos ----------
document.addEventListener('click', ev => {
  const t = ev.target.closest('button,a[data-a]'); if (!t) return;
  if (t.dataset.v) return show(t.dataset.v);
  if (t.dataset.d && t.closest('#week')) { sel = t.dataset.d; renderHome(); return; }
  if (t.dataset.mode) { selMode = cfg.lastMode = t.dataset.mode; saveCfg(); renderHome(); return; }
  if (t.dataset.cm) { calMode = t.dataset.cm; calRef = parseYmd(calSel); renderCal(); return; }
  if (t.dataset.day) { calSel = t.dataset.day; renderCal(); return; }
  if (t.dataset.f) { const inp = $('#' + t.dataset.f); const v = parseFloat(String(inp.value).replace(',', '.')) || 0; inp.value = Math.max(0, v + +t.dataset.d); return; }
  const a = t.dataset.a; if (!a) return;
  if (a === 'start') startRun(sel, selMode);
  if (a === 'resume') { const rs = lsGet(RK); if (rs) startRun(rs.day, rs.mode || 'full', rs); }
  if (a === 'drop') { lsSet(RK, null); renderHome(); }
  if (a === 'plus' && R) { R.endAt += 15000; if (R.paused) R.pl += 15; tick(); }
  if (a === 'close') closeRun();
  if (a === 'del') modal(`<h3>¿Borrar este registro?</h3><p>No se puede deshacer.</p><div class="acts"><button class="btn" data-a="delok" data-id="${esc(t.dataset.id)}">Borrar</button><button class="btn ghost" data-a="mx">Cancelar</button></div>`);
  if (a === 'delok') { delLog(t.dataset.id); hideModal(); renderAll(); }
  if (a === 'mx') hideModal();
  if (a === 'updchk') checkUpdate();
  if (a === 'updgo') applyUpdate();
  if (a === 'info') { const f = INFO[+t.dataset.i]; if (f) infoModal(f); }
  if (a === 'rinfo' && R) { const s = R.st[R.i]; infoModal({e: s.e, sp: s.k === 'rep' ? s.e.reps + ' reps' + (s.e.sd ? ' ' + s.e.sd : '') : s.dur ? mmss(s.dur) : ''}); }
  if (a === 'car') { const tr = $('#ctrack'); tr && tr.scrollTo({left: +t.dataset.d * tr.clientWidth, behavior: 'smooth'}); }
  if (a === 'act') modal(`<h3>${esc(t.dataset.n)}</h3><p>¿Cuántos minutos?</p><input id="amin" inputmode="numeric" value="${t.dataset.n === 'Paseo tranquilo' ? 30 : 60}"><div class="acts"><button class="btn" data-a="actok" data-n="${esc(t.dataset.n)}">Guardar</button><button class="btn ghost" data-a="mx">Cancelar</button></div>`);
  if (a === 'actok') { const m = parseFloat($('#amin').value) || 0, now = Date.now(), dd = addDays(monday(new Date()), DN.indexOf(sel)), d = dd > new Date() ? new Date() : dd; putLog({id:'L' + now, date:ymd(d), day:sel, mode:'act', title:(sel === 'sab' ? 'Cardio largo · ' : '') + t.dataset.n, start:now - m * 60000, end:now, dur:Math.round(m * 60), n:1, sets:{}}); hideModal(); renderAll(); toast('¡Apuntado!'); }
  if (a === 'manual') manualModal();
  if (a === 'mpick') { manualMode = t.dataset.m; document.querySelectorAll('#mpick button').forEach(b => b.setAttribute('aria-pressed', b === t)); }
  if (a === 'manok') { const m = parseFloat($('#amin').value) || 0, d = parseYmd(calSel), day = dk(d), mm = manualMode; const tt = mm === 'act' ? (PLANS.full[day].act ? PLANS.full[day].t : 'Actividad') : PLANS[mm][day].act ? MODES[mm].n : planOf(day, mm).t; const now = Date.now(); putLog({id:'L' + now, date:calSel, day, mode:mm, title:tt, start:d.getTime(), end:d.getTime() + m * 60000, dur:Math.round(m * 60), n:0, sets:{}, manual:1}); hideModal(); renderAll(); toast('Día marcado como hecho'); }
  if (a === 'exsave') { hideModal(); finish(true); }
  if (a === 'exdrop') { hideModal(); finish(false); }
  if (a === 'calprev' || a === 'calnext') { const k = a === 'calprev' ? -1 : 1; if (calMode === 'month') calRef = new Date(calRef.getFullYear(), calRef.getMonth() + k, 1, 12); else calRef = addDays(calRef, 7 * k); renderCal(); }
  if (a === 'goal') { cfg.goal = Math.min(7, Math.max(1, cfg.goal + +t.dataset.d)); saveCfg(); renderAll(); }
  if (a === 'lv') { const k = t.dataset.k; cfg.lv[k] = Math.min(3, Math.max(0, lvOf(k) + +t.dataset.d)); saveCfg(); renderAll(); if (!$('#modal').hidden) { hideModal(); toast(`${LAD[k].n}: nivel ${lvOf(k) + 1}`); } }
  if (a === 'deload' || a === 'deloadon') { const on = a === 'deloadon' ? true : !deloadOn(); cfg.deloadWeek = on ? ymd(monday(new Date())) : null; if (on) cfg.lastDeload = ymd(monday(new Date())); saveCfg(); renderAll(); toast(on ? 'Semana de descarga activada' : 'Semana de descarga desactivada'); }
  if (a === 'snd') { cfg.snd = !cfg.snd; saveCfg(); renderSet(); }
  if (a === 'export') exportData();
  if (a === 'import') $('#impfile').click();
  if (a === 'impok' && pendingImport) { logs = logs.concat(pendingImport.add); sortL(); saveLogs(); if (pendingImport.cfg) { Object.assign(cfg, pendingImport.cfg, {lastBackup: Date.now()}); selMode = cfg.lastMode || 'full'; saveCfg(); } pendingImport = null; hideModal(); renderAll(); toast('Copia importada'); }
  if (a === 'ics') downloadIcs();
  if (a === 'notif') toggleNotif();
  if (a === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall.userChoice.finally(() => { deferredInstall = null; renderAll(); }); }
});
$('#impfile').onchange = e => { const f = e.target.files[0]; if (f) importData(f); e.target.value = ''; };
$('#rok').onclick = () => R && done();
$('#rprev').onclick = () => R && enter(Math.max(0, R.i - 1));
$('#rpause').onclick = () => { if (!R) return; if (R.paused) { R.endAt = Date.now() + R.pl * 1000; R.paused = false; } else { R.pl = (R.endAt - Date.now()) / 1000; R.paused = true; } setPause(); tick(); };
$('#rsnd').onclick = () => { cfg.snd = !cfg.snd; saveCfg(); setPause(); };
$('#rskip').onclick = () => { if (!R) return; const bi = R.st[R.i].bi; let j = R.i; while (j < R.st.length && R.st[j].bi === bi) j++; j >= R.st.length ? finish() : enter(j); };
$('#rx').onclick = () => { if (!R) return closeRun(); modal(`<h3>¿Terminar aquí?</h3><p>${R.log.n ? 'Llevas ' + R.log.n + ' series o bloques hechos.' : 'Aún no has registrado nada.'}</p><div class="acts">${R.log.n ? '<button class="btn" data-a="exsave">Guardar lo hecho y salir</button>' : ''}<button class="btn ghost" data-a="exdrop">Salir sin guardar</button><button class="btn ghost" data-a="mx">Seguir entrenando</button></div>`); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (R) wake(); else renderAll(); } });

// ---------- App instalable, sin conexión y avisos ----------
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderAll(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; renderAll(); toast('¡App instalada!'); });
let swReg = null;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(r => { swReg = r; syncSW(); }).catch(() => {});
  caches.open('entreno-state').then(c => c.match('approved')).then(r => r && r.text()).then(v => { if (v) { verNow = v; if (view === 'set') renderAll(); } }).catch(() => {});
}
// Actualización manual: solo cuando se toca «Buscar actualización» en Ajustes
let verNow = null, verNew = null;
const verNum = v => (v || '').replace(/\D/g, '') || '?';
async function checkUpdate() {
  toast('Buscando actualización…');
  try {
    const t = await (await fetch('sw.js', {cache: 'no-store'})).text(), latest = (t.match(/const V = '([^']+)'/) || [])[1];
    if (!latest) throw 0;
    verNow = await (await (await caches.open('entreno-state')).match('approved'))?.text() || verNow;
    verNew = latest !== verNow ? latest : null;
    toast(verNew ? 'Hay una versión nueva' : 'Ya tienes la última versión'); renderAll();
  } catch (err) { toast('Sin conexión: prueba más tarde'); }
}
async function applyUpdate() {
  if (!verNew) return; toast('Descargando la versión nueva…');
  try {
    const r = swReg || await navigator.serviceWorker.ready; await r.update();
    for (let i = 0; i < 120; i++) { // espera a que la versión nueva termine de guardarse
      if (await caches.has(verNew) && await (await caches.open(verNew)).match('app.js')) {
        await (await caches.open('entreno-state')).put('approved', new Response(verNew));
        for (const k of await caches.keys()) if (k.startsWith('entreno-v') && k !== verNew) await caches.delete(k);
        return location.reload();
      }
      await new Promise(ok => setTimeout(ok, 250));
    }
    toast('No se pudo descargar. Prueba otra vez.');
  } catch (err) { toast('Sin conexión: prueba más tarde'); }
}
// Estado mínimo para que el service worker pueda avisar sin abrir la app
async function syncSW() {
  try {
    const c = await caches.open('entreno-state');
    const titles = {}; DN.forEach(k => titles[k] = planOf(k, isAct(k) ? 'full' : (cfg.lastMode || 'full')).t);
    await c.put('state', new Response(JSON.stringify({notif: cfg.notif, dates: [...datesSet()].sort().slice(-14), goal: cfg.goal, week: weekCount(monday(new Date())), titles})));
  } catch (e) {}
}
async function toggleNotif() {
  if (!('Notification' in window)) return toast('Este navegador no permite notificaciones');
  if (cfg.notif) { cfg.notif = false; saveCfg(); renderSet(); return; }
  const p = await Notification.requestPermission();
  if (p !== 'granted') { renderSet(); return toast('Sin permiso para notificaciones'); }
  cfg.notif = true; saveCfg();
  try { const r = await navigator.serviceWorker.ready; if (r.periodicSync) await r.periodicSync.register('recordatorio', {minInterval: 3 * 3600 * 1000}); } catch (e) {}
  try { const r = await navigator.serviceWorker.ready; r.showNotification('Avisos activados', {body: 'Te avisaremos los días de entreno si aún no has entrenado.', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'test'}); } catch (e) {}
  renderSet();
}

renderAll();
}
