# Mi entreno · contexto del proyecto

App de entrenamiento personal para el móvil (Android), hecha a medida a partir de dos planes en PDF.
Publicada en **https://delece.github.io/entreno/** con GitHub Pages (rama `main`, carpeta raíz).
La persona usuaria escribe en español y prefiere ir paso a paso, con una pregunta cada vez y algo **sencillo**.

## Decisiones tomadas (diciembre 2026)

| Tema | Decisión |
|---|---|
| Modalidades | Se elige **cada día, en el momento**: *Tengo tiempo* (Plan 1, mancuernas) · *No tengo tiempo* (Exprés 30 min) · *Calistenia* (Plan 2). La app recuerda la última elegida. |
| Semana tipo | L Circuito total · M Inferior + empuje · X Día activo (paseo con la perra + estiramientos) · J Tirón · V Core + elíptica · S Cardio largo (elíptica, MTB o pádel) · D Descanso. Igual en las tres modalidades; L, X, S y D no cambian (el exprés del lunes es el del martes). |
| Calendario | Vista **semana** y **mes**. Día hecho = color de la modalidad (naranja tengo tiempo, gris exprés, verde calistenia, azul activo); sin hacer = en blanco. Se puede marcar un día a mano. |
| Racha | **Semanal**: semanas seguidas cumpliendo el objetivo de **4 sesiones** (días distintos). Cuentan paseo, cardio largo, MTB y pádel. El objetivo se cambia en Ajustes. |
| Recordatorios | **Lunes a viernes a las 8:00** mediante un evento repetido en Google Calendar (enlace o .ics), más avisos de la propia app (Periodic Background Sync, no exactos) y mensajes de ánimo dentro de la app. |
| Datos | **Solo en el móvil** (localStorage). Exportar e importar copia en JSON (menú compartir de Android → Drive). La app avisa si la última copia tiene más de 30 días. |
| Instalación | PWA: manifest + service worker, funciona sin conexión y se actualiza sola al abrir con conexión. |
| Progresión | Mancuernas: aviso «toca subir peso» cuando todas las series llegan al máximo. Calistenia: escaleras de 4 niveles (Plan 2, pág. 7), con aviso tras dos sesiones seguidas al máximo; el nivel se cambia en Ajustes o en la ficha del ejercicio. |
| Descarga | Semana de descarga (2 series en lugar de 3, no afecta al exprés); se sugiere cada 5 semanas y se desactiva sola al acabar la semana. |

## Estructura

- `index.html`: interfaz y estilos (tipografías Barlow / Barlow Condensed; naranja = esfuerzo, azul = descanso, tinta = calma).
- `data.js`: **todo el contenido de los planes**. `X` = ejercicios, `S` = estiramientos, `LAD` = escaleras, `PLANS.full|cali|expres.{lun..dom}` = sesiones, `MODES` = nombres y colores.
  - Bloques: `warm`, `straight` (series con 60 s de descanso), `super` (vueltas seguidas, 10 s de cambio y descanso al final de la vuelta), `opt` (opcional, se puede saltar), `cardio`, `act`, `stretch`.
  - Opciones de un ejercicio: `sets`, `reps` (texto, p. ej. `'8-12'` o `'máx'`), `t` (segundos), `rg` (rango que se muestra), `sd` (texto «por lado»), `ph` (fases de intervalos), `sdT` (tiempo por lado), `w` (pide kg), `lad` (clave de la escalera), `img`/`pg` (imagen o dibujo que usa), `nw` (etiqueta NUEVO).
- `app.js`: lógica (vista Hoy, temporizador a pantalla completa, calendario, ajustes, rachas, copias, recordatorios). Los dibujos de línea de los ejercicios sin foto están en el objeto `PG`.
- `sw.js`: caché sin conexión y avisos. **Al cambiar archivos, sube la versión `V`** (`entreno-v1` → `entreno-v2`…). La actualización es **manual** (decisión de seguridad de la usuaria): la app sirve siempre la versión aprobada (`approved` en la caché `entreno-state`) y solo cambia cuando toca Ajustes → «Buscar actualización» → «Actualizar ahora». Tras publicar un cambio, recuérdale que lo haga.
- `img/`: ilustraciones nuevas en `.webp` (hechas con IA, estilo «línea limpia de libro de fitness»: chico con camiseta naranja). Ya no queda ninguna foto de la app antigua; al recibir nuevas, añádelas a `WEBP` en `app.js` y a `IMGS` en `sw.js`. `icons/`: iconos de la PWA.
- `poses.js` + `anim.js`: muñeco de palo animado de la ficha (posturas inicio `a`, final `b` y opcional intermedia `m`; los estiramientos llevan clave `s_…`).
- Ficha del ejercicio (`infoModal` en `app.js`): carrusel imagen ↔ animación (deslizar o flechas ‹ ›) y botón «Ver vídeo de técnica» (búsqueda en YouTube).

Claves de localStorage: `entreno.logs` (registros), `entreno.cfg` (ajustes y niveles), `entreno.run` (entreno a medias).
Registro: `{id, date:'YYYY-MM-DD', day, mode:'full'|'cali'|'expres'|'act', title, start, end, dur(s), n, sets:{idEjercicio:[{r,kg}|{s}]}, names, manual?}`.
**No cambies el formato de los datos sin migrarlo**: los datos de la usuaria solo existen en su móvil y en sus copias.

## Imágenes y ficha (diciembre 2026)

- Ilustraciones hechas por la usuaria con IA (chico, camiseta naranja, estilo «línea limpia de libro de fitness»), recortadas a 600×600 webp. Ya no queda ninguna foto de la app antigua (eran de otra app, se quitaron también los textos «En tu app»).
- **Faltan imágenes** (usan el dibujo de línea de `PG`): pike, diam, burpee, pllat, remogoma, ytw, superman, mclimb y todos los estiramientos. Crunch 2 es el Crunch 1 en espejo.
- Ficha: se abre tocando un ejercicio en la vista del día **o la imagen durante el entreno** (al cerrar vuelve al contador, que sigue corriendo).

## Seguridad (decisión de la usuaria)

- Se queda en GitHub (repositorio público). Tiene verificación en dos pasos (Authenticator + GitHub Mobile) y contraseña nueva. Apps con acceso: Claude (para subir cambios) y GitHub Android.
- La app **no se actualiza sola**: después de cada cambio publicado, recuérdale Ajustes → «Buscar actualización» → «Actualizar ahora».

## Ideas pendientes o mencionadas

- Probar en el móvil real (instalación, avisos, evento de Google Calendar).
- Añadir el swing con kettlebell cuando tenga la kettlebell nueva (aprender bien la técnica antes).
- Subir peso cuando llegue el kit de mancuernas ajustables (ahora: 5 kg y kettlebell de 10 kg).
- Quería poder «ir probando otras cosillas» más adelante, siempre con la rutina actual como base.

## Cómo probar

`python3 -m http.server` en esta carpeta y abrir `http://localhost:8000` (emulación de móvil). Después de cambiar algo, haz commit y push a `main`: GitHub Pages lo publica en 1 o 2 minutos.
