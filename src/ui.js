/* Interfaccia: legge i campi, chiama Motore, scrive i risultati sul foglio bianco. Nessun dato lascia il browser. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' });
  var eur = function (x) { return fmt.format(Math.round(x)) + '\u00a0€'; };
  var pct = function (x, d) { return (x * 100).toLocaleString('it-IT', { maximumFractionDigits: d === undefined ? 1 : d }) + '%'; };
  var dec = function (x) { return x.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var n = function (id) { var v = $(id).value.trim(); return v === '' ? null : Number(v); };
  var nbsp = function (s) { return String(s).replace(/art\. /g, 'art.\u00a0').replace(/ c\.c\./g, '\u00a0c.c.'); };
  var oggi = new Date().toLocaleDateString('it-IT');
  var V = DATI.verificatoIl;

  var FONTI = {
    coeff: 'Coefficienti: ' + DATI.usufrutto.fonte + '. Saggio fiscale 3,40%: tasso legale 2027 (DM MEF 14/12/2026, GU n. 291 del 15/12/2026), sopra il minimo di legge del 2,5% (art. 102 c. 3 e art. 50 D.Lgs 123/2025). Verifica del ' + DATI.usufrutto.verificatoIl + '.',
    cc: 'Codice civile, testo vigente su Normattiva, verificato il ' + V + '; L. 55/2024 non pertinente (riguarda le professioni pedagogiche).',
    imp: 'Aliquote e franchigie: ' + DATI.imposta.fonte + '. Verifica del ' + V + '.',
    cat: 'Ipotecaria 2% e catastale 1%, minimo 200 € ciascuna, prima casa 200 € fissi: D.Lgs 123/2025 Allegato 2 e art. 79 (già D.Lgs 347/1990). Valore catastale: ' + DATI.valoreCatastale.fonte + '. Verifica del ' + V + '.'
  };
  $('src-usu').textContent = FONTI.coeff;
  $('src-imp').textContent = FONTI.imp;
  $('src-cat').textContent = FONTI.cat;

  var AVV_USU = '<p class="avviso"><strong>Valido dal 1/1/2027.</strong> ' + esc(DATI.usufrutto.avviso) + '</p>';
  var CHIUSURA = function (extra, verifica) {
    return '<h2>Avvertenze</h2><ul class="list">' + (extra || '') +
      '<li>Calcolo indicativo: non è un parere legale o fiscale. Per la pratica serve un professionista (notaio).</li>' +
      '<li>La dichiarazione di successione è un adempimento separato; dal 2025 l’imposta si autoliquida nella dichiarazione.</li></ul>' +
      '<div class="actions no-print"><button type="button" class="btn btn-primary js-stampa">Stampa o salva in PDF</button></div>' +
      '<div class="actions cta-pair no-print"><a class="btn btn-primary" href="https://cal.com/marco-giuliato-rhqsn0/valutazione-riservata" target="_top" rel="noopener">Chiedi una valutazione riservata</a>' +
      '<a class="btn btn-outline" href="https://wa.me/390444525447?text=Buongiorno%2C%20ho%20usato%20lo%20strumento%20%C2%ABPacchetto%20eredit%C3%A0%C2%BB%20sul%20vostro%20sito%20e%20vorrei%20parlarne." target="_top" rel="noopener">Scrivici su WhatsApp</a></div>' +
      '<p class="print-only sheet-note">Stampato il ' + oggi + ' · Utility Giuliato&amp;Battistin «Eredità e nuda proprietà» · dati verificati il ' + (verifica || V) + ' · ' + esc(location.href.split('#')[0]) + '</p>';
  };
  function mostra(sec, html) {
    sec.innerHTML = html; sec.hidden = false;
    sec.classList.remove('reveal'); void sec.offsetWidth; sec.classList.add('reveal');
    sec.querySelectorAll('.js-stampa').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
    sec.focus({ preventScroll: true }); sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  function errore(id, msg, campo) {
    var e = $(id); e.textContent = msg; e.hidden = !msg;
    document.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
    return !!msg;
  }

  // ---------- schede ----------
  var tabs = ['usu', 'quo', 'imp'];
  function apri(k, focus) {
    tabs.forEach(function (t) {
      var on = t === k; $('t-' + t).setAttribute('aria-selected', on); $('t-' + t).tabIndex = on ? 0 : -1; $('p-' + t).hidden = !on;
    });
    if (focus) $('t-' + k).focus();
  }
  tabs.forEach(function (t, i) {
    $('t-' + t).addEventListener('click', function () { apri(t); });
    $('t-' + t).addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); apri(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  // ---------- 1. usufrutto ----------
  function tipoU() { return document.querySelector('input[name=u-tipo]:checked').value; }
  document.querySelectorAll('input[name=u-tipo]').forEach(function (r) {
    r.addEventListener('change', function () { var t = tipoU() === 'ter'; $('w-uanni').hidden = !t; $('h-ueta').textContent = t ? 'Facoltativa per l’usufrutto a termine: serve per il limite del vitalizio.' : 'Il prospetto ufficiale copre 0–99 anni.'; });
  });
  $('f-usu').addEventListener('submit', function (e) {
    e.preventDefault();
    var val = n('u-val'), eta = n('u-eta'), ter = tipoU() === 'ter', anni = n('u-anni');
    if (!(val > 0)) return errore('e-usu', 'Inserisci il valore della piena proprietà.', $('u-val'));
    if (!ter && (eta === null || eta < 0 || eta > 99 || eta % 1)) return errore('e-usu', 'Inserisci l’età in anni compiuti, da 0 a 99.', $('u-eta'));
    if (ter && !(anni >= 1 && anni % 1 === 0)) return errore('e-usu', 'Inserisci la durata in anni interi.', $('u-anni'));
    if (ter && eta !== null && (eta < 0 || eta > 99 || eta % 1)) return errore('e-usu', 'L’età, se indicata, va da 0 a 99 anni compiuti.', $('u-eta'));
    errore('e-usu', '');
    var r = ter ? Motore.usufruttoTermine(val, anni, eta) : Motore.usufruttoVitalizio(val, eta);
    if (r.errore) return errore('e-usu', r.errore);
    var h = [AVV_USU, '<p class="kicker">Valore fiscale</p><div class="split">',
      '<div><span class="sheet-note">Usufrutto ' + (ter ? 'a termine, ' + r.anni + ' anni' : 'vitalizio') + '</span><span class="big">' + eur(r.usufrutto) + '</span><span class="sheet-note">' + pct(r.percentuale, 2) + ' della piena proprietà</span></div>',
      '<div><span class="sheet-note">Nuda proprietà</span><span class="big">' + eur(r.nuda) + '</span><span class="sheet-note">' + pct(1 - r.percentuale, 2) + ' della piena proprietà</span></div></div>',
      '<h2>Come si arriva al numero</h2><div class="tbl-wrap"><table><tbody>',
      '<tr><td>Valore della piena proprietà</td><td>' + eur(r.piena) + '</td></tr>',
      '<tr><td>Saggio fiscale<small>Tasso legale 2027 3,40%, sopra il minimo di legge del 2,5%</small></td><td>' + dec(r.saggio * 100) + '%</td></tr>',
      '<tr><td>Annualità (piena proprietà × saggio)</td><td>' + eur(r.annualita) + '</td></tr>'];
    if (ter) {
      h.push('<tr><td>Valore attuale di ' + r.anni + ' annualità al 3,40% (rendita posticipata)</td><td>' + eur(r.usufrutto) + '</td></tr>');
      if (r.limiteVitalizio !== null) h.push('<tr><td>Limite: usufrutto vitalizio all’età indicata</td><td>' + eur(r.limiteVitalizio) + '</td></tr>');
    } else h.push('<tr><td>Coefficiente per età ' + esc(r.fascia) + ' anni</td><td>' + dec(r.coefficiente) + '</td></tr><tr class="strong"><td>Usufrutto (annualità × coefficiente)</td><td>' + eur(r.usufrutto) + '</td></tr>');
    h.push('</tbody></table></div><p class="sheet-note">' + esc(FONTI.coeff) + '</p>');
    mostra($('r-usu'), h.join('') + CHIUSURA('<li>È il valore ai fini delle imposte (registro, successione, donazione). Il prezzo di mercato della nuda proprietà può essere diverso: dipende dall’immobile e dalla trattativa.</li><li>Usufrutto congiuntivo a più persone e usufrutto a favore di società: non calcolati.</li>', DATI.usufrutto.verificatoIl));
  });

  // ---------- 2. quote ----------
  function modoQ() { return document.querySelector('input[name=q-modo]:checked').value; }
  function aggiornaQ() {
    var st = modoQ() === 'st';
    $('w-st').hidden = !st; $('w-ris-asc').hidden = st; $('w-don').hidden = st; $('w-abit').hidden = st || !$('q-con').checked;
    $('w-abit-f').hidden = !$('q-abit').checked;
    $('w-altriasc').hidden = $('q-gen').value !== '0';
  }
  document.querySelectorAll('input[name=q-modo]').forEach(function (r) { r.addEventListener('change', aggiornaQ); });
  ['q-con', 'q-abit', 'q-gen'].forEach(function (id) { $(id).addEventListener('change', aggiornaQ); });
  aggiornaQ();

  $('f-quo').addEventListener('submit', function (e) {
    e.preventDefault();
    var st = modoQ() === 'st', rel = n('q-rel'), fig = n('q-fig') || 0;
    if (rel === null || rel < 0) return errore('e-quo', 'Inserisci il valore dei beni del defunto (anche 0).', $('q-rel'));
    if (fig < 0 || fig % 1) return errore('e-quo', 'Il numero di figli deve essere un intero.', $('q-fig'));
    var abit = null;
    if (!st && $('q-con').checked && $('q-abit').checked) {
      var vc = n('q-casa'), ec = n('q-etac');
      if (!(vc > 0)) return errore('e-quo', 'Inserisci il valore della casa familiare.', $('q-casa'));
      if (ec === null || ec < 0 || ec > 99 || ec % 1) return errore('e-quo', 'Inserisci l’età del coniuge (0–99).', $('q-etac'));
      abit = { valoreCasa: vc, etaConiuge: ec };
    }
    errore('e-quo', '');
    var h = [];
    if (!st) {
      var r = Motore.riserva({ coniuge: $('q-con').checked, figli: fig, ascendenti: $('q-asc').checked }, { relictum: rel, debiti: n('q-deb') || 0, donazioni: n('q-don') || 0 }, abit);
      h.push('<p class="kicker">Riserva e disponibile · ' + esc(nbsp(r.articolo)) + '</p>');
      h.push('<div class="split"><div><span class="sheet-note">Asse per il calcolo (art. 556)</span><span class="big">' + eur(r.asse) + '</span><span class="sheet-note">beni − debiti + donazioni</span></div>');
      h.push('<div><span class="sheet-note">Disponibile</span><span class="big">' + eur(r.importi.disponibile) + '</span><span class="sheet-note">quota ' + r.quote.disponibile + ': ciò di cui si poteva disporre liberamente</span></div></div>');
      h.push('<h2>Quote di riserva</h2><div class="tbl-wrap"><table><thead><tr><th>Legittimario</th><th>Quota</th><th>Importo</th></tr></thead><tbody>');
      if (r.quote.coniuge !== '0') h.push('<tr><td>Coniuge o parte dell’unione civile</td><td>' + r.quote.coniuge + '</td><td>' + eur(r.importi.coniuge) + '</td></tr>');
      if (r.quote.figli !== '0') h.push('<tr><td>Figli, insieme<small>' + fig + (fig === 1 ? ' figlio' : ' figli, ' + r.quotaPerFiglio + ' ciascuno = ' + eur(r.importoPerFiglio)) + '</small></td><td>' + r.quote.figli + '</td><td>' + eur(r.importi.figli) + '</td></tr>');
      if (r.quote.ascendenti !== '0') h.push('<tr><td>Ascendenti, insieme<small>Ripartizione tra loro: art. 569 c.c.</small></td><td>' + r.quote.ascendenti + '</td><td>' + eur(r.importi.ascendenti) + '</td></tr>');
      h.push('<tr class="strong"><td>Disponibile</td><td>' + r.quote.disponibile + '</td><td>' + eur(r.importi.disponibile) + '</td></tr></tbody></table></div>');
      if (r.abitazione) {
        var a = r.abitazione;
        if (a.errore) h.push('<p class="sheet-note">' + esc(a.errore) + '</p>');
        else {
          h.push('<h2>Diritto di abitazione del coniuge</h2><div class="tbl-wrap"><table><tbody>');
          h.push('<tr class="strong"><td>Valore del diritto (casa × 3,40% × coefficiente ' + dec(a.coefficiente) + ')</td><td>' + eur(a.valore) + '</td></tr>');
          h.push('<tr><td>Grava sulla disponibile</td><td>' + eur(a.gravaSu.disponibile) + '</td></tr>');
          if (a.gravaSu.coniuge) h.push('<tr><td>Grava sulla riserva del coniuge</td><td>' + eur(a.gravaSu.coniuge) + '</td></tr>');
          if (a.gravaSu.figli) h.push('<tr><td>Grava sulla riserva dei figli</td><td>' + eur(a.gravaSu.figli) + '</td></tr>');
          h.push('<tr><td>Disponibile che resta libera</td><td>' + eur(a.disponibileResidua) + '</td></tr>');
          if (a.nonCoperto > 0) h.push('<tr><td>Parte non coperta dalle quote calcolate</td><td>' + eur(a.nonCoperto) + '</td></tr>');
          h.push('</tbody></table></div>');
        }
      }
      h.push('<p class="sheet-note">' + esc(FONTI.cc) + '</p>');
      mostra($('r-quo'), h.join('') + CHIUSURA('<li>La riserva è il minimo garantito per legge ai legittimari: chi la ritiene lesa da testamento o donazioni può agire in riduzione. Il calcolo non verifica lesioni né imputazioni.</li><li>Fuori ambito: collazione, rappresentazione oltre il primo grado, indegnità, rinunce, beni in comunione dei coniugi da separare prima.</li>'));
    } else {
      var s = Motore.senzaTestamento({ coniuge: $('q-con').checked, figli: fig, genitori: Number($('q-gen').value), germani: n('q-ger') || 0, unilaterali: n('q-uni') || 0, altriAscendenti: $('q-altriasc').checked }, Math.max(0, rel - (n('q-deb') || 0)));
      h.push('<p class="kicker">Senza testamento · ' + esc(nbsp(s.articolo)) + '</p>');
      h.push('<div class="split"><div><span class="sheet-note">Eredità netta (beni − debiti)</span><span class="big">' + eur(s.asse) + '</span></div></div>');
      if (s.righe.length) {
        h.push('<h2>Quote di legge</h2><div class="tbl-wrap"><table><thead><tr><th>Erede</th><th>Quota</th><th>Importo</th></tr></thead><tbody>');
        s.righe.forEach(function (x) { h.push('<tr><td>' + esc(x.chi) + (x.numero > 1 ? '<small>' + x.numero + ' persone</small>' : '') + '</td><td>' + x.quota + '</td><td>' + eur(x.importo) + '</td></tr>'); });
        h.push('</tbody></table></div><p class="sheet-note">Somma delle quote: ' + s.controllo + '.</p>');
      } else h.push('<p class="sheet-note">' + esc(s.articolo) + '.</p>');
      h.push('<p class="sheet-note">' + esc(FONTI.cc) + '</p>');
      mostra($('r-quo'), h.join('') + CHIUSURA('<li>Con coniuge, ascendenti e fratelli insieme, agli ascendenti spetta in ogni caso un quarto dell’eredità (art. 582 c.c.). Senza genitori, gli altri ascendenti prendono la quota di un genitore, divisa per linee (artt. 569 e 571).</li><li>Fuori ambito: rappresentazione dei discendenti di figli o fratelli premorti, parenti oltre i fratelli (art. 572), rinunce.</li>'));
    }
  });

  // ---------- 3. imposte ----------
  var CAT = DATI.imposta.categorie, MOL = DATI.valoreCatastale.moltiplicatori, nb = 0, ni = 0;
  function opz(obj, salta) { var o = ''; for (var k in obj) if (k !== salta) o += '<option value="' + k + '">' + esc(obj[k].etichetta) + '</option>'; return o; }
  function addBen() {
    var i = ++nb, d = document.createElement('div'); d.className = 'row'; d.dataset.i = i;
    d.innerHTML = '<div class="field"><label for="b-nome' + i + '">Nome (facoltativo)</label><input type="text" id="b-nome' + i + '" autocomplete="off" placeholder="Es. Figlio 1"></div>' +
      '<div class="field"><label for="b-cat' + i + '">Rapporto con il defunto</label><select id="b-cat' + i + '">' + opz(CAT) + '</select></div>' +
      '<div class="field"><label for="b-val' + i + '">Valore netto ricevuto (euro)</label><input type="number" id="b-val' + i + '" min="0" step="1000" inputmode="decimal"></div>' +
      '<label class="choice"><input type="checkbox" id="b-dis' + i + '"> Disabilità grave (L. 104/1992, art. 3 c. 3)</label>' +
      '<button type="button" class="btn-x" aria-label="Rimuovi beneficiario">Rimuovi</button>';
    d.querySelector('select').value = 'linearetta';
    d.querySelector('.btn-x').addEventListener('click', function () { if ($('i-ben').children.length > 1) d.remove(); });
    $('i-ben').appendChild(d);
  }
  function addImm() {
    var i = ++ni, d = document.createElement('div'); d.className = 'row row-imm'; d.dataset.i = i;
    d.innerHTML = '<div class="field f-mod"><label for="m-mod' + i + '">Come indichi il valore</label><select id="m-mod' + i + '"><option value="ren">Dalla rendita catastale</option><option value="val">Valore già calcolato</option></select></div>' +
      '<div class="field f-ren"><label for="m-ren' + i + '">Rendita o reddito dominicale (euro)</label><input type="number" id="m-ren' + i + '" min="0" step="0.01" inputmode="decimal"></div>' +
      '<div class="field f-tip"><label for="m-tip' + i + '">Categoria</label><select id="m-tip' + i + '">' + opz(MOL, 'primaCasa') + '</select></div>' +
      '<div class="field f-pc"><label class="choice"><input type="checkbox" id="m-pc' + i + '"> Prima casa per almeno un erede (non A/1, A/8, A/9)</label><span class="hint">Con la spunta prima casa si usa il moltiplicatore 110.</span></div>' +
      '<div class="f-x"><button type="button" class="btn-x" aria-label="Rimuovi immobile">Rimuovi</button></div>';
    var mod = d.querySelector('#m-mod' + i), lab = d.querySelector('label[for=m-ren' + i + ']'), tip = d.querySelector('#m-tip' + i);
    mod.addEventListener('change', function () { var v = mod.value === 'val'; tip.parentNode.hidden = v; lab.textContent = v ? 'Valore imponibile (euro)' : 'Rendita o reddito dominicale (euro)'; });
    d.querySelector('.btn-x').addEventListener('click', function () { d.remove(); });
    $('i-imm').appendChild(d);
  }
  $('i-addben').addEventListener('click', addBen); $('i-addimm').addEventListener('click', addImm);
  addBen(); addImm();

  $('f-imp').addEventListener('submit', function (e) {
    e.preventDefault();
    var ben = [], imm = [], bad = null;
    [].forEach.call($('i-ben').children, function (d) {
      var i = d.dataset.i, v = $('b-val' + i).value.trim();
      if (v === '' || Number(v) < 0) { bad = bad || $('b-val' + i); return; }
      ben.push({ nome: $('b-nome' + i).value.trim(), categoria: $('b-cat' + i).value, valore: Number(v), disabile: $('b-dis' + i).checked });
    });
    if (bad) return errore('e-imp', 'Inserisci il valore ricevuto da ciascun beneficiario.', bad);
    [].forEach.call($('i-imm').children, function (d) {
      var i = d.dataset.i, x = $('m-ren' + i).value.trim(); if (x === '') return;
      var pc = $('m-pc' + i).checked, viaRen = $('m-mod' + i).value === 'ren', tip = pc ? 'primaCasa' : $('m-tip' + i).value;
      var vc = viaRen ? Motore.valoreCatastale(Number(x), tip) : { valore: Math.round(Number(x)), moltiplicatore: null };
      imm.push({ primaCasa: pc, valoreCatastale: vc.valore, det: vc, tip: tip, viaRen: viaRen });
    });
    errore('e-imp', '');
    var t = Motore.impostaSuccessione(ben), ic = Motore.ipocatastali(imm);
    var h = ['<p class="kicker">Stima delle imposte</p><div class="split">',
      '<div><span class="sheet-note">Imposta di successione</span><span class="big">' + eur(t.totale) + '</span></div>',
      '<div><span class="sheet-note">Ipotecaria e catastale</span><span class="big">' + eur(ic.totale) + '</span></div>',
      '<div><span class="sheet-note">Totale stimato</span><span class="big" id="tot-imp">' + eur(t.totale + ic.totale) + '</span></div></div>',
      '<h2>Imposta di successione per beneficiario</h2><div class="tbl-wrap"><table class="resp"><thead><tr><th>Beneficiario</th><th>Valore</th><th>Franchigia</th><th>Aliquota</th><th>Imposta</th></tr></thead><tbody>'];
    t.righe.forEach(function (r, k) { h.push('<tr><td>' + esc(r.nome || 'Beneficiario ' + (k + 1)) + '<small>' + esc(r.categoria) + '</small></td><td data-label="Valore">' + eur(r.valore) + '</td><td data-label="Franchigia">' + (r.franchigia ? eur(r.franchigia) : 'nessuna') + '</td><td data-label="Aliquota">' + pct(r.aliquota, 0) + '</td><td data-label="Imposta">' + eur(r.imposta) + '</td></tr>'); });
    h.push('</tbody></table></div><p class="sheet-note">' + esc(FONTI.imp) + '</p>');
    if (imm.length) {
      h.push('<h2>Imposte ipotecaria e catastale</h2><div class="tbl-wrap"><table class="resp"><thead><tr><th>Immobile</th><th>Valore imponibile</th><th>Regime</th></tr></thead><tbody>');
      imm.forEach(function (x, k) {
        var det = x.viaRen ? '<small>' + esc(MOL[x.tip].etichetta) + ': ' + x.det.rendita.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' × ' + (1 + x.det.rivalutazione).toLocaleString('it-IT') + ' × ' + x.det.moltiplicatore.toLocaleString('it-IT') + '</small>' : '';
        h.push('<tr><td>Immobile ' + (k + 1) + det + '</td><td data-label="Valore imponibile">' + eur(x.valoreCatastale) + '</td><td data-label="Regime">' + (x.primaCasa ? 'Prima casa: 200 € + 200 €' : 'Proporzionale 2% + 1%') + '</td></tr>');
      });
      h.push('<tr><td>Imposta ipotecaria</td><td data-label="Importo">' + eur(ic.ipotecaria) + '</td><td class="vuota"></td></tr><tr><td>Imposta catastale</td><td data-label="Importo">' + eur(ic.catastale) + '</td><td class="vuota"></td></tr>');
      h.push('<tr class="strong"><td>Totale</td><td data-label="Importo">' + eur(ic.totale) + '</td><td class="vuota"></td></tr></tbody></table></div>');
      h.push('<p class="sheet-note">Il minimo di 200 € per imposta si applica al totale proporzionale della successione; per ogni immobile prima casa (con le pertinenze) si aggiungono 200 € fissi per imposta. ' + esc(FONTI.cat) + '</p>');
    }
    mostra($('r-imp'), h.join('') + CHIUSURA('<li>Il valore di ciascun beneficiario è al netto di debiti e oneri. Per gli immobili si usa di norma il valore catastale: non è sottoposto a rettifica se dichiarato almeno pari a rendita rivalutata × moltiplicatore (art. 309 c. 6 D.Lgs 141/2026, già art. 34 c. 5 D.Lgs 346/1990).</li><li>Le donazioni ricevute in vita non riducono la franchigia della successione: il coacervo successorio è abrogato dal 2025 (D.Lgs 139/2024).</li><li>Escluse: imposta di bollo, tasse ipotecarie, tributi speciali catastali, riduzioni e detrazioni (art. 110 D.Lgs 123/2025) e beni esenti.</li><li>Parte dell’unione civile: stessa aliquota e franchigia del coniuge (L. 76/2016, art. 1 c. 20). Convivente di fatto: 8% senza franchigia.</li>'));
    if (window.GBMotion) GBMotion.animateNumber($('tot-imp'), Math.round(t.totale + ic.totale), { format: eur, duration: 1400 });
  });

  // ---------- altezza per l'iframe ----------
  if (document.documentElement.classList.contains('embedded') && window.parent !== window) {
    var last = 0;
    var invia = function () {
      var height = Math.ceil(document.documentElement.getBoundingClientRect().height);
      if (height && height !== last) { last = height; window.parent.postMessage({ source: 'gb-calcolatore', type: 'height', height: height }, '*'); }
    };
    if ('ResizeObserver' in window) new ResizeObserver(invia).observe(document.body);
    window.addEventListener('load', invia); invia();
  }
})();
