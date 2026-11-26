/* ALMEX · v12 (parte de espacio3d-11.js, intacto; 26/11, F-145: el muestrario de la planta baja va detrás del
   interruptor MUESTRARIO_ACTIVO de la página (window.__muestrarioActivo). Apagado: no hay pista ni hueco en el suelo,
   flecha abajo / Av Pág y deslizar no bajan, y no se pide nada de la planta baja. Encendido: igual que la v11)
   v11 «espacio» (parte de espacio3d-10e.js, intacto; 26/11, Alex: la PLANTA BAJA con el muestrario debajo del suelo,
   un solo motor: el muestrario (planta-baja-11.js) se construye en esta misma escena y lo pinta este mismo bucle.
   Se baja desde Inicio con un clic en el suelo libre (al pasar, el suelo se abre un poco) y se sube con un clic en el techo libre;
   teclado: flecha abajo/arriba; táctil: deslizar arriba/abajo. Y el 3D sube un punto: reflejos suaves de entorno en las piezas,
   columnas y motas que brillan, y viñeta)
   v10e (parte de espacio3d-10d.js, intacto; 26/11, Alex: para volver a Inicio desde un lateral basta un clic
   en el fondo libre de la mitad de la pantalla del lado de Inicio, fuera del contenido; y fuera el desplegable de la esquina)
   v10d (parte de espacio3d-10c.js, intacto; 26/11: Pedir demo ya no lleva ficha, así que sus piezas
   se quedan más fuera de su texto, sin pasar por detrás de las letras. Zonas de clic solo sobre lo que asoma, sin etiquetas)
   v10c (parte de espacio3d-10b.js, intacto; 26/11, Alex: la navegación va con clics, no con la rueda.
   Zonas laterales: en Inicio, la derecha lleva al armador y la izquierda a Pedir demo (al pasar el ratón, ese bloque se asoma);
   en el armador, la zona libre de la izquierda vuelve a Inicio, y en Pedir demo, la de la derecha (al pasar, el bloque se aparta un poco).
   La rueda ya no cambia de sección; flechas, deslizar y el desplegable de la esquina, como antes)
   v10b (parte de espacio3d-10.js, intacto; 26/11, Alex: fuera la barrita de puntos con la pausa y la ficha
   «Siguiente / Volver a Inicio»; en su lugar, un desplegable de secciones en la esquina de arriba a la derecha, recogido y oculto:
   sale al mover el ratón, al hacer scroll o deslizar, al tocar, al llegar a una sección o al acercarse a la esquina, y se esconde solo)
   v10 (parte de espacio3d-e.js, intacto; 26/11, Alex: «Caso real» apagado y las tres secciones en fila,
   no circular: [Pedir demo] <- [Inicio] -> [Arma tu ALMEX]; los dos laterales asoman inclinados desde Inicio y se ponen de frente
   en un solo movimiento al llegar; «Siguiente» lleva al armador y, desde los laterales, vuelve a Inicio)
   v9e (parte de espacio3d-d.js, intacto; 26/11: el armador se endereza DURANTE el viaje a su panel, al mismo ritmo
   que la cámara, y se queda de frente mientras estás en él, sin depender del ratón; al irse, se vuelve a inclinar en el mismo viaje)
   v9d (parte de espacio3d-c.js, intacto; 26/11: sin losas 3D detrás de los paneles —su caja de cantos
   rectos asomaba durante el viaje bajo las fichas redondeadas—, y el lienzo se pinta siempre porque el armador ya no tapa el fondo)
   v9c (sube de nivel la v9b: paneles de cristal, viajes con asentamiento, entrada escalonada, luz que respira, cámara que sigue al cursor)
   Parte de la v9b: (experimental, 25/11/2026)
   La web entera dentro de un entorno 3D infinito: suelo de rejilla que se pierde en la niebla, columnas de luz
   y motas que dan profundidad, y los cuatro paneles (inicio, armador, caso real, contacto) como losas en el espacio.
   La cámara viaja de verdad entre ellos. El contenido es el HTML de la página (nítido), colocado encima de cada
   losa con la misma cámara (proyección propia al estilo de CSS3DRenderer); al llegar, el panel se queda plano
   y sin transformar, así el texto se ve como en una página normal.
   Usa three.js r170 (MIT, vendor/LICENSE-three.txt). Sin WebGL, con «reducir movimiento» o con ?plano=1 no se
   carga y queda la página plana de v8. */
