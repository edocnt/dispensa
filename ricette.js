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

const TAG_OFF_TO_GRUPPO = {
  "en:pastas": "pasta", "en:dry-pastas": "pasta", "en:fresh-pastas": "pasta",
  "en:spaghetti": "pasta", "en:penne": "pasta", "en:fusilli": "pasta",
  "en:rigatoni": "pasta", "en:gnocchi": "pasta",
  "en:rices": "riso", "en:white-rices": "riso", "en:basmati-rices": "riso",
  "en:carnaroli-rices": "riso", "en:arborio-rices": "riso",
  "en:tomatoes": "pomodoro", "en:tomato-sauces": "pomodoro",
  "en:tomato-purees": "pomodoro", "en:canned-tomatoes": "pomodoro",
  "en:tunas": "tonno", "en:canned-tunas": "tonno",
  "en:salmons": "salmone", "en:smoked-salmons": "salmone",
  "en:chickpeas": "ceci", "en:lentils": "lenticchie",
  "en:beans": "fagioli", "en:white-beans": "fagioli", "en:borlotti-beans": "fagioli",
  "en:eggs": "uova", "en:milks": "latte",
  "en:yogurts": "yogurt", "en:greek-style-yogurts": "yogurt",
  "en:mozzarella": "mozzarella", "en:ricotta": "ricotta",
  "en:parmesan": "parmigiano", "en:grana-padano": "parmigiano", "en:pecorino": "pecorino",
  "en:breads": "pane", "en:whole-wheat-breads": "pane", "en:focaccia": "focaccia",
  "en:potatoes": "patate", "en:onions": "cipolla", "en:garlics": "aglio",
  "en:carrots": "carote", "en:zucchini": "zucchine", "en:eggplants": "melanzane",
  "en:bell-peppers": "peperoni", "en:mushrooms": "funghi", "en:spinach": "spinaci",
  "en:chicken": "pollo", "en:turkey": "tacchino",
  "en:walnuts": "noci", "en:almonds": "mandorle", "en:pistachios": "pistacchi",
  "en:apples": "mele", "en:pears": "pere", "en:bananas": "banane",
  "en:oranges": "arance", "en:lemons": "limone", "en:kiwis": "kiwi",
  "en:strawberries": "fragole"
};

