# Scheda Dati — Dispensa

I dati strutturati del sito sono ospitati su **Supabase** (PostgreSQL) e interrogati via client JavaScript (`@supabase/supabase-js@2`) direttamente dal browser, così i contenuti si aggiornano senza modificare il codice HTML[span_1](start_span)[span_1](end_span).

In aggiunta, la scheda *Confezionati* di `pianificatore.html` interroga l'API pubblica di **Open Food Facts** (ricerca testuale e per codice a barre) per aggiungere prodotti confezionati non presenti nel database locale[span_2](start_span)[span_2](end_span).

---

## Entità, campi e chiavi

### 1. `alimenti`
Contiene il catalogo degli ingredienti freschi e sfusi con prezzi medi, porzioni di riferimento, impatto ambientale e valori nutrizionali.

| Campo | Tipo | Esempio | Note |
|---|---|---|---|
| `id` | `integer` | `1` | **PK** (Chiave primaria) |
| `nome` | `text` | `"Zucchine"` | Nome visualizzato dell'alimento |
| `categoria` | `text` | `"Verdura"` | Reparto usato per il filtro |
| `unita` | `text` | `"kg"` / `"l"` | Unità di misura base per prezzo e quantità |
| `prezzo_medio` | `numeric` | `2.50` | Prezzo medio per unità base (`€/kg` o `€/l`) |
| `porzione_g` | `integer` | `150` | Porzione standard in grammi o ml |
| `co2_kg` | `numeric` | `0.40` | Impatto stimato in kg CO₂ per kg/l |
| `kcal_100g` | `numeric` | `16` | Energia per 100 g / 100 ml |
| `proteine_100g` | `numeric` | `1.3` | Proteine (g per 100 g/ml) |
| `carboidrati_100g` | `numeric` | `1.4` | Carboidrati (g per 100 g/ml) |
| `grassi_100g` | `numeric` | `0.1` | Grassi (g per 100 g/ml) |
| `vegetariano` | `boolean` | `true` | Flag per il filtro vegetariano |

### 2. `ricette`
Contiene l'elenco delle ricette suggeribili in base agli ingredienti presenti in dispensa.

| Campo | Tipo | Esempio | Note |
|---|---|---|---|
| `id` | `integer` | `1` | **PK** (Chiave primaria) |
| `titolo` | `text` | `"Pasta con zucchine"` | Titolo della ricetta |
| `descrizione` | `text` | `"Primo veloce e leggero"` | Breve descrizione nella card |
| `tempo_min` | `integer` | `20` | Tempo di preparazione stimato (minuti) |
| `difficolta` | `text` | `"Facile"` | Livello di difficoltà |
| `vegetariana` | `boolean` | `true` | Flag per il filtro vegetariano |

### 3. `ricette_alimenti`
Tabella ponte (*molti-a-molti*) che collega ogni ricetta agli ingredienti freschi richiesti.

| Campo | Tipo | Esempio | Note |
|---|---|---|---|
| `ricetta_id` | `integer` | `1` | **FK** → `ricette.id` |
| `alimento_id` | `integer` | `12` | **FK** → `alimenti.id` |

*(Nota: verifica e inserisci il numero esatto di righe di `alimenti`, `ricette` e `ricette_alimenti` dal Table Editor di Supabase prima della consegna[span_3](start_span)[span_3](end_span).)*

---

## Quantità e aggiornamento

* **Quantità:** `[inserisci numero righe alimenti]` alimenti, `[inserisci numero righe ricette]` ricette, `[inserisci numero righe ricette_alimenti]` associazioni.
* **Chi aggiorna i dati e come:** l'autore del progetto tramite la dashboard web di Supabase (Table Editor), senza dover ripubblicare i file HTML/JS su GitHub Pages[span_4](start_span)[span_4](end_span).

---

## Che cosa mostra la pagina

* **`pianificatore.html`:** carica `alimenti` per mostrare il catalogo filtrabile (testo, reparto, vegetariano) e permettere all'utente di inserire in dispensa ciò che ha già in casa; stima l'impatto CO₂ (equivalente in km in auto a benzina) e i macro-nutrienti totali.
* **`ricette.html`:** carica `ricette`, `ricette_alimenti` e `alimenti`, li incrocia con lo stato salvato nel browser (`localStorage`) e divide i risultati in *Pronte subito*, *Quasi pronte (manca 1 ingrediente)*, *Idee con i tuoi ingredienti* e *Ricettario completo*, calcolando il costo stimato dei soli ingredienti mancanti e permettendo di copiare nelle note o esportare in CSV la singola ricetta.

---

## Schema relazionale (Mermaid)

```mermaid
erDiagram
    RICETTE ||--o{ RICETTE_ALIMENTI : richiede
    ALIMENTI ||--o{ RICETTE_ALIMENTI : usato_in

    ALIMENTI {
        int id PK
        text nome
        text categoria
        text unita
        numeric prezzo_medio
        int porzione_g
        numeric co2_kg
        numeric kcal_100g
        numeric proteine_100g
        numeric carboidrati_100g
        numeric grassi_100g
        boolean vegetariano
    }

    RICETTE {
        int id PK
        text titolo
        text descrizione
        int tempo_min
        text difficolta
        boolean vegetariana
    }

    RICETTE_ALIMENTI {
        int ricetta_id PK, FK
        int alimento_id PK, FK
    }
