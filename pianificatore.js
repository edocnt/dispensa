const tabFreschi = document.getElementById("tab-freschi");
const tabConfezionati = document.getElementById("tab-confezionati");
const panelFreschi = document.getElementById("panel-freschi");
const panelConfezionati = document.getElementById("panel-confezionati");

const statoFreschiEl = document.getElementById("stato-freschi");
const grigliaAlimentiEl = document.getElementById("griglia-alimenti");
const filtroRicercaEl = document.getElementById("filtro-ricerca");
const filtroCategoriaEl = document.getElementById("filtro-categoria");
const filtroVegEl = document.getElementById("filtro-veg");
const conteggioAlimentiEl = document.getElementById("conteggio-alimenti");

const formApiEl = document.getElementById("form-ricerca-prodotto");
const inputApiEl = document.getElementById("input-api-ricerca");
const btnApiCerca = document.getElementById("btn-api-cerca");
const presetBtns = document.querySelectorAll(".preset-btn");
const statoApiEl = document.getElementById("stato-api");
const risultatiApiEl = document.getElementById("risultati-api");

const cartDetailsEl = document.getElementById("cart-details");
const cartToggleBtn = document.getElementById("cart-toggle-btn");
const listaCarrelloEl = document.getElementById("lista-carrello");
const budgetMaxEl = document.getElementById("budget-max");
const kpiCostoEl = document.getElementById("kpi-costo");
const kpiImpattoEl = document.getElementById("kpi-impatto");
const kpiImpattoSubEl = document.getElementById("kpi-impatto-sub");
const statoBudgetEl = document.getElementById("stato-budget");
const btnExportCsv = document.getElementById("btn-export-csv");
const btnSvuota = document.getElementById("btn-svuota");

const ICONA_FOGLIA = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;

let alimenti = [];
let carrello = window.leggiCarrello();
let graficoMacro = null;
let ricercaInCorso = false;
let cooldownTimer = null;
let ultimiProdottiApi = [];

// Sicurezza aggiuntiva per il filtro vegetariano (anche se il DB non è stato aggiornato)
const PAROLE_NON_VEG = [
  "pollo", "tacchino", "bovino", "suino", "vitello", "manzo", "maiale", "salsiccia", "spezzatino", "macinat",
  "orata", "branzino", "spigola", "salmone", "merluzzo", "nasello", "alici", "acciughe", "sarde",
  "calamari", "cozze", "gamberi", "tonno", "pesce", "prosciutto", "bresaola", "salame", "pancetta", "speck"
];

function eVegetariano(alimento) {
  if (alimento.vegetariano === false) return false;
  const cat = (alimento.categoria || "").toLowerCase();
  const nome = (alimento.nome || "").toLowerCase();
  if (cat === "pescheria") return false;
  if (cat === "macelleria" && !nome.includes("uov")) return false;
  if (PAROLE_NON_VEG.some(p => nome.includes(p))) return false;
  return true;
}

// === ACCORDION CARRELLO MOBILE ===
cartToggleBtn.addEventListener("click", () => {
  const chiuso = cartDetailsEl.getAttribute("data-collapsed") === "true";
  cartDetailsEl.setAttribute("data-collapsed", String(!chiuso));
  cartToggleBtn.setAttribute("aria-expanded", String(chiuso));
  cartToggleBtn.textContent = chiuso ? "Chiudi ▴" : "Dettagli ▾";
});

// === TABS ===
function attivaTab(quale) {
  const isFreschi = quale === "freschi";
  tabFreschi.setAttribute("aria-selected", String(isFreschi));
  tabConfezionati.setAttribute("aria-selected", String(!isFreschi));
  panelFreschi.hidden = !isFreschi;
  panelConfezionati.hidden = isFreschi;
}
tabFreschi.addEventListener("click", () => attivaTab("freschi"));
tabConfezionati.addEventListener("click", () => attivaTab("confezionati"));

// === UTILITY ===
function mostraStato(el, testo, tipo = "info") {
  el.textContent = testo;
  el.className = "status-box";
  if (tipo === "errore") el.classList.add("status-error");
  if (tipo === "ok") el.classList.add("status-ok");
  if (tipo === "warn") el.classList.add("status-warn");
  el.style.display = "block";
}

