const statoEl = document.getElementById("stato-ricette");
const testoRiepilogoEl = document.getElementById("testo-riepilogo");
const filtroVegEl = document.getElementById("filtro-ricette-veg");
const boxVuotoEl = document.getElementById("box-vuoto");
const sezionePronteEl = document.getElementById("sezione-pronte");
const grigliaPronteEl = document.getElementById("griglia-pronte");
const sezioneQuasiEl = document.getElementById("sezione-quasi");
const grigliaQuasiEl = document.getElementById("griglia-quasi");
const sezioneIdeeEl = document.getElementById("sezione-idee");
const grigliaIdeeEl = document.getElementById("griglia-idee");
const grigliaTutteEl = document.getElementById("griglia-tutte");

const ICONA_FOGLIA = `<svg class="icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
const ICONA_OROLOGIO = `<svg class="icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`;

let tutteRicette = [];
let relazioni = [];
let mappaAlimenti = new Map();

const SINONIMI = {
  riso: ["riso", "carnaroli", "arborio", "basmati", "risotto"],
  pasta: ["pasta", "spaghett", "penne", "rigaton", "fusill", "maccheron", "tagliatell", "farfall", "linguin", "bucatin", "tortellin", "gnocch"],
  macinato: ["macinat", "bovin", "manzo", "suino", "ragù", "ragu"],
  pomodoro: ["pomodor", "passata", "datterin", "ramat", "pelat", "polpa di pomodor"],
  ceci: ["ceci", "cecio"],
  lenticchie: ["lenticchi"],
  fagioli: ["fagiol", "borlott", "cannellin"],
  zucchine: ["zucchin"],
  melanzane: ["melanzan"],
  peperoni: ["peperon"],
  cetrioli: ["cetriol"],
  funghi: ["fungh", "champignon"],
  broccoli: ["broccol"],
  cavolfiore: ["cavolfior"],
  verza: ["verza"],
  cappuccio: ["cappuccio"],
  finocchi: ["finocch"],
  zucca: ["zucca"],
  spinaci: ["spinac"],
  bietole: ["bietol"],
  lattuga: ["lattug", "iceberg", "insalat"],
  cipolla: ["cipoll"],
  aglio: ["aglio"],
  patate: ["patat", "batat"],
  carote: ["carot"],
  uova: ["uov"],
  salsiccia: ["salsicc"],
  pollo: ["pollo"],
  tacchino: ["tacchin"],
  salmone: ["salmon"],
  tonno: ["tonno"],
  cozze: ["cozz"],
  alici: ["alici", "acciugh"],
  sarde: ["sarde"],
  gamberi: ["gamber"],
  calamari: ["calamar"],
  orata: ["orat"],
  merluzzo: ["merluzz", "nasell"],
  branzino: ["branzin", "spigol"],
  parmigiano: ["parmigian", "grana"],
  pecorino: ["pecorin"],
  ricotta: ["ricott"],
  mozzarella: ["mozzarell"],
  stracchino: ["stracchin", "crescenz"],
  latte: ["latte"],
  yogurt: ["yogurt"],
  prosciutto_crudo: ["prosciutto crudo"],
  prosciutto_cotto: ["prosciutto cotto"],
  bresaola: ["bresaol"],
  pane: ["pane", "panin", "bruschett", "ciabatt"],
  focaccia: ["focacc"],
  pizza_bianca: ["pizza bianca"],
  mele: ["mela", "mele"],
  pere: ["pera", "pere"],
  banane: ["banan"],
  arance: ["aranc"],
  clementine: ["clementin", "mandarin"],
  limone: ["limon"],
  kiwi: ["kiwi"],
  fragole: ["fragol"],
  pesche: ["pesca", "pesche"],
  albicocche: ["albicocc"],
  ciliegie: ["cilieg"],
  uva: ["uva"],
  prugne: ["prugn", "susin"],
  melone: ["melon"],
  anguria: ["anguri", "cocomer"],
  fichi: ["fichi", "fico"],
  avocado: ["avocad"],
  noci: ["noce", "noci"],
  mandorle: ["mandorl"],
  pistacchi: ["pistacch"],
  radicchio: ["radicchi"],
  lonza: ["lonza", "maial"],
  spezzatino: ["spezzatin"]
};

