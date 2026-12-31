// Casi di accettazione. Valori attesi calcolati a mano dalle tabelle trascritte in FONTI.md (verifica 27/12/2026; usufrutto 2027: 31/12/2026).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const M = require('../src/motore.js');
// Il motore ha un solo regime corrente (2027). I casi 2026 restano come storia: girano con i dati del regime precedente, sotto.
const DATI = require('../src/dati.js');
const R2027 = DATI.usufrutto;
const R2026 = { tassoLegale: 0.016, saggioMinimo: 0.025, coefficienti: [
  [0, 20, 38], [21, 30, 36], [31, 40, 34], [41, 45, 32], [46, 50, 30], [51, 53, 28], [54, 56, 26], [57, 60, 24], [61, 63, 22],
  [64, 66, 20], [67, 69, 18], [70, 72, 16], [73, 75, 14], [76, 78, 12], [79, 82, 10], [83, 86, 8], [87, 92, 6], [93, 99, 4]] };
let ok = 0, ko = 0;
const is = (nome, got, exp) => { if (JSON.stringify(got) === JSON.stringify(exp)) ok++; else { ko++; console.log('KO', nome, 'atteso', exp, 'ottenuto', got); } };

// ---------- 1. Usufrutto, REGIME PRECEDENTE (prospetto al 2,5%, valido fino al 31/12/2026) ----------
DATI.usufrutto = R2026;
is('saggio fiscale 2026 = minimo 2,5% (tasso legale 1,6%)', M.saggio(), 0.025);
// Caso della specifica: 65 anni, 300.000 € → fascia 64–66, coeff. 20; annualità 300.000 × 2,5% = 7.500; usufrutto 7.500 × 20 = 150.000
let u = M.usufruttoVitalizio(300000, 65);
is('65 anni coeff', u.coefficiente, 20); is('65 anni usufrutto', u.usufrutto, 150000); is('65 anni nuda', u.nuda, 150000);
// Esempio delle istruzioni al modello di successione (Agenzia delle Entrate): 100.000 × 2,5% × 20 = 50.000
is('esempio AdE', M.usufruttoVitalizio(100000, 65).usufrutto, 50000);
// 85 anni su 200.000: coeff. 8 → 5.000 × 8 = 40.000; nuda 160.000
u = M.usufruttoVitalizio(200000, 85); is('85 anni usufrutto', u.usufrutto, 40000); is('85 anni nuda', u.nuda, 160000);
// confini di fascia
[[20, 38], [21, 36], [40, 34], [41, 32], [63, 22], [64, 20], [66, 20], [67, 18], [92, 6], [93, 4], [99, 4]]
  .forEach(([e, c]) => is('confine ' + e, M.coefficiente(e).coefficiente, c));
is('100 anni fuori prospetto', !!M.usufruttoVitalizio(300000, 100).errore, true);
// A termine 10 anni su 300.000: 7.500 × (1 − 1,025^−10) / 0,025 = 7.500 × 8,752064 = 65.640,48 → 65.640
u = M.usufruttoTermine(300000, 10); is('termine 10 anni', u.usufrutto, 65640); is('termine 10 anni nuda', u.nuda, 234360);
// Stesso termine con usufruttuario di 90 anni: limite vitalizio 7.500 × 6 = 45.000
is('termine limitato dal vitalizio', M.usufruttoTermine(300000, 10, 90).usufrutto, 45000);
DATI.usufrutto = R2027;

