/* Blocco dati — Progetto 4 «Pacchetto eredità e nuda proprietà».
   Ogni valore porta fonte e data di verifica; il dettaglio e gli URL sono in FONTI.md. */
var DATI = {
  verificatoIl: '27/12/2026',

  usufrutto: {
    validita: 'Atti, successioni e donazioni dal 1/1/2025 al 31/12/2026',
    avviso: 'Dal 1/1/2027 il tasso legale è 3,40% (DM MEF 14/12/2026): il nuovo prospetto dei coefficienti non è ancora pubblicato in Gazzetta Ufficiale al 27/12/2026. I valori qui sotto valgono fino al 31/12/2026 e saranno aggiornati all’uscita del decreto.',
    tassoLegale: 0.016,          // DM MEF 10/12/2025, GU n. 289 del 13/12/2025
    saggioMinimo: 0.025,         // D.Lgs 123/2025 art. 102 c. 3 e art. 50 (già art. 46 c. 5-ter D.P.R. 131/1986; art. 17 c. 1-ter D.Lgs 346/1990)
    fonte: 'Allegato 1 D.Lgs 139/2024 (GU n. 231 del 2/10/2024), richiamato dal DM MEF 24/12/2025 (GU n. 302 del 31/12/2025) per il 2026; stesso prospetto in D.Lgs 123/2025, Allegato 4',
    // [età minima, età massima, coefficiente]
    coefficienti: [
      [0, 20, 38], [21, 30, 36], [31, 40, 34], [41, 45, 32], [46, 50, 30], [51, 53, 28],
      [54, 56, 26], [57, 60, 24], [61, 63, 22], [64, 66, 20], [67, 69, 18], [70, 72, 16],
      [73, 75, 14], [76, 78, 12], [79, 82, 10], [83, 86, 8], [87, 92, 6], [93, 99, 4]
    ]
  },

  imposta: {
    fonte: 'D.Lgs 123/2025 art. 93 (già art. 7 D.Lgs 346/1990, come sostituito dal D.Lgs 139/2024)',
    categorie: {
      coniuge:   { etichetta: 'Coniuge o parte dell’unione civile', aliquota: 0.04, franchigia: 1000000 },
      linearetta:{ etichetta: 'Figli, discendenti, genitori, ascendenti', aliquota: 0.04, franchigia: 1000000 },
      fratelli:  { etichetta: 'Fratelli e sorelle', aliquota: 0.06, franchigia: 100000 },
      parenti:   { etichetta: 'Altri parenti fino al 4° grado, affini in linea retta, affini collaterali fino al 3° grado', aliquota: 0.06, franchigia: 0 },
      altri:     { etichetta: 'Altri soggetti (compreso il convivente di fatto)', aliquota: 0.08, franchigia: 0 }
    },
    franchigiaDisabilita: 1500000   // art. 93 c. 2 — L. 104/1992 art. 3 c. 3
  },

  ipocatastali: {
    fonte: 'D.Lgs 123/2025 Allegato 2, tariffa art. 1 e nota; art. 84 (già D.Lgs 347/1990)',
    ipotecaria: 0.02, catastale: 0.01, minimo: 200, fissaPrimaCasa: 200
  },

  valoreCatastale: {
    fonte: 'D.Lgs 141/2026 art. 309 c. 6 (già art. 34 c. 5 D.Lgs 346/1990); Agenzia delle Entrate, circolare 18/E del 29/5/2013, §2.10',
    rivalutazioneFabbricati: 0.05, rivalutazioneTerreni: 0.25,
    moltiplicatori: {
      primaCasa: { etichetta: 'Abitazione con requisiti prima casa', m: 110 },
      AC:        { etichetta: 'Gruppo A (escluso A/10) e gruppo C (escluso C/1)', m: 120 },
      B:         { etichetta: 'Gruppo B', m: 168, nota: 'Moltiplicatore 120 maggiorato del 40% (D.L. 262/2006): coefficiente finale 176,40 (circolare 18/E)' },
      A10D:      { etichetta: 'A/10 e gruppo D', m: 60 },
      C1E:       { etichetta: 'C/1 e gruppo E', m: 40.8 },
      terreno:   { etichetta: 'Terreno non edificabile (reddito dominicale)', m: 90, terreno: true }
    }
  }
};
if (typeof module !== 'undefined') module.exports = DATI;