const PAROLE_RICETTA_NON_VEG = [
  "macinato", "ragù", "polpette", "salsiccia", "salmone", "tonno", "cozze", "gamberi",
  "calamari", "orata", "merluzzo", "branzino", "alici", "sarde", "pollo",
  "tacchino", "manzo", "vitello", "lonza", "spezzatino", "prosciutto", "bresaola", "hamburger"
];

function ricettaEVeg(r) {
  if (r.vegetariana === false) return false;
  const titolo = (r.titolo || "").toLowerCase();
  if (PAROLE_RICETTA_NON_VEG.some(p => titolo.includes(p))) return false;
  return r.vegetariana === true;
}

function trovaGruppi(testo) {
  const t = (testo || "").toLowerCase();
  const trovati = new Set();

  // Esclusioni esplicite per evitare falsi positivi come "Patate comuni a pasta gialla" -> gruppo "pasta"
  const ePatataPastaColorata = t.includes("patat") && /pasta\s+(gialla|bianca|rossa|soda)/i.test(t);

  for (const [gruppo, parole] of Object.entries(SINONIMI)) {
    if (gruppo === "pasta" && ePatataPastaColorata) continue;

    const match = parole.some(p => {
      const re = new RegExp(`(^|[^a-zàèéìòù])${p}`, "i");
      return re.test(t);
    });
    if (match) trovati.add(gruppo);
  }
  return trovati;
}

function matchaIngrediente(nomeIngrediente, itemCarrello) {
  const ingLow = nomeIngrediente.toLowerCase();
  const itemLow = (itemCarrello.nome || "").toLowerCase();
  if (itemCarrello.tipo === "fresco" && itemLow === ingLow) return true;
  if (itemCarrello.tipo === "fresco") return false;
  const gruppiIng = trovaGruppi(ingLow);
  const gruppiItem = trovaGruppi(itemLow);
  for (const g of gruppiIng) {
    if (gruppiItem.has(g)) return true;
  }
  return false;
}

function renderCardRicetta(r, stato) {
  let badge = `<span class="badge">Ricettario</span>`;
  let classeExtra = "";
  if (stato === "pronta") {
    badge = `<span class="badge badge-green">Pronta subito!</span>`;
    classeExtra = "card-ready";
  } else if (stato === "quasi") {
    badge = `<span class="badge badge-amber">Manca 1 ingrediente</span>`;
    classeExtra = "card-almost";
  } else if (stato === "idea") {
    badge = `<span class="badge badge-slate">Usa i tuoi ingredienti</span>`;
    classeExtra = "card-idea";
  }

  const haiHtml = (stato === "pronta" || stato === "quasi" || stato === "idea") && r.presentiNomi.length > 0
    ? `<p style="margin:0.45rem 0 0; font-size:0.8rem; color:var(--veg);"><strong>Hai già:</strong> ${window.escapeHtml(r.presentiNomi.join(", "))}</p>`
    : "";

  const mancaHtml = (stato === "quasi" || stato === "idea") && r.mancantiNomi.length > 0
    ? `<p style="margin:0.15rem 0 0; font-size:0.8rem; color:var(--amber);"><strong>Ti manca:</strong> ${window.escapeHtml(r.mancantiNomi.join(", "))}</p>`
    : "";

  return `
    <article class="card ${classeExtra}" style="display:flex; flex-direction:column; gap:0.48rem;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.35rem;">
        <div style="display:flex; flex-wrap:wrap; gap:0.3rem;">
          ${badge}
          ${ricettaEVeg(r) ? `<span class="badge badge-green">${ICONA_FOGLIA} Veg</span>` : ""}
        </div>
        <span class="mono" style="display:inline-flex; align-items:center; gap:0.22rem; font-size:0.78rem; color:var(--ink-muted);">
          ${ICONA_OROLOGIO} ~${r.tempo_min} min
        </span>
      </div>
      <h3 style="margin:0;">${window.escapeHtml(r.titolo)}</h3>
      <p style="margin:0; font-size:0.86rem; color:var(--ink-muted);">${window.escapeHtml(r.difficolta)} · ${window.escapeHtml(r.descrizione)}</p>
      ${haiHtml}
      ${mancaHtml}
    </article>
  `;
}

