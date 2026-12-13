// ============================================================
//  Datos de los planes: ejercicios, estiramientos y sesiones
//  Modalidades: full = Tengo tiempo (Plan 1, mancuernas)
//               cali = Calistenia (Plan 2, peso corporal)
//               expres = No tengo tiempo (Exprés 30 min)
// ============================================================

// c: cardio (sin cuenta atrás de 3 s) · w: lleva peso (pide kg) · nw: NUEVO
// lad: escalera de progresión · sdT: ejercicio de tiempo por lado
const X = {
  eli:{n:'Elíptica',app:'Eliptica',c:1}, eli2:{n:'Elíptica',app:'Eliptica',c:1},
  weli:{n:'Elíptica fácil',app:'Eliptica',c:1,tip:'Suave, solo para entrar en calor.'},
  wrot:{n:'Rotaciones de hombro',tip:'Círculos amplios hacia delante y hacia atrás.'},
  wsent:{n:'Sentadillas sin peso',tip:'Unas 15, ritmo suave y rango cómodo.'},
  rot90:{n:'Rotación externa a 90° de brazos',app:'Rotacion externa a 90° de brazos',tip:'Movilidad de hombro, despacio y controlado.'},
  rotgoma:{n:'Rotación externa con goma',app:'Arms exorotation standing - EB',tip:'Codos pegados al cuerpo, abre las manos con la goma.'},
  sumo:{n:'Sentadilla sumo con estiramiento y rotación',app:'Sentadilla sumo con estiramiento y r...',tip:'Baja en sumo y sube un brazo girando el tronco.'},
  plflex:{n:'Plancha en posición de flexión',app:'Planchas',tip:'Manos bajo hombros, cuerpo recto.'},
  goblet:{n:'Sentadilla goblet',app:'Sentadilla con mancuerna - Mancuernas',w:1,tip:'Kettlebell o mancuerna pegada al pecho.'},
  remo:{n:'Remo con mancuernas',app:'Remo con mancuernas - Mancuernas',w:1,tip:'Espalda recta, lleva los codos hacia atrás.'},
  plancha:{n:'Plancha con antebrazos',app:'Plancha',tip:'Cuerpo recto, abdomen y glúteos apretados.'},
  curl:{n:'Curl de bíceps de pie',app:'Curl de bíceps de pie',w:1,tip:'Codos fijos, sin balancear el cuerpo.'},
  plremo:{n:'Plancha con remo',app:'Plancha con remo - Mancuerna',w:1,tip:'Caderas quietas al subir la mancuerna.'},
  sent:{n:'Sentadilla con mancuernas',app:'Sentadilla - Mancuernas',w:1,tip:'Baja controlado, rodillas hacia fuera.'},
  step:{n:'Step alto con mancuernas',app:'Step alto',w:1,tip:'Sube con la pierna de arriba, sin impulso.'},
  stepc:{n:'Step alto',app:'Step alto',w:1,img:'step',tip:'Sube con la pierna de arriba, sin impulso. Empieza sin peso; cuando sea fácil, coge las mancuernas.'},
  puente:{n:'Puente de glúteos',nw:1,lad:'puente',tip:'Boca arriba, rodillas dobladas: sube la cadera apretando glúteos y baja despacio.'},
  puentew:{n:'Puente de glúteos',nw:1,w:1,pg:'puente',tip:'Boca arriba, rodillas dobladas: sube la cadera apretando glúteos y baja despacio. Mancuerna en la cadera para más dificultad.'},
  abd:{n:'Abducción de cadera tumbado',app:'Abducción de pierna / cadera tumbado',tip:'Tumbado de lado, sube la pierna sin girar la cadera.'},
  flex:{n:'Flexiones',app:'Planchas pectoral inclinado',lad:'flex',tip:'Baja el pecho a unos 5 cm del suelo con el cuerpo recto. Si no llegas a 8, manos en el step.'},
  press:{n:'Press de hombros con mancuernas',app:'Press de hombros sentado - Mancuernas',w:1,tip:'Sentado en una silla con respaldo, sin arquear la espalda.'},
  fondos:{n:'Fondos de tríceps en step',app:'Fondos de tríceps - Caja',tip:'Manos en el borde del step, baja los codos hacia atrás.'},
  fondosc:{n:'Fondos de tríceps en step',app:'Fondos de tríceps - Caja',img:'fondos',lad:'tric',tip:'Manos en el borde del step, baja los codos hacia atrás.'},
  remou:{n:'Remo unilateral con mancuerna',app:'Remos con mancuerna brazo derecho / izquierdo',w:1,tip:'Apoya mano y rodilla en el step o una silla firme.'},
  pm:{n:'Peso muerto rumano',app:'Peso muerto - Mancuernas',w:1,tip:'Piernas casi rectas, cadera atrás, mancuernas pegadas a las piernas, espalda recta.'},
  pmc:{n:'Peso muerto rumano',app:'Peso muerto - Mancuernas',w:1,img:'pm',lad:'pm',tip:'Piernas casi rectas, cadera atrás, mancuernas pegadas a las piernas, espalda recta.'},
  curl2:{n:'Curl de bíceps a los dos lados',app:'Curl de bíceps a los dos lados - Mancuernas',w:1},
  zanc:{n:'Zancada posterior alternada',app:'Zancada posterior',w:1,tip:'Paso atrás y baja la rodilla casi al suelo.'},
  apert:{n:'Apertura de hombros con goma',nw:1,tip:'Brazos al frente con la goma tensa, ábrelos juntando los omóplatos.'},
  crunch1:{n:'Crunch oblicuo · lado 1',app:'Crunch oblicuo',tip:'Lleva el codo hacia la rodilla contraria.'},
  crunch2:{n:'Crunch oblicuo · lado 2',app:'Crunch oblicuo',tip:'Lleva el codo hacia la rodilla contraria.'},
  crunchc:{n:'Crunch oblicuo',app:'Crunch oblicuo',img:'crunch1',tip:'Lleva el codo hacia la rodilla contraria.'},
  colum:{n:'Flexión de columna estático',app:'Flexion de columna estático',tip:'Controlado, sin tirar del cuello.'},
  bici:{n:'Bicicleta sentado',app:'Bicicleta (sentado)'},
  extp:{n:'Extensión alterna de pierna',app:'Extender pierna alternando desde fl...'},
  crunch3:{n:'Crunch oblicuo · tercera variante',app:'Crunch oblicuo'},
  deadbug:{n:'Dead bug alterno',app:'Dead bug, alternating',tip:'Espalda baja pegada al suelo, mueve brazo y pierna contrarios despacio.'},
  paseo:{n:'Paseo con la perra',c:1,tip:'A buen ritmo.'},
  elint:{n:'Elíptica por intervalos',app:'Eliptica',c:1}, elsab:{n:'Elíptica a ritmo cómodo',app:'Eliptica',c:1},
  // ---- Calistenia (Plan 2) ----
  bulg:{n:'Sentadilla búlgara en step',nw:1,lad:'bulg',tip:'Empeine del pie de atrás sobre el step, baja en vertical hasta que la rodilla de atrás casi toque el suelo.'},
  pike:{n:'Flexiones pike',nw:1,lad:'pike',tip:'Cadera alta en V invertida. Dobla los codos y lleva la cabeza hacia el suelo entre las manos.'},
  diam:{n:'Flexiones diamante',nw:1,tip:'Manos juntas bajo el pecho formando un rombo. Si cuestan mucho, de rodillas. Al máximo con buena técnica.'},
  burpee:{n:'Burpees',nw:1,lad:'burpee',tip:'De pie, al suelo, plancha y salta. Si cuestan, sin salto y sin flexión.'},
  remogoma:{n:'Remo con goma pisada',nw:1,tip:'De pie sobre la goma, tronco a 45° con la espalda recta, tira hacia la cadera juntando omóplatos.'},
  ytw:{n:'Y-T-W tumbado',nw:1,tip:'Boca abajo, frente sobre una toalla. Brazos en Y, luego T, luego W, apretando omóplatos y pulgares arriba.'},
  superman:{n:'Superman',nw:1,tip:'Boca abajo, levanta brazos y piernas a la vez, aguanta 2 s arriba y baja despacio.'},
  pllat:{n:'Plancha lateral',nw:1,lad:'pllat',sdT:1,tip:'Antebrazo bajo el hombro, cuerpo en línea recta, cadera arriba.'},
  hollow:{n:'Hollow hold',nw:1,lad:'hollow',tip:'Lumbar pegada al suelo, separa hombros y piernas como una barquita.'},
  mclimb:{n:'Mountain climbers',nw:1,tip:'En posición de flexión, lleva las rodillas al pecho alternando, sin subir la cadera.'}
};