// ---------- 1-bis. Usufrutto, REGIME 2027 (saggio 3,40%, decreto MEF 24/12/2026, dal 1/1/2027) ----------
is('2027 saggio fiscale = tasso legale 3,40%', M.saggio(), 0.034);
// 65 anni, 300.000 € → annualità 300.000 × 3,40% = 10.200; usufrutto 10.200 × 14,70 = 149.940; nuda 150.060
u = M.usufruttoVitalizio(300000, 65);
is('2027 65 anni coeff', u.coefficiente, 14.7); is('2027 65 anni usufrutto', u.usufrutto, 149940); is('2027 65 anni nuda', u.nuda, 150060);
// 85 anni su 200.000: 6.800 × 5,88 = 39.984; nuda 160.016
u = M.usufruttoVitalizio(200000, 85); is('2027 85 anni usufrutto', u.usufrutto, 39984); is('2027 85 anni nuda', u.nuda, 160016);
// estremi di tutte le 18 fasce del prospetto
[[0, 20, 27.94], [21, 30, 26.47], [31, 40, 25], [41, 45, 23.52], [46, 50, 22.05], [51, 53, 20.58], [54, 56, 19.11], [57, 60, 17.64], [61, 63, 16.17],
  [64, 66, 14.7], [67, 69, 13.23], [70, 72, 11.76], [73, 75, 10.29], [76, 78, 8.82], [79, 82, 7.35], [83, 86, 5.88], [87, 92, 4.41], [93, 99, 2.94]]
  .forEach(([da, a, c]) => is(`2027 fascia ${da}–${a}`, [M.coefficiente(da).coefficiente, M.coefficiente(a).coefficiente], [c, c]));
is('2027 100 anni fuori prospetto', !!M.usufruttoVitalizio(300000, 100).errore, true);
// A termine 10 anni su 300.000: 10.200 × (1 − 1,034^−10) / 0,034 = 10.200 × 8,358682 = 85.258,56 → 85.259; nuda 214.741
u = M.usufruttoTermine(300000, 10); is('2027 termine 10 anni', u.usufrutto, 85259); is('2027 termine 10 anni nuda', u.nuda, 214741);
// Stesso termine con usufruttuario di 90 anni: limite vitalizio 10.200 × 4,41 = 44.982
is('2027 termine limitato dal vitalizio', M.usufruttoTermine(300000, 10, 90).usufrutto, 44982);

