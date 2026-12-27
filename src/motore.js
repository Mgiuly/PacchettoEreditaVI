/* Motore di calcolo — funzioni pure, nessun accesso al DOM. Usa DATI (src/dati.js).
   Le quote sono frazioni esatte {n, d}; gli importi in euro sono arrotondati solo alla fine. */
var Motore = (function () {
  var D = (typeof DATI !== 'undefined') ? DATI : require('./dati.js');
  var euro = function (x) { return Math.round(x); };
  var num = function (x) { x = Number(x); return isFinite(x) && x > 0 ? x : 0; };
  var intero = function (x) { x = Math.floor(Number(x)); return isFinite(x) && x > 0 ? x : 0; };

  // ---------- frazioni ----------
  function mcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return Math.abs(a) || 1; }
  function F(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = mcd(n, d); return { n: n / g, d: d / g }; }
  function piu(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function meno(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function per(a, b) { return F(a.n * b.n, a.d * b.d); }
  function minore(a, b) { return a.n * b.d < b.n * a.d; }
  function val(f) { return f.n / f.d; }
  function testo(f) { return f.d === 1 ? String(f.n) : f.n + '/' + f.d; }

  // ---------- 1. usufrutto e nuda proprietà ----------
  function saggio() { return Math.max(D.usufrutto.tassoLegale, D.usufrutto.saggioMinimo); }

  function coefficiente(eta) {
    eta = Math.floor(Number(eta));
    if (!isFinite(eta) || eta < 0) return null;
    var C = D.usufrutto.coefficienti;
    for (var i = 0; i < C.length; i++) if (eta >= C[i][0] && eta <= C[i][1]) return { coefficiente: C[i][2], fascia: C[i][0] + '–' + C[i][1] };
    return null; // oltre 99 anni: il prospetto ufficiale non prevede fasce
  }

  function usufruttoVitalizio(valore, eta) {
    var V = num(valore), c = coefficiente(eta);
    if (!c) return { errore: 'Età fuori dal prospetto ufficiale (0–99 anni).' };
    var i = saggio(), annualita = V * i;
    var usufrutto = Math.min(V, annualita * c.coefficiente);
    return { piena: V, saggio: i, annualita: annualita, coefficiente: c.coefficiente, fascia: c.fascia,
             percentuale: usufrutto / (V || 1), usufrutto: euro(usufrutto), nuda: euro(V) - euro(usufrutto) };
  }

  // Usufrutto a termine: valore attuale di una rendita posticipata di n annualità al saggio fiscale;
  // se l'età è indicata, non può superare il valore dell'usufrutto vitalizio (art. 50 c. 4 D.Lgs 123/2025).
  function usufruttoTermine(valore, anni, eta) {
    var V = num(valore), n = intero(anni), i = saggio();
    if (!n) return { errore: 'Indicare la durata in anni interi.' };
    var annualita = V * i, va = annualita * (1 - Math.pow(1 + i, -n)) / i, limite = null;
    if (eta !== undefined && eta !== null && eta !== '') {
      var vit = usufruttoVitalizio(V, eta);
      if (vit.errore) return vit;
      limite = vit.usufrutto;
      if (va > limite) va = limite;
    }
    va = Math.min(va, V);
    return { piena: V, saggio: i, anni: n, annualita: annualita, limiteVitalizio: limite,
             usufrutto: euro(va), nuda: euro(V) - euro(va), percentuale: va / (V || 1) };
  }

  // ---------- 2a. riserva e disponibile (artt. 536–556 c.c.) ----------
  function riserva(s, massa, abitazione) {
    var coniuge = !!s.coniuge, figli = intero(s.figli), asc = !!s.ascendenti && figli === 0;
    var q = { coniuge: F(0), figli: F(0), ascendenti: F(0) }, art;
    if (figli > 0 && coniuge) { if (figli === 1) { q.coniuge = F(1, 3); q.figli = F(1, 3); } else { q.coniuge = F(1, 4); q.figli = F(1, 2); } art = 'art. 542 c.c.'; }
    else if (figli > 0) { q.figli = figli === 1 ? F(1, 2) : F(2, 3); art = 'art. 537 c.c.'; }
    else if (coniuge && asc) { q.coniuge = F(1, 2); q.ascendenti = F(1, 4); art = 'art. 544 c.c.'; }
    else if (coniuge) { q.coniuge = F(1, 2); art = 'art. 540 c.c.'; }
    else if (asc) { q.ascendenti = F(1, 3); art = 'art. 538 c.c.'; }
    else art = 'nessun legittimario (art. 536 c.c.)';
    var disp = meno(meno(meno(F(1), q.coniuge), q.figli), q.ascendenti);
    var m = massa || {};
    var asse = Math.max(0, num(m.relictum) - num(m.debiti) + num(m.donazioni)); // art. 556 c.c.
    var r = { articolo: art, asse: asse, quote: {}, importi: {} };
    var voci = { coniuge: q.coniuge, figli: q.figli, ascendenti: q.ascendenti, disponibile: disp };
    for (var k in voci) { r.quote[k] = testo(voci[k]); r.importi[k] = euro(asse * val(voci[k])); }
    r.quotaPerFiglio = figli > 0 ? testo(per(q.figli, F(1, figli))) : null;
    r.importoPerFiglio = figli > 0 ? euro(asse * val(q.figli) / figli) : null;

    // diritto di abitazione del coniuge (art. 540 c. 2): grava sulla disponibile, poi sulla riserva del coniuge, poi su quella dei figli
    if (coniuge && abitazione && num(abitazione.valoreCasa)) {
      var u = usufruttoVitalizio(abitazione.valoreCasa, abitazione.etaConiuge);
      if (u.errore) r.abitazione = u;
      else {
        var resto = u.usufrutto, su = {};
        ['disponibile', 'coniuge', 'figli'].forEach(function (k) {
          var prel = Math.min(resto, r.importi[k] || 0); su[k] = prel; resto -= prel;
        });
        r.abitazione = { valore: u.usufrutto, coefficiente: u.coefficiente, gravaSu: su, nonCoperto: resto,
                         disponibileResidua: r.importi.disponibile - su.disponibile };
      }
    }
    return r;
  }

  // ---------- 2b. senza testamento (artt. 565–586 c.c.) ----------
  // Ripartizione dell'art. 571 tra genitori/ascendenti e fratelli: per capi, unilaterali a metà, genitori almeno 1/2.
  function art571(unitaAsc, germani, unilaterali, totale) {
    var pesoAsc = 2 * unitaAsc, pesoFr = 2 * germani + unilaterali, out = { ascendenti: F(0), germano: F(0), unilaterale: F(0) };
    if (!pesoAsc && !pesoFr) return out;
    var quotaAsc = pesoAsc ? F(pesoAsc, pesoAsc + pesoFr) : F(0);
    if (pesoAsc && pesoFr && minore(quotaAsc, F(1, 2))) quotaAsc = F(1, 2);
    var quotaFr = meno(F(1), quotaAsc);
    out.ascendenti = per(quotaAsc, totale);
    if (pesoFr) { out.germano = per(per(quotaFr, F(2, pesoFr)), totale); out.unilaterale = per(per(quotaFr, F(1, pesoFr)), totale); }
    return out;
  }

  function senzaTestamento(s, asse) {
    var coniuge = !!s.coniuge, figli = intero(s.figli), gen = Math.min(2, intero(s.genitori));
    var altriAsc = !!s.altriAscendenti && gen === 0, germ = intero(s.germani), unil = intero(s.unilaterali);
    var unitaAsc = gen || (altriAsc ? 1 : 0); // senza genitori, gli altri ascendenti prendono la quota di un genitore (art. 571 c. 3; ripartizione per linee art. 569)
    var righe = [], art;
    var add = function (chi, f, n) { righe.push({ chi: chi, quota: f, numero: n || 1 }); };
    if (figli > 0) {
      if (coniuge) { var qc = figli === 1 ? F(1, 2) : F(1, 3); add('Coniuge', qc); add('Ciascun figlio', per(meno(F(1), qc), F(1, figli)), figli); art = 'art. 581 c.c.'; }
      else { add('Ciascun figlio', F(1, figli), figli); art = 'art. 566 c.c.'; }
    } else if (coniuge) {
      if (!unitaAsc && !germ && !unil) { add('Coniuge', F(1)); art = 'art. 583 c.c.'; }
      else {
        add('Coniuge', F(2, 3)); art = 'art. 582 c.c.';
        var p = art571(unitaAsc, germ, unil, F(1, 3));
        if (unitaAsc && (germ || unil) && minore(p.ascendenti, F(1, 4))) { // agli ascendenti in ogni caso 1/4 dell'eredità
          var resto = F(1, 12), peso = 2 * germ + unil;
          p = { ascendenti: F(1, 4), germano: per(resto, F(2, peso)), unilaterale: per(resto, F(1, peso)) };
        }
        pushAsc(p);
      }
    } else if (unitaAsc || germ || unil) {
      art = (germ || unil) ? (unitaAsc ? 'art. 571 c.c.' : 'art. 570 c.c.') : (gen ? 'art. 568 c.c.' : 'art. 569 c.c.');
      pushAsc(art571(unitaAsc, germ, unil, F(1)));
    } else art = 'art. 572 c.c. (altri parenti fino al 6° grado) o, in mancanza, Stato: fuori dall’ambito della utility';

    function pushAsc(p) {
      if (unitaAsc) { if (gen) add(gen === 2 ? 'Ciascun genitore' : 'Genitore', per(p.ascendenti, F(1, gen)), gen); else add('Altri ascendenti (insieme, ripartiti per linee: art. 569 c.c.)', p.ascendenti); }
      if (germ) add('Ciascun fratello o sorella germani', p.germano, germ);
      if (unil) add('Ciascun fratello o sorella unilaterali', p.unilaterale, unil);
    }
    var A = num(asse), somma = F(0);
    righe.forEach(function (r) { somma = piu(somma, per(r.quota, F(r.numero))); r.importo = euro(A * val(r.quota)); r.quota = testo(r.quota); });
    return { articolo: art, asse: A, righe: righe, controllo: testo(somma) };
  }

  // ---------- 3. imposte ----------
  function impostaSuccessione(beneficiari) {
    var C = D.imposta.categorie, tot = 0;
    var righe = (beneficiari || []).map(function (b) {
      var c = C[b.categoria] || C.altri, V = num(b.valore);
      var fr = b.disabile ? D.imposta.franchigiaDisabilita : c.franchigia;
      var imp = Math.max(0, V - fr), dovuta = euro(imp * c.aliquota); tot += dovuta;
      return { nome: b.nome || '', categoria: c.etichetta, valore: V, franchigia: fr, imponibile: imp, aliquota: c.aliquota, imposta: dovuta };
    });
    return { righe: righe, totale: tot };
  }

  function valoreCatastale(rendita, tipo) {
    var M = D.valoreCatastale.moltiplicatori[tipo], R = num(rendita);
    if (!M) return { errore: 'Tipologia non riconosciuta.' };
    var riv = M.terreno ? D.valoreCatastale.rivalutazioneTerreni : D.valoreCatastale.rivalutazioneFabbricati;
    return { rendita: R, rivalutazione: riv, moltiplicatore: M.m, valore: euro(R * (1 + riv) * M.m), divergenza: M.divergenza || null };
  }

  // Immobili con prima casa: 200 € fissi per ciascuna imposta e per immobile (pertinenza contata con la casa);
  // altri immobili: proporzionale sulla somma dei valori, con minimo di 200 € per ciascuna imposta.
  function ipocatastali(immobili) {
    var I = D.ipocatastali, nPC = 0, base = 0;
    (immobili || []).forEach(function (x) { if (x.primaCasa) nPC++; else base += num(x.valoreCatastale); });
    var ipo = 0, cat = 0;
    if (base > 0) { ipo = Math.max(I.minimo, euro(base * I.ipotecaria)); cat = Math.max(I.minimo, euro(base * I.catastale)); }
    ipo += nPC * I.fissaPrimaCasa; cat += nPC * I.fissaPrimaCasa;
    return { primaCasa: nPC, baseProporzionale: base, ipotecaria: ipo, catastale: cat, totale: ipo + cat };
  }

  return { F: F, testo: testo, saggio: saggio, coefficiente: coefficiente, usufruttoVitalizio: usufruttoVitalizio,
           usufruttoTermine: usufruttoTermine, riserva: riserva, senzaTestamento: senzaTestamento,
           impostaSuccessione: impostaSuccessione, valoreCatastale: valoreCatastale, ipocatastali: ipocatastali };
})();
if (typeof module !== 'undefined') module.exports = Motore;