const S = {
  cuad:{n:'Cuádriceps',sd:1,tip:'De pie, lleva el talón al glúteo y sujeta el pie. Rodillas juntas.'},
  glut:{n:'Glúteo',sd:1,tip:'Tumbado, tobillo sobre la rodilla contraria y tira del muslo hacia el pecho.'},
  isq:{n:'Isquios',sd:1,tip:'Una pierna estirada, inclínate hacia el pie con la espalda recta.'},
  pect:{n:'Pectoral',sd:1,tip:'Antebrazo en el marco de una puerta, gira el cuerpo hacia el lado contrario.'},
  gem:{n:'Gemelos',sd:1,tip:'Manos en la pared, una pierna atrás con el talón pegado al suelo.'},
  dors:{n:'Dorsal',t:40,tip:'De rodillas, brazos estirados sobre el step o el sofá, lleva el pecho hacia abajo.'},
  homb:{n:'Hombro cruzado',sd:1,tip:'Brazo cruzado sobre el pecho, tira suave con el otro brazo.'},
  tric:{n:'Tríceps',sd:1,tip:'Codo hacia el techo, mano a la espalda, empuja suavemente el codo.'},
  flexc:{n:'Flexor de cadera',sd:1,tip:'Zancada baja, rodilla de atrás en el suelo, empuja la cadera hacia delante.'},
  gato:{n:'Gato-camello',t:45,tip:'A cuatro apoyos, 10 repeticiones lentas.'}
};