// ---------- 2a. Riserva e disponibile ----------
let r = M.riserva({ coniuge: true, figli: 2 }, { relictum: 400000 });
is('coniuge+2 figli quote', [r.quote.coniuge, r.quote.figli, r.quote.disponibile], ['1/4', '1/2', '1/4']);
is('coniuge+2 figli importi', [r.importi.coniuge, r.importi.figli, r.importi.disponibile], [100000, 200000, 100000]);
is('coniuge+2 figli per figlio', [r.quotaPerFiglio, r.importoPerFiglio], ['1/4', 100000]);
r = M.riserva({ coniuge: true }, { relictum: 400000 });
is('solo coniuge', [r.quote.coniuge, r.quote.disponibile], ['1/2', '1/2']);
r = M.riserva({ coniuge: true, figli: 1 }, {}); is('coniuge+1 figlio', [r.quote.coniuge, r.quote.figli, r.quote.disponibile], ['1/3', '1/3', '1/3']);
r = M.riserva({ figli: 1 }, {}); is('1 figlio', [r.quote.figli, r.quote.disponibile], ['1/2', '1/2']);
r = M.riserva({ figli: 3 }, {}); is('3 figli', [r.quote.figli, r.quotaPerFiglio, r.quote.disponibile], ['2/3', '2/9', '1/3']);
r = M.riserva({ ascendenti: true }, {}); is('solo ascendenti', [r.quote.ascendenti, r.quote.disponibile], ['1/3', '2/3']);
r = M.riserva({ coniuge: true, ascendenti: true }, {}); is('coniuge+ascendenti', [r.quote.coniuge, r.quote.ascendenti, r.quote.disponibile], ['1/2', '1/4', '1/4']);
r = M.riserva({ figli: 1, ascendenti: true }, {}); is('ascendenti esclusi dai figli', r.quote.ascendenti, '0');
// Riunione fittizia (art. 556): 500.000 − 50.000 + 150.000 = 600.000
r = M.riserva({ coniuge: true, figli: 2 }, { relictum: 500000, debiti: 50000, donazioni: 150000 });
is('riunione fittizia asse', r.asse, 600000); is('riunione fittizia disponibile', r.importi.disponibile, 150000);
// Abitazione, REGIME PRECEDENTE (2026): casa 200.000, coniuge 75 anni → 5.000 × 14 = 70.000 sulla disponibile (100.000) → residua 30.000
DATI.usufrutto = R2026;
r = M.riserva({ coniuge: true, figli: 2 }, { relictum: 400000 }, { valoreCasa: 200000, etaConiuge: 75 });
is('abitazione valore', r.abitazione.valore, 70000); is('abitazione residua', r.abitazione.disponibileResidua, 30000);
// Casa 400.000, coniuge 50 anni → 10.000 × 30 = 300.000: 100.000 disponibile + 100.000 riserva coniuge + 100.000 riserva figli
r = M.riserva({ coniuge: true, figli: 2 }, { relictum: 400000 }, { valoreCasa: 400000, etaConiuge: 50 });
is('abitazione oltre disponibile', r.abitazione.gravaSu, { disponibile: 100000, coniuge: 100000, figli: 100000 });
DATI.usufrutto = R2027;
// Abitazione 2027: casa 200.000, coniuge 75 anni → 6.800 × 10,29 = 69.972 sulla disponibile (100.000) → residua 30.028
r = M.riserva({ coniuge: true, figli: 2 }, { relictum: 400000 }, { valoreCasa: 200000, etaConiuge: 75 });
is('2027 abitazione valore', r.abitazione.valore, 69972); is('2027 abitazione residua', r.abitazione.disponibileResidua, 30028);
// Casa 400.000, coniuge 50 anni → 13.600 × 22,05 = 299.880: 100.000 disponibile + 100.000 riserva coniuge + 99.880 riserva figli
r = M.riserva({ coniuge: true, figli: 2 }, { relictum: 400000 }, { valoreCasa: 400000, etaConiuge: 50 });
is('2027 abitazione oltre disponibile', r.abitazione.gravaSu, { disponibile: 100000, coniuge: 100000, figli: 99880 });

// ---------- 2b. Senza testamento ----------
const st = (s, a = 1200000) => M.senzaTestamento(s, a);
const q = x => x.righe.map(r => [r.chi, r.quota]);
let s = st({ coniuge: true, figli: 2 });
is('ST coniuge+2 figli', q(s), [['Coniuge', '1/3'], ['Ciascun figlio', '1/3']]); is('ST controllo', s.controllo, '1');
is('ST coniuge+1 figlio', q(st({ coniuge: true, figli: 1 })), [['Coniuge', '1/2'], ['Ciascun figlio', '1/2']]);
is('ST solo coniuge', q(st({ coniuge: true })), [['Coniuge', '1']]);
// art. 582: coniuge 2/3; il terzo residuo per l'art. 571 darebbe 2/9 ai genitori, ma agli ascendenti spetta almeno 1/4 → 1/4 (1/8 ciascuno), fratello 1/12
s = st({ coniuge: true, genitori: 2, germani: 1 });
is('ST coniuge+2 genitori+1 fratello', q(s), [['Coniuge', '2/3'], ['Ciascun genitore', '1/8'], ['Ciascun fratello o sorella germani', '1/12']]); is('ST controllo 582', s.controllo, '1');
is('ST coniuge+genitori', q(st({ coniuge: true, genitori: 2 })), [['Coniuge', '2/3'], ['Ciascun genitore', '1/6']]);
is('ST coniuge+2 fratelli', q(st({ coniuge: true, germani: 2 })), [['Coniuge', '2/3'], ['Ciascun fratello o sorella germani', '1/6']]);
// art. 571: 2 genitori + 1 fratello per capi = 1/3 ciascuno (genitori 2/3 ≥ 1/2)
is('ST 2 genitori+1 fratello', q(st({ genitori: 2, germani: 1 })), [['Ciascun genitore', '1/3'], ['Ciascun fratello o sorella germani', '1/3']]);
// 1 genitore + 3 fratelli: per capi 1/4, ma al genitore almeno 1/2 → 1/2; fratelli 1/6 ciascuno
is('ST 1 genitore+3 fratelli', q(st({ genitori: 1, germani: 3 })), [['Genitore', '1/2'], ['Ciascun fratello o sorella germani', '1/6']]);
// art. 570: unilaterale metà del germano → 2/3 e 1/3
is('ST germano+unilaterale', q(st({ germani: 1, unilaterali: 1 })), [['Ciascun fratello o sorella germani', '2/3'], ['Ciascun fratello o sorella unilaterali', '1/3']]);
is('ST 2 genitori', q(st({ genitori: 2 })), [['Ciascun genitore', '1/2']]);
is('ST importo coniuge 1/3 di 1.200.000', st({ coniuge: true, figli: 2 }).righe[0].importo, 400000);
is('ST nessuno → art. 572', /572/.test(st({}).articolo), true);

