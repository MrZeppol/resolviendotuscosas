// Render de un episodio: node motor/render.mjs 04_escenas/EP01 [--preview t1,t2,...] [--fps 25]
// Captura cada cuadro del reproductor SVG con Chromium (Playwright) y lo envía a ffmpeg.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright'); }
const { chromium } = pw;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const epDir = path.resolve(ROOT, process.argv[2] || '04_escenas/EP01');
const args = process.argv.slice(3);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TL = JSON.parse(fs.readFileSync(path.join(epDir, 'timeline.json'), 'utf8'));
const ID = TL.id;
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, '06_recursos_graficos/logo_jm.png')).toString('base64');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('file://' + path.join(ROOT, 'motor/player.html'));
await page.addScriptTag({ content: `window.TL=${JSON.stringify(TL)};window.LOGO=${JSON.stringify(logo)};` });
await page.addScriptTag({ path: path.join(epDir, 'escenas.js') });
await page.evaluate(() => document.fonts.ready);
const draw = t => page.evaluate(t => { const v = document.getElementById('v'); v.innerHTML = window.ESCENA(t, window.TL); if (window.JM && window.JM.ajustarTextos) window.JM.ajustarTextos(v); }, t);

const prev = opt('--preview');
if (prev) {
  const outDir = path.join(ROOT, '03_storyboards', ID, 'cuadros'); fs.mkdirSync(outDir, { recursive: true });
  for (const t of prev.split(',').map(Number)) {
    await draw(t);
    const f = path.join(outDir, `${ID}_t${t.toFixed(2).padStart(6, '0')}.jpg`);
    await page.screenshot({ path: f, type: 'jpeg', quality: 88 });
    console.log(f);
  }
  await browser.close(); process.exit(0);
}

const fps = Number(opt('--fps', TL.fps)); const N = Math.ceil(TL.duracion * fps);
const outDir = path.join(ROOT, '07_videos_finales'); fs.mkdirSync(outDir, { recursive: true });
const silent = path.join(outDir, `${ID}_video_sin_audio.mp4`);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  await draw(i / fps);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 250 === 0) console.log(`cuadro ${i}/${N}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await browser.close();
console.log('Video sin audio:', silent);