// Escaleras de progresión (Plan 2, página 7)
const LAD = {
  flex:{n:'Flexiones',l:['Manos en el step','Normales en el suelo','Pies en el step','Arquero (cargando más un brazo)']},
  pike:{n:'Flexiones pike',l:['Pies en el suelo','Pausa de 2 s abajo','Pies en el step','Pies en el step + pausa']},
  tric:{n:'Tríceps',l:['Fondos con rodillas dobladas','Fondos con piernas estiradas','Diamante de rodillas','Diamante normales']},
  bulg:{n:'Sentadilla búlgara',l:['Apoyado en la pared','Sin apoyo','Pausa de 2 s abajo','Con mancuernas']},
  puente:{n:'Puente de glúteos',l:['Dos piernas','Dos piernas + 3 s arriba','Una pierna','Una pierna con pie en el step']},
  pm:{n:'Peso muerto rumano',l:['Dos piernas','Pausa de 2 s abajo','Una pierna con apoyo','Una pierna sin apoyo']},
  pllat:{n:'Plancha lateral',l:['Rodillas apoyadas','Pies apoyados','Pies + 40 s','Pierna de arriba elevada']},
  hollow:{n:'Hollow hold',l:['Rodillas dobladas','Piernas estiradas','Piernas y brazos estirados','Balanceo (hollow rock)']},
  burpee:{n:'Burpees',l:['Sin salto ni flexión','Con salto','Con flexión','Con flexión y salto']}
};

// Fases de intervalos
const ph = (pairs, rep) => { const a = []; for (let i = 0; i < rep; i++) pairs.forEach(p => a.push({l:p[0], s:p[1]})); return a; };
const IV = ph([['Fuerte',60],['Suave',120]], 6);                 // 18 min
const IVX = ph([['Fuerte',60],['Suave',120]], 3).concat([{l:'Suave',s:60}]); // 10 min
const IS = []; for (let i = 0; i < 9; i++) IS.push({l: i % 2 ? 'Un poco más fuerte' : 'Suave', s:300});

const WARM = {k:'warm', l:'Calentamiento', it:[['weli',{t:120}],['wrot',{t:45}],['wsent',{t:45}]]};
const WARM5 = {k:'warm', l:'Calentamiento · 5 min', it:[['weli',{t:180}],['wrot',{t:60}],['wsent',{t:60}]]};

// ---- Días que no cambian con la modalidad ----
const LUN_CT = {t:'Circuito total', sub:'Cardio, core y fuerza global', min:'≈ 57 min', b:[
  {k:'warm', l:'Calentamiento', it:[['eli',{t:600,tip:'Ritmo suave-medio, calentando.'}],['rot90',{reps:'10'}],['rotgoma',{reps:'15'}],['sumo',{reps:'8',sd:'por lado'}]]},
  {k:'super', l:'Superserie', it:[['plflex',{sets:3,t:40,rg:'30-45 s'}],['goblet',{sets:3,reps:'12'}],['remo',{sets:3,reps:'12'}],['plancha',{sets:3,t:50,rg:'40-60 s'}],['curl',{sets:4,reps:'12'}],['plremo',{sets:3,reps:'8',sd:'por lado'}]]},
  {k:'cardio', l:'Final', it:[['eli2',{t:900,tip:'Ritmo constante y cómodo.'}]]},
  {k:'stretch', l:'Estiramientos', it:['isq','glut','pect','dors','homb']}]};