const SINONIMI = {
  riso: ["riso", "carnaroli", "arborio", "basmati", "risotto"],
  pasta: ["pasta", "spaghett", "penne", "rigaton", "fusill", "maccheron", "tagliatell", "farfall", "linguin", "bucatin", "tortellin", "gnocch", "mezze maniche", "conchigl", "trofie", "orecchiett"],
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

const PRODOTTI_COMPOSTI_O_SNACK = [
  "hamburger", "burger", "cotolett", "polpett", "bastoncini", "nuggets",
  "pizza", "piadina", "panino", "tramezzin", "lasagn", "cannellon",
  "biscott", "merendin", "patatin", "chips", "snack", "cracker", "tarall",
  "tè ", "the ", "succo", "bevanda", "bibita", "gelato", "torta", "dolce",
  "caramell", "cioccolat", "crema spalmabile", "zuppa pronta", "minestrone"
];

const PAROLE_RICETTA_NON_VEG = [
  "macinato", "ragù", "polpette", "salsiccia", "salmone", "tonno", "cozze", "gamberi",
  "calamari", "orata", "merluzzo", "branzino", "alici", "sarde", "pollo",
  "tacchino", "manzo", "vitello", "lonza", "spezzatino", "prosciutto", "bresaola", "hamburger"
];

function formattaEuro(val) {
  return Number(val || 0).toLocaleString("it-IT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " €";
}

function costoPorzioneIngrediente(alimento, numPersone) {
  const prezzoKg = Number(alimento.prezzo_medio);
  const porzioneG = Number(alimento.porzione_g) || 100;
  if (!prezzoKg || isNaN(prezzoKg)) return 0;
  return (porzioneG / 1000) * prezzoKg * numPersone;
}

function ricettaEVeg(r) {
  if (r.vegetariana === false) return false;
  const titolo = (r.titolo || "").toLowerCase();
  if (PAROLE_RICETTA_NON_VEG.some(p => titolo.includes(p))) return false;
  return r.vegetariana === true;
}

function eProdottoCompostoOSnack(testo) {
  const t = (testo || "").toLowerCase();
  return PRODOTTI_COMPOSTI_O_SNACK.some(parola => t.includes(parola));
}

function trovaGruppi(testo, categorieTags = [], eConfezionato = false) {
  const t = (testo || "").toLowerCase();
  const trovati = new Set();

  if (Array.isArray(categorieTags)) {
    for (const tag of categorieTags) {
      const gruppo = TAG_OFF_TO_GRUPPO[tag];
      if (gruppo) trovati.add(gruppo);
    }
  }

  if (eConfezionato && eProdottoCompostoOSnack(t)) {
    return trovati;
  }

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
  const gruppiIng = trovaGruppi(ingLow, [], false);
  const gruppiItem = trovaGruppi(itemLow, itemCarrello.categorie, true);
  for (const g of gruppiIng) {
    if (gruppiItem.has(g)) return true;
  }
  return false;
}

function renderCardRicetta(r, stato, numPersone) {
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

  const labelPersone = numPersone === 1 ? "1 pers." : `${numPersone} pers.`;
  let bloccoPrezzo = "";

  if (stato === "pronta") {
    bloccoPrezzo = `
      <div style="margin-top:0.35rem; padding:0.42rem 0.6rem; border-radius:8px; background:var(--veg-soft); display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <span style="font-size:0.76rem; font-weight:700; color:var(--veg);">Da aggiungere</span>
        <span class="mono" style="font-size:0.86rem; font-weight:700; color:var(--veg);">0,00 €</span>
      </div>`;
  } else if (stato === "quasi" || stato === "idea") {
    bloccoPrezzo = `
      <div style="margin-top:0.35rem; padding:0.42rem 0.6rem; border-radius:8px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <span style="font-size:0.74rem; color:var(--ink-muted);">Stima mancanti (${labelPersone})</span>
        <span class="mono" style="font-size:0.86rem; font-weight:700; color:var(--forest-dark);">~${formattaEuro(r.costoMancanti)}</span>
      </div>`;
  } else if (r.costoTotale > 0) {
    bloccoPrezzo = `
      <div style="margin-top:0.35rem; padding:0.42rem 0.6rem; border-radius:8px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <span style="font-size:0.74rem; color:var(--ink-muted);">Stima porzione (${labelPersone})</span>
        <span class="mono" style="font-size:0.84rem; font-weight:700; color:var(--ink);">~${formattaEuro(r.costoTotale)}</span>
      </div>`;
  }

  const haiHtml = (stato === "pronta" || stato === "quasi" || stato === "idea") && r.presentiNomi.length > 0
    ? `<p style="margin:0.35rem 0 0; font-size:0.8rem; color:var(--veg);"><strong>Hai già:</strong> ${window.escapeHtml(r.presentiNomi.join(", "))}</p>`
    : "";

  const mancaHtml = (stato === "quasi" || stato === "idea") && r.mancantiNomi.length > 0
    ? `<p style="margin:0.12rem 0 0; font-size:0.8rem; color:var(--amber);"><strong>Ti manca:</strong> ${window.escapeHtml(r.mancantiNomi.join(", "))}</p>`
    : "";

  return `
    <article class="card ${classeExtra}" style="display:flex; flex-direction:column; gap:0.42rem;">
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
      ${bloccoPrezzo}
    </article>
  `;
}

function renderPagina() {
  const carrello = window.leggiCarrello();
  const numPersone = typeof window.leggiPersone === "function" ? window.leggiPersone() : 1;
  const soloVeg = filtroVegEl.checked;
  const confezionati = carrello.filter(item => item.tipo !== "fresco");

  testoRiepilogoEl.innerHTML = carrello.length > 0
    ? `In dispensa hai <strong>${carrello.length}</strong> ${carrello.length === 1 ? "prodotto" : "prodotti"}. I costi dei mancanti sono stimati a porzione per <strong>${numPersone}</strong> ${numPersone === 1 ? "persona" : "persone"}.`
    : `La dispensa è vuota: aggiungi ciò che hai già in casa per vedere cosa cucinare e quanto ti manca da spendere.`;

  const valutate = tutteRicette
    .filter(r => !soloVeg || ricettaEVeg(r))
    .map(r => {
      const richiestiObj = relazioni
        .filter(rel => rel.ricetta_id === r.id)
        .map(rel => mappaAlimenti.get(rel.alimento_id))
        .filter(Boolean);

      const presentiObj = richiestiObj.filter(ing => carrello.some(item => matchaIngrediente(ing.nome, item)));
      const mancantiObj = richiestiObj.filter(ing => !carrello.some(item => matchaIngrediente(ing.nome, item)));

      const costoTotale = richiestiObj.reduce((sum, ing) => sum + costoPorzioneIngrediente(ing, numPersone), 0);
      const costoMancanti = mancantiObj.reduce((sum, ing) => sum + costoPorzioneIngrediente(ing, numPersone), 0);

      const presentiNomi = presentiObj.map(ing => ing.nome);
      const mancantiNomi = mancantiObj.map(ing => ing.nome);

      const gruppiRicetta = trovaGruppi(`${r.titolo || ""} ${r.descrizione || ""}`, [], false);
      const matchConfezionati = [];
      for (const item of confezionati) {
        const gruppiItem = trovaGruppi(item.nome, item.categorie, true);
        for (const g of gruppiItem) {
          if (gruppiRicetta.has(g)) {
            if (!matchConfezionati.includes(item.nome)) matchConfezionati.push(item.nome);
            break;
          }
        }
      }

      const tuttiPresenti = [...presentiNomi];
      for (const nomeConf of matchConfezionati) {
        if (!tuttiPresenti.some(p => p.toLowerCase() === nomeConf.toLowerCase())) {
          tuttiPresenti.push(nomeConf);
        }
      }

      return {
        ...r,
        presentiNomi: tuttiPresenti,
        mancantiNomi,
        costoTotale,
        costoMancanti
      };
    })
    .sort((a, b) =>
      b.presentiNomi.length - a.presentiNomi.length ||
      a.mancantiNomi.length - b.mancantiNomi.length ||
      a.costoMancanti - b.costoMancanti ||
      a.tempo_min - b.tempo_min
    );

  const pronte = carrello.length > 0 ? valutate.filter(r => r.presentiNomi.length > 0 && r.mancantiNomi.length === 0) : [];
  const quasi = carrello.length > 0 ? valutate.filter(r => r.presentiNomi.length > 0 && r.mancantiNomi.length === 1) : [];
  const idee = carrello.length > 0 ? valutate.filter(r => r.presentiNomi.length > 0 && r.mancantiNomi.length >= 2) : [];

  sezionePronteEl.hidden = pronte.length === 0;
  sezioneQuasiEl.hidden = quasi.length === 0;
  sezioneIdeeEl.hidden = idee.length === 0;

  if (carrello.length === 0) {
    boxVuotoEl.hidden = false;
    boxVuotoEl.className = "status-box";
    boxVuotoEl.innerHTML = `Aggiungi almeno un alimento in <a href="pianificatore.html" style="color:var(--forest); font-weight:700;">La mia dispensa</a> per sbloccare le ricette consigliate.`;
  } else if (pronte.length === 0 && quasi.length === 0 && idee.length === 0) {
    boxVuotoEl.hidden = false;
    boxVuotoEl.className = "status-box status-warn";
    boxVuotoEl.textContent = "Nessuna ricetta collegata ai prodotti attuali. Prova ad aprire il ricettario qui sotto o ad aggiungere un ingrediente fresco.";
  } else {
    boxVuotoEl.hidden = true;
  }

  grigliaPronteEl.innerHTML = pronte.map(r => renderCardRicetta(r, "pronta", numPersone)).join("");
  grigliaQuasiEl.innerHTML = quasi.map(r => renderCardRicetta(r, "quasi", numPersone)).join("");
  grigliaIdeeEl.innerHTML = idee.map(r => renderCardRicetta(r, "idea", numPersone)).join("");
  grigliaTutteEl.innerHTML = valutate.map(r => renderCardRicetta(r, "base", numPersone)).join("");
}

async function caricaRicette() {
  try {
    const [resRicette, resRel, resAlimenti] = await Promise.all([
      window.db.from("ricette").select("*").order("tempo_min"),
      window.db.from("ricette_alimenti").select("*"),
      window.db.from("alimenti").select("id, nome, prezzo_medio, porzione_g, unita")
    ]);

    if (resRicette.error || resRel.error || resAlimenti.error) {
      throw new Error("Errore di risposta dal database");
    }

    tutteRicette = resRicette.data || [];
    relazioni = resRel.data || [];
    mappaAlimenti = new Map((resAlimenti.data || []).map(a => [a.id, a]));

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