function formattaEuro(val) {
  return val.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

function formattaPeso(grammi, unitaBase = "kg") {
  const suffisso = unitaBase === "l" ? "ml" : "g";
  if (grammi >= 1000) {
    return `${(grammi / 1000).toLocaleString("it-IT", { maximumFractionDigits: 2 })} ${unitaBase}`;
  }
  return `${Math.round(grammi)} ${suffisso}`;
}

function eCodiceABarre(testo) {
  return /^\d{8,14}$/.test(testo.replace(/\s+/g, ""));
}

function rilevaUnitaBase(prodotto) {
  const q = (prodotto.quantity || "").toLowerCase();
  const cats = (prodotto.categories || "").toLowerCase();
  if (/\b(ml|cl|l|litri|litro)\b/.test(q) || cats.includes("bevand") || cats.includes("latte") || cats.includes("succo") || cats.includes("olio")) {
    return "l";
  }
  return "kg";
}

function estraiInizialiBrand(marca) {
  if (!marca || marca === "Marca N.D.") return "?";
  const prima = marca.split(",")[0].trim();
  const parole = prima.split(/\s+/).filter(Boolean);
  return parole.length >= 2 ? (parole[0][0] + parole[1][0]).toUpperCase() : prima.slice(0, 2).toUpperCase();
}

function coloreDaTesto(testo) {
  const palette = ["#2c536d", "#1f5c43", "#c9621e", "#6b4c7a", "#8c3b2b", "#3a6b5c"];
  let hash = 0;
  for (let i = 0; i < testo.length; i++) hash = testo.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

function creaBadgeBrand(marca) {
  const nomePulito = (marca || "Marca N.D.").split(",")[0].trim();
  return `
    <div class="brand-pill">
      <span class="brand-monogram" style="background-color:${coloreDaTesto(nomePulito)};" aria-hidden="true">${estraiInizialiBrand(nomePulito)}</span>
      <span class="brand-name">${nomePulito}</span>
    </div>
  `;
}

// === FRESCHI (SUPABASE) ===
async function caricaAlimenti() {
  try {
    const { data, error } = await window.db.from("alimenti").select("*").order("nome");
    if (error) throw error;

    alimenti = data || [];
    if (alimenti.length === 0) {
      mostraStato(statoFreschiEl, "Nessun alimento presente nel database al momento.", "info");
      return;
    }

    statoFreschiEl.style.display = "none";
    const categorie = [...new Set(alimenti.map(a => a.categoria))].sort();
    categorie.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      filtroCategoriaEl.appendChild(opt);
    });

    renderFreschi();
  } catch (err) {
    console.error(err);
    mostraStato(statoFreschiEl, "Impossibile caricare il catalogo freschi. Riprova più tardi.", "errore");
  }
}

function renderFreschi() {
  const query = filtroRicercaEl.value.trim().toLowerCase();
  const cat = filtroCategoriaEl.value;
  const soloVeg = filtroVegEl.checked;

  const filtrati = alimenti.filter(a => {
    const okCat = cat === "Tutte" || a.categoria === cat;
    const okTesto = a.nome.toLowerCase().includes(query);
    const okVeg = !soloVeg || eVegetariano(a);
    return okCat && okTesto && okVeg;
  });

  conteggioAlimentiEl.textContent = `${filtrati.length} ${filtrati.length === 1 ? "alimento" : "alimenti"}`;

  if (filtrati.length === 0) {
    grigliaAlimentiEl.innerHTML = `<p style="color:var(--colore-testo-tenue);">Nessun alimento trovato con questi filtri.</p>`;
    return;
  }

  grigliaAlimentiEl.innerHTML = filtrati.map(a => {
    const porzione = Number(a.porzione_g) || 100;
    const suffisso = a.unita === "l" ? "ml" : "g";
    const isVeg = eVegetariano(a);
    return `
      <article class="card" style="display:flex; flex-direction:column; gap:0.65rem;">
        <div>
          <div style="display:flex; flex-wrap:wrap; gap:0.35rem; align-items:center;">
            <span class="badge">${a.categoria}</span>
            ${isVeg ? `<span class="badge badge-green">${ICONA_FOGLIA} Veg</span>` : ""}
          </div>
          <h3 style="margin-top:0.45rem;">${a.nome}</h3>
          <p style="margin:0; font-size:0.86rem; color:var(--colore-testo-tenue);">
            <span class="mono"><strong>${formattaEuro(Number(a.prezzo_medio))}</strong>/${a.unita}</span> · ${a.kcal_100g} kcal/100${suffisso}
          </p>
        </div>

        <div class="add-controls">
          <div class="qty-row">
            <label for="fresco-qty-${a.id}" class="sr-only">Quantità in ${suffisso} per ${a.nome}</label>
            <input type="number" id="fresco-qty-${a.id}" class="qty-input mono" value="${porzione}" min="1" step="10">
            <span class="qty-unit mono">${suffisso}</span>
            <button type="button" class="btn btn-primary btn-small" onclick="aggiungiFresco(${a.id}, false)">Aggiungi</button>
          </div>
          <button type="button" class="btn btn-secondary btn-small" style="width:100%;" onclick="aggiungiFresco(${a.id}, true)">
            + 1 porzione (${porzione} ${suffisso})
          </button>
        </div>
      </article>
    `;
  }).join("");
}

