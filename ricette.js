const statoEl = document.getElementById("stato-ricette");
const testoRiepilogoEl = document.getElementById("testo-riepilogo");
const filtroVegEl = document.getElementById("filtro-ricette-veg");
const grigliaCompatibiliEl = document.getElementById("griglia-ricette-compatibili");
const grigliaTutteEl = document.getElementById("griglia-ricette-tutte");

let tutteRicette = [];
let relazioni = [];
let mappaAlimenti = new Map();

// Gruppi di sinonimi per riconoscere sia prodotti freschi sia confezionati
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
  let badge = `<span class="badge">Da scoprire</span>`;
  if (stato === "pronta") badge = `<span class="badge badge-green">Pronta subito!</span>`;
  if (stato === "quasi") badge = `<span class="badge badge-orange">Manca 1 ingrediente</span>`;

  const mancantiHtml = r.mancantiNomi.length > 0 && stato === "quasi"
    ? `<p style="margin:0.4rem 0 0; font-size:0.84rem; color:var(--colore-accento);"><strong>Ti manca:</strong> ${r.mancantiNomi[0]}</p>`
    : "";

  return `
    <article class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:0.65rem;">
      <div>
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.45rem;">
          <div style="display:flex; flex-wrap:wrap; gap:0.35rem;">
            ${badge}
            ${r.vegetariana ? `<span class="badge badge-green">Veg</span>` : ""}
          </div>
          <span class="mono" style="font-size:0.8rem; color:var(--colore-testo-tenue);">~${r.tempo_min} min</span>
        </div>
        <h3 style="margin-bottom:0.25rem;">${r.titolo}</h3>
        <p style="margin:0; font-size:0.88rem; color:var(--colore-testo-tenue);">${r.difficolta} · ${r.descrizione}</p>
        ${mancantiHtml}
      </div>
    </article>
  `;
}

function renderPagina() {
  const carrello = window.leggiCarrello();
  const soloVeg = filtroVegEl.checked;

  if (carrello.length > 0) {
    testoRiepilogoEl.innerHTML = `Nel tuo carrello hai <strong>${carrello.length}</strong> ${carrello.length === 1 ? "prodotto" : "prodotti"} (tra freschi e confezionati).`;
  } else {
    testoRiepilogoEl.innerHTML = `Il carrello è vuoto: aggiungi degli ingredienti nella sezione Spesa per scoprire cosa cucinare.`;
  }

  const valutate = tutteRicette
    .filter(r => !soloVeg || r.vegetariana === true)
    .map(r => {
      const richiestiIds = relazioni.filter(rel => rel.ricetta_id === r.id).map(rel => rel.alimento_id);
      const richiestiNomi = richiestiIds.map(id => mappaAlimenti.get(id)).filter(Boolean);
      const mancantiNomi = richiestiNomi.filter(nomeIng => !carrello.some(item => matchaIngrediente(nomeIng, item)));
      const presenti = richiestiNomi.length - mancantiNomi.length;
      const rapporto = richiestiNomi.length > 0 ? presenti / richiestiNomi.length : 0;
      return { ...r, richiestiNomi, mancantiNomi, presenti, rapporto };
    });

  // Ordina prima quelle pronte, poi quelle con più ingredienti in comune, poi le più veloci
  valutate.sort((a, b) => {
    if (a.mancantiNomi.length !== b.mancantiNomi.length) return a.mancantiNomi.length - b.mancantiNomi.length;
    if (b.rapporto !== a.rapporto) return b.rapporto - a.rapporto;
    return a.tempo_min - b.tempo_min;
  });

  const compatibili = valutate.filter(r => r.presenti >= 1 && r.mancantiNomi.length <= 1);

  if (carrello.length === 0) {
    grigliaCompatibiliEl.innerHTML = `<p style="color:var(--colore-testo-tenue);">Nessun abbinamento attivo perché il carrello è vuoto.</p>`;
  } else if (compatibili.length === 0) {
    grigliaCompatibiliEl.innerHTML = `<p style="color:var(--colore-testo-tenue);">Nessuna ricetta pronta con questi filtri. Prova ad aggiungere verdure, uova, riso o pasta.</p>`;
  } else {
    grigliaCompatibiliEl.innerHTML = compatibili
      .map(r => renderCardRicetta(r, r.mancantiNomi.length === 0 ? "pronta" : "quasi"))
      .join("");
  }

  grigliaTutteEl.innerHTML = valutate
    .map(r => {
      const stato = carrello.length > 0
        ? (r.mancantiNomi.length === 0 ? "pronta" : (r.mancantiNomi.length === 1 && r.presenti >= 1 ? "quasi" : "base"))
        : "base";
      return renderCardRicetta(r, stato);
    })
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