const MIE = {t:'Día activo', sub:'Paseo con la perra y estiramientos', min:'30 min', act:1, b:[
  {k:'act', l:'Paseo', it:[['paseo',{t:1200}]]},
  {k:'stretch', l:'Estiramientos', it:['cuad','isq','glut','gem','flexc','pect','gato']}]};
const SAB = {t:'Cardio largo', sub:'MTB, pádel o elíptica, a un ritmo en el que puedas hablar con frases cortas', min:'45-60 min', act:1, b:[
  {k:'cardio', l:'Elíptica', it:[['elsab',{ph:IS,tip:'Alterna 5 min suave y 5 min un poco más fuerte.'}]]}]};
const DOM = {t:'Descanso', sub:'Descanso total o paseo tranquilo. Tu cuerpo también entrena mientras se recupera.', min:'', act:1, b:[]};

// ---- Exprés (Plan 2, página 8) ----
const EXP_MAR = {t:'Exprés · Inferior + empuje', sub:'4 vueltas de 4 ejercicios seguidos, 1 min de descanso entre vueltas', min:'30 min', b:[WARM5,
  {k:'super', l:'Circuito · 4 vueltas', it:[['bulg',{sets:4,reps:'10',sd:'por pierna'}],['flex',{sets:4,reps:'10'}],['pike',{sets:4,reps:'8'}],['puente',{sets:4,reps:'15'}]]},
  {k:'stretch', l:'Estiramientos', it:['cuad','glut','isq','pect']}]};

