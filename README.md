# Dispensa

Sito web realizzato per il progetto d'esame di **Ipermedia e AI** e pubblicato tramite GitHub Pages[span_1](start_span)[span_1](end_span).

## A chi si rivolge e cosa si può fare
**Dispensa** si rivolge a chi cucina a casa e vuole ridurre gli sprechi partendo da ciò che ha già in frigo o in armadietto. Chi visita il sito può:
1. Inserire gli ingredienti **freschi e sfusi** (caricati da database Supabase) e i **prodotti confezionati** (cercati tramite API Open Food Facts per nome o codice a barre) che vuole finire, tenendo d'occhio quantità, impatto ambientale stimato e macro-nutrienti.
2. Consultare la pagina **Ricette** per scoprire i piatti realizzabili subito, quelli a cui manca un solo ingrediente o le idee abbinabili, con la stima del costo dei soli ingredienti mancanti in base al numero di porzioni.
3. **Copiare nelle note** o **esportare in CSV** la singola ricetta con la lista degli ingredienti già presenti e di quelli da acquistare.

## Struttura del sito
* `index.html` — Presentazione del progetto e flusso in 3 passaggi.
* `pianificatore.html` (`pianificatore.js`) — Gestione della dispensa (*Freschi e sfusi* e *Confezionati*).
* `ricette.html` (`ricette.js`) — Abbinamento ricette, filtri, calcolo mancanti ed esportazione.
* `style.css` — Stili condivisi, palette colori e font definiti una sola volta.
* `app.js` — Configurazione Supabase, gestione `localStorage` e utility comuni.
* `dati/SCHEMA.md` — Scheda dati e diagramma relazionale (Mermaid).
* `progettazione/resoconto-ai.md` — Resoconto delle sessioni di lavoro con l'AI.
* `progettazione/moodboard.pdf` — Moodboard e scelte visive.

## Tecnologie e librerie da CDN
Il sito è sviluppato solo in **HTML, CSS e JavaScript** senza framework né passaggi di build[span_2](start_span)[span_2](end_span). Librerie caricate da CDN:
* **Supabase JS (`@supabase/supabase-js@2`)**: interroga il database relazionale online (`alimenti`, `ricette`, `ricette_alimenti`) così i dati si aggiornano senza toccare l'HTML[span_3](start_span)[span_3](end_span).
* **Chart.js (`chart.js@4`)**: genera il grafico ad anello dei macro-nutrienti (proteine, carboidrati, grassi) degli ingredienti inseriti in dispensa.
* **Papa Parse (`papaparse@5`)**: converte in file `.csv` scaricabile la lista ingredienti della singola ricetta in `ricette.html`[span_4](start_span)[span_4](end_span).

## Fonti, API e licenze
* **Prodotti confezionati:** API pubblica di [Open Food Facts](https://world.openfoodfacts.org/), rilasciata sotto licenza **ODbL** (Open Database License).
* **Caratteri web:** *Plus Jakarta Sans* e *DM Mono* tramite [Google Fonts](https://fonts.google.com/) (licenza **SIL Open Font License 1.1**).
* **Icone:** SVG inline realizzati su misura per l'interfaccia.
* **Dati freschi, prezzi medi e ricette:** inseriti in modo strutturato su Supabase a scopo didattico (valori e tempi puramente indicativi).

## Lavoro con l'AI
* **Strumento e modello usati:** Gemini (chat di supporto per progettazione dell'interfaccia, refactoring HTML/CSS/JS, integrazione API e stesura della documentazione)[span_5](start_span)[span_5](end_span).
* Il dettaglio delle richieste, delle modifiche e delle verifiche è documentato in [`progettazione/resoconto-ai.md`](progettazione/resoconto-ai.md)[span_6](start_span)[span_6](end_span).