// ---------- 3. Imposte ----------
// Caso della specifica: 1.200.000 € al figlio → 4% su 200.000 = 8.000
let t = M.impostaSuccessione([{ categoria: 'linearetta', valore: 1200000 }]); is('figlio 1,2 mln', t.totale, 8000);
is('coniuge sotto franchigia', M.impostaSuccessione([{ categoria: 'coniuge', valore: 900000 }]).totale, 0);
is('fratello 150.000 → 6% di 50.000', M.impostaSuccessione([{ categoria: 'fratelli', valore: 150000 }]).totale, 3000);
is('nipote 100.000 → 6% senza franchigia', M.impostaSuccessione([{ categoria: 'parenti', valore: 100000 }]).totale, 6000);
is('altri 50.000 → 8%', M.impostaSuccessione([{ categoria: 'altri', valore: 50000 }]).totale, 4000);
is('figlio disabile 1,6 mln → 4% di 100.000', M.impostaSuccessione([{ categoria: 'linearetta', valore: 1600000, disabile: true }]).totale, 4000);
is('altri disabile 2 mln → 8% di 500.000', M.impostaSuccessione([{ categoria: 'altri', valore: 2000000, disabile: true }]).totale, 40000);
// Valore catastale: esempio AdE 900 × 1,05 × 120 = 113.400
is('catastale A', M.valoreCatastale(900, 'AC').valore, 113400);
is('catastale prima casa', M.valoreCatastale(900, 'primaCasa').valore, 103950);
is('catastale terreno RD 1.000', M.valoreCatastale(1000, 'terreno').valore, 112500);
is('catastale C/1', M.valoreCatastale(1000, 'C1E').valore, 42840);
// Gruppo B: 1.000 × 1,05 × 168 = 176.400 (coefficiente finale 176,40 della circolare 18/E)
is('catastale B', M.valoreCatastale(1000, 'B').valore, 176400);
// Ipotecaria e catastale
is('ipocat prima casa', M.ipocatastali([{ primaCasa: true }]), { primaCasa: 1, baseProporzionale: 0, ipotecaria: 200, catastale: 200, totale: 400 });
let ic = M.ipocatastali([{ valoreCatastale: 113400 }]); is('ipocat 113.400', [ic.ipotecaria, ic.catastale], [2268, 1134]);
ic = M.ipocatastali([{ valoreCatastale: 5000 }]); is('ipocat minimi', [ic.ipotecaria, ic.catastale], [200, 200]);
ic = M.ipocatastali([{ primaCasa: true }, { valoreCatastale: 113400 }]); is('ipocat misto', [ic.ipotecaria, ic.catastale], [2468, 1334]);

console.log(`${ok} riusciti, ${ko} falliti`);
process.exit(ko ? 1 : 0);
