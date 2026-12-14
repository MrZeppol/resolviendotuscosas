/* =====================================================================
   EP01 – "¡Wilin, detente! No empieces todavía"
   Mantenimiento y lavado de aires acondicionados con hidrolavadora
   Todas las acciones se sincronizan con la línea de tiempo (timeline.json),
   que se genera a partir de la duración real de las voces.
   ===================================================================== */
(function () {
  const { clamp, lerp, seg, ease, easeOut, back, win, rad, C, trabajador, texto, tarjeta, ICON, subtitulos, bocaDe, hablando, parpadeo } = JM;

  // ---------- posiciones del escenario (coordenadas de escena) ----------
  const PISO = 700;                    // línea donde el muro toca el piso
  const TOMA = [300, 590];             // tomacorriente en el muro
  const CHARCO = [560, 885];
  const HIDRO = [690, 870];            // hidrolavadora (base)
  const UNIDAD = { x: 960, y: 520, w: 300, h: 240 };   // unidad condensadora
  const TAB = { x: 1320, y: 400, w: 110, h: 150 };     // tablero / seccionador
  const QUIM = [1300, 800];            // envase del limpiador
  const POS_W = 860, POS_Y_W = 925, POS_Y_Y = 935;

  function cielo(t) {
    let s = `<defs>
      <linearGradient id="gCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cielo1}"/><stop offset="1" stop-color="${C.cielo2}"/></linearGradient>
      <linearGradient id="gMuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5ead6"/><stop offset="1" stop-color="${C.muroSomb}"/></linearGradient>
      <linearGradient id="gPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9a296"/><stop offset="1" stop-color="#cfc8bb"/></linearGradient>
      <linearGradient id="gUnidad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2f4f5"/><stop offset=".8" stop-color="#d9dde0"/><stop offset="1" stop-color="#b9bfc4"/></linearGradient>
      <linearGradient id="gHidro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd64a"/><stop offset="1" stop-color="#e5aa00"/></linearGradient>
      <radialGradient id="gVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
      <radialGradient id="gRojo" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="${C.rojo}" stop-opacity="0"/><stop offset="1" stop-color="${C.rojo}" stop-opacity=".75"/></radialGradient>
      <filter id="fSombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-opacity=".3"/></filter>
    </defs>`;
    s += `<rect x="-400" y="-300" width="2800" height="1100" fill="url(#gCielo)"/>`;
    // nubes
    [[200, 120, 1], [900, 90, 1.3], [1600, 150, .9]].forEach(([x, y, k], i) => {
      const xx = ((x + t * 8 * (i + 1)) % 2400) - 300;
      s += `<g opacity=".9" transform="translate(${xx},${y}) scale(${k})"><ellipse cx="0" cy="0" rx="90" ry="30" fill="#fff"/><ellipse cx="50" cy="-18" rx="60" ry="32" fill="#fff"/><ellipse cx="-50" cy="-8" rx="50" ry="24" fill="#fff"/></g>`;
    });
    // llano y palmas al fondo (derecha)
    s += `<path d="M1450,${PISO - 40} Q1800,${PISO - 70} 2400,${PISO - 40} L2400,${PISO} L1450,${PISO} Z" fill="#8bbf5a"/>`;
    [[1700, PISO - 40, 1], [1880, PISO - 50, .8], [2050, PISO - 45, 1.1]].forEach(([x, y, k]) => {
      s += `<g transform="translate(${x},${y}) scale(${k})"><path d="M0,0 Q6,-90 -4,-180" stroke="#7a5b3a" stroke-width="10" fill="none"/>` +
        [-60, -25, 15, 50, 85].map(a => `<path d="M-4,-180 q${Math.sin(rad(a)) * 60},${-30 + Math.abs(a) * .3} ${Math.sin(rad(a)) * 110},${20 + Math.abs(a) * .2}" stroke="#3f8a3a" stroke-width="16" fill="none" stroke-linecap="round"/>`).join('') + `</g>`;
    });
    return s;
  }

  function edificio() {
    let s = '';
    s += `<rect x="-400" y="220" width="1880" height="${PISO - 220}" fill="url(#gMuro)"/>`;
    s += `<rect x="-400" y="190" width="1900" height="40" fill="#8f6b4a"/><rect x="-400" y="226" width="1900" height="10" fill="rgba(0,0,0,.15)"/>`;
    s += `<rect x="1480" y="220" width="16" height="${PISO - 220}" fill="${C.muroSomb}"/>`;
    // zócalo
    s += `<rect x="-400" y="${PISO - 30}" width="1896" height="30" fill="#b9a88a"/>`;
    // ventana
    s += `<rect x="20" y="300" width="300" height="200" rx="6" fill="#5d7f99" stroke="#fff" stroke-width="12"/><path d="M170,300 L170,500 M20,400 L320,400" stroke="#fff" stroke-width="8"/>`;
    s += `<path d="M40,320 L120,320 L60,380 Z" fill="#fff" opacity=".25"/>`;
    // tomacorriente
    s += `<rect x="${TOMA[0] - 20}" y="${TOMA[1] - 28}" width="40" height="56" rx="6" fill="#f7f7f2" stroke="#999" stroke-width="2"/>`;
    s += `<rect x="${TOMA[0] - 6}" y="${TOMA[1] - 14}" width="3" height="10" fill="#333"/><rect x="${TOMA[0] + 4}" y="${TOMA[1] - 14}" width="3" height="10" fill="#333"/><circle cx="${TOMA[0]}" cy="${TOMA[1] + 10}" r="3.5" fill="#333"/>`;
    // piso
    s += `<rect x="-400" y="${PISO}" width="2800" height="500" fill="url(#gPiso)"/>`;
    for (let i = -6; i < 24; i++) s += `<path d="M${i * 140},${PISO} L${i * 140 - 220},1200" stroke="rgba(0,0,0,.06)" stroke-width="3"/>`;
    s += `<path d="M-400,${PISO + 120} L2400,${PISO + 120}" stroke="rgba(0,0,0,.05)" stroke-width="3"/>`;
    return s;
  }

  function unidad(t, energizada, mojada) {
    const U = UNIDAD; let s = '';
    s += `<rect x="${U.x - 20}" y="${U.y + U.h}" width="${U.w + 40}" height="26" fill="#9a958c"/>`;   // base de concreto
    s += `<rect x="${U.x}" y="${U.y}" width="${U.w}" height="${U.h}" rx="10" fill="url(#gUnidad)" stroke="#9aa1a7" stroke-width="3" filter="url(#fSombra)"/>`;
    // rejilla del ventilador
    const cx = U.x + 125, cy = U.y + 120;
    s += `<circle cx="${cx}" cy="${cy}" r="92" fill="#3b4148"/>`;
    const rot = energizada ? (t * 600) % 360 : 0;
    s += `<g transform="translate(${cx},${cy}) rotate(${rot})">` + [0, 120, 240].map(a => `<path d="M0,0 Q30,-20 ${Math.cos(rad(a)) * 80},${Math.sin(rad(a)) * 80} Q10,20 0,0" fill="#6b737c" transform="rotate(${a})"/>`).join('') + `<circle r="14" fill="#222"/></g>`;
    for (let r = 30; r <= 90; r += 15) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#c9ced2" stroke-width="3"/>`;
    s += `<path d="M${cx - 92},${cy} L${cx + 92},${cy} M${cx},${cy - 92} L${cx},${cy + 92}" stroke="#c9ced2" stroke-width="3"/>`;
    // serpentín lateral (aletas)
    for (let i = 0; i < 14; i++) s += `<path d="M${U.x + 232 + i * 4.5},${U.y + 20} L${U.x + 232 + i * 4.5},${U.y + U.h - 20}" stroke="${mojada ? '#8aa3b5' : '#9fa6ab'}" stroke-width="2"/>`;
    // caja eléctrica de la unidad
    s += `<rect x="${U.x + 236}" y="${U.y + 26}" width="56" height="50" rx="4" fill="#c9ced2" stroke="#8a9096" stroke-width="2"/>`;
    s += `<text x="${U.x + 264}" y="${U.y + 58}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="26" fill="${C.amarilloSeg}" stroke="#111" stroke-width="1.5">⚡</text>`;
    s += `<text x="${U.x + 125}" y="${U.y + 232}" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="15" fill="#6b737c">UNIDAD CONDENSADORA</text>`;
    if (mojada) s += `<rect x="${U.x}" y="${U.y}" width="${U.w}" height="${U.h}" rx="10" fill="#7fc1ff" opacity=".12"/>`;
    // tubería de cobre y conduit al tablero
    s += `<path d="M${U.x + U.w},${U.y + 150} L${TAB.x + 55},${U.y + 150} L${TAB.x + 55},${TAB.y + TAB.h}" stroke="#7a7f86" stroke-width="12" fill="none"/>`;
    s += `<path d="M${U.x},${U.y + 170} L${U.x - 40},${U.y + 170} L${U.x - 40},${U.y + 120} L${U.x - 40},${U.y + 100}" stroke="#b87333" stroke-width="10" fill="none"/><path d="M${U.x},${U.y + 196} L${U.x - 60},${U.y + 196} L${U.x - 60},${U.y + 100}" stroke="#222" stroke-width="16" fill="none"/><rect x="${U.x - 80}" y="${U.y + 84}" width="60" height="26" rx="4" fill="#e9dcc2" stroke="#b9a88a" stroke-width="2"/>`;
    return s;
  }

  function tablero(t, st) {
    // st: {on, bloqueo (0..1), tester (0..1), alerta (0..1)}
    const T = TAB; let s = '';
    if (st.alerta > 0) s += `<rect x="${T.x - 18}" y="${T.y - 18}" width="${T.w + 52}" height="${T.h + 36}" rx="18" fill="${C.rojo}" opacity="${.35 * st.alerta * (0.6 + .4 * Math.sin(t * 12))}"/>`;
    s += `<rect x="${T.x}" y="${T.y}" width="${T.w + 16}" height="${T.h}" rx="8" fill="#7f8a94" stroke="#4d565e" stroke-width="3" filter="url(#fSombra)"/>`;
    s += `<rect x="${T.x + 8}" y="${T.y + 8}" width="${T.w}" height="${T.h - 16}" rx="5" fill="#8f9aa4"/>`;
    // señal de riesgo eléctrico
    s += ICON.rayo(T.x + T.w / 2, T.y + 34, .55);
    // breaker
    const bx = T.x + T.w / 2, by = T.y + 100;
    s += `<rect x="${bx - 20}" y="${by - 30}" width="40" height="60" rx="5" fill="#2b2f33"/>`;
    const ly = st.on ? by - 16 : by + 16;
    s += `<rect x="${bx - 12}" y="${ly - 10}" width="24" height="20" rx="3" fill="${st.on ? C.rojo : '#e8e8e8'}"/>`;
    s += `<text x="${bx + 30}" y="${by - 16}" font-family="Montserrat" font-weight="800" font-size="12" fill="#fff">ON</text><text x="${bx + 30}" y="${by + 22}" font-family="Montserrat" font-weight="800" font-size="12" fill="#fff">OFF</text>`;
    // candado y tarjeta
    if (st.bloqueo > 0) {
      const k = back(st.bloqueo);
      s += `<g transform="translate(${bx},${by + 34}) scale(${k})"><path d="M-12,0 L-12,-14 A12,12 0 0 1 12,-14 L12,0" stroke="#bfc4c9" stroke-width="5" fill="none"/><rect x="-17" y="-2" width="34" height="28" rx="5" fill="${C.rojo}"/><circle cx="0" cy="10" r="4" fill="#600"/></g>`;
      s += `<g transform="translate(${bx + 10},${by + 60}) rotate(${-8 + Math.sin(t * 2) * 3}) scale(${k})"><path d="M0,0 L0,12" stroke="#333" stroke-width="2"/><rect x="-44" y="12" width="88" height="92" rx="6" fill="#fff" stroke="${C.rojo}" stroke-width="4"/><rect x="-44" y="12" width="88" height="24" rx="6" fill="${C.rojo}"/><text x="0" y="30" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="12" fill="#fff">PELIGRO</text><text x="0" y="56" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="11" fill="#111">NO</text><text x="0" y="72" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="11" fill="#111">OPERAR</text><text x="0" y="94" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="9" fill="#444">Bloqueado: Martín</text></g>`;
    }
    // detector de tensión
    if (st.tester > 0) {
      const k = easeOut(st.tester);
      s += `<g transform="translate(${T.x - 70},${T.y + 80}) scale(${k})" filter="url(#fSombra)"><rect x="-32" y="-60" width="64" height="120" rx="12" fill="#ffc928" stroke="#333" stroke-width="3"/><rect x="-24" y="-48" width="48" height="36" rx="4" fill="#173b20"/><text x="0" y="-24" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="15" fill="#5dff8a">0 V</text><circle cx="0" cy="18" r="10" fill="${st.tester > .5 ? '#3ad16a' : '#555'}"/><path d="M-14,60 L-20,110 M14,60 L20,110" stroke="#c00" stroke-width="5"/></g>`;
    }
    return s;
  }

  function cable(t, fueraDelAgua, gfci) {
    // extensión desde el tomacorriente hasta la hidrolavadora
    const k = ease(clamp(fueraDelAgua));
    const midY = lerp(CHARCO[1], 760, k), midX = lerp(CHARCO[0], 520, k);
    const hx = HIDRO[0] - 70, hy = HIDRO[1] - 40;
    let s = `<path d="M${TOMA[0]},${TOMA[1] + 20} C${TOMA[0]},${PISO + 40} ${midX - 160},${midY} ${midX},${midY} S${hx - 40},${hy + 20} ${hx},${hy}" stroke="${C.naranjaJM}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="${TOMA[0] - 9}" y="${TOMA[1] - 6}" width="18" height="30" rx="4" fill="${C.naranjaJM}"/>`;
    if (!fueraDelAgua) s += `<path d="M${midX - 90},${midY + 2} l20,-3 M${midX + 40},${midY + 4} l18,-2" stroke="#2b2b2b" stroke-width="4" opacity=".8"/>`;   // empalme con cinta (defecto)
    if (gfci > 0) {
      const g = back(clamp(gfci));
      s += `<g transform="translate(${TOMA[0]},${TOMA[1] + 70}) scale(${g})" filter="url(#fSombra)"><rect x="-38" y="-30" width="76" height="60" rx="8" fill="#fff" stroke="#555" stroke-width="3"/><text x="0" y="-6" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="15" fill="#222">GFCI</text><rect x="-28" y="6" width="24" height="14" rx="3" fill="${C.rojo}"/><rect x="4" y="6" width="24" height="14" rx="3" fill="#333"/></g>`;
    }
    return s;
  }

  function charco(t, opacidad = 1) {
    return `<g opacity="${opacidad}"><ellipse cx="${CHARCO[0]}" cy="${CHARCO[1]}" rx="170" ry="34" fill="#7fb3d9" opacity=".55"/><ellipse cx="${CHARCO[0] - 40}" cy="${CHARCO[1] - 8}" rx="70" ry="8" fill="#fff" opacity=".45"/>` +
      `<ellipse cx="${CHARCO[0] + 60}" cy="${CHARCO[1] + 6}" rx="${20 + (t * 30) % 40}" ry="${4 + (t * 6) % 8}" fill="none" stroke="#fff" opacity="${.5 - ((t * 30) % 40) / 80}"/></g>`;
  }

  function hidrolavadora(x, y, encendida, t) {
    const vib = encendida ? Math.sin(t * 90) * 1.5 : 0;
    let s = `<g transform="translate(${x + vib},${y})">`;
    s += `<ellipse cx="0" cy="8" rx="80" ry="12" fill="rgba(0,0,0,.25)"/>`;
    s += `<path d="M-60,-10 L-50,-120 Q-45,-140 -20,-140 L40,-140 Q62,-138 62,-115 L66,-10 Z" fill="url(#gHidro)" stroke="#b38500" stroke-width="3"/>`;
    s += `<rect x="-40" y="-120" width="70" height="40" rx="8" fill="#333"/><circle cx="-5" cy="-100" r="11" fill="${encendida ? '#4ade80' : '#777'}"/>`;
    s += `<path d="M-50,-140 L-50,-200 L10,-200" stroke="#333" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="-38" cy="-4" r="18" fill="#222"/><circle cx="-38" cy="-4" r="7" fill="#777"/>`;
    s += `<rect x="46" y="-60" width="22" height="16" rx="4" fill="#333"/>`;
    s += `<text x="5" y="-30" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="13" fill="#5b4300">HIDROLAVADORA</text>`;
    return s + '</g>';
  }

  function quimico(x, y, k = 1) {
    return `<g transform="translate(${x},${y}) scale(${k})"><ellipse cx="0" cy="4" rx="34" ry="8" fill="rgba(0,0,0,.25)"/><path d="M-26,0 L-26,-90 Q-26,-104 -10,-106 L-10,-126 L14,-126 L14,-106 Q26,-104 26,-90 L26,0 Z" fill="#2f9ad6" stroke="#1d6c99" stroke-width="3"/><path d="M-10,-126 L-10,-146 L30,-146 L40,-136 L14,-132 L14,-126 Z" fill="#fff" stroke="#555" stroke-width="2"/><rect x="-24" y="-82" width="48" height="56" rx="4" fill="#fff"/>` +
      `<text x="0" y="-70" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="7" fill="#111">LIMPIADOR</text><text x="0" y="-61" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="7" fill="#111">SERPENTÍN</text>` + ICON.rombo(0, -40, .32) + `</g>`;
  }

  function senalizacion(k) {
    if (k <= 0) return '';
    const c = (x, y) => `<g transform="translate(${x},${y}) scale(${back(clamp(k))})"><path d="M-26,0 L-8,-80 L8,-80 L26,0 Z" fill="${C.naranjaJM}"/><path d="M-19,-28 L19,-28 L15,-44 L-15,-44 Z" fill="#fff"/><rect x="-32" y="-6" width="64" height="10" rx="3" fill="#333"/></g>`;
    let s = c(250, 990) + c(1480, 990);
    s += `<path d="M262,940 Q860,${960 + 10 * Math.sin(k * 6)} 1468,940" stroke="#ffd400" stroke-width="16" fill="none" opacity="${clamp(k * 2 - 1)}"/>`;
    s += `<path d="M262,940 Q860,${960 + 10 * Math.sin(k * 6)} 1468,940" stroke="#111" stroke-width="16" stroke-dasharray="26 26" fill="none" opacity="${clamp(k * 2 - 1)}"/>`;
    return s;
  }

  function lanza(mano, ang, enUso, t, sc) {
    const L = 200 * sc, a = rad(ang);
    const tip = [mano[0] + Math.cos(a) * L, mano[1] + Math.sin(a) * L];
    let s = `<path d="M${mano[0] - 10},${mano[1] + 8} L${mano[0] + Math.cos(a) * 40},${mano[1] + Math.sin(a) * 40}" stroke="#2b2b2b" stroke-width="${18 * sc}" stroke-linecap="round"/>`;
    s += `<path d="M${mano[0]},${mano[1]} L${tip[0]},${tip[1]}" stroke="#6d747b" stroke-width="${8 * sc}" stroke-linecap="round"/>`;
    s += `<rect x="${tip[0] - 8}" y="${tip[1] - 6}" width="16" height="12" rx="3" fill="#ffc928" transform="rotate(${ang},${tip[0]},${tip[1]})"/>`;
    if (enUso) {
      for (let i = 0; i < 46; i++) {
        const ph = ((t * 3.2 + i * 0.137) % 1);
        const spread = (((i * 37) % 17) / 17 - .5) * 0.5;
        const d = ph * 150;
        const x = tip[0] + Math.cos(a + spread * ph) * d, y = tip[1] + Math.sin(a + spread * ph) * d;
        s += `<circle cx="${x}" cy="${y}" r="${2 + 4 * ph}" fill="#bfe6ff" opacity="${.9 - ph * .6}"/>`;
      }
      s += `<path d="M${tip[0]},${tip[1]} L${tip[0] + Math.cos(a - .14) * 150},${tip[1] + Math.sin(a - .14) * 150} L${tip[0] + Math.cos(a + .14) * 150},${tip[1] + Math.sin(a + .14) * 150} Z" fill="#dff3ff" opacity=".35"/>`;
    }
    return { svg: s, tip };
  }

  function manguera(desde, hasta) {
    return `<path d="M${desde[0]},${desde[1]} C${desde[0] + 40},${desde[1] + 120} ${hasta[0] - 140},${hasta[1] + 220} ${hasta[0] - 6},${hasta[1] + 10}" stroke="#1d1d1d" stroke-width="7" fill="none"/>`;
  }

  // ----------------- piezas de interfaz -----------------
  function camaraT(cx, cy, z) { return `translate(960,540) scale(${z}) translate(${-cx},${-cy})`; }

  function chip(t, a, b, txt, color) {
    const o = win(t, a, b, .3, .3); if (o <= 0) return '';
    const w = txt.length * 19 + 60;
    return `<g opacity="${o}" transform="translate(${1880 - w},40)"><rect width="${w}" height="56" rx="28" fill="${color}"/>` + texto(w / 2, 38, txt, { size: 28, fill: '#fff', weight: 900 }) + `</g>`;
  }

  function bug(t, TL) {
    return `<g opacity=".95"><rect x="30" y="30" width="270" height="78" rx="14" fill="#fff" opacity=".92"/><image href="${window.LOGO}" x="40" y="38" width="230" height="64"/></g>`;
  }

  function rotulo(t, a, b, titulo, sub, color = C.verdeJM, x0 = 40, y0 = 130) {
    const o = win(t, a, b, .35, .35); if (o <= 0) return '';
    const dx = (1 - easeOut(seg(t, a, a + .5))) * (x0 > 600 ? 500 : -500);
    return `<g opacity="${o}" transform="translate(${x0 + dx},${y0})"><rect width="820" height="120" rx="16" fill="rgba(13,22,34,.88)"/><rect width="14" height="120" rx="6" fill="${color}"/>` +
      texto(40, 52, titulo, { size: 40, fill: '#fff', anchor: 'start', weight: 900 }) + texto(40, 96, sub, { size: 28, fill: '#cfe7d7', anchor: 'start', font: 'Nunito', weight: 700 }) + `</g>`;
  }

  function callout(t, a, b, o) {
    const k = win(t, a, b, .35, .3); if (k <= 0) return '';
    const sc = .9 + .1 * back(seg(t, a, a + .45));
    const x = o.x, y = o.y, w = 720, h = 260;
    let s = `<g opacity="${k}" transform="translate(${x + w / 2},${y + h / 2}) scale(${sc}) translate(${-x - w / 2},${-y - h / 2})">`;
    s += tarjeta(x, y, w, h, { fill: '#fff' });
    s += `<rect x="${x}" y="${y}" width="${w}" height="70" rx="22" fill="${C.rojo}"/><rect x="${x}" y="${y + 40}" width="${w}" height="30" fill="${C.rojo}"/>`;
    s += texto(x + 100, y + 48, o.titulo, { size: 32, fill: '#fff', anchor: 'start', weight: 900 });
    s += o.icono(x + 52, y + 36);
    s += texto(x + 32, y + 116, 'PELIGRO:', { size: 24, fill: C.rojo, anchor: 'start', weight: 900 });
    s += texto(x + 32, y + 150, o.peligro, { size: 28, anchor: 'start', font: 'Nunito', weight: 800, lh: 1.15 });
    s += texto(x + 32, y + 204, 'POSIBLE DAÑO:', { size: 24, fill: '#b35a00', anchor: 'start', weight: 900 });
    s += texto(x + 248, y + 204, o.dano, { size: 28, anchor: 'start', font: 'Nunito', weight: 800, lh: 1.15 });
    return s + '</g>';
  }

  function anillo(t, a, b, x, y, r) {
    const k = win(t, a, b, .3, .3); if (k <= 0) return '';
    const p = 1 + .06 * Math.sin(t * 8);
    return `<circle cx="${x}" cy="${y}" r="${r * p}" fill="none" stroke="${C.rojo}" stroke-width="8" opacity="${k}" stroke-dasharray="22 10"/>`;
  }

  function lista(t, items, x, y, titulo, aparece, sale) {
    const o = win(t, aparece, sale, .4, .4); if (o <= 0) return '';
    const vis = items.filter(it => t >= it.t).length;
    const h = 110 + Math.max(1, vis) * 76 + items.filter((it, i) => i < vis && it.txt.includes('\n')).length * 30;
    let s = `<g opacity="${o}" transform="translate(${(1 - easeOut(seg(t, aparece, aparece + .5))) * -400},0)">`;
    s += tarjeta(x, y, 640, h, { fill: 'rgba(255,255,255,.97)' });
    s += `<rect x="${x}" y="${y}" width="640" height="80" rx="22" fill="${C.verdeJM}"/><rect x="${x}" y="${y + 50}" width="640" height="30" fill="${C.verdeJM}"/>`;
    s += texto(x + 320, y + 54, titulo, { size: 34, fill: '#fff', weight: 900 });
    items.forEach((it, i) => {
      const ki = seg(t, it.t, it.t + .35); if (ki <= 0) return;
      const yy = y + 130 + i * 76 + items.filter((x, j) => j < i && x.txt.includes('\n')).length * 30;
      s += `<g opacity="${ki}" transform="translate(${(1 - easeOut(ki)) * 40},0)">`;
      s += ICON.check(x + 48, yy - 10, back(ki));
      s += texto(x + 86, yy, it.txt, { size: 27, anchor: 'start', font: 'Nunito', weight: 800, lh: 1.1 });
      s += `</g>`;
    });
    return s + '</g>';
  }

  function etiquetaEPP(t, a, txt, x, y, tx, ty, lado) {
    const k = seg(t, a, a + .4); if (k <= 0) return '';
    const w = txt.length * 17 + 70;
    const bx = lado < 0 ? tx - w : tx;
    let s = `<g opacity="${k}"><path d="M${x},${y} L${tx},${ty}" stroke="#fff" stroke-width="4"/><circle cx="${x}" cy="${y}" r="8" fill="${C.verdeJM}" stroke="#fff" stroke-width="3"/>`;
    s += `<g transform="translate(${bx + w / 2},${ty}) scale(${back(k)}) translate(${-bx - w / 2},${-ty})">` + tarjeta(bx, ty - 30, w, 60, { r: 30, fill: C.verdeJM }) + ICON.check(bx + 32, ty, .8, '#0d5c2a') + texto(bx + 60, ty + 10, txt, { size: 27, fill: '#fff', anchor: 'start', weight: 800 }) + `</g></g>`;
    return s;
  }

  function piramide(t, a, b) {
    const o = win(t, a, b, .4, .4); if (o <= 0) return '';
    const x = 1110, y = 230;
    const niveles = [
      { txt: 'Aislar la energía: corte, bloqueo,\netiquetado y verificación', c: '#167a39' },
      { txt: 'Protección GFCI en la extensión', c: '#1E9E4A' },
      { txt: 'AST, permiso, señalización,\nFDS e inspección preoperacional', c: '#5aa83a' },
      { txt: 'EPP: la última barrera', c: C.naranjaJM }
    ];
    let s = `<g opacity="${o}">` + tarjeta(x - 30, y - 90, 790, 640, { fill: 'rgba(13,22,34,.9)' });
    s += texto(x + 365, y - 36, 'Jerarquía de controles', { size: 36, fill: '#fff', weight: 900 });
    niveles.forEach((n, i) => {
      const k = seg(t, a + .3 + i * .45, a + .7 + i * .45); if (k <= 0) return;
      const yy = y + i * 125, inset = i * 34;
      s += `<g opacity="${k}" transform="translate(${(1 - easeOut(k)) * 60},0)"><path d="M${x + inset},${yy} L${x + 730 - inset},${yy} L${x + 730 - inset - 30},${yy + 110} L${x + inset + 30},${yy + 110} Z" fill="${n.c}"/>`;
      const lines = n.txt.split('\n');
      s += texto(x + 365, yy + (lines.length > 1 ? 48 : 66), n.txt, { size: 28, fill: '#fff', weight: 800, lh: 1.15 }) + `</g>`;
    });
    s += texto(x + 365, y + 525, '▲ más eficaz         ▼ menos eficaz', { size: 22, fill: '#cfe7d7', font: 'Nunito', weight: 700 });
    return s + '</g>';
  }

  function stop(t, a, b) {
    const k = win(t, a, b, .15, .35); if (k <= 0) return '';
    const sc = back(seg(t, a, a + .4)) * (1 + .03 * Math.sin(t * 10));
    const pts = Array.from({ length: 8 }, (_, i) => { const an = rad(22.5 + i * 45); return `${Math.cos(an) * 110},${Math.sin(an) * 110}`; }).join(' ');
    return `<g opacity="${k}" transform="translate(960,250) scale(${sc}) rotate(${-6 + 6 * seg(t, a, a + .4)})"><polygon points="${pts}" fill="${C.rojo}" stroke="#fff" stroke-width="10"/>` + texto(0, 18, '¡ALTO!', { size: 54, fill: '#fff', weight: 900 }) + `</g>`;
  }

  // ----------------- INTRO y CIERRE -----------------
  function intro(t, TL) {
    let s = `<defs><linearGradient id="gI" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f5f2c"/><stop offset="1" stop-color="#0b2a1b"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#gI)"/>`;
    // patrón de líneas diagonales
    for (let i = -10; i < 30; i++) s += `<path d="M${i * 120 + (t * 40) % 120},0 l-600,1080" stroke="rgba(255,255,255,.04)" stroke-width="40"/>`;
    const k1 = easeOut(seg(t, .2, 1.0)), k2 = easeOut(seg(t, .7, 1.6)), k3 = easeOut(seg(t, 2.2, 3.0));
    s += `<g opacity="${k1}" transform="translate(960,${150 - (1 - k1) * 40})"><rect x="-260" y="-60" width="520" height="140" rx="20" fill="#fff"/><image href="${window.LOGO}" x="-235" y="-52" width="470" height="124"/></g>`;
    // casco animado
    s += `<g opacity="${k2}" transform="translate(960,370) scale(${.6 + .4 * back(seg(t, .7, 1.4))})"><path d="M-110,20 Q-104,-110 0,-118 Q104,-110 110,20 Z" fill="${C.cascoBlanco}" stroke="#c7c9c4" stroke-width="4"/><path d="M-140,20 L140,20 Q146,42 120,42 L-120,42 Q-146,42 -140,20 Z" fill="${C.cascoBlanco}" stroke="#c7c9c4" stroke-width="4"/><text x="0" y="-18" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="54" fill="${C.naranjaJM}">JM</text>` + ICON.check(96, -84, 1.5) + `</g>`;
    s += `<g opacity="${k2}" transform="translate(0,${(1 - k2) * 30})">` + texto(960, 530, 'La seguridad comienza antes de trabajar', { size: 66, fill: '#fff', weight: 900 }) +
      texto(960, 606, 'con una buena planeación', { size: 58, fill: C.naranjaClaro, weight: 800 }) + `</g>`;
    s += `<g opacity="${k3}" transform="translate(960,${720 + (1 - k3) * 30})"><rect x="-560" y="-46" width="1120" height="150" rx="20" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>` +
      texto(0, 0, 'EPISODIO 1', { size: 30, fill: '#9be3b0', weight: 800, attr: 'letter-spacing="6"' }) + texto(0, 66, '«¡Wilin, detente! No empieces todavía»', { size: 46, fill: '#fff', weight: 900 }) + `</g>`;
    return s;
  }

  function cierre(t, TL, a) {
    const k = seg(t, a, a + .6);
    let s = `<g opacity="${k}"><rect width="1920" height="1080" fill="#0b2a1b"/>`;
    for (let i = -10; i < 30; i++) s += `<path d="M${i * 120 + (t * 40) % 120},0 l-600,1080" stroke="rgba(255,255,255,.04)" stroke-width="40"/>`;
    const L = TL.lineas.find(l => l.id === 'N2');
    const k1 = easeOut(seg(t, a + .3, a + 1.0)), k2 = easeOut(seg(t, L.start + L.dur * .55, L.start + L.dur * .55 + .7)), k3 = easeOut(seg(t, L.end + .1, L.end + .8));
    s += `<g opacity="${k1 * (1 - k2 * .0)}" transform="translate(0,${(1 - k1) * 30})">` + ICON.equis(960, 150, 0) +
      texto(960, 220, 'Todos tenemos la responsabilidad', { size: 58, fill: '#fff', weight: 900 }) +
      texto(960, 296, 'y la autoridad para', { size: 58, fill: '#fff', weight: 900 }) +
      `<g transform="translate(960,400) scale(${1 + .04 * Math.sin(t * 5)})"><rect x="-540" y="-62" width="1080" height="100" rx="20" fill="${C.rojo}"/>` + texto(0, 6, 'DETENER UNA ACTIVIDAD INSEGURA', { size: 50, fill: '#fff', weight: 900 }) + `</g></g>`;
    s += `<g opacity="${k2}" transform="translate(0,${(1 - k2) * 30})">` + texto(960, 560, 'La seguridad comienza antes de trabajar', { size: 54, fill: '#fff', weight: 900 }) + texto(960, 628, 'con una buena planeación', { size: 48, fill: C.naranjaClaro, weight: 800 }) + `</g>`;
    s += `<g opacity="${k3}"><rect x="700" y="690" width="520" height="140" rx="20" fill="#fff"/><image href="${window.LOGO}" x="725" y="698" width="470" height="124"/>` +
      texto(960, 900, 'Campaña de prevención SG-SST · Episodio 1', { size: 30, fill: '#9be3b0', font: 'Nunito', weight: 800 }) +
      texto(960, 990, 'Material de sensibilización. No reemplaza el AST, los permisos de trabajo, los procedimientos', { size: 22, fill: '#b9cbbf', font: 'Nunito', weight: 700 }) +
      texto(960, 1020, 'ni las capacitaciones obligatorias. Fuentes: AST-390, FR-SGI-46, PR-SGI-25 de JM.', { size: 22, fill: '#b9cbbf', font: 'Nunito', weight: 700 }) + `</g>`;
    return s + '</g>';
  }

  // ======================================================================
  //   ESCENA PRINCIPAL
  // ======================================================================
  window.ESCENA = function (t, TL) {
    const L = {}; TL.lineas.forEach(l => L[l.id] = l);
    const S = TL.escenas;
    const tIn = S.llegada.start - 1.9;          // fin de la intro
    const tAlto = L.Y1.start - .15;
    const tCtrl = S.controles.start, tEPP = S.epp.start, tOK = L.Y6.end + .3, tFin = L.N2.start - .6;
    const at = (id, f) => L[id].start + L[id].dur * f;

    if (t < tIn - .5) return intro(t, TL) + subtitulos(t, TL.subtitulos);

    // ---------------- estado de la historia ----------------
    const energizado = t < at('Y4', .55);
    const bloqueo = seg(t, at('Y4', .70), at('Y4', .70) + .5);
    const tester = seg(t, at('Y4', .86), at('Y4', .86) + .4) * (1 - seg(t, at('Y5', .05), at('Y5', .05) + .4));
    const fueraAgua = seg(t, at('Y5', .42), at('Y5', .42) + .9);
    const gfci = seg(t, at('Y5', .45), at('Y5', .45) + .5);
    const conos = seg(t, at('Y5', .76), at('Y5', .76) + .7);
    const charcoOp = 1 - .6 * seg(t, at('Y5', .76), at('Y5', .76) + 1);
    const eppK = id => t >= at('W4', 0) + .5 + id * (L.W4.dur - .8) / 6 + .15 || t >= tOK;
    const conEPP = { gafas: eppK(1), auditiva: eppK(2), guantes: eppK(3), delantal: eppK(4), botasCaucho: eppK(5) };
    const motorOn = (t > L.Y1.start - 1.6 && t < tAlto + .5) || (t > S.correccion.start - 1.5 && t < tFin);
    const lavando = t > S.correccion.start - 1.0 && t < tFin;

    // ---------------- WILIN ----------------
    const llegaA = tIn, llegaB = L.W1.start - .2;
    const wx = lerp(-200, POS_W, ease(seg(t, llegaA, llegaB)));
    const caminando = t > llegaA && t < llegaB;
    const wHabla = hablando('WILIN', t, TL);
    const pW = { x: wx, y: POS_Y_W, s: 1, mirar: 1, caminando, paso: t * 9, boca: JM.bocaDe('WILIN', t, TL), parpadeo: parpadeo(t, 0), epp: conEPP };
    let lanzaW = null;
    // gestos por fase
    if (t < L.W1.end) {                         // llega y explica
      pW.brazoD = caminando ? [10 + Math.sin(t * 9) * 12, 10] : [30 + 25 * Math.sin(t * 3) * (wHabla ? 1 : 0), 50];
      pW.brazoI = caminando ? [10 - Math.sin(t * 9) * 12, 10] : [15, 20];
      pW.sonrisa = .9; pW.cejas = .2;
    } else if (t < tAlto + .2) {                // conecta y apunta la lanza
      const k = ease(seg(t, L.W1.end + .2, L.W1.end + 1.2));
      pW.brazoD = [lerp(20, 78, k), lerp(30, 12, k)]; pW.brazoI = [lerp(15, 40, k), lerp(20, 60, k)];
      pW.sonrisa = .8; lanzaW = k > .3 ? 6 : null;
    } else if (t < tCtrl) {                     // detenido: escucha
      const k = ease(seg(t, tAlto, tAlto + .5));
      pW.brazoD = [lerp(78, 20, k), lerp(12, 40, k)]; pW.brazoI = [lerp(40, 15, k), lerp(60, 20, k)];
      pW.cejas = t < L.W2.end ? 1 : -1; pW.sonrisa = t < L.W2.end ? .3 : -.4; pW.mirar = 1;
      if (t > L.W2.start && t < L.W2.end) { pW.brazoD = [45 + 8 * Math.sin(t * 4), 70]; pW.brazoI = [45 - 8 * Math.sin(t * 4), 70]; }  // encoge hombros
      if (t > L.W3.start && t < L.W3.end) { pW.brazoD = [150, 40]; pW.cabeza = -4; }  // se rasca la cabeza
    } else if (t < tEPP) {                      // controles: inspecciona hidrolavadora
      const k = seg(t, at('Y5', .05), at('Y5', .7));
      pW.brazoD = [lerp(15, 35, k), lerp(20, 60, k)]; pW.brazoI = [15, 20]; pW.inclina = -10 * Math.sin(Math.PI * k);
      pW.cejas = 0; pW.sonrisa = .3;
      pW.x = lerp(POS_W, POS_W - 40, k);
    } else if (t < tOK) {                       // EPP
      pW.brazoD = [25, 30]; pW.brazoI = [25, 30]; pW.sonrisa = .7;
      if (wHabla) { pW.brazoD = [30 + 10 * Math.sin(t * 5), 40]; }
    } else {                                    // lavando de forma segura
      const k = ease(seg(t, tOK, tOK + .8));
      pW.brazoD = [lerp(25, 78, k), lerp(30, 12, k)]; pW.brazoI = [lerp(25, 40, k), lerp(30, 60, k)];
      pW.sonrisa = .9; lanzaW = k > .3 ? 10 + 6 * Math.sin(t * 1.5) : null;
      pW.x = lerp(POS_W, 770, ease(seg(t, tOK - .4, tOK + .6)));
    }
    if (t >= tCtrl && t < tEPP) pW.x = lerp(POS_W, POS_W - 40, seg(t, at('Y5', .05), at('Y5', .7)));

    // ---------------- YESID ----------------
    const yA = tAlto - .9, yB = tAlto + .25;
    let yx = lerp(2150, 1560, easeOut(seg(t, yA, yB)));
    const yCam = t > yA && t < yB;
    const pY = { x: yx, y: POS_Y_Y, s: 1, mirar: -1, caminando: yCam, paso: t * 12, boca: JM.bocaDe('YESID', t, TL), parpadeo: parpadeo(t, .9), epp: { gafas: true, auditiva: t > tEPP, guantes: false } };
    pY.brazoD = [15, 15]; pY.brazoI = [15, 15]; pY.sonrisa = .5;
    if (t >= tAlto && t < L.Y1.end) { pY.brazoI = [100, -10]; pY.cejas = 1; pY.sonrisa = -.2; }        // mano en alto: ¡detente!
    else if (t >= L.Y2.start && t < tCtrl) { pY.brazoI = [55 + 6 * Math.sin(t * 3), 40]; pY.cejas = -.4; pY.sonrisa = 0; }  // señala
    if (t >= tCtrl && t < L.Y5.start) {          // explica el AST mientras Martín interviene el tablero
      const k = ease(seg(t, tCtrl - .6, tCtrl + .6)); pY.x = lerp(1560, 1790, k);
      pY.brazoI = [lerp(15, 5, k), lerp(15, 110, k)]; pY.sonrisa = .4;
      pY.brazoD = [25 + 15 * Math.sin(t * 3) * (hablando('YESID', t, TL) ? 1 : 0), 35];
    } else if (t >= L.Y5.start && t < L.Y5.start + 1) { pY.x = lerp(1790, 1520, ease(seg(t, L.Y5.start, L.Y5.start + 1))); pY.caminando = true; pY.brazoI = [15, 15]; }
    else if (t >= L.Y5.start && t < tEPP) { pY.x = 1520; pY.brazoI = [50 + 6 * Math.sin(t * 3), 40]; pY.sonrisa = .5; }
    else if (t >= tEPP && t < tOK) { pY.x = 1560; pY.brazoI = [20, 30]; pY.sonrisa = .8; if (t > L.Y6.start) pY.brazoD = [60 + 6 * Math.sin(t * 3), 60]; }
    else if (t >= tOK) { pY.x = 1580; pY.brazoD = [160, 20]; pY.sonrisa = 1; }                       // pulgar arriba
    if (t < yA) pY.x = 2400;

    // ---------------- MARTÍN (electricista líder autorizado: corte, bloqueo y verificación) ----------------
    const mA = tCtrl - 1.4, mB = tCtrl + .4, mSale = L.Y5.start + .3;
    const mVisible = t > mA && t < mSale + 1.6;
    let mx = lerp(2250, 1505, easeOut(seg(t, mA, mB)));
    if (t > mSale) mx = lerp(1505, 2300, ease(seg(t, mSale, mSale + 1.5)));
    const pM = { x: mx, y: POS_Y_Y + 5, s: 1, mirar: t > mSale ? 1 : -1, caminando: (t > mA && t < mB) || t > mSale, paso: t * 11, boca: 0, parpadeo: parpadeo(t, .4), epp: { gafas: true, guantes: '#d6a300' } };
    pM.brazoD = [15, 15]; pM.brazoI = [15, 15]; pM.cabeza = -6; pM.sonrisa = .2;
    if (t > mB && t < mSale) {
      const kOp = ease(seg(t, at('Y4', .45), at('Y4', .55)));          // baja el breaker
      pM.brazoI = [lerp(15, 120, kOp), lerp(15, 10, kOp)];
      if (t > at('Y4', .62)) pM.brazoI = [110, 15];                    // instala candado y tarjeta
      if (t > at('Y4', .84)) pM.brazoI = [95, 25];                     // verifica con el probador
    }

    // ---------------- CÁMARA ----------------
    let cam = [960, 560, 1];
    const tramos = [
      [tIn - .5, 960, 600, 1.08],
      [L.W1.start, 900, 590, 1.12],
      [tAlto, 1010, 560, 1.0],
      [tAlto + .12, 1010, 540, 1.1],
      [L.W2.end, 1000, 560, 1.0],
      [L.Y2.start + .2, TAB.x + 10, TAB.y + 120, 1.8],
      [L.Y3.start + .1, CHARCO[0] - 20, 780, 1.7],
      [at('Y3', .55), POS_W + 20, 440, 2.0],
      [L.W3.start + .1, QUIM[0] - 60, 700, 1.9],
      [tCtrl - .2, 1290, 560, 1.3],
      [L.Y5.start + .2, 420, 620, 1.2],
      [tEPP - .1, 1010, 600, 1.4],
      [L.Y6.start, 1080, 600, 1.4],
      [tOK, 1000, 590, 1.08],
      [tFin, 1000, 590, 1.08]
    ];
    for (let i = 0; i < tramos.length; i++) {
      const [ta, x, y, z] = tramos[i];
      if (t >= ta) {
        const prev = i > 0 ? tramos[i - 1] : tramos[0];
        const k = ease(seg(t, ta, ta + .7));
        const from = i > 0 ? [prev[1], prev[2], prev[3]] : [x, y, z];
        cam = [lerp(from[0], x, k), lerp(from[1], y, k), lerp(from[2], z, k)];
      }
    }
    // temblor en el ALTO
    const shake = win(t, tAlto, tAlto + .35, .02, .3) * 10;
    cam[0] += Math.sin(t * 70) * shake; cam[1] += Math.cos(t * 63) * shake;

    // ---------------- DIBUJO ----------------
    let s = `<rect width="1920" height="1080" fill="${C.cielo2}"/>`;
    s += `<g transform="${camaraT(cam[0], cam[1], cam[2])}">` + cielo(t);
    s += edificio();
    s += unidad(t, energizado, lavando);
    s += tablero(t, { on: energizado, bloqueo, tester, alerta: win(t, L.Y2.start, L.Y2.end + .3, .3, .3) });
    s += charco(t, charcoOp);
    s += cable(t, fueraAgua, gfci);
    s += quimico(QUIM[0], QUIM[1]);
    // chispas eléctricas de advertencia en la unidad
    if (t > L.Y2.start + .6 && t < L.Y2.end) {
      for (let i = 0; i < 4; i++) {
        const ox = UNIDAD.x + 264, oy = UNIDAD.y + 50;
        let d = `M${ox},${oy}`; let px = ox, py = oy;
        for (let j = 0; j < 6; j++) { px += Math.cos(i * 1.7 + t * 20 + j) * 22; py += Math.sin(i * 2.3 + t * 17 + j) * 22; d += ` L${px},${py}`; }
        s += `<path d="${d}" stroke="#fff36b" stroke-width="4" fill="none" opacity=".9"/>`;
      }
    }
    s += hidrolavadora(HIDRO[0] + (t > tCtrl && t < tEPP ? 0 : 0), HIDRO[1], motorOn, t);
    // personajes
    const Y = trabajador('YESID', pY);
    const M = mVisible ? trabajador('MARTIN', pM) : null;
    const W = trabajador('WILIN', pW);
    if (M) s += M.svg;
    s += Y.svg;
    let lz = null;
    if (lanzaW !== null) { lz = lanza(W.manoD, lanzaW, lavando && t > tOK + .6, t, W.s); s += manguera([HIDRO[0] + 60, HIDRO[1] - 52], W.manoD); }
    s += W.svg;
    if (lz) s += lz.svg;
    // tabla AST en manos de Yesid (controles)
    if (t > tCtrl - .2 && t < L.Y4.end) { const [hx, hy] = Y.manoI; s += `<g transform="translate(${hx - 30},${hy - 60})"><rect width="60" height="80" rx="5" fill="#8a5a2b"/><rect x="6" y="10" width="48" height="64" fill="#fff"/><text x="30" y="34" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="15" fill="${C.verdeJMosc}">AST</text><path d="M12,46 h36 M12,56 h36 M12,66 h26" stroke="#999" stroke-width="3"/></g>`; }
    s += senalizacion(conos);
    // anillos de resaltado (coordenadas de escena)
    s += anillo(t, L.Y2.start + .5, L.Y2.end + .2, TAB.x + TAB.w / 2, TAB.y + TAB.h / 2, 110);
    s += anillo(t, L.Y3.start + .4, at('Y3', .53), CHARCO[0], CHARCO[1] - 10, 150);
    s += anillo(t, at('Y3', .58), L.Y3.end + .2, W.cabeza[0], W.cabeza[1] - 10, 85);
    s += anillo(t, L.W3.start + .4, L.W3.end + .2, QUIM[0], QUIM[1] - 70, 95);
    s += `</g>`;
    // viñeta
    s += `<rect width="1920" height="1080" fill="url(#gVig)"/>`;
    // ALTO: destello rojo
    s += `<rect width="1920" height="1080" fill="url(#gRojo)" opacity="${win(t, tAlto, L.Y1.end + .2, .05, .6)}"/>`;

    // ---------------- INTERFAZ ----------------
    s += bug(t, TL);
    s += chip(t, tIn, tAlto, 'LA ACTIVIDAD', C.verdeJM);
    s += chip(t, tAlto, L.Y2.start, '¡ALTO!', C.rojo);
    s += chip(t, L.Y2.start, tCtrl, 'PELIGROS Y POSIBLES DAÑOS', C.rojo);
    s += chip(t, tCtrl, tEPP, 'CONTROLES ANTES DE EMPEZAR', C.verdeJM);
    s += chip(t, tEPP, tOK, 'ELEMENTOS DE PROTECCIÓN', C.verdeJM);
    s += chip(t, tOK, tFin, 'ASÍ SÍ', C.verdeJM);
    s += rotulo(t, tIn + .3, L.W1.start + 2.8, 'Mantenimiento y lavado de aires', 'Actividad: limpieza de unidad con hidrolavadora');
    s += rotulo(t, L.W1.start + 3.0, L.W1.end + .4, 'WILIN', 'Auxiliar técnico de refrigeración', C.naranjaJM);
    s += rotulo(t, L.W2.start - .1, L.W2.end + .2, 'YESID', 'Auxiliar de montajes', C.cascoAzul);
    s += rotulo(t, L.Y4.start + .2, at('Y4', .5), 'MARTÍN', 'Electricista líder autorizado · bloqueo y verificación', C.amarilloSeg, 1060, 110);
    s += stop(t, tAlto, L.Y1.end + .2);
    // callouts de peligro
    s += callout(t, L.Y2.start + .7, L.Y2.end + .3, { x: 80, y: 150, titulo: 'Equipo energizado + agua', icono: (x, y) => ICON.rayo(x, y, .8), peligro: 'Lavar con el circuito encendido', dano: 'Electrocución, quemaduras' });
    s += callout(t, L.Y3.start + .4, at('Y3', .53), { x: 1120, y: 150, titulo: 'Extensión en el charco', icono: (x, y) => ICON.rayo(x, y, .8), peligro: 'Sin GFCI, empalme con cinta, en el agua', dano: 'Choque eléctrico, caídas' });
    s += callout(t, at('Y3', .58), L.Y3.end + .3, { x: 1120, y: 150, titulo: 'Chorro a presión sin gafas', icono: (x, y) => ICON.ojo(x, y, .9), peligro: 'Proyección de partículas y suciedad', dano: 'Lesión ocular' });
    s += callout(t, L.W3.start + .4, L.W3.end + .4, { x: 80, y: 150, titulo: 'Químico sin leer la FDS', icono: (x, y) => ICON.rombo(x, y, .75), peligro: 'Contacto con el limpiador sin EPP', dano: 'Irritación de piel y ojos' });
    // lista de controles
    s += lista(t, [
      { t: at('Y4', .12), txt: 'AST y permiso de trabajo' },
      { t: at('Y4', .55), txt: 'Corte de energía (Martín)' },
      { t: at('Y4', .70), txt: 'Bloqueo con candado y tarjeta' },
      { t: at('Y4', .88), txt: 'Verificar ausencia de tensión' },
      { t: at('Y5', .10), txt: 'Inspección preoperacional:\nhidrolavadora y extensión' },
      { t: at('Y5', .45), txt: 'Extensión con GFCI,\nlejos del agua' },
      { t: at('Y5', .78), txt: 'Área señalizada y despejada' }
    ].map((it, i) => i >= 4 ? Object.assign(it, {}) : it), 60, 150, 'Antes de empezar', tCtrl + .1, tEPP + .1);
    // EPP
    if (t > tEPP - .2 && t < tOK + .2) {
      const cam2 = (x, y) => [960 + (x - cam[0]) * cam[2], 540 + (y - cam[1]) * cam[2]];
      const sc = W.s, hx = W.cabeza[0], hy = W.cabeza[1];
      const base = at('W4', 0) + .5, st = (L.W4.dur - .8) / 6;
      const eo = 1 - seg(t, L.Y6.start - .2, L.Y6.start + .3);
      let e = `<g opacity="${eo}">`;
      const P = (x, y) => cam2(x, y);
      const items = [
        ['Casco', P(hx, hy - 95 * sc), -1, -200, -40],
        ['Gafas de seguridad', P(hx + 25 * sc, hy - 8 * sc), 1, 230, -60],
        ['Protección auditiva', P(hx - 47 * sc, hy + 6 * sc), -1, -220, 30],
        ['Guantes de nitrilo', P(...W.manoD), 1, 200, 0],
        ['Delantal impermeable', P(pW.x, POS_Y_W - 280 * sc), -1, -260, 40],
        ['Botas de caucho', P(pW.x + 30 * sc, POS_Y_W - 50 * sc), 1, 200, -150]
      ];
      items.forEach(([txt, [x, y], lado, dx, dy], i) => e += etiquetaEPP(t, base + i * st, txt, x, y, x + dx, y + dy, lado));
      e += `</g>`;
      s += e;
      // FDS consultada
      const kf = win(t, tEPP - .1, L.Y6.start, .4, .3);
      if (kf > 0) s += `<g opacity="${kf}">` + tarjeta(330, 30, 470, 100, { fill: '#fff' }) + ICON.rombo(388, 80, .8) + texto(440, 72, 'FDS del limpiador', { size: 28, anchor: 'start', weight: 900 }) + texto(440, 108, 'consultada antes de usarlo', { size: 24, anchor: 'start', font: 'Nunito', weight: 700 }) + ICON.check(770, 55, .8) + `</g>`;
    }
    s += piramide(t, L.Y6.start - .1, tOK + .2);
    // cierre
    if (t > tFin - .2) s += cierre(t, TL, tFin);
    // transición desde la intro
    if (t < tIn + .5) {
      const k = seg(t, tIn - .5, tIn + .5);
      s = `<g>${s}</g><g opacity="${1 - k}">${intro(t, TL)}</g>`;
    }
    // fundido final
    s += `<rect width="1920" height="1080" fill="#000" opacity="${seg(t, TL.duracion - 1.2, TL.duracion)}"/>`;
    s += subtitulos(t, TL.subtitulos);
    return s;
  };
})();