const PLANS = {
  full: { // Plan 1 · Tengo tiempo
    lun: LUN_CT,
    mar: {t:'Inferior + empuje', sub:'Piernas, glúteo, pecho, hombro y tríceps', min:'≈ 40 min', b:[WARM,
      {k:'straight', l:'Fuerza', it:[['sent',{sets:3,reps:'12'}],['step',{sets:3,reps:'10',sd:'por pierna'}],['puentew',{sets:3,reps:'15'}],['abd',{sets:3,reps:'15',sd:'por lado'}],['flex',{sets:3,reps:'8-12'}],['press',{sets:3,reps:'10'}],['fondos',{sets:3,reps:'10-12'}]]},
      {k:'stretch', l:'Estiramientos', it:['cuad','glut','isq','pect','gem']}]},
    mie: MIE,
    jue: {t:'Tirón + brazos', sub:'Espalda, bíceps, hombro y pierna', min:'≈ 40 min', b:[WARM,
      {k:'straight', l:'Fuerza', it:[['remou',{sets:3,reps:'12',sd:'por brazo'}],['pm',{sets:3,reps:'12'}],['plremo',{sets:3,reps:'8',sd:'por lado'}],['curl2',{sets:3,reps:'12'}],['zanc',{sets:3,reps:'10',sd:'por pierna'}],['apert',{sets:2,reps:'15'}],['rotgoma',{sets:2,reps:'15'}]]},
      {k:'stretch', l:'Estiramientos', it:['dors','homb','tric','flexc']}]},
    vie: {t:'Core + elíptica', sub:'Abdomen, zona media y cardio por intervalos', min:'≈ 35 min', b:[WARM,
      {k:'super', l:'Core · superserie', it:[['crunch1',{sets:3,reps:'12-15'}],['crunch2',{sets:3,reps:'12-15'}],['colum',{sets:3,reps:'12'}],['bici',{sets:3,reps:'20',sd:'pasos alternos'}],['extp',{sets:3,reps:'12',sd:'por pierna'}],['crunch3',{sets:3,reps:'12-15'}],['deadbug',{sets:3,reps:'10',sd:'por lado'}],['plancha',{sets:3,t:50,rg:'45-60 s'}]]},
      {k:'cardio', l:'Cardio', it:[['elint',{ph:IV,tip:'1 minuto fuerte + 2 minutos suaves, repitiendo.'}]]},
      {k:'stretch', l:'Estiramientos', it:['flexc','glut','isq','gato']}]},
    sab: SAB, dom: DOM
  },
  cali: { // Plan 2 · Calistenia
    lun: LUN_CT,
    mar: {t:'Inferior + empuje', sub:'Casi todo con tu peso corporal · pierna, glúteo, pecho, hombro y tríceps', min:'≈ 40 min', b:[WARM,
      {k:'straight', l:'Fuerza', it:[['bulg',{sets:3,reps:'8-10',sd:'por pierna'}],['stepc',{sets:3,reps:'10',sd:'por pierna'}],['puente',{sets:3,reps:'15'}],['abd',{sets:3,reps:'15',sd:'por lado'}],['flex',{sets:3,reps:'8-12'}],['pike',{sets:3,reps:'6-10'}],['fondosc',{sets:3,reps:'10-12'}],['diam',{sets:2,reps:'máx'}]]},
      {k:'opt', l:'Opcional · Burpees', rest:60, it:[['burpee',{sets:3,reps:'6-8'}]]},
      {k:'stretch', l:'Estiramientos', it:['cuad','glut','isq','pect']}]},
    mie: MIE,
    jue: {t:'Tirón + cadena posterior', sub:'Espalda, bíceps, glúteo e isquios · sin anclajes ni barras', min:'≈ 40 min', b:[WARM,
      {k:'straight', l:'Fuerza', it:[['remou',{sets:3,reps:'12',sd:'por brazo'}],['remogoma',{sets:3,reps:'15'}],['pmc',{sets:3,reps:'12'}],['zanc',{sets:3,reps:'10',sd:'por pierna'}],['plremo',{sets:3,reps:'8',sd:'por lado'}],['ytw',{sets:2,reps:'8',sd:'de cada letra'}],['superman',{sets:3,reps:'10'}],['curl2',{sets:3,reps:'12'}],['apert',{sets:2,reps:'15'}]]},
      {k:'stretch', l:'Estiramientos', it:['dors','homb','tric','flexc']}]},
    vie: {t:'Core + elíptica', sub:'Más estabilidad: plancha lateral, hollow y mountain climbers', min:'≈ 35 min', b:[WARM,
      {k:'super', l:'Core · superserie', it:[['crunchc',{sets:3,reps:'12-15',sd:'por lado'}],['pllat',{sets:3,t:30,rg:'20-40 s por lado'}],['colum',{sets:3,reps:'12'}],['bici',{sets:3,reps:'20',sd:'pasos alternos'}],['extp',{sets:3,reps:'12',sd:'por pierna'}],['hollow',{sets:3,t:20,rg:'15-30 s'}],['deadbug',{sets:3,reps:'10',sd:'por lado'}],['plancha',{sets:3,t:50,rg:'45-60 s'}],['mclimb',{sets:3,t:30}]]},
      {k:'cardio', l:'Cardio', it:[['elint',{ph:IV,tip:'1 minuto fuerte + 2 minutos suaves, repitiendo.'}]]},
      {k:'stretch', l:'Estiramientos', it:['flexc','glut','isq','gato']}]},
    sab: SAB, dom: DOM
  },
  expres: { // No tengo tiempo
    lun: {...EXP_MAR, note:'El Circuito total no se recorta: si puedes, muévelo al fin de semana. Hoy toca el exprés de inferior + empuje.'},
    mar: EXP_MAR,
    mie: MIE,
    jue: {t:'Exprés · Tirón', sub:'4 vueltas de 4 ejercicios seguidos, 1 min de descanso entre vueltas', min:'30 min', b:[WARM5,
      {k:'super', l:'Circuito · 4 vueltas', it:[['remou',{sets:4,reps:'12',sd:'por brazo'}],['pmc',{sets:4,reps:'12'}],['zanc',{sets:4,reps:'10',sd:'por pierna'}],['superman',{sets:4,reps:'10'}]]},
      {k:'stretch', l:'Estiramientos', it:['dors','homb','flexc']}]},
    vie: {t:'Exprés · Core + elíptica', sub:'3 vueltas de core y 10 min de elíptica por intervalos', min:'30 min', b:[WARM5,
      {k:'super', l:'Core · 3 vueltas', it:[['plancha',{sets:3,t:45}],['hollow',{sets:3,t:20}],['pllat',{sets:3,t:20,rg:'20 s por lado'}],['mclimb',{sets:3,t:30}]]},
      {k:'cardio', l:'Cardio', it:[['elint',{ph:IVX,tip:'1 minuto fuerte + 2 minutos suaves.'}]]},
      {k:'stretch', l:'Estiramientos', it:['flexc','glut','isq']}]},
    sab: SAB, dom: DOM
  }
};

const MODES = {
  full:  {n:'Tengo tiempo',    s:'Plan completo con mancuernas', c:'#ff5a1f'},
  expres:{n:'No tengo tiempo', s:'Exprés 30 min',                 c:'#8a8d96'},
  cali:  {n:'Calistenia',      s:'Con tu propio peso',            c:'#12a150'},
  act:   {n:'Activo',          s:'Paseo, cardio largo, MTB, pádel', c:'#3a55ff'}
};