window.aggiungiFresco = function (id, usaPorzione) {
  const a = alimenti.find(item => item.id === id);
  if (!a) return;
  let qty = Number(a.porzione_g) || 100;
  if (!usaPorzione) {
    const input = document.getElementById(`fresco-qty-${id}`);
    qty = parseFloat(input?.value);
    if (isNaN(qty) || qty <= 0) {
      input?.focus();
      return;
    }
  }

  const chiave = `fresco_${a.id}`;
  const esistente = carrello.find(i => i.chiave === chiave);
  if (esistente) {
    esistente.grammi += qty;
  } else {
    carrello.push({
      chiave,
      tipo: "fresco",
      alimentoId: a.id,
      nome: a.nome,
      marca: a.categoria,
      unitaBase: a.unita,
      grammi: qty,
      prezzoKg: Number(a.prezzo_medio),
      co2Kg: Number(a.co2_kg),
      proteine100: Number(a.proteine_100g) || 0,
      carboidrati100: Number(a.carboidrati_100g) || 0,
      grassi100: Number(a.grassi_100g) || 0
    });
  }

  window.salvaCarrello(carrello);
  renderCarrello();
};

// === CONFEZIONATI (OPEN FOOD FACTS) ===
function impostaStatoPulsantiApi(disabilitati, testo = "Cerca prodotto") {
  btnApiCerca.disabled = disabilitati;
  btnApiCerca.textContent = testo;
  presetBtns.forEach(b => (b.disabled = disabilitati));
}

function avviaCooldown(secondi = 3) {
  if (cooldownTimer) clearInterval(cooldownTimer);
  let rimasti = secondi;
  impostaStatoPulsantiApi(true, `Attendi ${rimasti}s…`);
  cooldownTimer = setInterval(() => {
    rimasti -= 1;
    if (rimasti <= 0) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
      impostaStatoPulsantiApi(false, "Cerca prodotto");
    } else {
      impostaStatoPulsantiApi(true, `Attendi ${rimasti}s…`);
    }
  }, 1000);
}

