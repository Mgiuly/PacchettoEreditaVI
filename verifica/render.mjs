// Verifica visiva: apre la pagina in Chrome headless (DevTools Protocol), compila i moduli, salva schermate e PDF di stampa.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = resolve('verifica/anteprime'); mkdirSync(out, { recursive: true });
const port = 9333;
const ch = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--user-data-dir=/tmp/gb-p4-chrome', '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tgt; for (let i = 0; i < 50 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { await sleep(200); } }
const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
const eccezioni = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') eccezioni.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result.result.value; };
const shot = async (name, w, h = 900) => {
  await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
  await sleep(300);
  const H = await ev('Math.ceil(document.documentElement.scrollHeight)');
  await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: Math.min(H, 9000), deviceScaleFactor: 1, mobile: w < 500 });
  await sleep(300);
  const r = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(`${out}/${name}.png`, Buffer.from(r.result.data, 'base64'));
};
await cdp('Page.enable'); await cdp('Runtime.enable');
const url = 'file://' + resolve('pacchetto-eredita.html');
await cdp('Page.navigate', { url }); await sleep(1500);
const errs = await ev('window.__e = []; window.addEventListener("error", e => __e.push(e.message)); 0');
const set = (id, v) => `(()=>{const x=document.getElementById('${id}');x.value='${v}';x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))})();`;
const click = sel => `document.querySelector('${sel}').click();`;
const testo = sel => `document.querySelector('${sel}').innerText`;

// Modulo 1
await ev(set('u-val', 300000) + set('u-eta', 65) + click('#f-usu .btn-calc')); await sleep(600);
const r1 = await ev(testo('#r-usu'));
for (const w of [1280, 390]) await shot(`1-usufrutto-${w}`, w);
// Modulo 2 riserva con abitazione
await ev(click('#t-quo') + set('q-rel', 400000) + click('#q-abit') + set('q-casa', 200000) + set('q-etac', 75) + click('#f-quo .btn-calc')); await sleep(600);
const r2 = await ev(testo('#r-quo'));
for (const w of [1280, 390]) await shot(`2-riserva-${w}`, w);
// Modulo 2 senza testamento
await ev(click('input[name=q-modo][value=st]') + set('q-fig', 0) + set('q-gen', 2) + set('q-ger', 1) + click('#f-quo .btn-calc')); await sleep(600);
const r2b = await ev(testo('#r-quo'));
await shot('2-senza-testamento-1280', 1280);
// Modulo 3
await ev(click('#t-imp') + set('b-val1', 1200000) + set('m-ren1', 900) + click('#i-addben') + set('b-cat2', 'fratelli') + set('b-val2', 150000) + click('#f-imp .btn-calc')); await sleep(1800); // oltre l'animazione del totale
const r3 = await ev(testo('#r-imp'));
for (const w of [1280, 390]) await shot(`3-imposte-${w}`, w);
// Stampa del modulo 3
await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
const pdf = await cdp('Page.printToPDF', { printBackground: true, paperWidth: 8.27, paperHeight: 11.69 });
writeFileSync(`${out}/3-imposte-stampa.pdf`, Buffer.from(pdf.result.data, 'base64'));
// iframe: classe embedded e postMessage
writeFileSync(resolve('verifica/ospite.html'), `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#2C3E50"><iframe id="f" src="../pacchetto-eredita.html" style="width:100%;border:0;height:300px"></iframe><script>window.__h=[];addEventListener('message',e=>{if(e.data&&e.data.source==='gb-calcolatore'){__h.push(e.data.height);document.getElementById('f').style.height=e.data.height+'px'}})</script>`);
await cdp('Page.navigate', { url: 'file://' + resolve('verifica/ospite.html') }); await sleep(2000);
const ifr = await ev(`({ altezze: window.__h, embedded: (()=>{try{return document.getElementById('f').contentDocument.documentElement.className}catch(e){return 'non leggibile: '+e.message}})() })`);
await shot('4-iframe-1280', 1280);
const jsErr = await ev('window.__e');
console.log(JSON.stringify({ r1, r2, r2b, r3, ifr, eccezioni }, null, 1));
ws.close(); ch.kill();
