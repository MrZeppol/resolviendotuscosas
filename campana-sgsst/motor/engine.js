/* =====================================================================
   MOTOR DE ANIMACIÓN – Campaña SG-SST JM
   "La seguridad comienza antes de trabajar con una buena planeación"
   ---------------------------------------------------------------------
   - Personajes articulados (rig 2.5D) definidos UNA sola vez: así se
     garantiza que se vean idénticos en todos los episodios.
   - Cada episodio solo escribe su archivo escenas.js usando estas piezas.
   ===================================================================== */
(function (G) {
  'use strict';
  // ---------------- utilidades ----------------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));           // 0..1 dentro de [a,b]
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  const back = k => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const win = (t, a, b, fi = .3, fo = .3) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b)); // ventana con fundido
  const rad = d => d * Math.PI / 180;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pt = (x, y, ang, len) => [x + Math.sin(rad(ang)) * len, y + Math.cos(rad(ang)) * len];

  // ---------------- PALETA OFICIAL ----------------
  const C = {
    verdeJM: '#1E9E4A', verdeJMosc: '#167a39', naranjaJM: '#F57C1F', naranjaClaro: '#FFA24C',
    azulPant: '#26324a', azulPantSomb: '#1b2436', reflectivo: '#d8dde3',
    cascoBlanco: '#f4f5f2', cascoAzul: '#2f6fd6', amarilloSeg: '#FFC928', rojo: '#E0393E',
    cielo1: '#7fc3ef', cielo2: '#d9f0fb', muro: '#efe3cc', muroSomb: '#d8c8aa', piso: '#b8b1a4', pisoSomb: '#9d968a',
    texto: '#1d2733', blanco: '#ffffff', nitrilo: '#3a7bd5',
    trajeArco: '#2f5d8a', trajeArcoOsc: '#22476b', dielectrico: '#d6a300', anticorte: '#7d848c'
  };

  // =====================================================================
  //   PERSONAJES OFICIALES (no modificar sin actualizar la Guía de consistencia)
  // =====================================================================
  const PERSONAJES = {
    WILIN: {
      nombre: 'WILIN', cargo: 'Auxiliar técnico de refrigeración',
      piel: '#a8724b', pielSomb: '#8a5a39', pelo: '#1b1512', casco: C.cascoBlanco,
      ancho: 1.12, alto: 0.97, bigote: true, peinado: 'corto', ojos: '#2b1a10', cejas: '#1b1512',
      voz: 'em_santa (Kokoro TTS) · vel. 1.04'
    },
    YESID: {
      nombre: 'YESID', cargo: 'Auxiliar de montajes',
      piel: '#c99068', pielSomb: '#a8714d', pelo: '#2a1a12', casco: C.cascoBlanco,
      ancho: 0.98, alto: 1.04, bigote: false, peinado: 'rizado', ojos: '#3a2414', cejas: '#2a1a12',
      voz: 'em_alex (Kokoro TTS) · vel. 1.00'
    },
    // ---- Personajes recurrentes PROVISIONALES (diseño a validar con JM) ----
    JULIO: {
      nombre: 'JULIO C.', cargo: 'Maestro de construcción / ayudante', provisional: true,
      piel: '#8f5e3c', pielSomb: '#6f4529', pelo: '#9a948c', casco: C.cascoBlanco,
      ancho: 1.18, alto: 0.95, bigote: true, peinado: 'corto', ojos: '#2b1a10', cejas: '#8a847c',
      voz: 'pm_santa / em_santa (pendiente)'
    },
    MARTIN: {
      nombre: 'MARTÍN', cargo: 'Gerente · Electricista líder autorizado', provisional: true,
      piel: '#b98260', pielSomb: '#966346', pelo: '#3a2c22', casco: C.cascoBlanco, barba: true,
      ancho: 1.05, alto: 1.0, bigote: false, peinado: 'corto', ojos: '#2b1a10', cejas: '#3a2c22',
      voz: 'em_alex (pendiente)'
    },
    KRISS: {
      nombre: 'KRISS', cargo: 'Apoyo administrativo (oficina)', provisional: true,
      piel: '#d29f7c', pielSomb: '#b27f5c', pelo: '#3b2418', casco: C.verdeJM,
      ancho: 0.92, alto: 0.93, bigote: false, peinado: 'largo', ojos: '#3a2414', cejas: '#3b2418',
      voz: 'ef_dora (pendiente)'
    },
    ELKIN: {
      nombre: 'ELKIN', cargo: 'Líder SGI', provisional: true,
      piel: '#c08a62', pielSomb: '#9c6a46', pelo: '#1f1712', casco: C.cascoBlanco,
      ancho: 1.0, alto: 1.0, bigote: false, peinado: 'corto', ojos: '#2b1a10', cejas: '#1f1712',
      voz: 'em_alex (pendiente)'
    }
  };

  // Pose por defecto
  const POSE0 = {
    x: 0, y: 0, s: 1, mirar: 1,                // mirar: 1 derecha, -1 izquierda (dirección de cara/ojos)
    brazoI: [8, 10], brazoD: [8, 10],          // [hombro, codo] grados (0 = colgando; + hacia afuera/arriba)
    paso: 0, caminando: false, inclina: 0, cabeza: 0,
    boca: 0, sonrisa: .4, cejas: 0, parpadeo: 0, // cejas: -1 preocupado, 0 normal, 1 sorprendido
    epp: {}, mano: {}                          // epp: {gafas, auditiva, guantes, delantal, botasCaucho}
  };

  function brazo(cx, cy, lado, ang, codo, P, pose, guantes) {
    // lado: -1 izq (pantalla) / +1 der. Ángulo positivo = hacia afuera del cuerpo.
    const a1 = lado * ang, a2 = lado * (ang + codo);
    const [ex, ey] = pt(cx, cy, a1, 92);
    const [hx, hy] = pt(ex, ey, a2, 86);
    const manga = pose.epp.trajeArco ? C.trajeArco : C.verdeJM, sombra = pose.epp.trajeArco ? C.trajeArcoOsc : C.verdeJMosc;
    const gcol = typeof guantes === 'string' ? guantes : C.nitrilo;
    const mano = guantes ? gcol : P.piel;
    let s = '';
    s += `<path d="M${cx},${cy} L${ex},${ey} L${hx},${hy}" stroke="${sombra}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    s += `<path d="M${cx},${cy} L${ex},${ey} L${hx},${hy}" stroke="${manga}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    // banda reflectiva del antebrazo
    const [bx1, by1] = pt(ex, ey, a2, 40), [bx2, by2] = pt(ex, ey, a2, 52);
    s += `<path d="M${bx1},${by1} L${bx2},${by2}" stroke="${C.reflectivo}" stroke-width="31" fill="none"/>`;
    s += `<path d="M${bx1},${by1} L${bx2},${by2}" stroke="${C.naranjaJM}" stroke-width="31" stroke-dasharray="0" fill="none" opacity=".0"/>`;
    // puño de la manga y mano
    const [px, py] = pt(ex, ey, a2, 78);
    s += `<circle cx="${px}" cy="${py}" r="16" fill="${sombra}"/>`;
    s += `<circle cx="${hx}" cy="${hy}" r="${guantes ? 19 : 16}" fill="${mano}" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`;
    if (guantes) s += `<path d="M${px},${py} L${(px + hx) / 2},${(py + hy) / 2}" stroke="${gcol}" stroke-width="30" stroke-linecap="round"/>`;
    return { svg: s, mano: [hx, hy], codo: [ex, ey] };
  }

  function cabeza(P, pose) {
    const m = pose.mirar, fx = m * 7;                 // desplazamiento de rasgos según hacia dónde mira
    const blink = clamp(pose.parpadeo);
    let s = '';
    // cuello
    s += `<rect x="-17" y="-410" width="34" height="30" rx="8" fill="${P.pielSomb}"/>`;
    if (P.peinado === 'largo') s += `<path d="M-52,-470 Q-60,-520 0,-522 Q60,-520 52,-470 L60,-380 Q30,-370 22,-400 L-22,-400 Q-30,-370 -60,-380 Z" fill="${P.pelo}"/>`;
    // orejas
    s += `<ellipse cx="-47" cy="-450" rx="10" ry="15" fill="${P.pielSomb}"/><ellipse cx="47" cy="-450" rx="10" ry="15" fill="${P.pielSomb}"/>`;
    // cara
    s += `<ellipse cx="0" cy="-455" rx="46" ry="56" fill="${P.piel}"/>`;
    s += `<ellipse cx="${-m * 22}" cy="-440" rx="22" ry="36" fill="${P.pielSomb}" opacity=".25"/>`;
    // pelo
    if (P.peinado === 'largo') {
      s += `<path d="M-48,-455 Q-50,-516 0,-518 Q50,-516 48,-455 Q30,-500 -8,-492 Q-30,-488 -48,-455 Z" fill="${P.pelo}"/>`;
    } else if (P.peinado === 'corto') {
      s += `<path d="M-46,-462 Q-48,-510 0,-514 Q48,-510 46,-462 L40,-478 Q0,-496 -40,-478 Z" fill="${P.pelo}"/>`;
      s += `<path d="M-46,-462 L-44,-430 L-38,-440 Z M46,-462 L44,-430 L38,-440 Z" fill="${P.pelo}"/>`;
    } else {
      for (let i = 0; i < 9; i++) { const ang = -150 + i * 15; const r = 44; s += `<circle cx="${Math.cos(rad(ang + 90 - 90)) * r * 0}" cy="0" r="0"/>`; }
      [[-40, -470], [-30, -495], [-12, -506], [8, -508], [26, -500], [40, -482], [-44, -450], [44, -452]].forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="15" fill="${P.pelo}"/>`);
    }
    // ojos
    const ey = -462, eh = 9 * (1 - blink) + .6;
    [-17, 17].forEach(ex => {
      s += `<ellipse cx="${ex + fx * .6}" cy="${ey}" rx="9.5" ry="${eh + 1.2}" fill="#fff"/>`;
      if (blink < .8) s += `<circle cx="${ex + fx}" cy="${ey + 1}" r="${5.2 * (1 - blink * .5)}" fill="${P.ojos}"/><circle cx="${ex + fx + 1.5}" cy="${ey - 1.5}" r="1.6" fill="#fff"/>`;
    });
    // párpados superiores (mirada natural)
    [-17, 17].forEach(ex => { s += `<path d="M${ex + fx * .6 - 11},${ey - 2 - 6 * (1 - blink)} Q${ex + fx * .6},${ey - 14} ${ex + fx * .6 + 11},${ey - 2 - 6 * (1 - blink)} L${ex + fx * .6 + 11},${ey - 16} L${ex + fx * .6 - 11},${ey - 16} Z" fill="${P.piel}"/><path d="M${ex + fx * .6 - 11},${ey - 2 - 6 * (1 - blink)} Q${ex + fx * .6},${ey - 12 - 2 * (1 - blink)} ${ex + fx * .6 + 11},${ey - 2 - 6 * (1 - blink)}" stroke="${P.pielSomb}" stroke-width="3" fill="none"/>`; });
    // cejas
    const cb = pose.cejas;
    [-1, 1].forEach(sd => {
      const x0 = sd * 8 + fx * .5, x1 = sd * 28 + fx * .5;
      const yIn = -478 - cb * 6 + (cb < 0 ? -6 : 0), yOut = -478 - cb * 6 + (cb < 0 ? 4 : 0);
      s += `<path d="M${x0},${yIn} L${x1},${yOut}" stroke="${P.cejas}" stroke-width="6" stroke-linecap="round"/>`;
    });
    // nariz
    s += `<path d="M${fx * 1.2},-458 q${m * 9},16 ${-m * 2},20" stroke="${P.pielSomb}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    // bigote
    if (P.bigote) s += `<path d="M${-17 + fx},-428 Q${fx},-436 ${17 + fx},-428 Q${fx},-430 ${-17 + fx},-428 Z" stroke="${P.pelo}" stroke-width="5" fill="${P.pelo}" stroke-linejoin="round"/>`;
    if (P.barba) s += `<path d="M-44,-440 Q-40,-392 0,-388 Q40,-392 44,-440 Q36,-410 18,-408 Q0,-404 -18,-408 Q-36,-410 -44,-440 Z" fill="${P.pelo}" opacity=".85"/>`;
    // boca (lip-sync)
    const o = clamp(pose.boca), my = -416;
    if (o > .06) {
      const h = 3 + 17 * o, w = 13 + 4 * o;
      s += `<ellipse cx="${fx}" cy="${my + h / 2 - 3}" rx="${w}" ry="${h / 2 + 1}" fill="#5b1f1f"/>`;
      s += `<ellipse cx="${fx}" cy="${my + h - 2}" rx="${w * .55}" ry="${Math.max(1, h / 4)}" fill="#c4545a"/>`;
      s += `<rect x="${fx - w * .7}" y="${my - 3}" width="${w * 1.4}" height="${Math.min(5, h / 3)}" rx="2" fill="#fff" opacity=".9"/>`;
    } else {
      const sm = pose.sonrisa * 9;
      s += `<path d="M${fx - 13},${my} Q${fx},${my + sm} ${fx + 13},${my}" stroke="#5b1f1f" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    }
    // EPP cabeza
    if (pose.epp.gafas) {
      s += `<path d="M-38,-470 Q0,-478 38,-470 L36,-452 Q18,-446 2,-454 Q-18,-446 -36,-452 Z" fill="rgba(170,220,255,.35)" stroke="#2a2f36" stroke-width="3.5"/>`;
      s += `<path d="M-46,-462 L-38,-466 M46,-462 L38,-466" stroke="#2a2f36" stroke-width="4"/>`;
      s += `<path d="M-30,-470 L-16,-468" stroke="#fff" stroke-width="3" opacity=".7"/>`;
    }
    if (pose.epp.auditiva) {
      [-1, 1].forEach(sd => s += `<circle cx="${sd * 49}" cy="-448" r="7" fill="${C.naranjaJM}" stroke="#a24f0f" stroke-width="2"/>`);
    }
    // casco
    if (!P.casco) return s;
    s += `<path d="M-58,-488 Q-56,-560 0,-566 Q56,-560 58,-488 Z" fill="${P.casco}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
    s += `<path d="M-70,-488 L70,-488 Q72,-478 60,-478 L-60,-478 Q-72,-478 -70,-488 Z" fill="${P.casco}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
    s += `<path d="M-6,-563 L6,-563 L6,-492 L-6,-492 Z" fill="rgba(0,0,0,.08)"/>`;
    s += `<path d="M-40,-530 Q-30,-552 -6,-556" stroke="#fff" stroke-width="6" opacity=".5" fill="none" stroke-linecap="round"/>`;
    s += `<text x="0" y="-506" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="19" fill="${C.naranjaJM}" stroke="#fff" stroke-width=".6">JM</text>`;
    if (pose.epp.careta) {   // careta (protector facial) contra arco, sujeta al casco
      s += `<path d="M-60,-486 L60,-486 L56,-404 Q0,-386 -56,-404 Z" fill="rgba(95,150,120,.38)" stroke="#2a2f36" stroke-width="4"/>`;
      s += `<path d="M-64,-490 L64,-490" stroke="#2a2f36" stroke-width="8" stroke-linecap="round"/>`;
      s += `<path d="M-40,-476 L-30,-420" stroke="#fff" stroke-width="5" opacity=".45" stroke-linecap="round"/>`;
    }
    return s;
  }

  /** Dibuja un trabajador. Devuelve {svg, manoI, manoD} en coordenadas de escena. */
  function trabajador(id, pose0) {
    const P = PERSONAJES[id];
    const pose = Object.assign({}, POSE0, pose0, { epp: Object.assign({}, pose0.epp || {}) });
    const bw = P.ancho;
    const sc = pose.s * P.alto;
    let s = `<g transform="translate(${pose.x},${pose.y}) scale(${sc})">`;
    // sombra
    s += `<ellipse cx="0" cy="4" rx="${78 * bw}" ry="14" fill="rgba(0,0,0,.22)"/>`;
    s += `<g transform="rotate(${pose.inclina},0,-210)">`;
    // piernas
    const ph = pose.caminando ? Math.sin(pose.paso) * 22 : 0;
    [[-1, ph], [1, -ph]].forEach(([sd, a]) => {
      const hx = sd * 26 * bw, hy = -205;
      const [kx, ky] = pt(hx, hy, a, 105), [fx2, fy] = pt(kx, ky, a * .4 - Math.max(0, a) * .2, 100);
      const pantS = pose.epp.trajeArco ? C.trajeArcoOsc : C.azulPantSomb, pantC = pose.epp.trajeArco ? C.trajeArco : C.azulPant;
      s += `<path d="M${hx},${hy} L${kx},${ky} L${fx2},${fy - 24}" stroke="${pantS}" stroke-width="${46 * Math.min(1.1, bw)}" stroke-linecap="butt" stroke-linejoin="round" fill="none"/>`;
      s += `<path d="M${hx},${hy} L${kx},${ky} L${fx2},${fy - 24}" stroke="${pantC}" stroke-width="${40 * Math.min(1.1, bw)}" stroke-linecap="butt" stroke-linejoin="round" fill="none"/>`;
      // banda reflectiva del pantalón
      s += `<path d="M${lerp(kx, fx2, .45) - 21},${lerp(ky, fy, .45)} L${lerp(kx, fx2, .45) + 21},${lerp(ky, fy, .45)}" stroke="${C.reflectivo}" stroke-width="9"/>`;
      // botas
      const bx = fx2 + sd * 4;
      if (pose.epp.botasDielec) {
        s += `<path d="M${bx - 22},${fy - 52} L${bx + 22},${fy - 52} L${bx + 24},${fy - 6} Q${bx + sd * 30 + 12},${fy - 6} ${bx + sd * 34 + 8},${fy + 6} L${bx - 26},${fy + 6} Z" fill="#17191c"/>`;
        s += `<rect x="${bx - 28}" y="${fy}" width="62" height="8" rx="3" fill="#d9661c" transform="translate(${sd * 4},0)"/>`;
      } else if (pose.epp.botasCaucho) {
        s += `<path d="M${bx - 22},${fy - 70} L${bx + 22},${fy - 70} L${bx + 24},${fy - 6} Q${bx + sd * 30 + 12},${fy - 6} ${bx + sd * 34 + 8},${fy + 6} L${bx - 26},${fy + 6} Z" fill="#202326"/>`;
        s += `<rect x="${bx - 23}" y="${fy - 72}" width="46" height="8" rx="3" fill="#ffc928"/>`;
      } else {
        s += `<path d="M${bx - 22},${fy - 26} L${bx + 22},${fy - 26} L${bx + 24},${fy - 6} Q${bx + sd * 30 + 12},${fy - 6} ${bx + sd * 34 + 8},${fy + 6} L${bx - 26},${fy + 6} Z" fill="#5a3a22"/>`;
        s += `<rect x="${bx - 27}" y="${fy}" width="${60}" height="7" rx="3" fill="#2a1d12" transform="translate(${sd * 4},0)"/>`;
      }
    });
    // torso
    const tw = 64 * bw, bwid = 56 * bw;
    s += `<path d="M${-tw},-378 Q0,-394 ${tw},-378 L${bwid},-200 Q0,-192 ${-bwid},-200 Z" fill="${C.verdeJM}"/>`;
    s += `<path d="M${tw * .15},-386 Q${tw},-384 ${tw},-378 L${bwid},-200 Q${bwid * .4},-196 ${tw * .2},-198 Z" fill="${C.verdeJMosc}" opacity=".55"/>`;
    // cuello camisa
    s += `<path d="M-24,-388 L0,-360 L24,-388 L14,-392 L0,-372 L-14,-392 Z" fill="${C.verdeJMosc}"/>`;
    // botonadura y bolsillos
    s += `<path d="M0,-360 L0,-205" stroke="${C.verdeJMosc}" stroke-width="3"/>`;
    // bandas reflectivas
    s += `<path d="M${-tw * .97},-300 L${tw * .97},-300" stroke="${C.reflectivo}" stroke-width="15"/>`;
    s += `<path d="M${-tw * .97},-300 L${tw * .97},-300" stroke="#ffffff" stroke-width="4" opacity=".7"/>`;
    s += `<path d="M${-bwid * 1.01},-238 L${bwid * 1.01},-238" stroke="${C.reflectivo}" stroke-width="13"/>`;
    // logo JM pecho
    s += `<rect x="${tw * .2}" y="-352" width="40" height="22" rx="4" fill="#fff" stroke="${C.verdeJMosc}" stroke-width="2"/>`;
    s += `<text x="${tw * .2 + 20}" y="-335" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="16" fill="${C.naranjaJM}">JM</text>`;
    // nombre
    s += `<rect x="-52" y="-350" width="48" height="18" rx="3" fill="#fff" opacity=".95"/>`;
    s += `<text x="-28" y="-336.5" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="10" fill="${C.texto}">${P.nombre}</text>`;
    // cinturón
    s += `<rect x="${-bwid}" y="-212" width="${bwid * 2}" height="14" fill="#1a1a1a"/><rect x="-10" y="-213" width="20" height="16" rx="2" fill="#b9bcc0"/>`;
    // delantal impermeable
    if (pose.epp.delantal) {
      s += `<path d="M${-tw * .78},-362 L${tw * .78},-362 L${bwid * 1.08},-112 L${-bwid * 1.08},-112 Z" fill="#f3c623" opacity=".93" stroke="#c99a07" stroke-width="3"/>`;
      s += `<path d="M${-tw * .78},-362 L-30,-392 M${tw * .78},-362 L30,-392" stroke="#c99a07" stroke-width="6"/>`;
      s += `<path d="M${-tw * .5},-340 L${-bwid * .6},-130" stroke="#fff" stroke-width="5" opacity=".35"/>`;
    }
    // traje contra arco eléctrico (chaqueta larga sobre el uniforme)
    if (pose.epp.trajeArco) {
      s += `<path d="M${-tw * 1.04},-380 Q0,-396 ${tw * 1.04},-380 L${bwid * 1.18},-128 Q0,-120 ${-bwid * 1.18},-128 Z" fill="${C.trajeArco}" stroke="${C.trajeArcoOsc}" stroke-width="3"/>`;
      s += `<path d="M0,-372 L0,-130" stroke="${C.trajeArcoOsc}" stroke-width="5"/>`;
      s += `<path d="M-26,-390 L0,-366 L26,-390" stroke="${C.trajeArcoOsc}" stroke-width="8" fill="none"/>`;
      s += `<path d="M${-tw},-290 L${tw},-290 M${-bwid * 1.1},-170 L${bwid * 1.1},-170" stroke="#d7dde3" stroke-width="12"/>`;
      s += `<rect x="${tw * .12}" y="-356" width="52" height="26" rx="4" fill="#fff"/><text x="${tw * .12 + 26}" y="-344" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="9" fill="${C.texto}">ARC</text><text x="${tw * .12 + 26}" y="-334" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="7.5" fill="${C.texto}">40 cal/cm²</text>`;
      s += `<rect x="-52" y="-350" width="48" height="18" rx="3" fill="#fff" opacity=".95"/><text x="-28" y="-336.5" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="10" fill="${C.texto}">${P.nombre}</text>`;
    }
    // brazos
    const g = pose.epp.guantes || false;
    const bI = brazo(-tw + 4, -372, -1, pose.brazoI[0], pose.brazoI[1], P, pose, g);
    const bD = brazo(tw - 4, -372, 1, pose.brazoD[0], pose.brazoD[1], P, pose, g);
    s += bI.svg + bD.svg;
    // cabeza
    s += `<g transform="rotate(${pose.cabeza},0,-400)">` + cabeza(P, pose) + `</g>`;
    s += `</g></g>`;
    const toScene = ([x, y]) => {
      const r = rad(pose.inclina); const yy = y + 210;
      const xr = x * Math.cos(r) - yy * Math.sin(r), yr = x * Math.sin(r) + yy * Math.cos(r) - 210;
      return [pose.x + xr * sc, pose.y + yr * sc];
    };
    return { svg: s, manoI: toScene(bI.mano), manoD: toScene(bD.mano), cabeza: toScene([0, -455]), s: sc };
  }

  // ---------------- textos y tarjetas ----------------
  function texto(x, y, str, o = {}) {
    const fs = o.size || 40, w = o.weight || 800, fam = o.font || 'Montserrat', fill = o.fill || C.texto, anc = o.anchor || 'middle';
    const extra = o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw || 6}" paint-order="stroke" stroke-linejoin="round"` : '';
    const lines = String(str).split('\n');
    return lines.map((l, i) => `<text x="${x}" y="${y + i * fs * (o.lh || 1.18)}" text-anchor="${anc}" font-family="${fam}" font-weight="${w}" font-size="${fs}" fill="${fill}" ${extra} ${o.attr || ''}>${esc(l)}</text>`).join('');
  }

  function tarjeta(x, y, w, h, o = {}) {
    const r = o.r || 22;
    return `<g ${o.attr || ''}><rect x="${x + 6}" y="${y + 10}" width="${w}" height="${h}" rx="${r}" fill="rgba(0,0,0,.25)"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${o.fill || '#fff'}" stroke="${o.stroke || 'none'}" stroke-width="${o.sw || 0}"/></g>`;
  }

  // Iconos simples (pictogramas)
  const ICON = {
    rayo: (x, y, s = 1, c = C.amarilloSeg) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,26 L0,-34 L30,26 Z" fill="${c}" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M3,-14 L-8,6 L1,6 L-4,20 L9,-2 L0,-2 Z" fill="#111"/></g>`,
    ojo: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,0 Q0,-24 30,0 Q0,24 -30,0 Z" fill="#fff" stroke="#111" stroke-width="4"/><circle r="10" fill="#111"/><path d="M14,-26 L22,-14 M24,-20 L34,-12 M-2,-30 L2,-18" stroke="${C.rojo}" stroke-width="4" stroke-linecap="round"/></g>`,
    gota: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,-30 Q22,0 18,12 A18,18 0 0 1 -18,12 Q-22,0 0,-30 Z" fill="#4aa8ff" stroke="#111" stroke-width="4"/></g>`,
    rombo: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-22" y="-22" width="44" height="44" transform="rotate(45)" fill="#fff" stroke="${C.rojo}" stroke-width="6"/><text y="12" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="34" fill="#111">!</text></g>`,
    check: (x, y, s = 1, c = C.verdeJM) => `<g transform="translate(${x},${y}) scale(${s})"><circle r="20" fill="${c}"/><path d="M-9,1 L-2,8 L10,-7" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    equis: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><circle r="20" fill="${C.rojo}"/><path d="M-8,-8 L8,8 M8,-8 L-8,8" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`
  };

  // Subtítulos (siempre visibles, quemados en el video)
  function subtitulos(t, caps) {
    // Regla de la campaña: la NARRADORA no lleva subtítulo en pantalla, porque su texto
    // (lema y mensaje de cierre) ya aparece como título arriba; así no se repite.
    const c = caps.find(c => c.who !== 'NARRADORA' && t >= c.a && t < c.b + .25);
    if (!c) return '';
    const col = { WILIN: C.naranjaClaro, YESID: '#7fb2ff', MARTIN: '#ffd46b', NARRADORA: '#9be3b0' }[c.who] || '#fff';
    const nom = (PERSONAJES[c.who] && PERSONAJES[c.who].nombre) || c.who;
    const who = c.who === 'NARRADORA' ? '' : nom.charAt(0) + nom.slice(1).toLowerCase() + ': ';
    const words = (who + c.txt);
    // salto de línea si es muy largo
    let lines = [words];
    if (words.length > 58) {
      const mid = words.lastIndexOf(' ', Math.floor(words.length / 2) + 6);
      lines = [words.slice(0, mid), words.slice(mid + 1)];
    }
    const h = 30 + lines.length * 50;
    let s = `<g opacity="${win(t, c.a - .05, c.b + .25, .12, .15)}">`;
    const w = Math.min(1700, Math.max(...lines.map(l => l.length)) * 23 + 80);
    s += `<rect x="${960 - w / 2}" y="${1040 - h}" width="${w}" height="${h}" rx="14" fill="rgba(10,16,24,.72)"/>`;
    lines.forEach((l, i) => {
      const y = 1040 - h + 54 + i * 50;
      if (i === 0 && who) {
        s += `<text x="960" y="${y}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="40" fill="#fff"><tspan fill="${col}">${esc(who)}</tspan>${esc(l.slice(who.length))}</text>`;
      } else s += `<text x="960" y="${y}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="40" fill="#fff">${esc(l)}</text>`;
    });
    return s + '</g>';
  }

  // Lip-sync: devuelve apertura de boca del personaje en el tiempo t
  function bocaDe(personaje, t, TL) {
    const ln = TL.lineas.find(l => l.personaje === personaje && t >= l.start && t < l.end);
    if (!ln) return 0;
    const i = Math.floor((t - ln.start) * TL.fps);
    const e = ln.env[i] || 0, e2 = ln.env[i + 1] || 0;
    return clamp(Math.pow((e + e2) / 2, .8) * 1.1);
  }
  const hablando = (p, t, TL) => TL.lineas.some(l => l.personaje === p && t >= l.start && t < l.end);
  const parpadeo = (t, seed) => { const per = 3.1 + seed, ph = (t + seed * 1.7) % per; return ph < .13 ? Math.sin(ph / .13 * Math.PI) : 0; };


  // Red de seguridad: ningún texto se sale de su recuadro. Se ejecuta después de dibujar cada cuadro.
  // Si un texto es más ancho que el rectángulo que lo contiene (o que la pantalla), se reduce su tamaño de letra.
  function ajustarTextos(raiz) {
    const M = 6;
    for (const tx of raiz.querySelectorAll('text')) {
      if (!tx.textContent.trim()) continue;
      let bb; try { bb = tx.getBBox(); } catch (e) { continue; }
      if (!bb.width) continue;
      let lim = null, s = tx.previousElementSibling;
      const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
      while (s) {
        if (s.tagName === 'rect') {
          const r = s.getBBox();
          if (r.width > 30 && cx > r.x && cx < r.x + r.width && cy > r.y - 10 && cy < r.y + r.height + 10) { lim = r; break; }
        }
        s = s.previousElementSibling;
      }
      if (!lim) continue;
      const anc = tx.getAttribute('text-anchor') || 'start', x0 = +tx.getAttribute('x') || 0;
      const disp = anc === 'middle' ? 2 * Math.min(x0 - lim.x, lim.x + lim.width - x0) : anc === 'end' ? x0 - lim.x : lim.x + lim.width - x0;
      const libre = disp - 2 * M;
      // Solo corrige desbordes pequeños (hasta 25 %); uno mayor indica que el rectángulo es un fondo, no la caja del texto.
      if (bb.width > libre && libre > 0 && libre / bb.width >= .75) {
        const fs = parseFloat(tx.getAttribute('font-size') || getComputedStyle(tx).fontSize);
        tx.setAttribute('font-size', (fs * libre / bb.width).toFixed(2));
        for (const sp of tx.querySelectorAll('tspan[font-size]')) sp.setAttribute('font-size', (parseFloat(sp.getAttribute('font-size')) * libre / bb.width).toFixed(2));
      }
    }
  }

  G.JM = { clamp, lerp, seg, ease, easeOut, back, win, rad, esc, pt, C, PERSONAJES, trabajador, texto, tarjeta, ICON, subtitulos, bocaDe, hablando, parpadeo, ajustarTextos };
})(typeof window !== 'undefined' ? window : globalThis);
