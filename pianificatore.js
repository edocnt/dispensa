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
const numPersoneEl = document.getElementById("num-persone");
const btnPersoneMeno = document.getElementById("btn-persone-meno");
const btnPersonePiu = document.getElementById("btn-persone-piu");

const kpiCostoEl = document.getElementById("kpi-costo");
const kpiCostoSubEl = document.getElementById("kpi-costo-sub");
const kpiProdottiEl = document.getElementById("kpi-prodotti");
const kpiProdottiSubEl = document.getElementById("kpi-prodotti-sub");
const trafficBoxEl = document.getElementById("traffic-light");
const tlTitleEl = document.getElementById("tl-title");
const tlSubEl = document.getElementById("tl-sub");

const listaCarrelloEl = document.getElementById("lista-carrello");
const budgetMaxEl = document.getElementById("budget-max");
const statoBudgetEl = document.getElementById("stato-budget");
const macroProtGEl = document.getElementById("macro-prot-g");
const macroProtPctEl = document.getElementById("macro-prot-pct");
const macroCarbGEl = document.getElementById("macro-carb-g");
const macroCarbPctEl = document.getElementById("macro-carb-pct");
const macroFatGEl = document.getElementById("macro-fat-g");
const macroFatPctEl = document.getElementById("macro-fat-pct");

const btnCopiaLista = document.getElementById("btn-copia-lista");
const btnExportCsv = document.getElementById("btn-export-csv");
const btnSvuota = document.getElementById("btn-svuota");
const statoCopiaEl = document.getElementById("stato-copia");

const ICONA_FOGLIA = `<svg class="icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;

let alimenti = [];
let carrello = window.leggiCarrello();
let numPersone = window.leggiPersone();
let graficoMacro = null;
let ricercaInCorso = false;
let cooldownTimer = null;
let ultimiProdottiApi = [];

numPersoneEl.value = String(numPersone);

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

function emojiPerProdotto(item) {
  const c = (item.marca || "").toLowerCase();
  if (item.tipo === "confezionato") return "📦";
  if (c.includes("verdur")) return "🥦";
  if (c.includes("frutt")) return "🍎";
  if (c.includes("macell")) return (item.nome || "").toLowerCase().includes("uov") ? "🥚" : "🥩";
  if (c.includes("pesch")) return "🐟";
  if (c.includes("panett")) return "🥖";
  if (c.includes("banco")) return "🧀";
  if (c.includes("legum")) return "🥜";
  return "🛒";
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

function flashAggiunto(btn) {
  if (!btn) return;
  const orig = btn.textContent;
  btn.textContent = "✓ Aggiunto";
  btn.classList.add("btn-added");
  setTimeout(() => {
    btn.textContent = orig;
    btn.classList.remove("btn-added");
  }, 850);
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
  const palette = ["#1e4e79", "#1b5e43", "#c25e18", "#5b4a78", "#8c3b2b", "#2d6a62"];
  let hash = 0;
  for (let i = 0; i < testo.length; i++) hash = testo.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

function creaBadgeBrand(marca) {
  const nomePulito = (marca || "Marca N.D.").split(",")[0].trim();
  return `
    <div class="brand-pill">
      <span class="brand-monogram" style="background-color:${coloreDaTesto(nomePulito)};" aria-hidden="true">${window.escapeHtml(estraiInizialiBrand(nomePulito))}</span>
      <span class="brand-name">${window.escapeHtml(nomePulito)}</span>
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
    grigliaAlimentiEl.innerHTML = `<p style="color:var(--ink-muted); grid-column:1/-1;">Nessun alimento trovato con questi filtri.</p>`;
    return;
  }

  grigliaAlimentiEl.innerHTML = filtrati.map(a => {
    const porzione = Number(a.porzione_g) || 100;
    const suffisso = a.unita === "l" ? "ml" : "g";
    const isVeg = eVegetariano(a);
    const nomeEsc = window.escapeHtml(a.nome);
    return `
      <article class="card card-fresh" style="display:flex; flex-direction:column; gap:0.6rem;">
        <div>
          <div style="display:flex; flex-wrap:wrap; gap:0.32rem; align-items:center;">
            <span class="badge">${window.escapeHtml(a.categoria)}</span>
            ${isVeg ? `<span class="badge badge-green">${ICONA_FOGLIA} Veg</span>` : ""}
          </div>
          <h3 style="margin-top:0.42rem;">${nomeEsc}</h3>
          <p style="margin:0; font-size:0.84rem; color:var(--ink-muted);">
            <span class="mono"><strong>${formattaEuro(Number(a.prezzo_medio))}</strong>/${window.escapeHtml(a.unita)}</span> · ${a.kcal_100g} kcal/100${suffisso}
          </p>
        </div>

        <div class="add-controls">
          <div class="qty-row">
            <label for="fresco-qty-${a.id}" class="sr-only">Quantità in ${suffisso} per ${nomeEsc}</label>
            <input type="number" id="fresco-qty-${a.id}" class="qty-input mono" value="${porzione}" min="1" max="50000" step="10">
            <span class="qty-unit mono">${suffisso}</span>
            <button type="button" class="btn btn-primary btn-small" data-add-fresco="${a.id}" data-porzione="false">Aggiungi</button>
          </div>
          <button type="button" class="btn btn-secondary btn-small" style="width:100%;" data-add-fresco="${a.id}" data-porzione="true">
            + 1 porzione (${porzione} ${suffisso})
          </button>
        </div>
      </article>
    `;
  }).join("");
}

