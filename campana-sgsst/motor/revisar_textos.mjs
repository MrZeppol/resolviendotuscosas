// Control de calidad: detecta textos que se salen de su recuadro o de la pantalla.
// Uso: node motor/revisar_textos.mjs EP02 [paso_en_segundos]   (sin salida de "sale de caja" = OK)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = (()=>{try{return require('playwright')}catch{return require('/opt/node-tools/node_modules/playwright')}})();
const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'); const epDir=path.join(ROOT,'04_escenas',process.argv[2]||'EP02');
const TL=JSON.parse(fs.readFileSync(path.join(epDir,'timeline.json'),'utf8'));
const logo='data:image/png;base64,'+fs.readFileSync(path.join(ROOT,'06_recursos_graficos/logo_jm.png')).toString('base64');
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+ROOT+'/motor/player.html');
await p.addScriptTag({content:`window.TL=${JSON.stringify(TL)};window.LOGO=${JSON.stringify(logo)};`});
await p.addScriptTag({path:path.join(epDir,'escenas.js')}); await p.evaluate(()=>document.fonts.ready);
const found={};
const step=+(process.argv[3]||0.2);
for(let t=0;t<TL.duracion;t+=step){
  const r=await p.evaluate(t=>{const v=document.getElementById('v');v.innerHTML=window.ESCENA(t,window.TL);window.JM.ajustarTextos(v);
    const out=[]; const svg=document.querySelector('#v svg')||document.getElementById('v');
    const vb=svg.getBoundingClientRect(); const sx=1920/vb.width;
    for(const tx of document.querySelectorAll('#v text')){
      let op=1,e=tx; while(e&&e.id!=='v'){const o=e.getAttribute&&e.getAttribute('opacity'); if(o!==null&&o!==undefined&&o!=='')op*=+o; e=e.parentNode;}
      if(op<0.3||!tx.textContent.trim())continue;
      const tb=tx.getBoundingClientRect(); if(tb.width===0)continue;
      const T={l:(tb.left-vb.left)*sx,r:(tb.right-vb.left)*sx,t:(tb.top-vb.top)*sx,b:(tb.bottom-vb.top)*sx};
      const iss=[];
      if(T.l<4||T.r>1916)iss.push('fuera de pantalla');
      // rect hermano anterior que contenga el centro del texto
      let s=tx.previousElementSibling; 
      const cx=(T.l+T.r)/2, cy=(T.t+T.b)/2;
      while(s){ if(s.tagName==='rect'){const rb=s.getBoundingClientRect(); const R={l:(rb.left-vb.left)*sx,r:(rb.right-vb.left)*sx,t:(rb.top-vb.top)*sx,b:(rb.bottom-vb.top)*sx};
          if(cx>R.l&&cx<R.r&&cy>R.t-10&&cy<R.b+10 && (R.r-R.l)>40){ const m=4; if(T.l<R.l+m||T.r>R.r-m)iss.push(`sale de caja ${Math.round(Math.max(R.l-T.l,T.r-R.r)+m)}px`); break;} }
        s=s.previousElementSibling;}
      if(iss.length)out.push(tx.textContent.trim().slice(0,70)+' | '+iss.join(','));
    } return out;},t);
  for(const k of r){ if(!found[k])found[k]=[]; found[k].push(t.toFixed(1)); }
}
for(const [k,v] of Object.entries(found)) console.log(k,'  @',v[0],'…',v[v.length-1],`(${v.length})`);
await b.close();
