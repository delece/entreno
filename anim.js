// Muñeco de palo animado (vista lateral, mirando a la derecha).
// Cada ejercicio de poses.js define la postura de inicio (a), la final (b) y, si hace falta, una intermedia (m).
// Una postura: hip (cadera), t (ángulo del tronco cadera→hombro), hd (giro de cabeza),
// hn/hf (mano cerca/lejos), fn/ff (tobillo cerca/lejos), fa/fa2 (ángulo del pie), kb/kb2/eb/eb2 (lado al que se doblan rodillas y codos).
// Los huesos tienen longitud fija (cinemática inversa), así el movimiento es natural.
(function () {
'use strict';
const L = {torso: 32, neck: 5, head: 7.5, ua: 18, fa: 16, th: 22, sh: 21, foot: 9};
const rad = a => a * Math.PI / 180, dir = a => [Math.cos(rad(a)), Math.sin(rad(a))];
const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a, b, k) => a + (b - a) * k;
const lp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const la = (a, b, k) => { const d = ((b - a + 540) % 360) - 180; return a + d * k; };
const ANG = {t: 1, hd: 1, fa: 1, fa2: 1};
function ik(A, B, l1, l2, s) {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  let d = Math.hypot(dx, dy); d = Math.max(Math.abs(l1 - l2) + .01, Math.min(l1 + l2 - .01, d));
  const base = Math.atan2(dy, dx), off = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const a = base + s * off, M = [A[0] + l1 * Math.cos(a), A[1] + l1 * Math.sin(a)];
  const a2 = Math.atan2(B[1] - M[1], B[0] - M[0]);
  return [M, [M[0] + l2 * Math.cos(a2), M[1] + l2 * Math.sin(a2)]];
}
function mix(A, B, k) {
  const o = {};
  for (const key in A) {
    const a = A[key], b = B[key] ?? a;
    o[key] = Array.isArray(a) ? lp(a, b, k) : typeof a === 'number' ? (ANG[key] ? la(a, b, k) : lerp(a, b, k)) : a;
  }
  return o;
}
function solve(p) {
  const J = {hip: p.hip};
  J.sh = add(p.hip, dir(p.t), L.torso);
  const hda = p.t + (p.hd || 0);
  J.neck = add(J.sh, dir(hda), L.neck);
  J.head = add(J.sh, dir(hda), L.neck + L.head);
  const kb = p.kb ?? -1, eb = p.eb ?? 1;
  [J.kn, J.an] = ik(p.hip, p.fn, L.th, L.sh, kb);
  [J.kf, J.af] = ik(p.hip, p.ff || p.fn, L.th, L.sh, p.kb2 ?? kb);
  [J.en, J.wn] = ik(J.sh, p.hn, L.ua, L.fa, eb);
  [J.ef, J.wf] = ik(J.sh, p.hf || p.hn, L.ua, L.fa, p.eb2 ?? eb);
  J.tn = add(J.an, dir(p.fa ?? 0), L.foot);
  J.tf = add(J.af, dir(p.fa2 ?? p.fa ?? 0), L.foot);
  return J;
}
const S = {ink: '#1b1c22', far: '#a3a8b4', prop: '#ff5a1f', mat: '#ffe2d6', box: '#d8d8d3', band: '#2b8fe0', w: {torso: 7, limb: 6, foot: 5}};
const f = v => v.toFixed(1);
const seg = (a, b, c, w) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const poly = (pts, c, w) => `<polyline points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const db = p => `<g transform="translate(${f(p[0])},${f(p[1])})"><rect x="-6" y="-1.6" width="12" height="3.2" rx="1.6" fill="${S.prop}"/><rect x="-8" y="-4.5" width="4" height="9" rx="1.5" fill="${S.prop}"/><rect x="4" y="-4.5" width="4" height="9" rx="1.5" fill="${S.prop}"/></g>`;
const kbell = (J) => { const m = lp(J.wn, J.wf, .5); return `<g transform="translate(${f(m[0] + 3)},${f(m[1] + 4)})"><path d="M-4 -4a4 4 0 0 1 8 0" stroke="${S.prop}" stroke-width="2.4" fill="none"/><circle r="6.5" cy="2" fill="${S.prop}"/></g>`; };
const has = (d, p) => d.props && d.props.includes(p);
function pose(def, k) {
  if (!def.m) return mix(def.a, def.b, k);
  return k < .5 ? mix(def.a, def.m, k * 2) : mix(def.m, def.b, (k - .5) * 2);
}
function draw(def, k) {
  const J = solve(pose(def, k)), W = S.w;
  let g = `<rect x="-20" y="-20" width="200" height="160" fill="#fff"/><path d="M0 108H160" stroke="#e6e4df" stroke-width="2"/>`;
  if (def.mat) g += `<rect x="8" y="106" width="144" height="4" rx="2" fill="${S.mat}"/>`;
  if (def.box) for (const b of [].concat(Array.isArray(def.box[0]) ? def.box : [def.box])) g += `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3] ?? 108 - b[1]}" rx="3" fill="${S.box}"/>`;
  if (def.bg) g += def.bg;
  // Lado lejano (gris), tronco y cabeza, lado cercano (tinta)
  g += poly([J.sh, J.ef, J.wf], S.far, W.limb) + poly([J.hip, J.kf, J.af], S.far, W.limb) + seg(J.af, J.tf, S.far, W.foot);
  if (has(def, 'dbf')) g += db(J.wf);
  g += seg(J.hip, J.sh, S.ink, W.torso) + seg(J.sh, J.neck, S.ink, 4.5) + `<circle cx="${f(J.head[0])}" cy="${f(J.head[1])}" r="${L.head}" fill="${S.ink}"/>`;
  g += poly([J.hip, J.kn, J.an], S.ink, W.limb) + seg(J.an, J.tn, S.ink, W.foot);
  if (has(def, 'kb')) g += kbell(J);
  g += poly([J.sh, J.en, J.wn], S.ink, W.limb);
  if (has(def, 'dbn')) g += db(J.wn);
  if (has(def, 'band')) g += seg(J.an, J.wn, S.band, 2.2) + seg(J.af, J.wf, S.band, 2.2);
  if (has(def, 'bandh')) g += seg(J.wn, J.wf, S.band, 2.2);
  if (def.fx) g += def.fx(J);
  return g;
}
// Curva de tiempo: pausa al inicio, va, pausa al final, vuelve
function phase(t, T) {
  const u = (t % T) / T, h = .12; let k;
  if (u < h) k = 0; else if (u < .5) k = (u - h) / (.5 - h); else if (u < .5 + h) k = 1; else k = 1 - (u - .5 - h) / (.5 - h);
  return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
}
const live = new Set(); let raf = null;
function loop(now) {
  live.forEach(o => { if (!o.svg.isConnected) { live.delete(o); return; } o.svg.innerHTML = draw(o.def, phase(now, o.def.T || 2600)); });
  raf = live.size ? requestAnimationFrame(loop) : null;
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
window.Fig = {
  has: id => !!(window.POSES && POSES[id]),
  still(svg, id, k = 1) { svg.setAttribute('viewBox', '0 0 160 120'); svg.innerHTML = draw(POSES[id], k); },
  mount(svg, id) {
    const def = POSES[id]; if (!def) return;
    svg.setAttribute('viewBox', '0 0 160 120');
    if (reduce) { svg.innerHTML = draw(def, 1); return; }
    live.add({svg, def}); if (!raf) raf = requestAnimationFrame(loop);
  }
};
})();