grigliaAlimentiEl.addEventListener("click", e => {
  const btn = e.target.closest("button[data-add-fresco]");
  if (!btn) return;
  const id = Number(btn.dataset.addFresco);
  const usaPorzione = btn.dataset.porzione === "true";
  const a = alimenti.find(item => item.id === id);
  if (!a) return;

  const porzione = Number(a.porzione_g) || 100;
  let qty = porzione;
  if (!usaPorzione) {
    const input = document.getElementById(`fresco-qty-${id}`);
    qty = parseFloat(input?.value);
    if (isNaN(qty) || qty <= 0 || qty > 50000) {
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
      stepG: porzione,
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
  flashAggiunto(btn);
});

// === CONFEZIONATI (OPEN FOOD FACTS CON TIMEOUT, RETRY E FALLBACK) ===
function impostaStatoPulsantiApi(disabilitati, testo = "Cerca prodotto") {
  btnApiCerca.disabled = disabilitati;
  btnApiCerca.textContent = testo;
  presetBtns.forEach(b => (b.disabled = disabilitati));
}

function avviaCooldown(secondi = 2) {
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

async function fetchConTimeout(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function fetchOpenFoodConRetry(urls) {
  let ultimoErrore = null;
  for (let i = 0; i < urls.length; i++) {
    try {
      const res = await fetchConTimeout(urls[i], 9000);
      if (res.status === 429) {
        return { rateLimited: true };
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return { ok: true, json };
    } catch (err) {
      ultimoErrore = err;
      // Breve pausa prima del tentativo successivo su fallback
      if (i < urls.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 650));
      }
    }
  }
  throw ultimoErrore || new Error("Errore di connessione");
}

function renderRisultatiApi(prodotti, queryLabel) {
  ultimiProdottiApi = prodotti;
  mostraStato(statoApiEl, `Trovati ${prodotti.length} prodotti per "${queryLabel}". Inserisci la quantità e aggiungili al carrello.`, "ok");

  risultatiApiEl.innerHTML = prodotti.map((p, idx) => {
    const nome = p.product_name_it || p.product_name || "Prodotto senza nome";
    const nomeEsc = window.escapeHtml(nome);
    const marca = p.brands || "Marca N.D.";
    const unitaBase = rilevaUnitaBase(p);
    const suffisso = unitaBase === "l" ? "ml" : "g";
    const nutriscore = p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : "N.D.";
    const kcal = p.nutriments?.["energy-kcal_100g"];
    const img = p.image_front_small_url || "";

    return `
      <article class="card card-packaged" style="display:flex; flex-direction:column; gap:0.6rem;">
        <div>
          ${creaBadgeBrand(marca)}
          ${img ? `<img src="${window.escapeHtml(img)}" alt="Confezione di ${nomeEsc}" style="max-height:92px; margin:0.6rem auto; border-radius:8px; object-fit:contain;">` : ""}
          <div style="display:flex; flex-wrap:wrap; gap:0.32rem; margin-top:0.32rem;">
            <span class="badge badge-slate">Nutri-Score: ${window.escapeHtml(nutriscore)}</span>
            <span class="badge">Per 100 ${suffisso}</span>
          </div>
          <h3 style="margin-top:0.4rem;">${nomeEsc}</h3>
          <p style="margin:0; font-size:0.82rem; color:var(--ink-muted);">
            ${kcal !== undefined ? `${Math.round(kcal)} kcal/100${suffisso}` : "Energia N.D."}
            ${p.quantity ? ` · ${window.escapeHtml(p.quantity)}` : ""}
          </p>
        </div>

        <div class="add-controls">
          <div class="qty-row">
            <label for="api-qty-${idx}" class="sr-only">Quantità in ${suffisso} per ${nomeEsc}</label>
            <input type="number" id="api-qty-${idx}" class="qty-input mono" value="100" min="1" max="50000" step="10">
            <span class="qty-unit mono">${suffisso}</span>
            <button type="button" class="btn btn-slate btn-small" data-add-api="${idx}">Aggiungi</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

risultatiApiEl.addEventListener("click", e => {
  const btn = e.target.closest("button[data-add-api]");
  if (!btn) return;
  const idx = Number(btn.dataset.addApi);
  const p = ultimiProdottiApi[idx];
  if (!p) return;

  const input = document.getElementById(`api-qty-${idx}`);
  const qty = parseFloat(input?.value);
  if (isNaN(qty) || qty <= 0 || qty > 50000) {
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
      categorie: Array.isArray(p.categories_tags) ? p.categories_tags : [],
      unitaBase,
      stepG: 50,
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
  flashAggiunto(btn);
});

async function eseguiRicercaApi(rawQuery) {
  const query = rawQuery.trim();
  if (!query || ricercaInCorso) return;

  const isBarcode = eCodiceABarre(query);
  const cacheKey = isBarcode ? `off_bc_v2_${query}` : `off_q_v2_${query.toLowerCase()}`;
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
    const campi = "code,product_name,product_name_it,brands,quantity,categories,categories_tags,nutriscore_grade,image_front_small_url,nutriments";
    const urls = isBarcode
      ? [
          `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(query)}.json`,
          `https://it.openfoodfacts.org/api/v2/product/${encodeURIComponent(query)}.json`
        ]
      : [
          `https://it.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=6&fields=${campi}`,
          `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=6&fields=${campi}`
        ];

    const esito = await fetchOpenFoodConRetry(urls);
    if (esito.rateLimited) {
      mostraStato(statoApiEl, "Troppe ricerche ravvicinate: attendi qualche secondo prima di riprovare.", "warn");
      return;
    }

    const json = esito.json;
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
    mostraStato(statoApiEl, "Il servizio Open Food Facts non risponde al momento. Riprova tra qualche secondo.", "errore");
  } finally {
    ricercaInCorso = false;
    avviaCooldown(2);
  }
}

// === CARRELLO ===
listaCarrelloEl.addEventListener("click", e => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const chiave = btn.dataset.chiave;
  const item = carrello.find(i => i.chiave === chiave);
  if (!item) return;

  const step = Number(item.stepG) || 50;
  if (action === "inc") {
    item.grammi += step;
  } else if (action === "dec") {
    item.grammi = Math.round((item.grammi - step) * 100) / 100;
    if (item.grammi <= 0) carrello = carrello.filter(i => i.chiave !== chiave);
  } else if (action === "del") {
    carrello = carrello.filter(i => i.chiave !== chiave);
  }

  window.salvaCarrello(carrello);
  renderCarrello();
});

function aggiornaPersone(nuovo) {
  numPersone = window.salvaPersone(nuovo);
  numPersoneEl.value = String(numPersone);
  renderCarrello();
}
btnPersoneMeno.addEventListener("click", () => aggiornaPersone(numPersone - 1));
btnPersonePiu.addEventListener("click", () => aggiornaPersone(numPersone + 1));
numPersoneEl.addEventListener("change", () => aggiornaPersone(numPersoneEl.value));

function renderCarrello() {
  const nFreschi = carrello.filter(i => i.tipo === "fresco").length;
  const nConf = carrello.filter(i => i.tipo === "confezionato").length;
  kpiProdottiEl.textContent = String(carrello.length);
  kpiProdottiSubEl.textContent = carrello.length === 0 ? "carrello vuoto" : `${nFreschi} freschi · ${nConf} conf.`;

  if (carrello.length === 0) {
    listaCarrelloEl.innerHTML = `<li style="color:var(--ink-muted); font-size:0.86rem;">Il carrello è vuoto. Aggiungi alimenti freschi o confezionati.</li>`;
    kpiCostoEl.textContent = "0,00 €";
    kpiCostoSubEl.textContent = "0,00 € a persona";
    trafficBoxEl.setAttribute("data-level", "none");
    tlTitleEl.textContent = "Impatto freschi";
    tlSubEl.textContent = "Equivalente a km in auto a benzina";
    statoBudgetEl.style.display = "none";
    aggiornaGrafico(0, 0, 0);
    return;
  }

  let totCosto = 0;
  let totCo2 = 0;
  let hasCo2 = false;
  let totProt = 0, totCarb = 0, totGrassi = 0;

  listaCarrelloEl.innerHTML = carrello.map(item => {
    const kg = item.grammi / 1000;
    const p100 = item.grammi / 100;
    const subCosto = item.prezzoKg !== null && item.prezzoKg !== undefined ? kg * Number(item.prezzoKg) : null;
    if (subCosto !== null) totCosto += subCosto;
    if (item.co2Kg !== null && item.co2Kg !== undefined) {
      totCo2 += kg * Number(item.co2Kg);
      hasCo2 = true;
    }

    totProt += p100 * (Number(item.proteine100) || 0);
    totCarb += p100 * (Number(item.carboidrati100) || 0);
    totGrassi += p100 * (Number(item.grassi100) || 0);

    const chiaveEsc = window.escapeHtml(item.chiave);
    const nomeEsc = window.escapeHtml(item.nome);
    const metaSub = subCosto !== null ? formattaEuro(subCosto) : "confezionato";
    return `
      <li class="cart-item ${item.tipo === "confezionato" ? "is-packaged" : ""}">
        <div class="cart-item-info">
          <span class="cart-item-name" title="${nomeEsc}">${nomeEsc}</span>
          <span class="cart-item-meta">${formattaPeso(item.grammi, item.unitaBase)} · ${metaSub}</span>
        </div>
        <div class="cart-item-actions">
          <button type="button" class="btn btn-secondary btn-icon" data-action="dec" data-chiave="${chiaveEsc}" aria-label="Riduci quantità di ${nomeEsc}">−</button>
          <button type="button" class="btn btn-secondary btn-icon" data-action="inc" data-chiave="${chiaveEsc}" aria-label="Aumenta quantità di ${nomeEsc}">+</button>
          <button type="button" class="btn btn-secondary btn-icon" data-action="del" data-chiave="${chiaveEsc}" aria-label="Rimuovi ${nomeEsc}">✕</button>
        </div>
      </li>
    `;
  }).join("");

  kpiCostoEl.textContent = formattaEuro(totCosto);
  kpiCostoSubEl.textContent = `${formattaEuro(totCosto / numPersone)} a persona`;

  // Stima intuitiva: media auto a benzina ~0,20 kg CO₂/km => 1 kg CO₂ ≈ 5 km
  if (!hasCo2) {
    trafficBoxEl.setAttribute("data-level", "none");
    tlTitleEl.textContent = "Solo confezionati";
    tlSubEl.textContent = "Aggiungi freschi per stimare CO₂";
  } else {
    const co2Persona = totCo2 / numPersone;
    const kmPersona = co2Persona * 5;
    const kmLabel = kmPersona < 1 ? kmPersona.toFixed(1).replace(".", ",") : String(Math.round(kmPersona));
    const co2Label = co2Persona.toFixed(2).replace(".", ",");

    if (co2Persona <= 0.8) {
      trafficBoxEl.setAttribute("data-level", "green");
      tlTitleEl.textContent = `Green · ≈ ${kmLabel} km/p`;
      tlSubEl.textContent = `Come ${kmLabel} km in auto a benzina (${co2Label} kg CO₂/p)`;
    } else if (co2Persona <= 2.2) {
      trafficBoxEl.setAttribute("data-level", "amber");
      tlTitleEl.textContent = `Medio · ≈ ${kmLabel} km/p`;
      tlSubEl.textContent = `Come ${kmLabel} km in auto a benzina (${co2Label} kg CO₂/p)`;
    } else {
      trafficBoxEl.setAttribute("data-level", "red");
      tlTitleEl.textContent = `Alto · ≈ ${kmLabel} km/p`;
      tlSubEl.textContent = `Come ${kmLabel} km in auto a benzina (${co2Label} kg CO₂/p)`;
    }
  }

  const budgetMax = Number(budgetMaxEl.value) || 0;
  if (nFreschi === 0) {
    statoBudgetEl.style.display = "none";
  } else {
    statoBudgetEl.style.display = "block";
    if (totCosto <= budgetMax) {
      statoBudgetEl.className = "status-box status-ok";
      statoBudgetEl.textContent = `Rientri nel budget: restano ${formattaEuro(budgetMax - totCosto)}.`;
    } else {
      statoBudgetEl.className = "status-box status-error";
      statoBudgetEl.textContent = `Budget superato di ${formattaEuro(totCosto - budgetMax)}.`;
    }
  }

  aggiornaGrafico(Math.round(totProt), Math.round(totCarb), Math.round(totGrassi));
}

function aggiornaGrafico(prot, carb, grassi) {
  const totale = prot + carb + grassi;
  const pctProt = totale > 0 ? Math.round((prot / totale) * 100) : 0;
  const pctCarb = totale > 0 ? Math.round((carb / totale) * 100) : 0;
  const pctFat  = totale > 0 ? Math.round((grassi / totale) * 100) : 0;

  macroProtGEl.textContent = `${prot} g`;
  macroProtPctEl.textContent = `${pctProt}%`;
  macroCarbGEl.textContent = `${carb} g`;
  macroCarbPctEl.textContent = `${pctCarb}%`;
  macroFatGEl.textContent = `${grassi} g`;
  macroFatPctEl.textContent = `${pctFat}%`;

  const ctx = document.getElementById("grafico-macro");
  const hasDati = totale > 0;
  const dati = hasDati ? [prot, carb, grassi] : [1, 1, 1];
  const colori = hasDati ? ["#1b5e43", "#c25e18", "#1e4e79"] : ["#e2ddd2", "#e2ddd2", "#e2ddd2"];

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
      plugins: { legend: { display: false } }
    }
  });
}

