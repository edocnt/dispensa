const statoEl = document.getElementById("stato-ricette");
const testoRiepilogoEl = document.getElementById("testo-riepilogo");
const filtroVegEl = document.getElementById("filtro-ricette-veg");
const grigliaCompatibiliEl = document.getElementById("griglia-ricette-compatibili");
const grigliaTutteEl = document.getElementById("griglia-ricette-tutte");
const conteggioAltreEl = document.getElementById("conteggio-altre");

const ICONA_FOGLIA = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
const ICONA_OROLOGIO = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`;

let tutteRicette = [];
let relazioni = [];
let mappaAlimenti = new Map();

const SINONIMI = {
  cereale: ["riso", "pasta", "spaghetti", "penne", "rigatoni", "fusilli", "maccheroni", "tagliatelle", "farfalle", "linguine", "bucatini"],
  macinato: ["macinato", "bovino", "manzo", "suino", "ragù", "ragu"],
  pomodoro: ["pomodor", "passata", "datterin", "ramat", "pelat", "polpa"],
  ceci: ["ceci", "cecio"],
  lenticchie: ["lenticchi"],
  fagioli: ["fagiol", "borlott", "cannellin"],
  zucchine: ["zucchin"],
  melanzane: ["melanzan"],
  funghi: ["fungh", "champignon"],
  broccoli: ["broccol"],
  zucca: ["zucca"],
  spinaci: ["spinac"],
  cipolla: ["cipoll"],
  aglio: ["agli"],
  patate: ["patat"],
  carote: ["carot"],
  uova: ["uov"],
  salsiccia: ["salsicc"],
  pollo: ["poll"],
  salmone: ["salmon"],
  cozze: ["cozz"],
  gamberi: ["gamber"],
  calamari: ["calamar"],
  orata: ["orat"],
  merluzzo: ["merluzz", "nasell"],
  branzino: ["branzin", "spigol"],
  parmigiano: ["parmigian", "grana"],
  ricotta: ["ricott"],
  mozzarella: ["mozzarell"],
  pane: ["pane", "panin", "bruschett", "ciabatt"],
  mele: ["mela", "mele"],
  noci: ["noce", "noci"],
  radicchio: ["radicchi"],
  limone: ["limon"],
  lonza: ["lonza", "maial"],
  spezzatino: ["spezzatin"]
};

const PAROLE_RICETTA_NON_VEG = ["macinato", "ragù", "polpette", "salsiccia", "salmone", "cozze", "gamberi", "calamari", "orata", "merluzzo", "branzino", "pollo", "manzo", "lonza", "spezzatino"];

function ricettaEVeg(r) {
  if (r.vegetariana === false) return false;
  const titolo = (r.titolo || "").toLowerCase();
  if (PAROLE_RICETTA_NON_VEG.some(p => titolo.includes(p))) return false;
  return r.vegetariana === true;
}

function trovaGruppi(testo) {
  const t = (testo || "").toLowerCase();
  const trovati = new Set();
  for (const [gruppo, parole] of Object.entries(SINONIMI)) {
    if (parole.some(p => t.includes(p))) trovati.add(gruppo);
  }
  return trovati;
}

function matchaIngrediente(nomeIngrediente, itemCarrello) {
  if (itemCarrello.tipo === "fresco" && itemCarrello.nome.toLowerCase() === nomeIngrediente.toLowerCase()) {
    return true;
  }
  const gruppiIng = trovaGruppi(nomeIngrediente);
  const gruppiItem = trovaGruppi(itemCarrello.nome);
  for (const g of gruppiIng) {
    if (gruppiItem.has(g)) return true;
  }
  return false;
}

function renderCardRicetta(r, stato) {
  let badge = `<span class="badge">Ricettario</span>`;
  let accento = "";
  if (stato === "pronta") {
    badge = `<span class="badge badge-green">Pronta subito!</span>`;
    accento = "card-accent-green";
  } else if (stato === "quasi") {
    badge = `<span class="badge badge-orange">Manca 1 ingrediente</span>`;
    accento = "card-accent-amber";
  }

  const mancantiHtml = r.mancantiNomi.length > 0 && stato === "quasi"
    ? `<p style="margin:0.45rem 0 0; font-size:0.84rem; color:#9c4211;"><strong>Ti manca:</strong> ${r.mancantiNomi[0]}</p>`
    : "";

  return `
    <article class="card ${accento}" style="display:flex; flex-direction:column; gap:0.55rem;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.4rem;">
        <div style="display:flex; flex-wrap:wrap; gap:0.35rem;">
          ${badge}
          ${ricettaEVeg(r) ? `<span class="badge badge-green">${ICONA_FOGLIA} Veg</span>` : ""}
        </div>
        <span class="mono" style="display:inline-flex; align-items:center; gap:0.25rem; font-size:0.8rem; color:var(--colore-testo-tenue);">
          ${ICONA_OROLOGIO} ~${r.tempo_min} min
        </span>
      </div>
      <h3 style="margin:0;">${r.titolo}</h3>
      <p style="margin:0; font-size:0.87rem; color:var(--colore-testo-tenue);">${r.difficolta} · ${r.descrizione}</p>
      ${mancantiHtml}
    </article>
  `;
}

function renderPagina() {
  const carrello = window.leggiCarrello();
  const soloVeg = filtroVegEl.checked;

  if (carrello.length > 0) {
    testoRiepilogoEl.innerHTML = `Nel tuo carrello hai <strong>${carrello.length}</strong> ${carrello.length === 1 ? "prodotto" : "prodotti"} (tra freschi e confezionati).`;
  } else {
    testoRiepilogoEl.innerHTML = `Il carrello è vuoto: aggiungi degli ingredienti nella sezione Spesa per ricevere consigli mirati.`;
  }

  const valutate = tutteRicette
    .filter(r => !soloVeg || ricettaEVeg(r))
    .map(r => {
      const richiestiIds = relazioni.filter(rel => rel.ricetta_id === r.id).map(rel => rel.alimento_id);
      const richiestiNomi = richiestiIds.map(id => mappaAlimenti.get(id)).filter(Boolean);
      const mancantiNomi = richiestiNomi.filter(nomeIng => !carrello.some(item => matchaIngrediente(nomeIng, item)));
      const presenti = richiestiNomi.length - mancantiNomi.length;
      const rapporto = richiestiNomi.length > 0 ? presenti / richiestiNomi.length : 0;
      return { ...r, richiestiNomi, mancantiNomi, presenti, rapporto };
    });

  valutate.sort((a, b) => {
    if (a.mancantiNomi.length !== b.mancantiNomi.length) return a.mancantiNomi.length - b.mancantiNomi.length;
    if (b.rapporto !== a.rapporto) return b.rapporto - a.rapporto;
    return a.tempo_min - b.tempo_min;
  });

  const compatibili = valutate.filter(r => r.presenti >= 1 && r.mancantiNomi.length <= 1);
  if (carrello.length === 0) {
    grigliaCompatibiliEl.innerHTML = `
      <div class="status-box" style="grid-column: 1 / -1; margin:0;">
        Aggiungi almeno un alimento in <a href="pianificatore.html" style="color:var(--colore-primario); font-weight:700;">Spesa</a> per vedere qui le ricette consigliate.
      </div>
    `;
  } else if (compatibili.length === 0) {
    grigliaCompatibiliEl.innerHTML = `
      <div class="status-box status-warn" style="grid-column: 1 / -1; margin:0;">
        Nessuna ricetta pronta con questi ingredienti. Prova ad aggiungere verdure di base, uova, riso o pasta.
      </div>
    `;
  } else {
    grigliaCompatibiliEl.innerHTML = compatibili
      .map(r => renderCardRicetta(r, r.mancantiNomi.length === 0 ? "pronta" : "quasi"))
      .join("");
  }

  conteggioAltreEl.textContent = String(valutate.length);
  grigliaTutteEl.innerHTML = valutate
    .map(r => renderCardRicetta(r, "base"))
    .join("");
}

async function caricaRicette() {
  try {
    const [resRicette, resRel, resAlimenti] = await Promise.all([
      window.db.from("ricette").select("*").order("tempo_min"),
      window.db.from("ricette_alimenti").select("*"),
      window.db.from("alimenti").select("id, nome")
    ]);

    if (resRicette.error || resRel.error || resAlimenti.error) {
      throw new Error("Errore di risposta dal database");
    }

    tutteRicette = resRicette.data || [];
    relazioni = resRel.data || [];
    mappaAlimenti = new Map((resAlimenti.data || []).map(a => [a.id, a.nome]));

    statoEl.style.display = "none";
    renderPagina();
  } catch (err) {
    console.error(err);
    statoEl.textContent = "Impossibile caricare le ricette al momento. Riprova più tardi.";
    statoEl.className = "status-box status-error";
  }
}

filtroVegEl.addEventListener("change", renderPagina);
caricaRicette();
