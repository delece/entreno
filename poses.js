// Posturas del muñeco animado para cada ejercicio (ver anim.js).
// Coordenadas en un lienzo de 160 × 120, suelo en y = 108, mirando a la derecha.
(function () {
const ST = o => ({hip:[80,62], t:-90, hd:0, hn:[82,64], hf:[78,64], fn:[83,104], ff:[77,104], fa:0, fa2:0, kb:-1, kb2:-1, eb:1, eb2:1, ...o});
const P = {};
// Lineas y formas de apoyo
const DOOR = '<rect x="104" y="0" width="6" height="108" fill="#d8d8d3"/>';
const WALL = '<rect x="116" y="0" width="8" height="108" fill="#d8d8d3"/>';
const ELI = '<path d="M58 104H124M118 104L108 48" stroke="#d8d8d3" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M60 100H74M86 96H100" stroke="#c4c4bf" stroke-width="4" stroke-linecap="round"/>';
const CHAIR = '<path d="M60 84H86M64 84V106M84 84V106M60 84V48" stroke="#d8d8d3" stroke-width="5" stroke-linecap="round" fill="none"/>';
const DOG = '<g fill="#b07a4f"><ellipse cx="132" cy="90" rx="13" ry="6"/><circle cx="146" cy="83" r="5"/><path d="M123 92v14M128 93v13M137 93v13M141 92v14" stroke="#b07a4f" stroke-width="3" stroke-linecap="round"/><path d="M119 88q-5-6-2-10" stroke="#b07a4f" stroke-width="2.4" fill="none"/></g>';
const leash = J => `<path d="M${J.wn[0].toFixed(1)} ${J.wn[1].toFixed(1)}Q128 92 142 86" stroke="#ff5a1f" stroke-width="1.6" fill="none"/>`;

// Elíptica: zancada alterna con los brazos en las palancas
P.eli = {T:1700, bg:ELI, a:ST({hip:[80,58], fn:[94,96], ff:[68,100], hn:[104,52], hf:[98,56]}), b:ST({hip:[80,58], fn:[68,100], ff:[94,96], hn:[98,56], hf:[104,52]})};
P.wrot = {T:2400, a:ST({hn:[82,64], hf:[80,64]}), m:ST({hn:[114,30], hf:[112,31]}), b:ST({hn:[92,3], hf:[90,3]})};
P.wsent = {T:2600, a:ST({hn:[113,32], hf:[111,33]}), b:ST({hip:[62,84], t:-58, hd:-20, hn:[112,56], hf:[110,57]})};
P.rot90 = {T:2400, a:ST({hn:[98,48], hf:[96,48], eb:-1, eb2:-1}), m:ST({hn:[114,30], hf:[112,30], eb:-1, eb2:-1}), b:ST({hn:[98,13], hf:[96,13], eb:1, eb2:1})};
P.rotgoma = {T:2200, props:['bandh'], a:ST({hn:[97,50], hf:[95,50]}), b:ST({hn:[88,50], hf:[86,50]})};
P.sumo = {T:3000, a:ST({hip:[72,80], t:-60, hd:10, hn:[88,98], hf:[86,98], fn:[92,104], ff:[58,104]}), b:ST({hip:[70,80], t:-35, hd:-60, hn:[102,104], hf:[92,24], fn:[92,104], ff:[58,104]})};
const PLANK = {hip:[60.6,85.1], t:-26, hd:0, hn:[92,104], hf:[88,104], fn:[18,99], ff:[16,99], fa:80, fa2:80, kb:1, kb2:1, eb:1, eb2:1};
P.plflex = {T:3000, mat:1, a:{...PLANK}, b:{...PLANK, hip:[60.6,83.6]}};
P.flex = {T:2400, mat:1, a:{...PLANK}, b:{...PLANK, hip:[64.3,96.5], t:-10}};
P.diam = {T:2400, mat:1, a:{...PLANK, hn:[90,104], hf:[90,104]}, b:{...PLANK, hip:[64.3,96.5], t:-10, hn:[90,104], hf:[90,104]}};
P.goblet = {T:2800, props:['kb'], a:ST({hn:[88,42], hf:[86,43], fn:[80,104], ff:[74,104]}), b:ST({hip:[60,84], t:-58, hd:-20, hn:[92,66], hf:[90,67], fn:[80,104], ff:[74,104]})};
P.sent = {T:2800, props:['dbn','dbf'], a:ST({hn:[83,64], hf:[79,64]}), b:ST({hip:[62,84], t:-58, hd:-20, hn:[84,89], hf:[80,89]})};
P.remo = {T:2400, props:['dbn','dbf'], a:ST({hip:[68,66], t:-40, hd:15, hn:[95,78], hf:[92,78], fn:[80,104], ff:[76,104]}), b:ST({hip:[68,66], t:-40, hd:15, hn:[80,62], hf:[78,62], fn:[80,104], ff:[76,104]})};
P.remogoma = {T:2400, props:['band'], a:ST({hip:[68,66], t:-40, hd:15, hn:[95,80], hf:[92,80], fn:[82,104], ff:[78,104]}), b:ST({hip:[68,66], t:-40, hd:15, hn:[80,62], hf:[78,62], fn:[82,104], ff:[78,104]})};
const FPLANK = {hip:[60,93], t:-12, hd:0, hn:[107,104], hf:[104,104], fn:[18,99], ff:[16,99], fa:80, fa2:80, kb:1, kb2:1, eb:1, eb2:1};
P.plancha = {T:3000, mat:1, a:{...FPLANK}, b:{...FPLANK, hip:[60,91.5]}};
P.pllat = {T:3000, mat:1, a:{...FPLANK, hf:[70,88]}, b:{...FPLANK, hip:[60,89], hf:[70,85]}};
P.curl = {T:2400, props:['dbn','dbf'], a:ST({hn:[82,63], hf:[79,63]}), b:ST({hn:[92,36], hf:[89,37]})};
P.curl2 = {T:2400, props:['dbn','dbf'], a:ST({hn:[82,63], hf:[89,37]}), b:ST({hn:[92,36], hf:[79,63]})};
P.plremo = {T:2400, props:['dbn','dbf'], a:{...PLANK, hn:[92,103], hf:[88,103]}, b:{...PLANK, hn:[72,82], hf:[88,103]}};
P.step = {T:2800, props:['dbn','dbf'], box:[92,90,32], a:ST({hip:[76,62], fn:[100,86], ff:[74,104], hn:[78,64], hf:[75,64]}), b:ST({hip:[97,44], fn:[100,86], ff:[96,86], hn:[99,46], hf:[96,46]})};
const LIE = {hip:[80,101], t:180, hd:0, hn:[72,104], hf:[70,104], fn:[104,104], ff:[100,104], fa:0, fa2:0, kb:-1, kb2:-1, eb:-1, eb2:-1};
P.puente = {T:2800, mat:1, a:{...LIE, hip:[72,101], hn:[74,105], hf:[72,105]}, b:{...LIE, hip:[68.3,85], t:152, hd:28, hn:[74,105], hf:[72,105]}};
P.abd = {T:2400, mat:1, a:{...LIE, hip:[76,100], t:195, hn:[58,104], hf:[56,104], fn:[118,103], ff:[118,103], eb:1, eb2:1}, b:{...LIE, hip:[76,100], t:195, hn:[58,104], hf:[56,104], fn:[112,79], ff:[118,103], eb:1, eb2:1}};
P.press = {T:2400, props:['dbn','dbf'], bg:CHAIR, a:ST({hip:[72,80], t:-92, fn:[98,104], ff:[94,104], hn:[84,44], hf:[82,44]}), b:ST({hip:[72,80], t:-92, fn:[98,104], ff:[94,104], hn:[78,14], hf:[76,14]})};
P.fondos = {T:2400, box:[24,86,34], a:ST({hip:[70,82], t:-95, hn:[56,86], hf:[54,86], fn:[108,104], ff:[104,104]}), b:ST({hip:[70,98], t:-95, hn:[56,86], hf:[54,86], fn:[108,104], ff:[104,104]})};
P.remou = {T:2400, props:['dbn'], box:[30,86,72], a:ST({hip:[60,62], t:-5, hd:20, hn:[94,92], hf:[94,86], fn:[66,104], ff:[36,84], fa2:180}), b:ST({hip:[60,62], t:-5, hd:20, hn:[74,66], hf:[94,86], fn:[66,104], ff:[36,84], fa2:180})};
P.pm = {T:2800, props:['dbn','dbf'], a:ST({hn:[84,62], hf:[80,62]}), b:ST({hip:[64,62], t:-25, hd:10, hn:[90,82], hf:[87,82]})};
P.zanc = {T:2600, a:ST({hn:[82,64], hf:[78,64]}), b:ST({hip:[70,80], fn:[92,104], ff:[44,100], fa2:70, hn:[72,82], hf:[68,82]})};
P.bulg = {T:2600, box:[16,90,30], a:ST({hip:[76,62], fn:[88,104], ff:[36,86], fa2:180}), b:ST({hip:[72,82], fn:[88,104], ff:[36,86], fa2:180, hn:[74,84], hf:[70,84]})};
P.apert = {T:2400, props:['bandh'], a:ST({hn:[114,31], hf:[112,32]}), b:ST({hn:[92,31], hf:[90,31]})};
const CR = {...LIE, eb:1, eb2:1};
P.crunch1 = {T:2200, mat:1, a:{...CR, hn:[36,94], hf:[34,94]}, b:{...CR, t:160, hd:8, hn:[40,82], hf:[38,82]}};
P.crunch3 = P.crunch1;
P.colum = {T:2400, mat:1, a:{...CR, hn:[52,68], hf:[50,68]}, b:{...CR, t:158, hd:6, hn:[64,58], hf:[62,58]}};
P.bici = {T:1400, mat:1, a:{...LIE, hip:[72,100], t:-150, hd:40, hn:[30,104], hf:[28,104], fn:[114,86], ff:[92,74], fa:-10, fa2:-10, eb:1, eb2:1}, b:{...LIE, hip:[72,100], t:-150, hd:40, hn:[30,104], hf:[28,104], fn:[92,74], ff:[114,86], fa:-10, fa2:-10, eb:1, eb2:1}};
P.extp = {T:1800, mat:1, a:{...CR, t:170, hn:[38,90], hf:[36,90], fn:[118,94], ff:[96,80]}, b:{...CR, t:170, hn:[38,90], hf:[36,90], fn:[96,80], ff:[118,94]}};
P.deadbug = {T:2600, mat:1, a:{...LIE, hn:[48,67], hf:[16,98], fn:[104,78], ff:[122,98], eb:1, eb2:1}, b:{...LIE, hn:[16,98], hf:[48,67], fn:[122,98], ff:[104,78], eb:1, eb2:1}};
P.paseo = {T:1200, bg:DOG, fx:leash, a:ST({hip:[80,63], fn:[96,104], ff:[64,104], hn:[72,62], hf:[92,62]}), b:ST({hip:[80,63], fn:[64,104], ff:[96,104], hn:[92,62], hf:[72,62]})};
P.pike = {T:2400, mat:1, a:{hip:[66,62], t:30, hd:10, hn:[96,104], hf:[93,104], fn:[52,102], ff:[50,102], fa:90, fa2:90, kb:1, kb2:1, eb:1, eb2:1}, b:{hip:[68,66], t:45, hd:10, hn:[96,104], hf:[93,104], fn:[52,102], ff:[50,102], fa:90, fa2:90, kb:1, kb2:1, eb:1, eb2:1}};
P.burpee = {T:2000, a:ST({hip:[74,90], t:-40, hd:-30, hn:[96,104], hf:[93,104], fn:[80,104], ff:[76,104]}), b:ST({hip:[80,56], hn:[92,5], hf:[88,5], fn:[83,96], ff:[77,96], fa:30, fa2:30})};
const PRONE = {hip:[60,101], t:0, hd:0, hn:[124,104], hf:[122,104], fn:[18,102], ff:[18,102], fa:180, fa2:180, kb:1, kb2:1, eb:-1, eb2:-1};
P.ytw = {T:2400, mat:1, a:{...PRONE}, b:{...PRONE, hn:[122,90], hf:[120,90]}};
P.superman = {T:2400, mat:1, a:{...PRONE}, b:{...PRONE, t:-8, hn:[122,86], hf:[120,86], fn:[20,94], ff:[20,94]}};
P.hollow = {T:2600, mat:1, a:{...LIE, hn:[70,90], hf:[68,90], fn:[96,90], ff:[94,90], eb:1, eb2:1}, b:{...LIE, t:165, hn:[18,90], hf:[16,90], fn:[120,88], ff:[118,88], eb:1, eb2:1}};
P.mclimb = {T:900, mat:1, a:{...PLANK, fn:[68,96], kb:-1}, b:{...PLANK, ff:[68,96], fn:[18,99], kb2:-1}};
// Estiramientos (clave con s_)
P.s_cuad = {T:3000, a:ST({}), b:ST({fn:[72,72], fa:200, hn:[70,72]})};
P.s_glut = {T:3000, mat:1, a:{...LIE}, b:{...LIE, fn:[96,78], ff:[92,72], hn:[88,82], hf:[86,82], fa:-30, eb:1, eb2:1}};
P.s_isq = {T:3000, mat:1, a:ST({hip:[60,101], t:-80, hn:[80,96], hf:[78,96], fn:[104,103], ff:[86,103], kb:-1, kb2:-1}), b:ST({hip:[60,101], t:-28, hd:20, hn:[110,100], hf:[108,100], fn:[104,103], ff:[86,103]})};
P.s_pect = {T:3000, bg:DOOR, a:ST({hn:[100,12], hf:[78,64], eb:-1}), b:ST({hip:[76,62], t:-94, hn:[100,12], hf:[74,64], eb:-1})};
P.s_gem = {T:3000, bg:WALL, a:ST({hip:[78,64], t:-74, hn:[114,36], hf:[114,38], fn:[96,104], ff:[54,104]}), b:ST({hip:[84,66], t:-64, hn:[114,40], hf:[114,42], fn:[96,104], ff:[54,104]})};
P.s_dors = {T:3000, box:[104,84,30], a:ST({hip:[60,80], t:-25, hd:10, hn:[112,84], hf:[110,84], fn:[30,104], ff:[30,104], fa:180, fa2:180}), b:ST({hip:[58,80], t:-5, hd:10, hn:[118,84], hf:[116,84], fn:[30,104], ff:[30,104], fa:180, fa2:180})};
P.s_homb = {T:2600, a:ST({hn:[113,31]}), b:ST({hn:[96,36], hf:[94,42]})};
P.s_tric = {T:2600, a:ST({hn:[88,3]}), b:ST({hn:[72,22], hf:[88,12]})};
P.s_flexc = {T:3000, mat:1, a:ST({hip:[66,84], fn:[92,104], ff:[34,102], fa2:180, hn:[86,90], hf:[84,90]}), b:ST({hip:[74,86], fn:[92,104], ff:[34,102], fa2:180, hn:[90,90], hf:[88,90]})};
P.s_gato = {T:3000, mat:1, a:ST({hip:[60,82], t:-22, hd:70, hn:[90,104], hf:[88,104], fn:[44,104], ff:[42,104], fa:180, fa2:180}), b:ST({hip:[60,80], t:-16, hd:-40, hn:[90,104], hf:[88,104], fn:[44,104], ff:[42,104], fa:180, fa2:180})};
// Variantes que comparten movimiento
Object.assign(P, {eli2:P.eli, weli:P.eli, elint:P.eli, elsab:P.eli, crunch2:P.crunch1, crunchc:P.crunch1, stepc:P.step, fondosc:P.fondos, pmc:P.pm, puentew:P.puente});
window.POSES = P;
})();