// === COPIA LISTA FORMATTATA (NOTE / WHATSAPP) ===
if (btnCopiaLista) {
  btnCopiaLista.addEventListener("click", async () => {
    if (carrello.length === 0) return;
    let totCosto = 0;
    const righe = carrello.map(item => {
      const emoji = emojiPerProdotto(item);
      const peso = formattaPeso(item.grammi, item.unitaBase);
      const costo = item.prezzoKg !== null && item.prezzoKg !== undefined
        ? ` (~${formattaEuro((item.grammi / 1000) * Number(item.prezzoKg))})`
        : "";
      if (item.prezzoKg !== null && item.prezzoKg !== undefined) {
        totCosto += (item.grammi / 1000) * Number(item.prezzoKg);
      }
      return `${emoji} **${item.nome}** — ${peso}${costo}`;
    });

    const testo = [
      `🛒 LISTA DELLA SPESA (Dispensa — per ${numPersone} ${numPersone === 1 ? "persona" : "persone"})`,
      "",
      ...righe,
      "",
      `💰 Totale stimato freschi: ${formattaEuro(totCosto)}`
    ].join("\n");

    try {
      await navigator.clipboard.writeText(testo);
      if (statoCopiaEl) {
        statoCopiaEl.textContent = "Lista copiata negli appunti! Incollala in Note o WhatsApp.";
        statoCopiaEl.style.display = "block";
        setTimeout(() => { statoCopiaEl.style.display = "none"; }, 3000);
      }
    } catch {
      prompt("Copia la lista da qui:", testo);
    }
  });
}

// === EVENTI ===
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
