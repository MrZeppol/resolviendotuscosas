/* =====================================================================
   EP02 – "¡En OFF no basta! Verifica antes de tocar"
   Habilitación de conexionado en cubículos para heater de motores
   (bombas de efluentes, celda de flotación 3024 – SWG480). Fuente: AST-0421.
   Todas las acciones se sincronizan con la línea de tiempo (timeline.json),
   que se genera a partir de la duración real de las voces.
   ===================================================================== */
(function () {
  const { clamp, lerp, seg, ease, easeOut, back, win, rad, C, trabajador, texto, tarjeta, ICON, subtitulos, bocaDe, hablando, parpadeo } = JM;

  // ---------- posiciones del escenario (coordenadas de escena) ----------
  const PISO = 720;                                  // línea donde el muro toca el piso
  const MCC = { x: 560, y: 170, w: 190, n: 5 };      // fila de celdas del tablero (SWG480)
  const BK = { x: 950, y: 400, w: 170, h: 160 };     // cubículo a intervenir (bomba efluente 3024)
  const MANIJA = [BK.x + BK.w - 38, BK.y + 92];      // manija del breaker del cubículo
  const BORNES = [BK.x + 61, BK.y + BK.h - 57];      // bornera: punto de medición (aguas arriba)
  const POS_Y = 945;

  function sala(t) {
    let s = `<defs>
      <linearGradient id="gMuro2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe3e1"/><stop offset="1" stop-color="#b9c0bd"/></linearGradient>
      <linearGradient id="gPiso2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9a96"/><stop offset="1" stop-color="#b7c0bc"/></linearGradient>
      <linearGradient id="gCelda" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ced3"/><stop offset=".85" stop-color="#b3b9bf"/><stop offset="1" stop-color="#9aa1a8"/></linearGradient>
      <radialGradient id="gArco" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#fff6b0"/><stop offset=".6" stop-color="#ffb02e" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
      <radialGradient id="gVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
      <radialGradient id="gRojo" cx=".5" cy=".5" r=".75"><stop offset=".45" stop-color="${C.rojo}" stop-opacity="0"/><stop offset="1" stop-color="${C.rojo}" stop-opacity=".75"/></radialGradient>
      <filter id="fSombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-opacity=".3"/></filter>
    </defs>`;
    // muro y cielo raso
    s += `<rect x="-500" y="-300" width="2900" height="${PISO + 300}" fill="url(#gMuro2)"/>`;
    s += `<rect x="-500" y="-300" width="2900" height="330" fill="#cfd5d2"/><rect x="-500" y="24" width="2900" height="12" fill="#aab2ae"/>`;
    // luminarias
    [300, 1000, 1700].forEach(x => s += `<rect x="${x - 110}" y="36" width="220" height="18" rx="4" fill="#f7f9f4"/><rect x="${x - 120}" y="54" width="240" height="6" fill="rgba(0,0,0,.08)"/>`);
    // bandeja portacables
    s += `<rect x="-500" y="110" width="2900" height="22" fill="#9aa3a8"/><path d="M-500,132 L2400,132" stroke="#7d868b" stroke-width="3"/>`;
    // puerta de acceso (izquierda) con letrero
    s += `<rect x="40" y="250" width="250" height="${PISO - 250}" fill="#7e8a92" stroke="#5f6a72" stroke-width="6"/><rect x="60" y="280" width="210" height="120" fill="#9fb3c0" opacity=".6"/>`;
    s += `<circle cx="262" cy="${PISO - 230}" r="9" fill="#d9dde0"/>`;
    s += `<rect x="70" y="420" width="190" height="96" rx="6" fill="#fff" stroke="${C.rojo}" stroke-width="4"/>` + ICON.rayo(165, 452, .55) +
      texto(165, 500, 'RIESGO ELÉCTRICO', { size: 15, fill: '#111', weight: 900 });
    s += `<rect x="330" y="200" width="200" height="54" rx="6" fill="#1d2733"/>` + texto(430, 236, 'SWG480', { size: 28, fill: '#fff', weight: 900 });
    // extintor
    s += `<rect x="1640" y="520" width="44" height="110" rx="14" fill="${C.rojo}"/><rect x="1650" y="500" width="24" height="24" rx="4" fill="#333"/><rect x="1620" y="430" width="84" height="40" rx="4" fill="#fff" stroke="${C.rojo}" stroke-width="3"/>` + texto(1662, 456, 'EXTINTOR', { size: 13, fill: C.rojo, weight: 900 });
    // piso
    s += `<rect x="-500" y="${PISO}" width="2900" height="600" fill="url(#gPiso2)"/>`;
    for (let i = -6; i < 24; i++) s += `<path d="M${i * 140},${PISO} L${i * 140 - 220},1300" stroke="rgba(0,0,0,.05)" stroke-width="3"/>`;
    s += `<path d="M-500,${PISO + 90} L2400,${PISO + 90}" stroke="#e8c33a" stroke-width="10" stroke-dasharray="40 22"/>`;   // franja de demarcación
    return s;
  }

  function celdas(t, st) {
    // st: {manija (0=OFF,1=ON), bloqueo, extraido (0..1), alerta}
    let s = `<rect x="${MCC.x - 14}" y="${PISO}" width="${MCC.w * MCC.n + 28}" height="22" fill="#5f676d"/>`;
    for (let i = 0; i < MCC.n; i++) {
      const x = MCC.x + i * MCC.w;
      s += `<rect x="${x}" y="${MCC.y}" width="${MCC.w}" height="${PISO - MCC.y}" fill="url(#gCelda)" stroke="#7d858c" stroke-width="3"/>`;
      s += `<rect x="${x}" y="${MCC.y}" width="${MCC.w}" height="30" fill="#a7aeb4" stroke="#7d858c" stroke-width="3"/>`;
      // compartimentos (cubículos)
      [[MCC.y + 50, 160], [BK.y, BK.h], [BK.y + BK.h + 20, 120]].forEach(([y, h], j) => {
        const esObjetivo = i === 2 && j === 1;
        if (esObjetivo) return;
        s += `<rect x="${x + 10}" y="${y}" width="${MCC.w - 20}" height="${h}" rx="4" fill="#c3c9ce" stroke="#89929a" stroke-width="3"/>`;
        s += `<rect x="${x + MCC.w - 50}" y="${y + h / 2 - 22}" width="18" height="44" rx="4" fill="#33383d"/><rect x="${x + MCC.w - 56}" y="${y + h / 2 - 30}" width="30" height="14" rx="3" fill="#2b2f33"/>`;
        s += `<rect x="${x + 22}" y="${y + 12}" width="70" height="16" rx="2" fill="#f2f2ee"/>`;
        s += `<circle cx="${x + 34}" cy="${y + h - 22}" r="6" fill="#3a8a4a"/><circle cx="${x + 54}" cy="${y + h - 22}" r="6" fill="#8a2a2a"/>`;
      });
      s += ICON.rayo(x + MCC.w / 2, MCC.y + 15, .32);
    }
    // ---- cubículo objetivo ----
    if (st.alerta > 0) s += `<rect x="${BK.x - 16}" y="${BK.y - 16}" width="${BK.w + 32}" height="${BK.h + 32}" rx="16" fill="${C.rojo}" opacity="${.35 * st.alerta * (.6 + .4 * Math.sin(t * 12))}"/>`;
    const ex = ease(clamp(st.extraido));
    // hueco oscuro cuando se extrae
    s += `<rect x="${BK.x}" y="${BK.y}" width="${BK.w}" height="${BK.h}" rx="4" fill="#2b2f33"/>`;
    if (ex > 0) {
      s += `<path d="M${BK.x + 14},${BK.y + 20} L${BK.x + 14},${BK.y + BK.h - 10} M${BK.x + BK.w - 14},${BK.y + 20} L${BK.x + BK.w - 14},${BK.y + BK.h - 10}" stroke="#8d949a" stroke-width="6"/>`;
    }
    const dy = ex * 70, sc = 1 + ex * .12;
    const cx = BK.x + BK.w / 2, cy = BK.y + BK.h / 2 + dy;
    s += `<g transform="translate(${cx},${cy}) scale(${sc}) translate(${-BK.w / 2},${-BK.h / 2})">`;
    if (ex > 0) {   // caras superior y laterales del cubículo extraído (profundidad)
      s += `<path d="M0,0 L${BK.w},0 L${BK.w - 18},${-52 * ex} L18,${-52 * ex} Z" fill="#9aa2a9" stroke="#6f777e" stroke-width="2"/>`;
      s += `<path d="M18,${-52 * ex} L${BK.w - 18},${-52 * ex}" stroke="#555" stroke-width="2"/>`;
      // cableado de control visible
      s += `<path d="M30,${-30 * ex} q30,-14 60,0 t60,0" stroke="${C.rojo}" stroke-width="4" fill="none"/><path d="M34,${-20 * ex} q30,-12 60,0 t50,0" stroke="#222" stroke-width="4" fill="none"/>`;
    }
    s += `<rect x="0" y="0" width="${BK.w}" height="${BK.h}" rx="4" fill="#cdd3d8" stroke="#6f777e" stroke-width="4"/>`;
    s += `<rect x="10" y="10" width="${BK.w - 20}" height="24" rx="3" fill="#fff"/>` + texto(BK.w / 2, 27, 'BBA EFLUENTE 3024', { size: 12.5, fill: '#111', weight: 900 });
    s += `<circle cx="22" cy="${BK.h - 24}" r="7" fill="${st.manija > .5 ? '#3ad16a' : '#3a5a42'}"/><circle cx="44" cy="${BK.h - 24}" r="7" fill="${st.manija > .5 ? '#5a2a2a' : '#ff5a4a'}"/>`;
    // bornera (punto de medición)
    s += `<rect x="30" y="${BK.h - 70}" width="62" height="26" rx="3" fill="#3b4047"/>` + [0, 1, 2].map(k => `<circle cx="${42 + k * 19}" cy="${BK.h - 57}" r="5" fill="#d8b04a"/>`).join('');
    // manija del breaker (arriba = ON, abajo = OFF)
    const mx = BK.w - 38, my = 92, ang = lerp(40, -40, clamp(st.manija));
    s += `<rect x="${mx - 22}" y="${my - 46}" width="44" height="92" rx="6" fill="#2b2f33"/>`;
    s += texto(mx - 34, my - 30, 'ON', { size: 12, fill: '#111', weight: 900, anchor: 'end' }) + texto(mx - 34, my + 40, 'OFF', { size: 12, fill: '#111', weight: 900, anchor: 'end' });
    s += `<g transform="translate(${mx},${my}) rotate(${ang})"><rect x="-8" y="-6" width="16" height="50" rx="5" fill="${C.rojo}" transform="rotate(180)"/><circle r="11" fill="#555"/></g>`;
    if (st.bloqueo > 0) {   // candado y tarjeta de NO OPERAR en la manija
      const k = back(clamp(st.bloqueo)), hx = mx, hy = my + 48;
      s += `<g transform="translate(${hx},${hy}) scale(${k})"><path d="M-10,0 L-10,-12 A10,10 0 0 1 10,-12 L10,0" stroke="#bfc4c9" stroke-width="5" fill="none"/><rect x="-15" y="-2" width="30" height="25" rx="5" fill="${C.rojo}"/><circle cx="0" cy="9" r="3.5" fill="#600"/></g>`;
      s += `<g transform="translate(${hx + 6},${hy + 22}) rotate(${-6 + Math.sin(t * 2) * 3}) scale(${k})"><path d="M0,0 L0,10" stroke="#333" stroke-width="2"/><rect x="-42" y="10" width="84" height="86" rx="6" fill="#fff" stroke="${C.rojo}" stroke-width="4"/><rect x="-42" y="10" width="84" height="22" rx="6" fill="${C.rojo}"/><text x="0" y="26" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="11" fill="#fff">PELIGRO</text><text x="0" y="50" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="11" fill="#111">NO</text><text x="0" y="65" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="11" fill="#111">OPERAR</text><text x="0" y="86" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="7.5" fill="#444">Bloqueado: Martín</text></g>`;
    }
    s += `</g>`;
    return s;
  }

  function tapete(k) {
    if (k <= 0) return '';
    const x0 = 600, x1 = lerp(600, 1520, ease(k));
    return `<path d="M${x0},${POS_Y - 40} L${x1},${POS_Y - 40} L${x1 + 30},${POS_Y + 30} L${x0 - 30},${POS_Y + 30} Z" fill="#1d1f22"/>` +
      (k > .9 ? `<path d="M${x0 + 20},${POS_Y - 20} L${x1 - 10},${POS_Y - 20}" stroke="#2d3034" stroke-width="5" stroke-dasharray="14 10"/>` + texto((x0 + x1) / 2, POS_Y + 18, 'TAPETE DIELÉCTRICO', { size: 16, fill: '#e8c33a', weight: 900 }) : '') +
      (k < 1 ? `<ellipse cx="${x1 + 10}" cy="${POS_Y - 5}" rx="26" ry="38" fill="#2a2d31"/>` : '');
  }

  function arco(t, a, b) {
    const k = win(t, a, b, .15, .5); if (k <= 0) return '';
    const fl = .75 + .25 * Math.sin(t * 47) * Math.sin(t * 31);
    let s = `<g opacity="${k}"><circle cx="${MANIJA[0] - 40}" cy="${MANIJA[1] + 20}" r="${220 * fl}" fill="url(#gArco)"/>`;
    for (let i = 0; i < 7; i++) {
      let px = MANIJA[0] - 40, py = MANIJA[1] + 20, d = `M${px},${py}`;
      for (let j = 0; j < 6; j++) { px += Math.cos(i * 1.9 + t * 23 + j) * 34; py += Math.sin(i * 2.7 + t * 19 + j) * 34; d += ` L${px},${py}`; }
      s += `<path d="${d}" stroke="#fffbe0" stroke-width="4" fill="none"/>`;
    }
    s += `<g transform="translate(${BK.x + BK.w + 30},${BK.y + BK.h + 10})"><rect width="230" height="40" rx="20" fill="rgba(13,22,34,.85)"/>` + texto(115, 27, 'Así podría pasar', { size: 20, fill: '#ffd46b', weight: 800, font: 'Nunito' }) + `</g>`;
    return s + '</g>';
  }

  function multimetro(x, y, fase, k) {
    // fase: 0 = probar, 1 = verificar, 2 = probar de nuevo
    const disp = fase === 1 ? '0.0 V' : 'PRUEBA OK';
    return `<g transform="translate(${x},${y}) scale(${k})" filter="url(#fSombra)"><rect x="-38" y="-70" width="76" height="130" rx="12" fill="#ffc928" stroke="#333" stroke-width="3"/><rect x="-30" y="-58" width="60" height="38" rx="4" fill="#173b20"/>` +
      `<text x="0" y="-32" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="${fase === 1 ? 17 : 8.5}" fill="#5dff8a">${disp}</text><circle cx="0" cy="14" r="16" fill="#333"/><circle cx="0" cy="14" r="5" fill="#888"/></g>`;
  }

  function pasos3(t, a, ts) {
    const o = win(t, a, ts[3], .35, .35); if (o <= 0) return '';
    const x = 1060, y = 140, w = 800;
    let s = `<g opacity="${o}">` + tarjeta(x, y, w, 190, { fill: 'rgba(13,22,34,.92)' });
    s += texto(x + w / 2, y + 44, 'Probar · Verificar · Probar', { size: 32, fill: '#fff', weight: 900 });
    const it = [['1', 'Probar el\nmedidor'], ['2', 'Verificar 0 V\naguas arriba'], ['3', 'Probar el\nmedidor de nuevo']];
    it.forEach(([n, txt], i) => {
      const k = seg(t, ts[i], ts[i] + .35); const cx = x + 110 + i * 262;
      s += `<g opacity="${.35 + .65 * k}"><circle cx="${cx - 60}" cy="${y + 120}" r="26" fill="${k > .5 ? C.verdeJM : '#56606b'}"/>` + texto(cx - 60, y + 131, n, { size: 28, fill: '#fff', weight: 900 }) +
        texto(cx - 24, y + 112, txt, { size: 21, fill: '#fff', anchor: 'start', font: 'Nunito', weight: 800, lh: 1.1 }) + `</g>`;
      if (i < 2) s += texto(cx + 170, y + 130, '→', { size: 34, fill: '#9be3b0', weight: 900 });
    });
    return s + '</g>';
  }

  function tablaAST(x, y) {
    return `<g transform="translate(${x - 30},${y - 60})"><rect width="60" height="80" rx="5" fill="#8a5a2b"/><rect x="6" y="10" width="48" height="64" fill="#fff"/><text x="30" y="34" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="15" fill="${C.verdeJMosc}">AST</text><path d="M12,46 h36 M12,56 h36 M12,66 h26" stroke="#999" stroke-width="3"/></g>`;
  }

  function carrete(x, y) {
    return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="0" rx="34" ry="34" fill="#444"/><circle r="26" fill="${C.rojo}"/><circle r="9" fill="#222"/><path d="M26,0 q30,10 60,-4" stroke="${C.rojo}" stroke-width="4" fill="none"/></g>`;
  }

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
    return `<g opacity="${o}" transform="translate(${x0 + dx},${y0})"><rect width="900" height="120" rx="16" fill="rgba(13,22,34,.88)"/><rect width="14" height="120" rx="6" fill="${color}"/>` +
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
      texto(0, 0, 'EPISODIO 2', { size: 30, fill: '#9be3b0', weight: 800, attr: 'letter-spacing="6"' }) + texto(0, 66, '«¡En OFF no basta! Verifica antes de tocar»', { size: 46, fill: '#fff', weight: 900 }) + `</g>`;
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
      texto(960, 900, 'Campaña de prevención SG-SST · Episodio 2', { size: 30, fill: '#9be3b0', font: 'Nunito', weight: 800 }) +
      texto(960, 990, 'Material de sensibilización. No reemplaza el AST, los permisos de trabajo, los procedimientos', { size: 22, fill: '#b9cbbf', font: 'Nunito', weight: 700 }) +
      texto(960, 1020, 'ni las capacitaciones obligatorias. Fuentes: AST-0421 y PR-SGI-25 de JM; procedimiento de aislamiento eléctrico del cliente.', { size: 22, fill: '#b9cbbf', font: 'Nunito', weight: 700 }) + `</g>`;
    return s + '</g>';
  }


  // Calcula [hombro, codo] para que la mano (lado -1 = izquierda en pantalla, +1 = derecha) llegue a un punto de la escena
  function alcanzar(id, pose, lado, objetivo) {
    const P = JM.PERSONAJES[id], sc = (pose.s || 1) * P.alto;
    const sx = pose.x + lado * (64 * P.ancho - 4) * sc, sy = pose.y - 372 * sc;
    const L1 = 92 * sc, L2 = 86 * sc;
    let dx = objetivo[0] - sx, dy = objetivo[1] - sy, d = Math.hypot(dx, dy);
    if (d > L1 + L2 - 1) { const f = (L1 + L2 - 1) / d; dx *= f; dy *= f; d = L1 + L2 - 1; }
    const th = Math.atan2(dx, dy) * 180 / Math.PI;
    const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * 180 / Math.PI;
    let best = null;
    [th + al, th - al].forEach(f1 => {
      const ey = Math.cos(rad(f1)) * L1, ex = Math.sin(rad(f1)) * L1;
      const f2 = Math.atan2(dx - ex, dy - ey) * 180 / Math.PI;
      const score = ey + lado * ex * .3;            // codo hacia abajo y hacia afuera
      if (!best || score > best.score) best = { f1, f2, score };
    });
    const ang = lado * best.f1;
    return [ang, lado * best.f2 - ang];
  }
  const mezclaBrazo = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  // ======================================================================
  //   ESCENA PRINCIPAL
  // ======================================================================
  window.ESCENA = function (t, TL) {
    const L = {}; TL.lineas.forEach(l => L[l.id] = l);
    const S = TL.escenas;
    const at = (id, f) => L[id].start + L[id].dur * f;
    const tIn = S.llegada.start - 1.9;          // fin de la intro
    const tAlto = L.M1.start - .15;
    const tPel = S.peligros.start, tCtrl = S.controles.start, tOK = S.correccion.start, tFin = L.N2.start - .6;

    if (t < tIn - .5) return intro(t, TL) + subtitulos(t, TL.subtitulos);

    // ---------------- estado de la historia ----------------
    const tBaja = L.Y2.start - .5;                                          // Yesid baja el breaker de frente
    const tInserta = [at('M7', .05), at('M7', .4)], tON = at('M7', .74);
    let manija = 1 - seg(t, tBaja, tBaja + .25);
    if (t > tON) manija = seg(t, tON, tON + .25);
    const bloqueo = seg(t, at('M5', .62), at('M5', .62) + .4) * (1 - seg(t, at('M7', .42), at('M7', .5)));
    const extraido = seg(t, L.M6.end, L.Y5.start + .5) * (1 - seg(t, tInserta[0], tInserta[1]));
    const tapeteK = seg(t, at('M4', .72), at('M4', .92));
    const fases = [at('M6', .05), at('M6', .35), at('M6', .62), L.M6.end + .3];
    const conTraje = t >= L.M4.start - .15 && !(t > L.M7.end + .4);

    // ---------------- YESID ----------------
    const yLlega = [tIn, L.Y1.start - .2];
    const pY = { x: lerp(-250, 820, ease(seg(t, yLlega[0], yLlega[1]))), y: POS_Y, s: 1, mirar: 1, caminando: t > yLlega[0] && t < yLlega[1], paso: t * 9,
      boca: bocaDe('YESID', t, TL), parpadeo: parpadeo(t, .9), epp: { gafas: true } };
    pY.brazoI = pY.caminando ? [10 - Math.sin(t * 9) * 12, 10] : [15, 20];
    pY.brazoD = pY.caminando ? [10 + Math.sin(t * 9) * 12, 10] : [20 + 18 * Math.sin(t * 3) * (hablando('YESID', t, TL) ? 1 : 0), 40];
    pY.sonrisa = .8;
    if (t >= L.Y1.end && t < tAlto + .3) {                // se ubica de frente al cubículo y baja el breaker
      const k = ease(seg(t, L.Y1.end, L.Y1.end + .8));
      pY.x = lerp(820, 1010, k); pY.caminando = k > 0 && k < 1;
      const alc = alcanzar('YESID', pY, 1, [MANIJA[0], MANIJA[1] + lerp(-30, 30, seg(t, tBaja, tBaja + .25))]);
      const kb = seg(t, tBaja - .5, tBaja) * (1 - seg(t, L.Y2.start + 1.2, L.Y2.start + 1.8));
      pY.brazoD = mezclaBrazo([20, 30], alc, kb);
      if (t > L.Y2.start + 1.8) {                          // con la mano lista para sacar el cubículo
        const k2 = seg(t, at('Y2', .7), at('Y2', .9));
        pY.brazoD = mezclaBrazo([25, 40], alcanzar('YESID', pY, 1, [BK.x + BK.w + 6, BK.y + BK.h - 30]), k2);
        pY.brazoI = [15, 20];
      }
      pY.sonrisa = .9;
    }
    if (t >= tAlto) {                                      // se detiene y retrocede
      const k = ease(seg(t, tAlto + .3, tAlto + 1.3));
      pY.x = lerp(1010, 560, k); pY.caminando = k > 0 && k < 1; pY.mirar = 1;
      pY.brazoD = t < L.Y3.start ? [lerp(60, 15, k), 30] : [20, 30]; pY.brazoI = [15, 20];
      pY.cejas = t < L.Y3.end ? 1 : 0; pY.sonrisa = t < L.Y3.start ? -.3 : .2;
      if (t > L.Y3.start && t < L.Y3.end) { pY.brazoD = [150, 40]; pY.cabeza = -4; }   // se rasca la cabeza: "me confié"
    }
    if (t >= L.Y4.start && t < tCtrl) {                    // señala los filos de la lámina
      pY.x = lerp(560, 800, ease(seg(t, L.Y4.start - .4, L.Y4.start + .4)));
      pY.brazoD = alcanzar('YESID', pY, 1, [BK.x - 6, BK.y + 40]); pY.cejas = -.4; pY.sonrisa = 0;
    }
    if (t >= tCtrl && t < tOK) { pY.x = lerp(800, 540, ease(seg(t, tCtrl - .2, tCtrl + .6))); pY.brazoD = [15, 25]; pY.brazoI = [15, 25]; pY.sonrisa = .6; pY.epp.auditiva = true; }
    if (t >= tOK - .6) {                                   // corrección: cablea con guantes anticorte
      pY.epp = { gafas: true, auditiva: true, botasDielec: true, guantes: C.anticorte };
      const k = ease(seg(t, tOK - .6, tOK + .3));
      pY.x = lerp(540, 840, k); pY.caminando = k > 0 && k < 1; pY.mirar = 1;
      if (t < L.Y5.end + .2) {
        const w = Math.sin(t * 6) * 10;
        pY.brazoD = alcanzar('YESID', pY, 1, [BK.x + 70 + w, BK.y + 70 - 50]);
        pY.brazoI = alcanzar('YESID', pY, -1, [BK.x + 20, BK.y + 70 + 10]);
        pY.inclina = 4; pY.sonrisa = .7;
      } else {
        const k3 = ease(seg(t, L.Y5.end + .2, L.Y5.end + 1));
        pY.x = lerp(840, 560, k3); pY.caminando = k3 > 0 && k3 < 1; pY.brazoD = [15, 25]; pY.brazoI = [15, 25]; pY.sonrisa = .8;
      }
      if (t > L.Y6.start) { pY.brazoD = [160, 20]; pY.sonrisa = 1; pY.x = 560; }   // pulgar arriba
    }

    // ---------------- MARTÍN ----------------
    const mLlega = [tAlto - .6, tAlto + .9];
    const pM = { x: lerp(-260, 760, easeOut(seg(t, mLlega[0], mLlega[1]))), y: POS_Y, s: 1, mirar: 1, caminando: t > mLlega[0] && t < mLlega[1], paso: t * 12,
      boca: bocaDe('MARTIN', t, TL), parpadeo: parpadeo(t, .4), epp: { gafas: true } };
    pM.brazoI = [15, 15]; pM.brazoD = [15, 15]; pM.sonrisa = .3;
    if (t >= tAlto && t < L.M1.end) { pM.brazoD = [100, -10]; pM.cejas = 1; pM.sonrisa = -.2; }            // mano en alto: ¡espera!
    if (t >= L.M2.start && t < tCtrl) { pM.brazoD = [50 + 6 * Math.sin(t * 3), 40]; pM.cejas = -.4; pM.sonrisa = 0; }
    if (t >= tCtrl - .3 && t < L.M4.start) { pM.brazoD = [30, 75]; pM.brazoI = [25 + 12 * Math.sin(t * 3), 35]; pM.sonrisa = .4; }   // AST en la mano
    if (conTraje) pM.epp = { gafas: true, trajeArco: true, careta: true, botasDielec: true, guantes: C.dielectrico };
    if (t >= L.M4.start && t < L.M5.start) {
      pM.x = 760; pM.brazoD = [35 + 10 * Math.sin(t * 2.5), 30]; pM.brazoI = [35, 30]; pM.sonrisa = .5;
    }
    const POS_LADO = BK.x + BK.w + 115;                    // a un costado del cubículo
    if (t >= L.M5.start && t < tOK - .6) {
      const k = ease(seg(t, L.M5.start - .2, L.M5.start + 1.0));
      pM.x = lerp(760, POS_LADO, k); pM.caminando = k > 0 && k < 1; pM.mirar = -1;
      const kM = seg(t, at('M5', .18), at('M5', .3)) * (1 - seg(t, at('M5', .82), at('M5', .95)));
      pM.brazoI = mezclaBrazo([15, 15], alcanzar('MARTIN', pM, -1, [MANIJA[0] + 2, MANIJA[1] + (t < at('M5', .55) ? 34 : 50)]), kM);
      if (t >= L.M6.start) {                               // medición con el multímetro
        const k6 = seg(t, L.M6.start - .1, L.M6.start + .4) * (1 - seg(t, L.M6.end, L.M6.end + .3));
        pM.brazoD = mezclaBrazo([15, 15], alcanzar('MARTIN', pM, 1, [POS_LADO + 60, POS_Y - 470]), k6);
        const kB = seg(t, fases[1] - .35, fases[1]) * (1 - seg(t, fases[2] - .1, fases[2] + .25));   // puntas en la bornera solo al verificar
        const junto = alcanzar('MARTIN', pM, -1, [POS_LADO - 40, POS_Y - 430]);
        pM.brazoI = mezclaBrazo([15, 15], mezclaBrazo(junto, alcanzar('MARTIN', pM, -1, [BORNES[0] + 8, BORNES[1]]), kB), k6);
      }
    }
    if (t >= tOK - .6 && t < L.M7.start) {                 // extrae el cubículo y se aparta
      pM.x = POS_LADO + 60; pM.mirar = -1; pM.brazoI = [15, 15]; pM.sonrisa = .6;
    }
    if (t >= L.M7.start) {
      pM.mirar = -1; pM.x = POS_LADO;
      const kM = seg(t, tON - .5, tON - .1) * (1 - seg(t, tON + .5, tON + 1));
      pM.brazoI = mezclaBrazo([20, 30], alcanzar('MARTIN', pM, -1, [MANIJA[0] + 2, MANIJA[1] + lerp(30, -30, seg(t, tON, tON + .25))]), kM);
      pM.sonrisa = .7;
      if (t > L.Y6.start) { pM.mirar = -1; pM.brazoI = [30, 40]; pM.sonrisa = 1; }
    }

    // ---------------- CÁMARA ----------------
    let cam = [960, 560, 1];
    const tramos = [
      [tIn - .5, 960, 560, 1.0],
      [L.Y1.start, 880, 560, 1.06],
      [tBaja - .6, 1040, 520, 1.55],
      [tAlto, 900, 560, 1.0],
      [tAlto + .12, 900, 540, 1.1],
      [L.Y3.end, 900, 560, 1.0],
      [tPel + .1, 1040, 500, 1.5],
      [at('M2', .55), 980, 540, 1.25],
      [L.Y4.start + .1, 980, 470, 1.6],
      [tCtrl - .2, 900, 560, 1.12],
      [L.M4.start, 860, 640, 1.28],
      [L.M5.start + .2, 990, 520, 1.38],
      [L.M6.start, 1000, 480, 1.55],
      [tOK - .6, 980, 540, 1.3],
      [L.M7.start, 1040, 530, 1.32],
      [L.Y6.start, 960, 560, 1.06],
      [tFin, 960, 560, 1.06]
    ];
    for (let i = 0; i < tramos.length; i++) {
      const [ta, x, y, z] = tramos[i];
      if (t >= ta) {
        const prev = i > 0 ? tramos[i - 1] : tramos[0];
        const k = ease(seg(t, ta, ta + .7));
        cam = [lerp(prev[1], x, k), lerp(prev[2], y, k), lerp(prev[3], z, k)];
      }
    }
    const shake = win(t, tAlto, tAlto + .35, .02, .3) * 10;
    cam[0] += Math.sin(t * 70) * shake; cam[1] += Math.cos(t * 63) * shake;

    // ---------------- DIBUJO ----------------
    let s = `<rect width="1920" height="1080" fill="#cfd5d2"/>`;
    s += `<g transform="${camaraT(cam[0], cam[1], cam[2])}">` + sala(t);
    s += celdas(t, { manija, bloqueo, extraido, alerta: win(t, L.Y2.start + .3, tAlto, .3, .3) });
    s += tapete(tapeteK);
    if (t > tOK - .8 && t < L.M7.start + .4) s += carrete(BK.x - 180, POS_Y - 20);
    const Y = trabajador('YESID', pY);
    const M = t > mLlega[0] ? trabajador('MARTIN', pM) : null;
    // destello al ponerse el traje
    const flash = win(t, L.M4.start - .3, L.M4.start + .1, .15, .3);
    if (M) s += M.svg;
    s += Y.svg;
    if (flash > 0 && M) s += `<circle cx="${pM.x}" cy="${POS_Y - 280}" r="${240 + 80 * flash}" fill="#fff" opacity="${flash * .8}"/>`;
    // tabla AST en manos de Martín
    if (M && t > tCtrl - .2 && t < L.M4.start - .2) s += tablaAST(M.manoD[0], M.manoD[1]);
    // multímetro y puntas de prueba
    if (M && t > L.M6.start - .1 && t < L.M6.end + .3) {
      const k = seg(t, L.M6.start - .1, L.M6.start + .3) * (1 - seg(t, L.M6.end, L.M6.end + .3));
      const fase = t < fases[1] ? 0 : t < fases[2] ? 1 : 2;
      const [mx, my] = M.manoD; const [px, py] = M.manoI;
      s += `<path d="M${mx - 10},${my + 40} Q${(mx + px) / 2},${my + 140} ${px},${py}" stroke="${C.rojo}" stroke-width="5" fill="none" opacity="${k}"/><path d="M${mx + 10},${my + 40} Q${(mx + px) / 2 + 30},${my + 160} ${px + 8},${py + 6}" stroke="#111" stroke-width="5" fill="none" opacity="${k}"/>`;
      s += multimetro(mx, my - 20, fase, k);
      if (fase === 1) s += `<g opacity="${k}"><path d="M${BORNES[0] - 20},${BORNES[1] + 8} L${BORNES[0] - 40},${BK.y + BK.h + 26}" stroke="#9be3b0" stroke-width="4"/><rect x="${BORNES[0] - 125}" y="${BK.y + BK.h + 24}" width="170" height="38" rx="19" fill="rgba(13,22,34,.88)"/>` + texto(BORNES[0] - 40, BK.y + BK.h + 50, 'aguas arriba', { size: 20, fill: '#9be3b0', weight: 800, font: 'Nunito' }) + `</g>`;
    }
    s += arco(t, L.M2.start + .25, at('M2', .5));
    // anillos de resaltado
    s += anillo(t, L.Y2.start + .2, tAlto, MANIJA[0], MANIJA[1], 70);
    s += anillo(t, L.Y4.start + .3, L.Y4.end + .2, BK.x, BK.y + 50, 60);
    s += `</g>`;
    s += `<rect width="1920" height="1080" fill="url(#gVig)"/>`;
    s += `<rect width="1920" height="1080" fill="url(#gRojo)" opacity="${win(t, tAlto, L.M1.end + .2, .05, .6)}"/>`;

    // ---------------- INTERFAZ ----------------
    s += bug(t, TL);
    s += chip(t, tIn, tAlto, 'LA ACTIVIDAD', C.verdeJM);
    s += chip(t, tAlto, tPel, '¡ALTO!', C.rojo);
    s += chip(t, tPel, tCtrl, 'PELIGROS Y POSIBLES DAÑOS', C.rojo);
    s += chip(t, tCtrl, tOK, 'CONTROLES ANTES DE TOCAR', C.verdeJM);
    s += chip(t, tOK, tFin, 'ASÍ SÍ', C.verdeJM);
    s += rotulo(t, tIn + .3, L.Y1.start + 2.6, 'Conexionado en cubículos · SWG480', 'Heater de motores · bombas de efluentes 3024');
    s += rotulo(t, L.Y1.start + 2.8, L.Y1.end + .5, 'YESID', 'Auxiliar de montajes', C.cascoAzul);
    s += rotulo(t, L.M1.start + .3, L.Y3.end, 'MARTÍN', 'Gerente · Electricista líder autorizado', C.amarilloSeg, 1060, 130);
    s += stop(t, tAlto, L.M1.end + .2);
    s += callout(t, L.M2.start + .3, at('M2', .55), { x: 80, y: 150, titulo: 'Arco eléctrico', icono: (x, y) => ICON.rayo(x, y, .8), peligro: 'Maniobra de frente y sin EPP', dano: 'Quemaduras graves' });
    s += callout(t, at('M2', .55), L.M2.end + .3, { x: 1120, y: 150, titulo: 'Contacto eléctrico', icono: (x, y) => ICON.rayo(x, y, .8), peligro: 'Conductores energizados', dano: 'Electrocución' });
    s += callout(t, L.Y4.start + .2, L.Y4.end + .3, { x: 1120, y: 150, titulo: 'Filos de lámina', icono: (x, y) => ICON.rombo(x, y, .75), peligro: 'Manos sobre láminas y puertas', dano: 'Cortadas en las manos' });
    // lista de controles (orden del AST-0421 y del procedimiento de aislamiento eléctrico)
    s += lista(t, [
      { t: at('M3', .08), txt: 'AST y permiso de trabajo' },
      { t: at('M3', .55), txt: 'Coordinar con el supervisor' },
      { t: at('M4', .15), txt: 'Traje contra arco 40 cal/cm²\ny careta' },
      { t: at('M4', .55), txt: 'Guantes dieléctricos clase 0,\nbotas y tapete dieléctricos' },
      { t: at('M5', .12), txt: 'Maniobra a un costado' },
      { t: at('M5', .6), txt: 'Candado y tarjeta «NO OPERAR»' },
      { t: at('M6', .1), txt: 'Probar · verificar · probar' }
    ], 60, 150, 'Antes de tocar', tCtrl + .1, tOK - .2);
    // EPP de Martín
    if (M && t > L.M4.start - .2 && t < L.M5.start + .2) {
      const cam2 = (x, y) => [960 + (x - cam[0]) * cam[2], 540 + (y - cam[1]) * cam[2]];
      const sc = M.s, hx = M.cabeza[0], hy = M.cabeza[1];
      const eo = 1 - seg(t, L.M5.start - .2, L.M5.start + .2);
      const items = [
        ['Careta', cam2(hx + 40 * sc, hy - 20 * sc), 1, 220, -110, at('M4', .12)],
        ['Traje contra arco', cam2(pM.x + 50 * sc, POS_Y - 300 * sc), 1, 260, -60, at('M4', .28)],
        ['Guantes dieléctricos', cam2(...M.manoD), 1, 230, 10, at('M4', .45)],
        ['Botas dieléctricas', cam2(pM.x + 30 * sc, POS_Y - 30 * sc), 1, 230, -60, at('M4', .62)],
        ['Tapete dieléctrico', cam2(pM.x + 320, POS_Y - 10), 1, 40, -230, at('M4', .8)]
      ];
      let e = `<g opacity="${eo}">`;
      items.forEach(([txt, [x, y], lado, dx, dy, a]) => e += etiquetaEPP(t, a, txt, x, y, x + dx, y + dy, lado));
      s += e + `</g>`;
    }
    s += pasos3(t, L.M6.start - .2, fases);
    // cierre
    if (t > tFin - .2) s += cierre(t, TL, tFin);
    if (t < tIn + .5) {
      const k = seg(t, tIn - .5, tIn + .5);
      s = `<g>${s}</g><g opacity="${1 - k}">${intro(t, TL)}</g>`;
    }
    s += `<rect width="1920" height="1080" fill="#000" opacity="${seg(t, TL.duracion - 1.2, TL.duracion)}"/>`;
    s += subtitulos(t, TL.subtitulos);
    return s;
  };
})();
