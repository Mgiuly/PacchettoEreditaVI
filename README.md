# Eredità e nuda proprietà — Utility Giuliato&Battistin (Progetto 4)

File unico autonomo `pacchetto-eredita.html`. Il calcolo avviene tutto nel browser e nessun dato viene trasmesso: niente moduli di contatto, nessuna richiesta di rete, l'unica risorsa esterna è Google Fonts. Lingua: italiano. Dati verificati il **27/12/2026**; usufrutto e coefficienti il **31/12/2026**.

## Moduli

1. **Usufrutto e nuda proprietà.** Valore fiscale dell'usufrutto vitalizio o a termine e della nuda proprietà. Saggio al 3,40% (tasso legale 2027, sopra il minimo di legge del 2,5%) e prospetto dei coefficienti per il 2027.
2. **Quote ereditarie**, in due sotto-schede:
   - **Riserva e disponibile** (artt. 536–556 c.c.), con riunione fittizia delle donazioni e diritto di abitazione del coniuge;
   - **Senza testamento** (artt. 565–586 c.c.).

   Le parti dell'unione civile sono equiparate al coniuge (L. 76/2016).
3. **Imposte di successione (stima).** Aliquote e franchigie per beneficiario, disabilità grave, imposte ipotecaria e catastale, valore catastale calcolato dalla rendita.

## Avviso di validità

Il prospetto dei coefficienti in uso vale per atti e successioni **dal 1/1/2027**: saggio 3,40% (DM MEF 14/12/2026) e coefficienti del decreto MEF 24/12/2026, pubblicato sul sito del Dipartimento delle Finanze e in corso di pubblicazione in Gazzetta Ufficiale al 31/12/2026. La utility non calcola il regime precedente (2,5%, fino al 31/12/2026), che resta solo nei casi di prova. La pagina lo dichiara in testa ai risultati del modulo 1.

## Fonti, divergenze e interpretazioni

L'elenco completo, con URL ufficiali e date di verifica, è in **FONTI.md**. In sintesi:

- **Riferimenti normativi:** D.Lgs 123/2025, in vigore dal 1/1/2027, con il vecchio articolo tra parentesi. Il valore catastale in successione è all'art. 309, c. 6, D.Lgs 141/2026.
- **Divergenze dichiarate:**
  - la pagina Normattiva del vecchio prospetto mostra ancora una tabella al 3%: prevalgono il DM 24/12/2025 e l'Allegato 1 del D.Lgs 139/2024;
  - la scheda dell'Agenzia delle Entrate omette gli affini in linea retta alla riga del 6%: prevale la legge;
  - **gruppo catastale B: 168**, coefficiente finale 176,40. La divergenza della circolare 18/E (che riporta anche 140) è risolta da Marco e confermata dall'art. 309, c. 6, D.Lgs 141/2026.
- **Correzioni alla specifica iniziale:**
  - il tasso legale 2026 è 1,60%, non 2,5%;
  - il D.Lgs 123/2025 si applica dal 2027;
  - la L. 55/2024 non riguarda le successioni;
  - il coacervo successorio è abrogato dal 2025, quindi le donazioni non riducono la franchigia della successione.
- **Interpretazioni confermate da Marco (FONTI.md §6):**
  - il minimo di 200 € di ipotecaria e catastale si applica al totale della successione;
  - art. 571 c. 3: senza genitori, gli altri ascendenti prendono la quota di un genitore;
  - art. 582: agli ascendenti spetta almeno 1/4;
  - l'usufrutto a termine non supera il vitalizio;
  - il prospetto si ferma a 99 anni.

## Struttura

| File | Ruolo |
|---|---|
| `src/dati.js` | Blocco dati con fonte di ogni tabella |
| `src/motore.js` | Funzioni pure, quote come frazioni esatte, arrotondamento all'euro solo alla fine |
| `src/ui.js` | Interfaccia, stampa, altezza per l'iframe |
| `src/pagina.html`, `src/stile-base.css`, `src/stile.css` | Pagina; foglio comune copiato da `02-vendere-o-affittare`, più le regole della utility |
| `build.mjs` | Genera il file unico e blocca riferimenti esterni, trasmissioni di dati e la frase «valutazione gratuita» |
| `tests/casi.mjs` | 98 casi di accettazione con valori calcolati a mano: 67 originali (usufrutto e abitazione sul regime 2026) e 31 sul regime 2027 |
| `verifica/render.mjs` | Chrome senza finestra: compila i moduli, salva schermate (1280 e 390 px), PDF di stampa, prova iframe |

```
node build.mjs && node tests/casi.mjs && node verifica/render.mjs
```

## Incorporamento

In un iframe la pagina aggiunge la classe `embedded` su `<html>`, che nasconde intestazione e titolo. A ogni variazione di altezza invia `postMessage({source:'gb-calcolatore', type:'height', height})`, con lo stesso protocollo delle altre utility.

## Avvertenze in pagina

- Calcolo indicativo: non è un parere legale o fiscale, e per la pratica serve un notaio.
- La dichiarazione di successione è un adempimento separato, con imposta autoliquidata.
- Il valore fiscale della nuda proprietà è diverso dal prezzo di mercato.
- Restano fuori:
  - collazione e rappresentazione oltre il primo grado;
  - bollo e tasse ipotecarie;
  - riduzioni e detrazioni;
  - usufrutto congiuntivo e usufrutto a favore di società.

## Pubblicazione

Pubblicato su GitHub (`Mgiuly/PacchettoEreditaVI`, repository pubblico) con approvazione di Marco del 27/12/2026. La pagina si serve con `https://rawcdn.githack.com/Mgiuly/PacchettoEreditaVI/<hash completo del commit>/pacchetto-eredita.html`, sempre con l'hash e mai con il nome del ramo. A ogni nuovo commit cambia l'indirizzo: va aggiornato lo `src` dell'iframe nella pagina del sito che incorpora l'utility.

Aggiornamento atteso: quando il decreto MEF 24/12/2026 esce in Gazzetta, aggiungere numero e data a `DATI.usufrutto` (fonte e avviso) e a FONTI.md §1.3.