function renderRisultatiApi(prodotti, queryLabel) {
  ultimiProdottiApi = prodotti;
  mostraStato(statoApiEl, `Trovati ${prodotti.length} prodotti per "${queryLabel}". Inserisci i grammi e aggiungili al carrello.`, "ok");

  risultatiApiEl.innerHTML = prodotti.map((p, idx) => {
    const nome = p.product_name_it || p.product_name || "Prodotto senza nome";
    const marca = p.brands || "Marca N.D.";
    const unitaBase = rilevaUnitaBase(p);
    const suffisso = unitaBase === "l" ? "ml" : "g";
    const nutriscore = p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : "N.D.";
    const kcal = p.nutriments?.["energy-kcal_100g"];
    const img = p.image_front_small_url || "";

    return `
      <article class="card card-accent-info" style="display:flex; flex-direction:column; gap:0.65rem;">
        <div>
          ${creaBadgeBrand(marca)}
          ${img ? `<img src="${img}" alt="Confezione di ${nome}" style="max-height:92px; margin:0.6rem auto; border-radius:8px; object-fit:contain;">` : ""}
          <div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-top:0.35rem;">
            <span class="badge badge-info">Nutri-Score: ${nutriscore}</span>
            <span class="badge">Per 100 ${suffisso}</span>
          </div>
          <h3 style="margin-top:0.4rem;">${nome}</h3>
          <p style="margin:0; font-size:0.82rem; color:var(--colore-testo-tenue);">
            ${kcal !== undefined ? `${Math.round(kcal)} kcal/100${suffisso}` : "Energia N.D."}
            ${p.quantity ? ` · ${p.quantity}` : ""}
          </p>
        </div>

        <div class="add-controls">
          <div class="qty-row">
            <label for="api-qty-${idx}" class="sr-only">Quantità in ${suffisso} per ${nome}</label>
            <input type="number" id="api-qty-${idx}" class="qty-input mono" value="100" min="1" step="10">
            <span class="qty-unit mono">${suffisso}</span>
            <button type="button" class="btn btn-primary btn-small" onclick="aggiungiConfezionato(${idx})">Aggiungi</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

window.aggiungiConfezionato = function (idx) {
  const p = ultimiProdottiApi[idx];
  if (!p) return;
  const input = document.getElementById(`api-qty-${idx}`);
  const qty = parseFloat(input?.value);
  if (isNaN(qty) || qty <= 0) {
    input?.focus();
    return;
  }

  const nome = p.product_name_it || p.product_name || "Prodotto confezionato";
  const marca = (p.brands || "Confezionato").split(",")[0].trim();
  const unitaBase = rilevaUnitaBase(p);
  const nutr = p.nutriments || {};
  const chiave = `off_${p.code}`;

  const esistente = carrello.find(i => i.chiave === chiave);
  if (esistente) {
    esistente.grammi += qty;
  } else {
    carrello.push({
      chiave,
      tipo: "confezionato",
      code: p.code,
      nome,
      marca,
      unitaBase,
      grammi: qty,
      prezzoKg: null,
      co2Kg: null,
      proteine100: Number(nutr["proteins_100g"]) || 0,
      carboidrati100: Number(nutr["carbohydrates_100g"]) || 0,
      grassi100: Number(nutr["fat_100g"]) || 0
    });
  }

  window.salvaCarrello(carrello);
  renderCarrello();
};

async function eseguiRicercaApi(rawQuery) {
  const query = rawQuery.trim();
  if (!query || ricercaInCorso) return;

  const isBarcode = eCodiceABarre(query);
  const cacheKey = isBarcode ? `off_bc_${query}` : `off_q_${query.toLowerCase()}`;
  const cached = sessionStorage.getItem(cacheKey);

  risultatiApiEl.innerHTML = "";
  if (cached) {
    renderRisultatiApi(JSON.parse(cached), query);
    return;
  }

  ricercaInCorso = true;
  impostaStatoPulsantiApi(true, "Ricerca in corso…");
  mostraStato(statoApiEl, `Ricerca di "${query}" su Open Food Facts…`, "info");

  try {
    const campi = "code,product_name,product_name_it,brands,quantity,categories,nutriscore_grade,image_front_small_url,nutriments";
    const url = isBarcode
      ? `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(query)}.json`
      : `https://it.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=6&fields=${campi}`;

    const res = await fetch(url);
    if (res.status === 429) {
      mostraStato(statoApiEl, "Troppe ricerche ravvicinate: attendi qualche secondo prima di riprovare.", "warn");
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const trovati = isBarcode
      ? (json.status === 1 && json.product ? [json.product] : [])
      : (json.products || []).filter(p => p.code && (p.product_name_it || p.product_name));

    if (trovati.length === 0) {
      mostraStato(statoApiEl, `Nessun prodotto trovato per "${query}". Prova con un altro nome o codice.`, "info");
      return;
    }

    sessionStorage.setItem(cacheKey, JSON.stringify(trovati));
    renderRisultatiApi(trovati, query);
  } catch (err) {
    console.error(err);
    mostraStato(statoApiEl, "Il servizio Open Food Facts non risponde al momento. Riprova più tardi.", "errore");
  } finally {
    ricercaInCorso = false;
    avviaCooldown(3);
  }
}

// === CARRELLO ===
window.rimuoviItem = function (chiave) {
  carrello = carrello.filter(i => i.chiave !== chiave);
  window.salvaCarrello(carrello);
  renderCarrello();
};

function renderCarrello() {
  if (carrello.length === 0) {
    listaCarrelloEl.innerHTML = `<li style="color:var(--colore-testo-tenue); font-size:0.9rem;">Il carrello è vuoto. Aggiungi alimenti freschi o confezionati.</li>`;
    kpiCostoEl.textContent = "0,00 €";
    kpiImpattoEl.textContent = "0 km";
    kpiImpattoEl.style.color = "var(--colore-primario)";
    kpiImpattoSubEl.textContent = "equivalenti in auto";
    statoBudgetEl.style.display = "none";
    aggiornaGrafico(0, 0, 0);
    return;
  }

  let totCosto = 0;
  let totCo2 = 0;
  let totProt = 0, totCarb = 0, totGrassi = 0;

  listaCarrelloEl.innerHTML = carrello.map(item => {
    const kg = item.grammi / 1000;
    const p100 = item.grammi / 100;
    const subCosto = item.prezzoKg !== null ? kg * item.prezzoKg : null;
    if (subCosto !== null) totCosto += subCosto;
    if (item.co2Kg !== null) totCo2 += kg * item.co2Kg;

    totProt += p100 * (item.proteine100 || 0);
    totCarb += p100 * (item.carboidrati100 || 0);
    totGrassi += p100 * (item.grassi100 || 0);

    const etichettaSub = subCosto !== null ? formattaEuro(subCosto) : "confezionato";
    return `
      <li class="cart-item">
        <div>
          <strong>${item.nome}</strong><br>
          <span class="mono" style="font-size:0.78rem; color:var(--colore-testo-tenue);">${formattaPeso(item.grammi, item.unitaBase)} · ${etichettaSub}</span>
        </div>
        <button type="button" class="btn btn-secondary btn-small" onclick="rimuoviItem('${item.chiave}')" aria-label="Rimuovi ${item.nome}">✕</button>
      </li>
    `;
  }).join("");

  kpiCostoEl.textContent = formattaEuro(totCosto);

  // Conversione intuitiva: 1 kg CO2 ≈ 5 km in auto (media ~0,2 kg/km)
  const kmAuto = Math.round(totCo2 * 5);
  kpiImpattoEl.textContent = `~${kmAuto} km`;
  if (kmAuto <= 10) {
    kpiImpattoEl.style.color = "var(--colore-veg)";
    kpiImpattoSubEl.textContent = `Impatto basso (${totCo2.toFixed(1).replace(".", ",")} kg CO₂)`;
  } else if (kmAuto <= 30) {
    kpiImpattoEl.style.color = "var(--colore-accento)";
    kpiImpattoSubEl.textContent = `Impatto medio (${totCo2.toFixed(1).replace(".", ",")} kg CO₂)`;
  } else {
    kpiImpattoEl.style.color = "#8f1d1d";
    kpiImpattoSubEl.textContent = `Impatto alto (${totCo2.toFixed(1).replace(".", ",")} kg CO₂)`;
  }

  const budgetMax = Number(budgetMaxEl.value) || 0;
  statoBudgetEl.style.display = "block";
  if (totCosto <= budgetMax) {
    statoBudgetEl.className = "status-box status-ok";
    statoBudgetEl.textContent = `Rientri nel budget: restano ${formattaEuro(budgetMax - totCosto)}.`;
  } else {
    statoBudgetEl.className = "status-box status-warn";
    statoBudgetEl.textContent = `Budget superato di ${formattaEuro(totCosto - budgetMax)}.`;
  }

  aggiornaGrafico(Math.round(totProt), Math.round(totCarb), Math.round(totGrassi));
}

function aggiornaGrafico(prot, carb, grassi) {
  const ctx = document.getElementById("grafico-macro");
  const hasDati = prot + carb + grassi > 0;
  const dati = hasDati ? [prot, carb, grassi] : [1, 1, 1];
  const colori = hasDati ? ["#1f5c43", "#c9621e", "#2c536d"] : ["#e5e2d9", "#e5e2d9", "#e5e2d9"];

  if (graficoMacro) {
    graficoMacro.data.datasets[0].data = dati;
    graficoMacro.data.datasets[0].backgroundColor = colori;
    graficoMacro.update();
    return;
  }

  graficoMacro = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Proteine (g)", "Carboidrati (g)", "Grassi (g)"],
      datasets: [{ data: dati, backgroundColor: colori, borderWidth: 0 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } }
    }
  });
}

