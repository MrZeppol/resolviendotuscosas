// Genera las hojas de referencia oficiales de los personajes (01_personajes/*.png)
// Uso: node motor/model_sheet.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright'); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, '06_recursos_graficos/logo_jm.png')).toString('base64');

const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto('file://' + path.join(ROOT, 'motor/player.html'));
await page.evaluate(() => document.fonts.ready);

const sheet = (id) => page.evaluate(([id, logo]) => {
  const { trabajador, texto, C, PERSONAJES, ICON } = JM;
  const P = PERSONAJES[id];
  let s = `<rect width="1920" height="1080" fill="#f4f6f3"/>`;
  for (let x = 0; x < 1920; x += 40) s += `<path d="M${x},0 V1080" stroke="#e6ebe4"/>`;
  for (let y = 0; y < 1080; y += 40) s += `<path d="M0,${y} H1920" stroke="#e6ebe4"/>`;
  s += `<rect width="1920" height="120" fill="${C.verdeJM}"/>` + texto(60, 78, `${P.nombre} · ${P.cargo}`, { size: 50, fill: '#fff', anchor: 'start', weight: 900 });
  s += `<rect x="1580" y="22" width="300" height="80" rx="12" fill="#fff"/><image href="${logo}" x="1595" y="28" width="270" height="70"/>`;
  s += texto(60, 170, 'HOJA DE PERSONAJE OFICIAL – Campaña "La seguridad comienza antes de trabajar con una buena planeación"', { size: 26, anchor: 'start', fill: '#33413a', font: 'Nunito', weight: 800 });
  // 1. Neutral
  s += trabajador(id, { x: 260, y: 900, s: 1, sonrisa: .5 }).svg + texto(260, 960, 'Neutral', { size: 28 });
  // 2. Hablando / explicando
  s += trabajador(id, { x: 600, y: 900, s: 1, boca: .7, brazoD: [60, 60], sonrisa: .5 }).svg + texto(600, 960, 'Hablando', { size: 28 });
  // 3. Preocupado
  s += trabajador(id, { x: 940, y: 900, s: 1, cejas: -1, sonrisa: -.6, brazoD: [150, 40], mirar: -1 }).svg + texto(940, 960, 'Preocupado', { size: 28 });
  // 4. Con EPP completo para lavado
  s += trabajador(id, { x: 1300, y: 900, s: 1, sonrisa: .9, epp: { gafas: true, auditiva: true, guantes: true, delantal: true, botasCaucho: true }, brazoD: [160, 20] }).svg + texto(1300, 960, 'EPP lavado (AST-390)', { size: 28 });
  // paleta
  const pal = [['Piel', P.piel], ['Sombra piel', P.pielSomb], ['Cabello', P.pelo], ['Casco', P.casco], ['Camisa JM', C.verdeJM], ['Reflectivo', C.reflectivo], ['Pantalón', C.azulPant], ['Naranja JM', C.naranjaJM]];
  pal.forEach(([n, c], i) => { const y = 220 + i * 78; s += `<rect x="1560" y="${y}" width="60" height="60" rx="10" fill="${c}" stroke="#999"/>` + texto(1640, y + 28, n, { size: 24, anchor: 'start', weight: 800 }) + texto(1640, y + 54, c, { size: 20, anchor: 'start', fill: '#666', font: 'Nunito', weight: 700 }); });
  s += texto(60, 1020, `Rasgos fijos: ${id === 'WILIN' ? 'bigote, cabello corto negro, complexión robusta, casco BLANCO' : 'cabello rizado, sin bigote, complexión delgada y alta, casco AZUL'}  ·  Voz: ${P.voz}\nUniforme: camisa verde JM manga larga con bandas reflectivas, pantalón azul con reflectivo, logo JM en pecho y casco`, { size: 22, anchor: 'start', fill: '#33413a', font: 'Nunito', weight: 800 });
  document.getElementById('v').innerHTML = s;
}, [id, logo]);

const out = path.join(ROOT, '01_personajes');
for (const id of ['WILIN', 'YESID']) {
  await sheet(id);
  await page.screenshot({ path: path.join(out, `${id}_hoja_personaje.png`) });
  console.log(id);
}
// Retrato conjunto
await page.evaluate((logo) => {
  const { trabajador, texto, C } = JM;
  let s = `<rect width="1920" height="1080" fill="#0f5f2c"/>`;
  s += trabajador('WILIN', { x: 700, y: 1000, s: 1.45, sonrisa: .9, brazoD: [40, 50] }).svg;
  s += trabajador('YESID', { x: 1220, y: 1000, s: 1.45, sonrisa: .9, mirar: -1, brazoI: [40, 50] }).svg;
  s += `<rect x="40" y="40" width="380" height="100" rx="14" fill="#fff"/><image href="${logo}" x="55" y="48" width="350" height="84"/>`;
  s += texto(1880, 90, 'Wilin y Yesid', { size: 60, fill: '#fff', anchor: 'end', weight: 900 }) + texto(1880, 140, 'Personajes oficiales', { size: 34, fill: C.naranjaClaro, anchor: 'end', weight: 800 });
  document.getElementById('v').innerHTML = s;
}, logo);
await page.screenshot({ path: path.join(out, 'WILIN_YESID_personajes_oficiales.png') });
// Elenco completo (incluye personajes provisionales)
await page.evaluate((logo) => {
  const { trabajador, texto, C, PERSONAJES } = JM;
  let s = `<rect width="1920" height="1080" fill="#f4f6f3"/><rect width="1920" height="110" fill="${C.verdeJM}"/>` + texto(60, 74, 'Elenco de la campaña', { size: 50, fill: '#fff', anchor: 'start', weight: 900 });
  s += `<rect x="1580" y="18" width="300" height="76" rx="12" fill="#fff"/><image href="${logo}" x="1595" y="24" width="270" height="66"/>`;
  const ids = ['WILIN', 'YESID', 'JULIO', 'MARTIN', 'KRISS', 'ELKIN'];
  ids.forEach((id, i) => {
    const x = 170 + i * 316, P = PERSONAJES[id];
    s += trabajador(id, { x, y: 860, s: .95, sonrisa: .7, epp: id === 'KRISS' ? {} : { gafas: true } }).svg;
    s += texto(x, 920, P.nombre, { size: 32, weight: 900 }) + (P.cargo.length > 26 && /[·\/]/.test(P.cargo) ? P.cargo.split(/ [·\/] /).map((c, i) => texto(x, 950 + i * 24, c, { size: 19, font: 'Nunito', weight: 800, fill: '#33413a' })).join('') : texto(x, 955, P.cargo, { size: 20, font: 'Nunito', weight: 800, fill: '#33413a' }));
    if (P.provisional) s += `<rect x="${x - 85}" y="988" width="170" height="34" rx="17" fill="${C.naranjaJM}"/>` + texto(x, 1012, 'PROVISIONAL', { size: 18, fill: '#fff', weight: 900 });
    else s += `<rect x="${x - 85}" y="988" width="170" height="34" rx="17" fill="${C.verdeJM}"/>` + texto(x, 1012, 'OFICIAL', { size: 18, fill: '#fff', weight: 900 });
  });
  s += texto(960, 1062, 'Los personajes marcados como PROVISIONAL se ajustarán con fotos o descripciones reales del equipo JM.', { size: 22, font: 'Nunito', weight: 800, fill: '#555' });
  document.getElementById('v').innerHTML = s;
}, logo);
await page.screenshot({ path: path.join(out, 'ELENCO_completo.png') });
await browser.close();