function renderPagina() {
  const carrello = window.leggiCarrello();
  const soloVeg = filtroVegEl.checked;

  testoRiepilogoEl.innerHTML = carrello.length > 0
    ? `Nel carrello hai <strong>${carrello.length}</strong> ${carrello.length === 1 ? "prodotto" : "prodotti"} (tra freschi e confezionati).`
    : `Il carrello è vuoto: aggiungi degli ingredienti in Spesa per ricevere consigli mirati.`;

  const valutate = tutteRicette
    .filter(r => !soloVeg || ricettaEVeg(r))
    .map(r => {
      const richiestiIds = relazioni.filter(rel => rel.ricetta_id === r.id).map(rel => rel.alimento_id);
      const richiestiNomi = richiestiIds.map(id => mappaAlimenti.get(id)).filter(Boolean);
      const presentiNomi = richiestiNomi.filter(nomeIng => carrello.some(item => matchaIngrediente(nomeIng, item)));
      const mancantiNomi = richiestiNomi.filter(nomeIng => !carrello.some(item => matchaIngrediente(nomeIng, item)));
      return { ...r, richiestiNomi, presentiNomi, mancantiNomi };
    })
    .sort((a, b) => b.presentiNomi.length - a.presentiNomi.length || a.mancantiNomi.length - b.mancantiNomi.length || a.tempo_min - b.tempo_min);

  const pronte = carrello.length > 0 ? valutate.filter(r => r.presentiNomi.length > 0 && r.mancantiNomi.length === 0) : [];
  const quasi = carrello.length > 0 ? valutate.filter(r => r.presentiNomi.length > 0 && r.mancantiNomi.length === 1) : [];
  const idee = carrello.length > 0 ? valutate.filter(r => r.presentiNomi.length > 0 && r.mancantiNomi.length >= 2) : [];

  sezionePronteEl.hidden = pronte.length === 0;
  sezioneQuasiEl.hidden = quasi.length === 0;
  sezioneIdeeEl.hidden = idee.length === 0;

  if (carrello.length === 0) {
    boxVuotoEl.hidden = false;
    boxVuotoEl.className = "status-box";
    boxVuotoEl.innerHTML = `Aggiungi almeno un alimento in <a href="pianificatore.html" style="color:var(--forest); font-weight:700;">Spesa</a> per sbloccare le ricette consigliate.`;
  } else if (pronte.length === 0 && quasi.length === 0 && idee.length === 0) {
    boxVuotoEl.hidden = false;
    boxVuotoEl.className = "status-box status-warn";
    boxVuotoEl.textContent = "Nessuna ricetta collegata ai prodotti attuali. Prova ad aprire il ricettario qui sotto o ad aggiungere un ingrediente fresco.";
  } else {
    boxVuotoEl.hidden = true;
  }

  grigliaPronteEl.innerHTML = pronte.map(r => renderCardRicetta(r, "pronta")).join("");
  grigliaQuasiEl.innerHTML = quasi.map(r => renderCardRicetta(r, "quasi")).join("");
  grigliaIdeeEl.innerHTML = idee.map(r => renderCardRicetta(r, "idea")).join("");
  grigliaTutteEl.innerHTML = valutate.map(r => renderCardRicetta(r, "base")).join("");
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