(function () {
  'use strict';
  var T3 = window.THREE, W = window, d = document, html = d.documentElement;
  if (!T3) return;
  var qs = new URLSearchParams(location.search);
  var MUESTRARIO = !!W.__muestrarioActivo; // v12 (F-145): interruptor en la página (MUESTRARIO_ACTIVO)
  var movil = W.matchMedia('(max-width:599px)').matches;
  var K = 100; // 1 unidad del 3D = 100 px del HTML
  var C = { niebla: 0x0b1016, linea: 0x2a3848, mayor: 0x34465a, capa: 0x10171f, capa2: 0x151e28, filo: 0xa3afbc, frio: 0x9fb3c8 };
  var rgb = function (h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; };
  // v10: «Caso real» apagado (Alex, 26/11). Para encenderlo: quitar «hidden» de <section id="caso"> (y del enlace del menú)
  // y añadir 'caso' a esta lista en el sitio que toque.
  var ids = ['contacto', 'inicio', 'almex'];
  var INICIO = ids.indexOf('inicio');
  var LATERALES = ['almex', 'contacto']; // asoman inclinados y se ponen de frente al llegar
  var NOM = { inicio: 'Inicio', almex: 'Arma tu ALMEX', caso: 'Caso real', contacto: 'Pedir demo' };
  // posición (x, y, z) y giro en Y de cada panel, en unidades
  var POS = movil
    ? { inicio: [0, 0, 0, 0], almex: [5, 0.6, -30, -0.1], caso: [-4, 0.3, -60, 0.08], contacto: [-5, 0.6, -30, 0.1] }
    : { inicio: [0, 0, 0, 0], almex: [11, 0.6, -22, -0.36], caso: [-20, 1.2, -62, 0.3], contacto: [-13, 0.6, -22, 0.36] };
  // desplazamiento lateral de la cámara en reposo (px): el panel queda a un lado y se ve el espacio y el siguiente
  var LADO = { inicio: 0, almex: 0, caso: -1, contacto: 0 }; // v10: Inicio en el centro (un lateral a cada lado)
  var SUELO = -6.5;
  var INCL = movil ? 0 : 1; // el armador inclinado solo con pantalla grande

  /* ---------- DOM: escena, capa del HTML y paneles ---------- */
  var main = d.getElementById('contenido'); if (!main) return;
  var escena = d.createElement('div'); escena.className = 'escena3d'; escena.setAttribute('role', 'main');
  var lienzo = d.createElement('canvas'); lienzo.className = 'mundo3d'; lienzo.setAttribute('aria-hidden', 'true');
  var capa = d.createElement('div'); capa.className = 'capa-css';
  var cam = d.createElement('div'); cam.className = 'camara-css';
  var rotulos = d.createElement('div'); rotulos.className = 'rotulos'; rotulos.setAttribute('aria-hidden', 'true');
  capa.appendChild(cam); escena.appendChild(lienzo);
  var vineta = d.createElement('div'); vineta.className = 'vineta'; vineta.setAttribute('aria-hidden', 'true'); escena.appendChild(vineta); // v11: viñeta suave (CSS, sin coste en el 3D)
  escena.appendChild(capa); escena.appendChild(rotulos);
  var renderer;
  try {
    renderer = new T3.WebGLRenderer({ canvas: lienzo, antialias: !movil, alpha: false, powerPreference: 'default' });
  } catch (e) { d.dispatchEvent(new CustomEvent('almex:3d', { detail: { estado: 'sin3d' } })); return; }
  main.parentNode.insertBefore(escena, main);
  var P = {};
  ids.forEach(function (id) {
    var sec = d.getElementById(id), e = d.createElement('div');
    e.className = 'estacion e-' + id; e.dataset.id = id;
    var pan = d.createElement('div'); pan.className = 'panel3d'; pan.appendChild(sec); e.appendChild(pan); capa.appendChild(e);
    var r = d.createElement('p'); r.className = 'rotulo'; r.textContent = NOM[id]; rotulos.appendChild(r);
    P[id] = { el: e, pan: pan, rot: r, w: 1, h: 1, p: POS[id], obj: new T3.Object3D(), tau: LATERALES.indexOf(id) >= 0 ? INCL : 0, tauObj: LATERALES.indexOf(id) >= 0 ? INCL : 0, vel: 0 };
  });
  var pie = d.querySelector('footer'); if (pie) P.contacto.pan.appendChild(pie);
  main.remove(); escena.id = 'contenido'; escena.tabIndex = -1;
  html.classList.add('espacio');

  var nav = d.createElement('nav'); nav.className = 'viaje'; nav.setAttribute('aria-label', 'Ir a');
  ids.forEach(function (id) { var b = d.createElement('button'); b.type = 'button'; b.dataset.ir = id; b.innerHTML = '<span>' + NOM[id] + '</span><i></i>'; b.setAttribute('aria-label', NOM[id]); nav.appendChild(b); });
  // sin barra de arriba: el botón de pausar el fondo (antes en el menú) pasa a los puntos
  var vpista = d.createElement('span'); vpista.className = 'v-pista'; vpista.setAttribute('aria-hidden', 'true'); vpista.innerHTML = '<i></i>'; nav.insertBefore(vpista, nav.firstChild);
  var vpI = vpista.firstChild; function ponProg(v) { vpI.style.transform = (movil ? 'scaleX(' : 'scaleY(') + v + ')'; }
  var pz = d.getElementById('pausa'); if (pz) nav.appendChild(pz);
  // v10b: la barrita de puntos (con la pausa) ya no se pone en la página
  var sig = d.createElement('button'); sig.type = 'button'; sig.className = 'siguiente';
  sig.innerHTML = '<span class="s-t">Siguiente</span><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // v10b: la ficha «Siguiente / Volver a Inicio» ya no se pone en la página
  // v10: desde Inicio, «Siguiente: Arma tu ALMEX»; desde el armador y desde Pedir demo, «Volver a Inicio» (flecha hacia Inicio)
  sig.addEventListener('click', function () { var n = ids.indexOf(sig.dataset.a); if (n >= 0) ir(n); });
  function ponerSiguiente() {
    var a = ids[actual], n = a === 'inicio' ? 'almex' : 'inicio', dcha = ids.indexOf(n) > actual;
    sig.hidden = false; sig.dataset.a = n;
    sig.querySelector('.s-t').textContent = a === 'inicio' ? 'Siguiente' : 'Volver a';
    sig.querySelector('b').textContent = NOM[n];
    sig.querySelector('path').setAttribute('d', dcha ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6');
    sig.setAttribute('aria-label', (a === 'inicio' ? 'Siguiente: ' : 'Volver a ') + NOM[n]);
  }

  /* ---------- v10b: desplegable de secciones en la esquina (oculto en reposo) ---------- */
  var secs = d.createElement('nav'); secs.className = 'secciones'; secs.setAttribute('aria-label', 'Secciones');
  secs.innerHTML = '<button type="button" class="sec-boton" aria-expanded="false" aria-controls="sec-lista"><span class="sec-actual"></span>'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
    + '<ul class="sec-lista" id="sec-lista" hidden>'
    + ['inicio', 'almex', 'contacto'].filter(function (x) { return ids.indexOf(x) >= 0; }).map(function (x) { return '<li><button type="button" data-sec-ir="' + x + '">' + NOM[x] + '</button></li>'; }).join('')
    + '</ul>';
  // v10e: el desplegable de la esquina sobra (se vuelve con un clic en el hueco); no se pone en la página
  var secBoton = secs.querySelector('.sec-boton'), secLista = secs.querySelector('.sec-lista'), secTimer = 0, ESPERA = 2600;
  function secAbierto() { return !secLista.hidden; }
  function secAbrir(on) { secLista.hidden = !on; secBoton.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) secMostrar(); else secPlazo(); }
  function secMostrar() { secs.classList.add('mostrar'); secPlazo(); }
  function secPlazo() {
    clearTimeout(secTimer);
    secTimer = setTimeout(function () { if (secAbierto() || secs.matches(':hover') || secs.contains(d.activeElement)) { secPlazo(); return; } secs.classList.remove('mostrar'); }, ESPERA);
  }
  function secMarcar() {
    var a = ids[actual]; secs.querySelector('.sec-actual').textContent = NOM[a] || '';
    secBoton.setAttribute('aria-label', 'Secciones. Estás en: ' + (NOM[a] || ''));
    [].forEach.call(secs.querySelectorAll('[data-sec-ir]'), function (b) { b.setAttribute('aria-current', b.dataset.secIr === a ? 'true' : 'false'); });
  }
  secBoton.addEventListener('click', function () { secAbrir(!secAbierto()); });
  secs.addEventListener('click', function (e) { var b = e.target.closest('[data-sec-ir]'); if (!b) return; secAbrir(false); ir(ids.indexOf(b.dataset.secIr)); });
  d.addEventListener('click', function (e) { if (secAbierto() && !secs.contains(e.target)) secAbrir(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && secAbierto()) { secAbrir(false); secBoton.focus(); } });
  secs.addEventListener('focusin', secMostrar);
  // cuándo se deja ver: al mover el ratón, al hacer scroll, al tocar o deslizar y con el teclado
  ['pointermove', 'wheel', 'touchstart', 'touchmove', 'keydown'].forEach(function (ev) { W.addEventListener(ev, secMostrar, { passive: true }); });

  /* ---------- v10c: zonas laterales para ir con un clic (o un toque) ---------- */
  function zona(l) {
    var b = d.createElement('button'); b.type = 'button'; b.className = 'zona zona-' + l; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.hidden = true;
    b.innerHTML = '<span></span>'; d.body.appendChild(b);
    b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') asomar(l, true); });
    b.addEventListener('pointerleave', function () { asomar(l, false); });
    b.addEventListener('click', function () { if (modal() || viaje || !b.dataset.a) return; var n = ids.indexOf(b.dataset.a); asomar(l, false); ir(n); });
    return b;
  }
  var zonas = { izq: zona('izq'), der: zona('der') };
  // v10d: la zona es SOLO lo que se ve del contenido que asoma (el armador inclinado, el texto de Pedir demo o lo que asome de Inicio)
  var CONT = { inicio: 'h1, .lead, .acciones > *, .dato', almex: '#almex > .env > h2, #almex > .env > .lead, #almex .taller', contacto: '#contacto .env > *, footer' };
  function caja(lista) {
    var r = null;
    [].forEach.call(lista, function (el) { var q = el.getBoundingClientRect(); if (q.width < 1 || q.height < 1) return; r = r ? { left: Math.min(r.left, q.left), right: Math.max(r.right, q.right), top: Math.min(r.top, q.top), bottom: Math.max(r.bottom, q.bottom) } : { left: q.left, right: q.right, top: q.top, bottom: q.bottom }; });
    return r;
  }
  function ponerZona(z, dest, yo, lado) {
    var r = null, el = dest && P[dest] && P[dest].el;
    if (el && el.classList.contains('vista') && getComputedStyle(el).visibility === 'visible' && parseFloat(el.style.opacity || '1') > 0.05) r = caja(el.querySelectorAll(CONT[dest]));
    if (r) {
      r = { left: Math.max(0, r.left), right: Math.min(W.innerWidth, r.right), top: Math.max(0, r.top), bottom: Math.min(W.innerHeight, r.bottom) };
      if (lado === 'der') r.left = Math.max(r.left, yo.right + 12); else r.right = Math.min(r.right, yo.left - 12); // nunca encima del contenido actual
    }
    if (!r || r.right - r.left < 16 || r.bottom - r.top < 16) { z.hidden = true; z.dataset.a = ''; return; }
    z.hidden = false; z.dataset.a = dest;
    z.style.left = Math.round(r.left) + 'px'; z.style.width = Math.round(r.right - r.left) + 'px';
    z.style.top = Math.round(r.top) + 'px'; z.style.height = Math.round(r.bottom - r.top) + 'px'; z.style.bottom = 'auto';
    z.setAttribute('aria-label', 'Ir a ' + NOM[dest]);
  }
  function zonasPoner() {
    if (viaje || actual < 0 || !plano) { zonasQuitar(); return; }
    var a = ids[actual], yo = caja(P[a].el.querySelectorAll(CONT[a]));
    if (!yo) { zonasQuitar(); return; }
    if (a !== 'inicio') { zonas.izq.hidden = zonas.der.hidden = true; return; } // v10e: la vuelta va por el fondo libre (abajo)
    ponerZona(zonas.izq, ids[actual - 1], yo, 'izq');
    ponerZona(zonas.der, ids[actual + 1], yo, 'der');
  }
  function zonasQuitar() {
    if (typeof ponPistaVuelta === 'function') ponPistaVuelta('');
    zonas.izq.hidden = zonas.der.hidden = true;
    LATERALES.forEach(function (x) { P[x].asomoObj = 0; });
    ids.forEach(function (x) { P[x].pan.style.setProperty('--insinua', '0px'); });
  }
  // al pasar el ratón: si el destino es un panel que asoma, se acerca; si se vuelve a Inicio, el bloque actual se aparta un poco
  function asomar(l, on) {
    var dest = zonas[l].dataset.a; if (!dest) return;
    if (LATERALES.indexOf(dest) >= 0) { P[dest].asomoObj = on ? 1 : 0; despertar(); }
    else P[ids[actual]].pan.style.setProperty('--insinua', on ? (l === 'izq' ? '16px' : '-16px') : '0px');
  }

  /* ---------- v10e: volver a Inicio con un clic en el fondo libre de la mitad del lado de Inicio ---------- */
  // en el armador (a la derecha de Inicio), la mitad izquierda; en Pedir demo (a la izquierda), la mitad derecha.
  // Nunca si el clic cae en contenido: texto, piezas, botones, enlaces, campos o la ventana de una pieza.
  var NO_FONDO = 'a,button,input,select,textarea,label,summary,[role="button"],[role="listbox"],[tabindex]:not([tabindex="-1"]),.cab,.zona';
  function huecoVuelta(x, y, objetivo) {
    if (actual < 0 || viaje || !plano || modal()) return '';
    var a = ids[actual]; if (a === 'inicio') return '';
    var lado = ids.indexOf('inicio') < actual ? 'izq' : 'der', mitad = W.innerWidth / 2;
    if (lado === 'izq' ? x >= mitad : x <= mitad) return '';
    if (objetivo && objetivo.closest && objetivo.closest(NO_FONDO)) return '';
    var r = caja(P[a].el.querySelectorAll(CONT[a]));
    if (r && x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4) return '';
    return lado;
  }
  var pistaVuelta = '';
  function ponPistaVuelta(lado) {
    if (lado === pistaVuelta) return; pistaVuelta = lado;
    html.classList.toggle('volver-aqui', !!lado);
    if (actual >= 0) P[ids[actual]].pan.style.setProperty('--insinua', lado ? (lado === 'izq' ? '16px' : '-16px') : '0px');
  }
  W.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; ponPistaVuelta(huecoVuelta(e.clientX, e.clientY, e.target)); }, { passive: true });
  d.addEventListener('pointerleave', function () { ponPistaVuelta(''); });
  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0) return;
    if (!huecoVuelta(e.clientX, e.clientY, e.target)) return;
    ponPistaVuelta(''); ir(ids.indexOf('inicio'));
  });
  var pista = d.createElement('p'); pista.className = 'pista'; pista.textContent = movil ? 'Desliza para viajar' : 'Rueda o flechas para viajar'; d.body.appendChild(pista);
  var vivo = d.createElement('p'); vivo.className = 'solo-lector'; vivo.setAttribute('aria-live', 'polite'); d.body.appendChild(vivo);

  /* ---------- three.js: escena ---------- */
  var scene = new T3.Scene();
  renderer.setClearColor(C.niebla, 1);
  scene.fog = new T3.FogExp2(C.niebla, 0.02);
  var camara = new T3.PerspectiveCamera(movil ? 50 : 38, 1, 0.1, 220);
  var hemi = new T3.HemisphereLight(0xb8c4d0, 0x0b1016, 2.2); scene.add(hemi);
  var luz = new T3.DirectionalLight(0xe7edf3, 1.6); luz.position.set(-6, 10, 8); scene.add(luz);
  // v11: entorno para los reflejos de las piezas (se genera aquí, sin descargar nada): degradado frío y dos franjas de luz
  (function () {
    try {
      var pm = new T3.PMREMGenerator(renderer), env = new T3.Scene();
      env.add(new T3.Mesh(new T3.SphereGeometry(10, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide,
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: 'varying vec3 vP; void main(){ float y = normalize(vP).y; vec3 a = vec3(0.016,0.024,0.035), b = vec3(0.16,0.21,0.27); gl_FragColor = vec4(mix(a, b, smoothstep(-0.2, 0.9, y)), 1.0); }' })));
      var f1 = new T3.Mesh(new T3.PlaneGeometry(9, 1.4), new T3.MeshBasicMaterial({ color: 0xcfe0ee, side: T3.DoubleSide })); f1.position.set(-3, 6.5, 4); f1.lookAt(0, 0, 0); env.add(f1);
      var f2 = new T3.Mesh(new T3.PlaneGeometry(6, 0.8), new T3.MeshBasicMaterial({ color: 0x2a8a73, side: T3.DoubleSide })); f2.position.set(6, 1.5, -5); f2.lookAt(0, 0, 0); env.add(f2);
      scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();
    } catch (e) { /* sin entorno: las piezas se ven como antes */ }
  })();

  // v11: la planta baja cuelga bajo el suelo; su cinta queda en z = ZC. El suelo se abre por un hueco (elipse) delante de Inicio
  var ZC = -14;
  var hueco = { uAbre: { value: 0 }, uCentro: { value: new T3.Vector2(0, -8) }, uRad: { value: new T3.Vector2(7.5, 5.5) } };
  scene.add(camara); // (para lo que cuelga de la cámara: el velo del ALMEX que flota)
  // suelo infinito: un plano que acompaña a la cámara; la rejilla va en coordenadas del mundo (no «nada»)
  var focos = []; for (var i = 0; i < 4; i++) focos.push(new T3.Vector3());
  var sueloMat = new T3.ShaderMaterial({
    uniforms: {
      uLinea: { value: new T3.Vector3().fromArray(rgb(C.linea)) }, uMayor: { value: new T3.Vector3().fromArray(rgb(C.mayor)) },
      uFondo: { value: new T3.Vector3().fromArray(rgb(C.niebla)) }, uFrio: { value: new T3.Vector3().fromArray(rgb(C.frio)) },
      uDens: { value: 0.02 }, uFoco: { value: focos }, uT: { value: 0 },
      uAbre: hueco.uAbre, uCentro: hueco.uCentro, uRad: hueco.uRad
    },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: [
      'uniform vec3 uLinea,uMayor,uFondo,uFrio,uHor; uniform float uDens,uT,uAbre; uniform vec2 uCentro,uRad; uniform vec3 uFoco[4]; varying vec3 vW;',
      'float rej(vec2 p){ vec2 g = abs(fract(p-0.5)-0.5)/fwidth(p); return 1.0-min(min(g.x,g.y),1.0); }',
      'void main(){',
      ' vec2 hq = (vW.xz-uCentro)/uRad; float hr = length(hq); if (uAbre > 0.001 && hr < uAbre) discard;',
      ' float borde = uAbre > 0.001 ? exp(-pow((hr-uAbre)*9.0,2.0)) : 0.0;',
      ' float dc = distance(vW, cameraPosition); float f = exp(-pow(dc*uDens,2.0));',
      ' vec2 p = vW.xz; float l = rej(p); float m = rej(p/8.0);',
      ' float luzF = 0.0; float somb = 0.0;',
      ' for(int i=0;i<4;i++){ vec2 q = (vW.xz-uFoco[i].xz)/vec2(uFoco[i].y,uFoco[i].y*0.55); float r = dot(q,q); luzF += exp(-r*0.9); somb += exp(-r*6.0); }',
      ' vec3 c = mix(uFondo, uLinea, l*(0.55+0.45*min(luzF,1.0)));',
      ' c = mix(c, uMayor, m*0.9);',
      ' c = mix(c, uFrio*0.42, l*min(luzF,1.0)*0.55*(0.78+0.22*sin(uT*0.6)));',
      ' c *= 1.0 - min(somb,1.0)*0.55;',
      ' c += vec3(0.208,0.765,0.631)*borde*0.6;',
      ' gl_FragColor = vec4(mix(uHor, c, f), 1.0);',
      '}'].join('\n'),
    depthWrite: true
  });
  var suelo = new T3.Mesh(new T3.PlaneGeometry(420, 420), sueloMat);
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = SUELO; scene.add(suelo);

  var HOR = 0x111a24;
  var cielo = new T3.Mesh(new T3.SphereGeometry(190, 24, 12), new T3.ShaderMaterial({
    uniforms: { uHor: { value: new T3.Vector3().fromArray(rgb(HOR)) }, uArr: { value: new T3.Vector3().fromArray(rgb(C.niebla)) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uHor,uArr; varying vec3 vP; void main(){ float y = normalize(vP).y; float k = smoothstep(-0.02, 0.32, y); gl_FragColor = vec4(mix(uHor, uArr, k), 1.0); }',
    side: T3.BackSide, depthWrite: false, fog: false
  }));
  cielo.renderOrder = -1; scene.add(cielo);
  sueloMat.uniforms.uFondo.value.fromArray(rgb(C.niebla));
  sueloMat.uniforms.uHor = { value: new T3.Vector3().fromArray(rgb(HOR)) };

  // columnas de luz: líneas verticales finas con un pulso que sube despacio (profundidad, sin ruido)
  var NC = movil ? 36 : 72, cp = [], cf = [], cy = [];
  var alea = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(7);
  for (var c = 0; c < NC; c++) {
    var x = (alea() - 0.5) * 120, z = 30 - alea() * 160;
    if (Math.abs(x) < 9 && z > -110) x += x < 0 ? -12 : 12; // que no crucen el camino de la cámara
    var alto = 10 + alea() * 18, fase = alea();
    cp.push(x, SUELO, z, x, SUELO + alto, z); cf.push(fase, fase); cy.push(0, alto);
  }
  var colG = new T3.BufferGeometry();
  colG.setAttribute('position', new T3.Float32BufferAttribute(cp, 3));
  colG.setAttribute('aFase', new T3.Float32BufferAttribute(cf, 1));
  colG.setAttribute('aAlto', new T3.Float32BufferAttribute(cy, 1));
  var colMat = new T3.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uC: { value: new T3.Vector3().fromArray(rgb(C.frio)) }, uN: { value: new T3.Vector3().fromArray(rgb(C.niebla)) }, uDens: { value: 0.02 } },
    vertexShader: 'attribute float aFase; attribute float aAlto; varying float vF; varying float vA; varying float vD; void main(){ vF=aFase; vA=aAlto; vec4 w=modelMatrix*vec4(position,1.0); vD=distance(w.xyz,cameraPosition); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform float uT,uDens; uniform vec3 uC,uN; varying float vF; varying float vA; varying float vD; void main(){ float h = fract(uT*0.035+vF); float pulso = exp(-pow((vA/28.0 - h)*9.0,2.0)); float base = 0.10*(1.0 - vA/28.0); float f = exp(-pow(vD*uDens,2.0)); float a = (base + pulso*0.35)*f; gl_FragColor = vec4(uC, a); }',
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending // v11: las columnas brillan (antes mezcla normal)
  });
  scene.add(new T3.LineSegments(colG, colMat));

  // motas: puntos pequeños que suben muy despacio
  var NM = movil ? 200 : 700, mp = [];
  for (var m = 0; m < NM; m++) mp.push((alea() - 0.5) * 90, SUELO + alea() * 22, 25 - alea() * 140);
  var motG = new T3.BufferGeometry(); motG.setAttribute('position', new T3.Float32BufferAttribute(mp, 3));
  var motMat = new T3.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPx: { value: Math.min(W.devicePixelRatio || 1, 1.5) }, uC: { value: new T3.Vector3().fromArray(rgb(C.filo)) }, uDens: { value: 0.02 } },
    vertexShader: 'uniform float uT,uPx; varying float vD; void main(){ vec3 p=position; p.y = ' + SUELO.toFixed(1) + ' + mod(p.y - ' + SUELO.toFixed(1) + ' + uT*0.12, 22.0); vec4 w=modelMatrix*vec4(p,1.0); vD=distance(w.xyz,cameraPosition); gl_Position=projectionMatrix*viewMatrix*w; gl_PointSize = clamp((uPx > 1.2 ? 95.0 : 70.0)/vD, 0.8, 3.6)*uPx; }',
    fragmentShader: 'uniform vec3 uC; uniform float uDens; varying float vD; void main(){ vec2 q=gl_PointCoord-0.5; if(dot(q,q)>0.25) discard; float f=exp(-pow(vD*uDens,2.0)); gl_FragColor=vec4(uC, 0.45*f); }',
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending // v11: las motas brillan
  });
  scene.add(new T3.Points(motG, motMat));

  // losas de los paneles (el cuerpo 3D; el contenido es el HTML de encima)
  var cajaG = new T3.BoxGeometry(1, 1, 1), filoG = new T3.EdgesGeometry(cajaG);
  ids.forEach(function (id) {
    var o = P[id];
    o.losa = new T3.Mesh(cajaG, new T3.MeshLambertMaterial({ color: C.capa }));
    o.filo = new T3.LineSegments(filoG, new T3.LineBasicMaterial({ color: C.filo, transparent: true, opacity: 0.4 }));
    o.filo.visible = false; o.losa.visible = false; // v9d: la losa no se pinta nunca
    o.obj.add(o.losa); o.obj.add(o.filo); scene.add(o.obj);
    o.reflejo = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.ShaderMaterial({
      uniforms: { uC: { value: new T3.Vector3().fromArray(rgb(C.frio)) }, uA: { value: 0.11 } },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ vec2 q = (vU-0.5)*2.0; float a = (1.0-smoothstep(0.2,1.0,abs(q.x))) * exp(-pow(q.y*1.6,2.0)); gl_FragColor = vec4(uC, a*uA); }',
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending
    }));
    o.reflejo.rotation.x = -Math.PI / 2; if (!movil) scene.add(o.reflejo);
  });

  /* ---------- piezas (las mismas formas que el resto de la web de ALMEX) ---------- */
  var T = { p1: 0x23303e, p2: 0x2e3f52, p3: 0x3d5268, acento: 0x35c3a1 };
  var FORMAS = [
    function () { return new T3.BoxGeometry(0.46, 0.46, 0.46); },
    function () { return new T3.CylinderGeometry(0.25, 0.25, 0.42, 12); },
    function () { return new T3.BoxGeometry(0.62, 0.09, 0.44); },
    function () { return new T3.IcosahedronGeometry(0.28, 0); },
    function () { return new T3.OctahedronGeometry(0.3, 0); },
    function () { return new T3.ConeGeometry(0.3, 0.46, 5); },
    function () { return new T3.TorusGeometry(0.2, 0.08, 8, 14); }
  ];
  var TONOS = [T.p2, T.p1, T.p3, T.p1, T.p3, T.p2, T.p2];
  function pieza(k, filoOp) {
    var g = FORMAS[k % FORMAS.length](), m = new T3.Mesh(g, new T3.MeshStandardMaterial({ color: TONOS[k % TONOS.length], flatShading: true, metalness: 0.35, roughness: 0.42, envMapIntensity: 1.1 })); // v11: antes Lambert
    m.add(new T3.LineSegments(new T3.EdgesGeometry(g), new T3.LineBasicMaterial({ color: C.filo, transparent: true, opacity: filoOp || 0.55 })));
    return m;
  }
  // Caso real: un ALMEX montado (base con sus piezas puestas) y otras piezas flotando alrededor
  var casoG = new T3.Group(); if (P.caso) P.caso.obj.add(casoG); // v10: sin «Caso real», su grupo no entra en la escena
  var baseG = new T3.BoxGeometry(2.6, 0.14, 1.7);
  var baseM = new T3.Mesh(baseG, new T3.MeshStandardMaterial({ color: T.p1, flatShading: true, metalness: 0.35, roughness: 0.42 }));
  baseM.add(new T3.LineSegments(new T3.EdgesGeometry(baseG), new T3.LineBasicMaterial({ color: T.acento, transparent: true, opacity: 0.75 })));
  casoG.add(baseM);
  var puestas = [[-0.7, -0.4, 0], [0.7, -0.4, 1], [0.7, 0.4, 4], [-0.7, 0.4, 3]];
  puestas.forEach(function (q) { var m = pieza(q[2]); m.position.set(q[0], 0.07 + 0.25, q[1]); m.scale.setScalar(0.9); baseM.add(m); });
  var nucleo = new T3.Mesh(new T3.BoxGeometry(0.42, 0.42, 0.42), new T3.MeshStandardMaterial({ color: 0xc4c9ce, flatShading: true, metalness: 0.3, roughness: 0.35 }));
  nucleo.position.set(0, 0.3, 0); baseM.add(nucleo);
  var orbita = [];
  for (var k = 0; k < 5; k++) { var m = pieza(k + 2, 0.4); casoG.add(m); orbita.push({ m: m, a: k / 5 * Math.PI * 2, r: 2.0 + (k % 2) * 0.35, y: (k % 3 - 1) * 0.45 }); }
  // Contacto: piezas que vienen de la niebla y convergen hacia el panel (y vuelven a salir)
  var contG = new T3.Group(); P.contacto.obj.add(contG);
  var llegan = [];
  for (var j = 0; j < 12; j++) { var mm = pieza(j, 0.5); contG.add(mm); llegan.push({ m: mm, ang: j / 12 * Math.PI * 2 + (j % 2) * 0.2, fase: j / 12 }); }
  function animarPiezas(tt) {
    var oc = P.caso || { w: 1, h: 1 }, wc = oc.w / K, hc = oc.h / K, ancho = w >= 1300;
    // a la izquierda del panel si hay sitio; si no, encima
    if (ancho) { casoG.position.set(-wc / 2 - 2.5, -0.2, 1.2); casoG.scale.setScalar(0.85); }
    else { casoG.position.set(0, hc / 2 + (movil ? 0.45 : (h < 900 ? 1.0 : 1.35)), 0.8); casoG.scale.setScalar(movil ? 0.5 : (h < 900 ? 0.6 : 0.72)); }
    baseM.rotation.set(0.42, tt * 0.25, 0); baseM.position.y = Math.sin(tt * 0.8) * 0.06;
    orbita.forEach(function (o) { var a = o.a + tt * 0.22; o.m.position.set(Math.cos(a) * o.r, o.y + 0.5 + Math.sin(tt * 0.9 + o.a) * 0.08, Math.sin(a) * o.r * 0.55); o.m.rotation.set(tt * 0.3 + o.a, tt * 0.4, 0); });
    var oo = P.contacto, wq = oo.w / K / 2, hq = oo.h / K / 2;
    llegan.forEach(function (o) {
      var u = (tt * 0.06 + o.fase) % 1, e = 1 - Math.pow(1 - u, 2);
      var R = 1 - e, cx = Math.cos(o.ang), cy = Math.sin(o.ang);
      var bx = cx * (wq + 1.3), by = cy * (hq + 1.0), // v10d: antes +0.4 (las tapaba la ficha)
          fx = cx * (wq + 7), fy = cy * (hq + 5);
      o.m.position.set(bx + (fx - bx) * R, by + (fy - by) * R, -0.6 + 3.5 * R);
      o.m.rotation.set(tt * 0.5 + o.ang, tt * 0.3, 0);
      var s = 0.55 + 0.45 * Math.min(1, u * 4) * (1 - Math.max(0, (u - 0.85) / 0.15));
      o.m.scale.setScalar(Math.max(0.01, s));
    });
  }

  /* ---------- medidas ---------- */
  var w = 1, h = 1, fovPx = 1, dist = 1, PROF = 0.24;
  function medir() {
    w = escena.clientWidth; h = escena.clientHeight;
    var tope = movil ? 1 : 1.5;
    renderer.setPixelRatio(Math.min(W.devicePixelRatio || 1, tope));
    renderer.setSize(w, h, false);
    motMat.uniforms.uPx.value = renderer.getPixelRatio();
    plano = false;
    camara.aspect = w / h; camara.updateProjectionMatrix();
    fovPx = (h / 2) / Math.tan(T3.MathUtils.degToRad(camara.fov / 2));
    dist = fovPx / K;
    cam.style.width = w + 'px'; cam.style.height = h + 'px';
    ids.forEach(function (id) {
      var o = P[id];
      var CAB = parseFloat(getComputedStyle(html).getPropertyValue('--cab')) || 64;
      if (id === 'almex') { o.el.style.width = w + 'px'; o.el.style.height = (h - CAB) + 'px'; }
      o.w = o.el.offsetWidth; o.h = o.el.offsetHeight;
      o.losa.scale.set(o.w / K, o.h / K, PROF); o.losa.position.z = -PROF / 2;
      o.filo.scale.copy(o.losa.scale); o.filo.position.z = -PROF / 2;
      var minLado = id === 'inicio' ? 900 : 1300;
      o.sx = (w >= minLado) ? Math.round(Math.max(0, (w - o.w) / 2 - Math.max(64, w * 0.06)) * LADO[id]) : 0;
      o.sy = id === 'almex' ? -CAB / 2 : (w < 600) ? Math.min(40, Math.max(0, (h - o.h) / 2 - 8)) : 0;
      o.left = Math.round((w - o.w) / 2 - o.sx); o.top = Math.round((h - o.h) / 2 - o.sy);
      o.reflejo.scale.set(o.w / K * 1.1, 4.2, 1); o.reflejo.position.set(o.p[0], SUELO + 0.02, o.p[2] + 0.8); o.reflejo.rotation.z = o.p[3];
      var f = focos[ids.indexOf(id)]; f.set(o.p[0], Math.max(o.w, 600) / K * 0.55, o.p[2]);
    });
    for (var fi = ids.length; fi < focos.length; fi++) focos[fi].set(0, 1, 1e4); // v10: focos sin panel, lejos
    sucio = true;
  }

  /* ---------- poses ---------- */
  var tmpV = new T3.Vector3(), tmpQ = new T3.Quaternion(), eje = new T3.Euler();
  function colocarPanel(o) {
    var as = o.asomo || 0, lado = o.p[0] < 0 ? -1 : (o.p[0] > 0 ? 1 : 0); // v10c: «se asoma» al pasar el ratón por su zona
    var t = Math.max(0, o.tau - 0.3 * as);
    eje.set(0.06 * t, o.p[3] - 0.15 * t * (o.p[0] < 0 ? -1 : 1), 0, 'YXZ'); // v10: el de la izquierda, en espejo
    o.obj.position.set(o.p[0] - lado * 0.9 * as, o.p[1], o.p[2] + 0.8 * as); o.obj.quaternion.setFromEuler(eje); o.obj.updateMatrixWorld(true);
  }
  // cámara de reposo delante de un panel (sin la inclinación del panel; un poco más lejos si está inclinado)
  function pose(id, out) {
    var o = P[id], n = new T3.Vector3(Math.sin(o.p[3]), 0, Math.cos(o.p[3]));
    var lejos = dist * (1 + 0.16 * o.tau);
    var r = (o.sx || 0) / K, rx = Math.cos(o.p[3]), rz = -Math.sin(o.p[3]);
    var ry = (o.sy || 0) / K;
    out.pos.set(o.p[0] + rx * r, o.p[1] - ry, o.p[2] + rz * r).addScaledVector(n, lejos);
    out.mira.set(o.p[0] + rx * r, o.p[1] - ry, o.p[2] + rz * r);
    out.n = n; out.d = lejos;
    return out;
  }
  var A = { pos: new T3.Vector3(), mira: new T3.Vector3() }, B = { pos: new T3.Vector3(), mira: new T3.Vector3() };
  var b1 = new T3.Vector3(), b2 = new T3.Vector3(), mira = new T3.Vector3();
  function bezier(a, c1, c2, b, t, out) {
    var u = 1 - t;
    return out.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(c1, 3 * u * u * t).addScaledVector(c2, 3 * u * t * t).addScaledVector(b, t * t * t);
  }
  var suaveViaje = function (t) { return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2; };
  var suave = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* ---------- proyección del HTML con la misma cámara ---------- */
  function ep(v) { return Math.abs(v) < 1e-10 ? 0 : v; }
  function cssCamara(m) {
    var e = m.elements;
    return 'matrix3d(' + ep(e[0]) + ',' + ep(-e[1]) + ',' + ep(e[2]) + ',' + ep(e[3]) + ',' + ep(e[4]) + ',' + ep(-e[5]) + ',' + ep(e[6]) + ',' + ep(e[7]) + ',' + ep(e[8]) + ',' + ep(-e[9]) + ',' + ep(e[10]) + ',' + ep(e[11]) + ',' + ep(e[12] * K) + ',' + ep(-e[13] * K) + ',' + ep(e[14] * K) + ',' + ep(e[15]) + ')';
  }
  function cssObjeto(m) {
    var e = m.elements;
    return 'matrix3d(' + ep(e[0]) + ',' + ep(e[1]) + ',' + ep(e[2]) + ',' + ep(e[3]) + ',' + ep(-e[4]) + ',' + ep(-e[5]) + ',' + ep(-e[6]) + ',' + ep(-e[7]) + ',' + ep(e[8]) + ',' + ep(e[9]) + ',' + ep(e[10]) + ',' + ep(e[11]) + ',' + ep(e[12] * K) + ',' + ep(e[13] * K) + ',' + ep(e[14] * K) + ',' + ep(e[15]) + ') translate(-50%,-50%)';
  }

  /* ---------- estado del viaje ---------- */
  var calentando = movil; // en el móvil, todos los paneles se pintan una vez al cargar (sin tirón al llegar) y luego solo los que se ven
  var actual = -1, viaje = null, plano = false, sucio = true, lento = 1;
  // qué paneles llevan su HTML ahora: con pantalla grande, todos (los lejanos, inertes y con la niebla);
  // en el móvil, solo el actual y los del viaje (los demás son la losa con su rótulo)
  function visibles() {
    var s = {}; if (!movil || calentando) { ids.forEach(function (x) { s[x] = 1; }); return s; }
    if (actual >= 0) s[ids[actual]] = 1; if (viaje) { s[viaje.de] = 1; s[viaje.a] = 1; } return s;
  }
  // en reposo, el panel actual se queda plano y sin transformar (texto nítido, como una página normal);
  // los demás siguen colocados en el espacio con la misma cámara
  function ponPlano(on) {
    if (on === plano) return; plano = on;
    var o = P[ids[actual]];
    if (on) { colocarCss(); o.el.style.transform = 'none'; o.el.style.opacity = '1'; o.el.style.left = o.left + 'px'; o.el.style.top = o.top + 'px'; requestAnimationFrame(zonasPoner); }
    else { o.el.style.left = '0px'; o.el.style.top = '0px'; zonasQuitar(); }
    o.el.classList.toggle('plana', on);
  }
  function ponTau(a, ya) { LATERALES.forEach(function (x) { var o = P[x]; o.tauObj = x === a ? 0 : INCL; o.vel = 0; o.tau0 = o.tau; if (ya) o.tau = o.tauObj; }); }
  /* ---------- v11: bajar a la planta baja y volver ---------- */
  var planta = null, plantaCargando = false, colaPlanta = [], abajo = false, bajada = null, abre = 0, insBajar = 0, insBajarObj = 0, insSubir = 0, vArribaAnt = -1, vAbajoAnt = -1, tmpB = new T3.Vector3();
  var suaveBajada = function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; };
  function prepararPlanta(luego) {
    if (!MUESTRARIO) return; // v12: apagado, ni se pide
    if (planta) { if (luego) luego(); return; }
    if (luego) colaPlanta.push(luego);
    if (!MUESTRARIO || plantaCargando || !W.__crearPlanta) return; plantaCargando = true;
    var s = d.createElement('script'); s.src = 'planta-baja_v11/texturas-0.js';
    s.onload = s.onerror = function () {
      try { planta = W.__crearPlanta({ T3: T3, scene: scene, camara: camara, renderer: renderer, lienzo: lienzo, SUELO: SUELO, ZC: ZC, hueco: hueco }); }
      catch (e) { planta = null; if (W.console) console.warn('planta baja:', e); }
      if (planta) planta.alSubir = function () { subir(); };
      var c = colaPlanta; colaPlanta = []; c.forEach(function (f) { f(); }); despertar();
    };
    d.body.appendChild(s);
  }
  function bajar() {
    if (!MUESTRARIO || abajo || bajada || viaje || ids[actual] !== 'inicio' || modal()) return;
    prepararPlanta(function () {
      if (!planta || abajo || bajada || viaje) return;
      ponPistaBajar(false); ponPlano(false); zonasQuitar();
      var B = { pos: new T3.Vector3(), mira: new T3.Vector3() }; planta.medir(); planta.pose(B.pos, B.mira, 0);
      bajada = { dir: 1, t0: performance.now(), dur: (movil ? 1800 : 2400) * lento, A: { pos: camara.position.clone(), mira: mira.clone() }, B: B, abre0: abre };
      html.classList.add('bajando'); vivo.textContent = 'Planta baja: muestrario de ALMEX';
      sucio = true; actualizar(performance.now()); despertar();
    });
  }
  function subir() {
    if (!abajo || bajada) return;
    planta.activar(false); abajo = false; html.classList.remove('en-planta'); html.classList.add('bajando');
    var B = { pos: new T3.Vector3(), mira: new T3.Vector3() }; pose('inicio', B);
    bajada = { dir: -1, t0: performance.now(), dur: (movil ? 1800 : 2400) * lento, A: { pos: camara.position.clone(), mira: mira.clone() }, B: B, abre0: 1 };
    vivo.textContent = NOM.inicio; sucio = true; actualizar(performance.now()); despertar();
  }
  // la pista: en Inicio, el suelo libre por debajo del contenido (fuera de textos, botones y de lo que asoma)
  function zonaBajar(x, y, t) {
    if (!MUESTRARIO) return false; // v12: apagado, el suelo no invita a bajar
    if (abajo || bajada || viaje || !plano || ids[actual] !== 'inicio' || modal()) return false;
    if (t && t.closest && t.closest(NO_FONDO)) return false;
    var r = caja(P.inicio.el.querySelectorAll(CONT.inicio)); if (!r) return false;
    return y > Math.max(r.bottom + 24, W.innerHeight * 0.62);
  }
  function ponPistaBajar(on) { if (!MUESTRARIO) on = false; insBajarObj = on ? 1 : 0; html.classList.toggle('bajar-aqui', !!on); if (on) { prepararPlanta(); despertar(); } }
  W.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var z = zonaBajar(e.clientX, e.clientY, e.target); if (z !== (insBajarObj === 1)) ponPistaBajar(z); }, { passive: true });
  d.addEventListener('click', function (e) { if (e.defaultPrevented || e.button !== 0) return; if (zonaBajar(e.clientX, e.clientY, e.target)) bajar(); });

  /* ---------- F-145: historial. Ir al armador o a Pedir demo añade una entrada (#almex / #contacto); Atrás (botón o gesto
     del móvil, o el del navegador) vuelve a Inicio con la misma transición, y Atrás desde Inicio sale de la web.
     Inicio no lleva ancla. Entre los dos laterales se sustituye la entrada (sin apilar). Entrar con #almex o #contacto
     deja Inicio debajo. Sin entradas duplicadas: volver a Inicio desde un lateral es un history.back() ---------- */
  var HIST = !!(history.pushState && history.replaceState), volviendo = false, propioAtras = false;
  function urlBase() { return location.pathname + location.search; }
  function sincHist(a, inicial) {
    if (!HIST) return;
    var st = history.state && history.state.almex;
    if (inicial) {
      if (st === 'sec' && a !== 'inicio') { history.replaceState({ almex: 'sec', id: a }, '', urlBase() + '#' + a); return; } // recarga en un lateral
      history.replaceState({ almex: 'inicio' }, '', urlBase());
      if (a !== 'inicio') history.pushState({ almex: 'sec', id: a }, '', urlBase() + '#' + a);
      return;
    }
    if (volviendo) return; // viene de Atrás/Adelante: el historial ya está donde toca
    if (a === 'inicio') {
      if (st === 'sec') { propioAtras = true; history.back(); }
      else history.replaceState({ almex: 'inicio' }, '', urlBase());
      return;
    }
    if (st === 'sec') history.replaceState({ almex: 'sec', id: a }, '', urlBase() + '#' + a);
    else history.pushState({ almex: 'sec', id: a }, '', urlBase() + '#' + a);
  }
  var esperaHist = 0;
  function irDesdeHistorial(n) { // la sección sale siempre de la URL de ahora (si se espera a que acabe un viaje, no se usa una vieja)
    n = n || 0; clearTimeout(esperaHist);
    if (viaje || bajada) { if (n < 50) esperaHist = setTimeout(function () { irDesdeHistorial(n + 1); }, 100); return; }
    if (abajo) return;
    var id = (location.hash || '').slice(1); if (ids.indexOf(id) < 0) id = 'inicio';
    var i = ids.indexOf(id); if (i === actual) return;
    volviendo = true; try { ir(i, movil); } finally { volviendo = false; } // en el móvil, cambio directo (su animación larga va a saltos; se pulirá aparte)
  }
  W.addEventListener('popstate', function () {
    if (propioAtras) { propioAtras = false; return; } // el back() que da la propia página al volver a Inicio
    irDesdeHistorial();
  });

  function ir(i, sinAnim) {
    i = Math.max(0, Math.min(ids.length - 1, i));
    if (i === actual || viaje || bajada || abajo) return; // v11: en la planta baja (o bajando) no se cambia de sección
    var de = actual >= 0 ? ids[actual] : null, a = ids[i];
    ponPlano(false);
    actual = i;
    ids.forEach(function (x) { var on = x === a; P[x].el.classList.toggle('activa', on); P[x].el.inert = !on; P[x].el.setAttribute('aria-hidden', on ? 'false' : 'true'); });
    [].forEach.call(nav.querySelectorAll('[data-ir]'), function (b) { b.setAttribute('aria-current', b.dataset.ir === a ? 'true' : 'false'); });
    html.dataset.sec = a; html.classList.toggle('en-almex', a === 'almex'); vivo.textContent = NOM[a];
    secMarcar(); secMostrar(); // v10b
    d.dispatchEvent(new CustomEvent('almex:seccion', { detail: { vel: 1 } }));
    sincHist(a, !de); // F-145: el historial sigue a la sección (Atrás vuelve a Inicio)
    P[a].pan.scrollTop = 0;
    if (i > 0) pista.style.opacity = '0';
    if (sinAnim || !de) { ponTau(a, true); viaje = null; sucio = true; ponProg((i / (ids.length - 1)).toFixed(4)); ponerSiguiente(); return; }
    sig.hidden = true;
    ponTau(a, false); // v9e/v10: la inclinación la decide el panel, no el ratón
    viaje = { de: de, a: a, t0: performance.now(), dur: (movil ? 1500 : 1900) * lento, t: 0, i0: ids.indexOf(de), i1: i };
    P[de].el.classList.remove('llega'); P[de].el.classList.add('se-va');
    P[a].el.classList.remove('llega'); P[a].el.classList.add('por-llegar');
    sucio = true; actualizar(performance.now()); despertar();
  }

  function actualizar(ahora) {
    // inclinación del armador (amortiguada)
    var o = P.almex, cambia = false;
    var dt = Math.min(0.05, (ahora - (actualizar.t || ahora)) / 1000); actualizar.t = ahora;
    LATERALES.forEach(function (x) { // v10: los dos laterales, cada uno con su inclinación
      var o = P[x]; o.vel = o.vel || 0;
      if (viaje && o.tau !== o.tauObj) {
        var tv = Math.min(1, (ahora - viaje.t0) / viaje.dur);
        o.tau = tv >= 1 ? o.tauObj : o.tau0 + (o.tauObj - o.tau0) * suaveViaje(tv); o.vel = 0; cambia = true;
      } else if (Math.abs(o.tau - o.tauObj) > 0.002 || Math.abs(o.vel) > 0.01) {
        var pasos = Math.max(1, Math.ceil(dt / 0.008)), hdt = dt / pasos;
        for (var q = 0; q < pasos; q++) { var acc = 70 * (o.tauObj - o.tau) - 12.5 * o.vel; o.vel += acc * hdt; o.tau += o.vel * hdt; }
        cambia = true;
      } else if (o.tau !== o.tauObj) { o.tau = o.tauObj; o.vel = 0; cambia = true; }
    });
    if (cambia) sucio = true;
    var asoma = false; // v10c: el asomo, suave hacia su objetivo
    LATERALES.forEach(function (x) {
      var o = P[x]; o.asomo = o.asomo || 0; o.asomoObj = o.asomoObj || 0; var dif = o.asomoObj - o.asomo;
      if (Math.abs(dif) > 0.002) { o.asomo += dif * (1 - Math.exp(-dt * 9)); asoma = true; } else if (o.asomo !== o.asomoObj) { o.asomo = o.asomoObj; asoma = true; }
    });
    ids.forEach(function (id) { colocarPanel(P[id]); });

    // v11: el suelo se insinúa (pista de bajar) y el hueco se abre o se cierra
    insBajar += (insBajarObj - insBajar) * (1 - Math.exp(-dt * 6)); if (Math.abs(insBajar - insBajarObj) < 0.002) insBajar = insBajarObj;
    if (planta) { insSubir += ((planta.insSubir || 0) - insSubir) * (1 - Math.exp(-dt * 6)); if (Math.abs(insSubir - (planta.insSubir || 0)) < 0.002) insSubir = planta.insSubir || 0; }
    if (bajada) {
      var tb = Math.min(1, (ahora - bajada.t0) / bajada.dur), eb = suaveBajada(tb), Ab = bajada.A, Bb = bajada.B;
      if (bajada.dir > 0) { b1.copy(Ab.pos).add(tmpB.set(0, -0.6, -9)); b2.copy(Bb.pos).add(tmpB.set(0, 7, 0)); }
      else { b1.copy(Ab.pos).add(tmpB.set(0, 7, 0)); b2.copy(Bb.pos).add(tmpB.set(0, -0.6, -9)); }
      bezier(Ab.pos, b1, b2, Bb.pos, eb, camara.position);
      mira.copy(Ab.mira).lerp(Bb.mira, suave(tb)); camara.lookAt(mira);
      abre = bajada.dir > 0 ? Math.max(bajada.abre0, Math.min(1, tb / 0.28)) : 1 - Math.max(0, (tb - 0.72) / 0.28);
      sucio = true;
      if (tb >= 1) {
        abajo = bajada.dir > 0; bajada = null; html.classList.remove('bajando'); html.classList.toggle('en-planta', abajo);
        if (abajo) planta.activar(true); else abre = 0;
      }
    } else if (abajo) {
      planta.pose(camara.position, mira, insSubir); camara.lookAt(mira); abre = 0.3 * insSubir;
    } else if (viaje) {
      var t = Math.min(1, (ahora - viaje.t0) / viaje.dur), e = suaveViaje(t); viaje.t = t;
      ponProg(((viaje.i0 + (viaje.i1 - viaje.i0) * e) / (ids.length - 1)).toFixed(4));
      pose(viaje.de, A); pose(viaje.a, B);
      var sep = A.pos.distanceTo(B.pos);
      b1.copy(A.pos).addScaledVector(A.n, Math.min(8, sep * 0.25)); b1.y += Math.min(3, sep * 0.06);
      b2.copy(B.pos).addScaledVector(B.n, Math.min(8, sep * 0.25)); b2.y += Math.min(3, sep * 0.06);
      bezier(A.pos, b1, b2, B.pos, e, camara.position);
      // asentamiento: al final la cámara se acerca un pelo de más y vuelve (sin rebote visible)
      var asi = t > 0.72 ? Math.sin(Math.PI * (t - 0.72) / 0.28) : 0; camara.position.addScaledVector(B.n, -0.22 * asi);
      var em = suave(Math.min(1, Math.max(0, (t - 0.08) / 0.84)));
      mira.copy(A.mira).lerp(B.mira, em);
      camara.lookAt(mira);
      sucio = true;
      if (t >= 1) { P[viaje.de].el.classList.remove('se-va'); P[viaje.a].el.classList.remove('por-llegar'); P[viaje.a].el.classList.add('llega'); ponProg((actual / (ids.length - 1)).toFixed(4)); viaje = null; ponerSiguiente(); secMostrar(); }
    } else if (actual >= 0) {
      pose(ids[actual], A); A.mira.y -= 1.3 * insBajar; A.pos.y -= 0.25 * insBajar; camara.position.copy(A.pos); camara.lookAt(A.mira); mira.copy(A.mira);
      abre = 0.34 * insBajar;
    }
    hueco.uAbre.value = abre < 0.002 ? 0 : abre;
    // el HTML de arriba se va al acercarse la cámara al suelo, y el de la planta baja llega a la vez (nada aparece al final)
    var vArriba = Math.max(0, Math.min(1, (camara.position.y - (SUELO + 0.5)) / 2.4)), vAbajo = Math.max(0, Math.min(1, (SUELO - 0.2 - camara.position.y) / 1.4));
    if (vArriba !== vArribaAnt) { vArribaAnt = vArriba; capa.style.opacity = vArriba.toFixed(3); capa.style.visibility = vArriba < 0.005 ? 'hidden' : ''; }
    if (planta && vAbajo !== vAbajoAnt) { vAbajoAnt = vAbajo; planta.verHTML(vAbajo); }
    camara.updateMatrixWorld(true);
    cielo.position.copy(camara.position); suelo.position.x = Math.round(camara.position.x / 8) * 8; suelo.position.z = Math.round(camara.position.z / 8) * 8;

    var id = ids[actual], quieto = !viaje && !bajada && !abajo && (LATERALES.indexOf(id) < 0 || (P[id].tau === 0 && P[id].vel === 0));
    if (quieto) { if (!plano) { ponPlano(true); colocarRotulos(); } else if (asoma) colocarCss(true); }
    else if (sucio && !abajo) { ponPlano(false); colocarCss(); colocarRotulos(); }
    o.el.classList.toggle('recta', Math.abs(o.tau) < 0.02 && o.tauObj === 0 || (o.tau === 0));
    sucio = false;
  }
  function colocarCss(soloOtros) {
    var vis = visibles();
    capa.style.perspective = fovPx + 'px';
    var base = 'translate(' + w / 2 + 'px,' + h / 2 + 'px) translateZ(' + fovPx + 'px) ' + cssCamara(camara.matrixWorldInverse) + ' ';
    ids.forEach(function (id) {
      var o = P[id], act = id === ids[actual];
      if (soloOtros && act) return; // v10c: en reposo, el actual sigue plano (solo se mueven los que se asoman)
      o.el.classList.toggle('vista', !!vis[id]);
      if (!vis[id]) return;
      tmpV.setFromMatrixPosition(o.obj.matrixWorld);
      var dc = tmpV.distanceTo(camara.position), f = Math.exp(-Math.pow(dc * 0.02, 2));
      // delante de la cámara y de frente: si no, se oculta (evita el HTML «del revés» o detrás)
      tmpV.applyMatrix4(camara.matrixWorldInverse);
      var delante = tmpV.z < -0.5;
      o.el.style.visibility = delante ? '' : 'hidden';
      o.el.style.zIndex = act ? 20 : Math.max(1, 15 - Math.round(dc / 8));
      var lejos = !act && f < 0.62 && LATERALES.indexOf(id) < 0;
      var sale = viaje && id === viaje.de;
      if (sale) lejos = false;
      o.el.classList.toggle('lejos', lejos); o.losa.visible = false; // v9d: antes se encendía en todo el viaje (y con el armador inclinado): era el bordeado cuadrado
      var op = act ? 1 : (lejos ? 0.42 : Math.min(1, f * 1.05));
      if (sale) { var k = Math.min(1, Math.max(0, (viaje.t - 0.1) / 0.45)); k = k * k * (3 - 2 * k); op = 1 - k * (1 - Math.min(0.42, f)); }
      o.el.style.opacity = op.toFixed(3);
      o.el.style.transform = base + cssObjeto(o.obj.matrixWorld);
    });
  }
  var pv = new T3.Vector3();
  function colocarRotulos() {
    var vis = visibles();
    ids.forEach(function (id) {
      var o = P[id];
      if (vis[id] && plano) { o.el.classList.add('vista'); }
      else if (!vis[id]) o.el.classList.remove('vista');
      if (vis[id]) { o.rot.style.opacity = '0'; return; }
      pv.set(0, o.h / K / 2 + 0.6, 0).applyMatrix4(o.obj.matrixWorld);
      var dc = pv.distanceTo(camara.position);
      pv.project(camara);
      if (pv.z > 1 || Math.abs(pv.x) > 1.1 || Math.abs(pv.y) > 1.1) { o.rot.style.opacity = '0'; return; }
      var f = Math.exp(-Math.pow(dc * 0.02, 2));
      var px = Math.round((pv.x + 1) / 2 * w), py = Math.round((1 - pv.y) / 2 * h);
      var tam = Math.round(Math.max(13, Math.min(22, 520 / dc)));
      o.rot.style.transform = 'translate(' + px + 'px,' + py + 'px) translate(-50%,-100%)';
      o.rot.style.fontSize = tam + 'px';
      o.rot.style.opacity = (f > 0.18 ? Math.min(1, f * 1.2) : 0).toFixed(2);
    });
  }

  var cursor = { x: 0, y: 0, sx: 0, sy: 0, peso: 0 }, guardaPos = new T3.Vector3(), derecha = new T3.Vector3(), arriba = new T3.Vector3();
  if (!movil) W.addEventListener('pointermove', function (e) { cursor.x = e.clientX / W.innerWidth * 2 - 1; cursor.y = e.clientY / W.innerHeight * 2 - 1; despertar(); }, { passive: true });
  function pintar(dt) {
    var objetivo = (viaje || bajada || abajo) ? 0 : 1; cursor.peso += (objetivo - cursor.peso) * (1 - Math.exp(-dt * 3));
    cursor.sx += (cursor.x - cursor.sx) * (1 - Math.exp(-dt * 2.5)); cursor.sy += (cursor.y - cursor.sy) * (1 - Math.exp(-dt * 2.5));
    var amp = cursor.peso * (movil ? 0 : 1);
    guardaPos.copy(camara.position);
    if (amp > 0.001) {
      derecha.setFromMatrixColumn(camara.matrixWorld, 0); arriba.setFromMatrixColumn(camara.matrixWorld, 1);
      camara.position.addScaledVector(derecha, cursor.sx * 0.55 * amp).addScaledVector(arriba, -cursor.sy * 0.3 * amp);
      camara.lookAt(mira); camara.updateMatrixWorld(true);
    }
    hemi.intensity = 2.2 * (1 + 0.06 * Math.sin(tiempo * 0.8));
    renderer.render(scene, camara);
    if (amp > 0.001) { camara.position.copy(guardaPos); camara.lookAt(mira); camara.updateMatrixWorld(true); }
  }

  /* ---------- bucle ---------- */
  var raf = 0, tiempo = 0, ultimo = 0, pausado = false, oculto = d.hidden, cuadro = 0, colocado = false;
  function tapado() { // el armador recto, en reposo, tapa todo el lienzo: no hace falta pintar
    return false; // v9d: el armador ya no lleva fondo opaco a pantalla completa; el espacio se ve detrás
  }
  function bucle(ahora) {
    raf = 0;
    if (oculto) return;
    var dt = Math.min(0.05, (ahora - (ultimo || ahora)) / 1000); ultimo = ahora;
    actualizar(ahora);
    if (planta) planta.paso(ahora, dt); // v11: la planta baja se anima en el mismo bucle
    var mueve = !!viaje || !!bajada || abajo || insBajar !== insBajarObj || LATERALES.some(function (x) { return P[x].tau !== P[x].tauObj || Math.abs((P[x].asomoObj || 0) - (P[x].asomo || 0)) > 0.002; }) || Math.abs(cursor.x - cursor.sx) + Math.abs(cursor.y - cursor.sy) > 0.002;
    if (!pausado) tiempo += dt;
    sueloMat.uniforms.uT.value = colMat.uniforms.uT.value = motMat.uniforms.uT.value = tiempo;
    animarPiezas(tiempo);
    cuadro++;
    // en reposo en el móvil, el fondo se pinta a 30 cuadros por segundo (ahorra batería; el HTML sigue a 60)
    var pinta = !tapado() && (mueve || !movil || (cuadro & 1) === 0);
    if (pinta) pintar(dt);
    // F-145: aviso «colocado» cuando el motor ya lleva varios cuadros pintados con los paneles en su sitio
    // (el primero compila los shaders y bloquea; antes de eso el compositor aún enseña el HTML sin colocar)
    if (!colocado && (cuadro >= 4 || !(mueve || (!pausado && !tapado())))) { colocado = true; d.dispatchEvent(new CustomEvent('almex:colocado')); }
    if (mueve || (!pausado && !tapado())) raf = requestAnimationFrame(bucle);
  }
  function despertar() { if (!raf && !oculto) { ultimo = 0; raf = requestAnimationFrame(bucle); } }
  d.addEventListener('visibilitychange', function () { oculto = d.hidden; if (!oculto) despertar(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } });

  /* ---------- navegación ---------- */
  nav.addEventListener('click', function (e) { var b = e.target.closest('[data-ir]'); if (b) ir(ids.indexOf(b.dataset.ir)); });
  d.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href').slice(1); if (ids.indexOf(id) < 0) return; e.preventDefault(); ir(ids.indexOf(id)); }, true);
  function puedeDesplazar(t, dy) { for (var n = t; n && n !== d.body; n = n.parentElement) { var cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) { if (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true; if (dy < 0 && n.scrollTop > 0) return true; } } return false; }
  function modal() { var f = d.getElementById('ficha'), mn = d.getElementById('menu'), tl = d.getElementById('tipo-lista'); return !!d.querySelector('.vent') || (f && !f.hidden) || (mn && mn.classList.contains('abierto')) || (tl && !tl.hidden); }
  var bloqueo = 0;
  // v10c: la rueda ya no cambia de sección (dentro del armador, lo que se desplaza sigue igual). Antes:
  if (false) W.addEventListener('wheel', function (e) { var dd = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (modal() || (dd === e.deltaY && puedeDesplazar(e.target, e.deltaY))) return; e.preventDefault(); if (viaje || Date.now() < bloqueo || Math.abs(dd) < 20) return; bloqueo = Date.now() + 400; ir(actual + (dd > 0 ? 1 : -1)); }, { passive: false });
  d.addEventListener('keydown', function (e) {
    if (modal() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.closest('[role="listbox"],#balda')) return;
    var dentro = e.target.closest && e.target.closest('.panel3d');
    // v11: arriba/abajo es bajar a la planta baja y volver; izquierda/derecha, la fila de secciones
    if (bajada) return;
    if (abajo) { if ((e.key === 'ArrowUp' || e.key === 'PageUp') && planta.datos().estado === 'reposo') { e.preventDefault(); subir(); } return; }
    if (e.key === 'PageDown' || (e.key === 'ArrowDown' && !dentro)) { if (MUESTRARIO && ids[actual] === 'inicio') { e.preventDefault(); bajar(); } return; }
    if (e.key === 'PageUp' || e.key === 'ArrowUp') return;
    if (e.key === 'ArrowRight' && !dentro) { e.preventDefault(); ir(actual + 1); }
    else if (e.key === 'ArrowLeft' && !dentro) { e.preventDefault(); ir(actual - 1); }
  });
  var y0 = null;
  var x0 = null;
  d.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; }, { passive: true });
  // v10: el gesto a los lados es nuestro; que el navegador no lo tome como «atrás» (salvo dentro de algo que se desplace a los lados)
  function desplazaX(t) { for (var n = t; n && n !== d.body; n = n.parentElement) { if (n.scrollWidth > n.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true; } return !!(t.closest && t.closest('#balda,.atajos,.tipo-lista,.mosaico')); }
  d.addEventListener('touchmove', function (e) { if (x0 === null || modal() || e.touches.length > 1 || abajo || bajada) return; var mx = Math.abs(e.touches[0].clientX - x0), my = Math.abs(e.touches[0].clientY - y0); if (mx > 8 && mx > my && !desplazaX(e.target) && e.cancelable) e.preventDefault(); }, { passive: false });
  // v10: deslizar a los lados mueve por la fila (el dedo hacia la izquierda = la sección de la derecha)
  d.addEventListener('touchend', function (e) { if (x0 === null || modal() || abajo || bajada) { x0 = null; return; } var dx = x0 - e.changedTouches[0].clientX, dy = y0 === null ? 0 : (y0 - e.changedTouches[0].clientY); x0 = null; if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.2) return; for (var n = e.target; n && n !== d.body; n = n.parentElement) { if (n.scrollWidth > n.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return; } if (e.target.closest('#balda,.atajos,.tipo-lista,.mosaico')) return; ir(actual + (dx > 0 ? 1 : -1)); }, { passive: true });
  // v11: deslizar hacia arriba en Inicio baja a la planta baja; hacia abajo, en la planta baja, vuelve a Inicio
  d.addEventListener('touchend', function (e) { if (y0 === null || modal()) return; var dy = y0 - e.changedTouches[0].clientY, dx = x0 === null ? 0 : 0; y0 = null; if (Math.abs(dy) < 70 || puedeDesplazar(e.target, dy)) return; if (e.target.closest('#balda,.atajos,.tipo-lista,.mosaico,#pb-ficha')) return; if (dy > 0 && MUESTRARIO && !abajo && ids[actual] === 'inicio') bajar(); else if (dy < 0 && abajo && planta.datos().estado === 'reposo') subir(); }, { passive: true });

  // el armador se endereza al usarlo y se vuelve a inclinar al soltarlo
  var arm = P.almex.el, soltar;
  function usar() { return; if (!INCL) return; // v9e: sin efecto (antes enderezaba al pasar el ratón)
    clearTimeout(soltar); P.almex.tauObj = 0; despertar(); }
  function dejar() { return; if (!INCL) return; // v9e: sin efecto (antes volvía a inclinar al quitar el ratón)
    clearTimeout(soltar); soltar = setTimeout(function () { if (!arm.contains(d.activeElement) && !d.querySelector('.vent') && !arm.matches(':hover')) { P.almex.tauObj = 1; despertar(); } }, 1400); }
  arm.addEventListener('pointerenter', usar); arm.addEventListener('pointerdown', usar); arm.addEventListener('focusin', usar);
  arm.addEventListener('pointerleave', dejar); arm.addEventListener('focusout', dejar);
  if (qs.get('usando') === '1') { P.almex.tau = P.almex.tauObj = 0; }

  W.addEventListener('resize', function () { medir(); despertar(); });
  // el navegador no debe desplazar la escena (p. ej. al cambiar el #ancla a mano): se anula y se viaja al panel
  [escena, capa].forEach(function (el) { el.addEventListener('scroll', function () { el.scrollTop = 0; el.scrollLeft = 0; }); });
  W.addEventListener('hashchange', function () { escena.scrollTop = escena.scrollLeft = capa.scrollTop = capa.scrollLeft = 0; }); // F-145: Atrás/Adelante y el ancla escrita a mano los lleva «popstate»
  if ('ResizeObserver' in W) { var ro = new ResizeObserver(function () { var cambio = ids.some(function (id) { var o = P[id]; return o.el.offsetHeight !== o.h || o.el.offsetWidth !== o.w; }); if (cambio) { medir(); despertar(); } }); ids.forEach(function (id) { ro.observe(P[id].el); }); }

  /* ---------- pausa del fondo (botón del menú y tecla P, los de v8) ---------- */
  function avisar(s) { api.estado = s; d.dispatchEvent(new CustomEvent('almex:3d', { detail: { estado: s } })); }
  var api = {
    estado: 'activo',
    pausar: function (b) { pausado = !!b; avisar(b ? 'pausado' : 'activo'); despertar(); },
    ir: function (id) { ir(ids.indexOf(id)); },
    lento: function (f) { lento = f || 1; },
    inclinar: function (v) { P.almex.tauObj = v; despertar(); },
    bajar: function () { bajar(); }, subir: function () { subir(); }, planta: function () { return planta; }, muestrario: MUESTRARIO,
    datos: function () { return { actual: ids[actual], viaje: !!viaje, plano: plano, abajo: abajo, bajando: !!bajada, abre: abre, plantaLista: !!planta, tau: P.almex.tau, tauDemo: P.contacto.tau, fovPx: fovPx, ratio: renderer.getPixelRatio() }; }
  };
  W.__almex3d = api; W.__espacio = api;
  lienzo.addEventListener('webglcontextlost', function (e) { e.preventDefault(); pausado = true; });

  medir();
  var h0 = (location.hash || '').slice(1);
  ir(ids.indexOf(h0) >= 0 ? ids.indexOf(h0) : INICIO, true); // v10: sin ancla, se empieza en Inicio (el del centro)
  actualizar(performance.now());
  html.classList.add('espacio-listo');
  if (calentando) { sucio = true; ponPlano(false); colocarCss(); requestAnimationFrame(function () { requestAnimationFrame(function () { calentando = false; sucio = true; plano = false; despertar(); }); }); }
  try { W.dispatchEvent(new Event('resize')); } catch (e) {}
  avisar('activo');
  despertar();
})();
