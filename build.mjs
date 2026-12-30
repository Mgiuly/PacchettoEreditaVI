// Genera pacchetto-eredita.html (file unico autonomo) da src/.
import { readFileSync, writeFileSync } from 'node:fs';
const strip = s => s.replace(/^if \(typeof module.*$/m, '');
const html = readFileSync('src/pagina.html', 'utf8')
  .replace('/*STILE-BASE*/', () => readFileSync('src/stile-base.css', 'utf8'))
  .replace('/*STILE*/', () => readFileSync('src/stile.css', 'utf8'))
  .replace('/*DATI*/', () => strip(readFileSync('src/dati.js', 'utf8')))
  .replace('/*MOTORE*/', () => strip(readFileSync('src/motore.js', 'utf8')))
  .replace('/*UI*/', () => readFileSync('src/ui.js', 'utf8'))
  .replace('/*MOTION*/', () => readFileSync('motion-kit.js', 'utf8'));
writeFileSync('pacchetto-eredita.html', html);
const ext = [...html.matchAll(/(?:src|href)=["'](https?:[^"']+)/g)].map(m => m[1])
  .filter(u => !u.startsWith('https://cal.com/marco-giuliato-rhqsn0/') && !u.startsWith('https://wa.me/390444525447'));
console.log('scritto pacchetto-eredita.html', html.length, 'byte; riferimenti esterni:', ext.join(', '));
if (ext.some(u => !u.startsWith('https://fonts.g'))) { console.error('Riferimento esterno non ammesso'); process.exit(1); }
if (/valutazione gratuita/i.test(html)) { console.error('Occorrenza vietata: valutazione gratuita'); process.exit(1); }
if (/fetch\(|XMLHttpRequest|sendBeacon|<form[^>]+action=/i.test(html)) { console.error('Trasmissione di dati non ammessa'); process.exit(1); }