filtroRicercaEl.addEventListener("input", renderFreschi);
filtroCategoriaEl.addEventListener("change", renderFreschi);
filtroVegEl.addEventListener("change", renderFreschi);
budgetMaxEl.addEventListener("input", renderCarrello);

formApiEl.addEventListener("submit", e => {
  e.preventDefault();
  eseguiRicercaApi(inputApiEl.value);
});

presetBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    inputApiEl.value = btn.dataset.query;
    eseguiRicercaApi(btn.dataset.query);
  });
});

btnSvuota.addEventListener("click", () => {
  carrello = [];
  window.salvaCarrello(carrello);
  renderCarrello();
});

btnExportCsv.addEventListener("click", () => {
  if (carrello.length === 0) return;
  const righe = carrello.map(item => ({
    Prodotto: item.nome,
    Tipo: item.tipo,
    Marca_o_Reparto: item.marca,
    Quantita: formattaPeso(item.grammi, item.unitaBase),
    Costo_Stimato_Euro: item.prezzoKg !== null ? ((item.grammi / 1000) * item.prezzoKg).toFixed(2) : "N.D."
  }));
  const csv = Papa.unparse(righe);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "spesa-dispensa.csv";
  a.click();
  URL.revokeObjectURL(url);
});

caricaAlimenti();
renderCarrello();
