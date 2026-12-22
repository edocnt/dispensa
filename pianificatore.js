const statoEl = document.getElementById("stato-pianificatore");
const grigliaEl = document.getElementById("griglia-alimenti");
const filtroRicercaEl = document.getElementById("filtro-ricerca");
const filtroCategoriaEl = document.getElementById("filtro-categoria");
const listaCarrelloEl = document.getElementById("lista-carrello");
const budgetMaxEl = document.getElementById("budget-max");
const kpiCostoEl = document.getElementById("kpi-costo");
const kpiCo2El = document.getElementById("kpi-co2");
const statoBudgetEl = document.getElementById("stato-budget");
const listaRicetteEl = document.getElementById("lista-ricette");
const btnExportCsv = document.getElementById("btn-export-csv");
const btnSvuota = document.getElementById("btn-svuota");

let alimenti = [];
let ricette = [];
let relRicette = [];
let carrello = JSON.parse(localStorage.getItem("dispensa_carrello") || "{}");
let graficoMacro = null;

function mostraStato(testo, tipo = "info") {
  statoEl.textContent = testo;
  statoEl.className = "status-box";
  if (tipo === "errore") statoEl.classList.add("status-error");
  if (tipo === "ok") statoEl.classList.add("status-ok");
  statoEl.style.display = "block";
}

function formattaEuro(valore) {
  return valore.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

async function caricaDati() {
  try {
    const [resAlimenti, resRicette, resRel] = await Promise.all([
      window.db.from("alimenti").select("*").order("nome"),
      window.db.from("ricette").select("*").order("id"),
      window.db.from("ricette_alimenti").select("*")
    ]);

    if (resAlimenti.error || resRicette.error || resRel.error) {
      throw new Error("Errore di risposta da Supabase");
    }

    alimenti = resAlimenti.data || [];
    ricette = resRicette.data || [];
    relRicette = resRel.data || [];

    if (alimenti.length === 0) {
      mostraStato("Nessun alimento presente nel database al momento.", "info");
      return;
    }

    statoEl.style.display = "none";
    popolaSelectCategorie();
    renderCatalogo();
    aggiornaCarrello();
  } catch (err) {
    console.error(err);
    mostraStato("Impossibile caricare il catalogo alimenti. Verifica la connessione o riprova più tardi.", "errore");
  }
}

function popolaSelectCategorie() {
  const categorie = [...new Set(alimenti.map(a => a.categoria))].sort();
  categorie.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    filtroCategoriaEl.appendChild(opt);
  });
}

function renderCatalogo() {
  const query = filtroRicercaEl.value.trim().toLowerCase();
  const cat = filtroCategoriaEl.value;

  const filtrati = alimenti.filter(a => {
    const okCat = cat === "Tutte" || a.categoria === cat;
    const okTesto = a.nome.toLowerCase().includes(query);
    return okCat && okTesto;
  });

  if (filtrati.length === 0) {
    grigliaEl.innerHTML = `<p style="color:var(--colore-testo-tenue);">Nessun alimento trovato con questi filtri.</p>`;
    return;
  }

  grigliaEl.innerHTML = filtrati.map(a => `
    <article class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:0.75rem;">
      <div>
        <span class="badge">${a.categoria}</span>
        <h3 style="margin-top:0.5rem;">${a.nome}</h3>
        <p style="margin:0; font-size:0.9rem; color:var(--colore-testo-tenue);">
          <span class="mono"><strong>${formattaEuro(Number(a.prezzo_medio))}</strong>/${a.unita}</span> ·
          <span class="mono">${Number(a.co2_kg).toFixed(2)} kg CO₂</span>
        </p>
        <p style="margin:0.35rem 0 0; font-size:0.82rem; color:var(--colore-testo-tenue);">
          Stagione: ${a.stagione} · ${a.kcal_100g} kcal/100g
        </p>
      </div>
      <button type="button" class="btn btn-primary btn-small" onclick="aggiungiAlCarrello(${a.id})">
        + Aggiungi 0,5 ${a.unita}
      </button>
    </article>
  `).join("");
}

window.aggiungiAlCarrello = function(id) {
  carrello[id] = Number(((carrello[id] || 0) + 0.5).toFixed(2));
  localStorage.setItem("dispensa_carrello", JSON.stringify(carrello));
  aggiornaCarrello();
};

window.rimuoviDalCarrello = function(id) {
  delete carrello[id];
  localStorage.setItem("dispensa_carrello", JSON.stringify(carrello));
  aggiornaCarrello();
};

function aggiornaCarrello() {
  const ids = Object.keys(carrello).map(Number);

  if (ids.length === 0) {
    listaCarrelloEl.innerHTML = `<li style="color:var(--colore-testo-tenue); font-size:0.95rem;">Il carrello è vuoto. Aggiungi un alimento dal catalogo.</li>`;
    kpiCostoEl.textContent = "0,00 €";
    kpiCo2El.textContent = "0,00 kg";
    statoBudgetEl.style.display = "none";
    aggiornaGrafico(0, 0, 0);
    aggiornaRicette([]);
    return;
  }

  let totaleCosto = 0;
  let totaleCo2 = 0;
  let totProt = 0, totCarb = 0, totGrassi = 0;

  listaCarrelloEl.innerHTML = ids.map(id => {
    const a = alimenti.find(item => item.id === id);
    if (!a) return "";
    const qty = carrello[id];
    const subCosto = qty * Number(a.prezzo_medio);
    const subCo2 = qty * Number(a.co2_kg);

    totaleCosto += subCosto;
    totaleCo2 += subCo2;
    totProt += qty * 10 * Number(a.proteine_100g);
    totCarb += qty * 10 * Number(a.carboidrati_100g);
    totGrassi += qty * 10 * Number(a.grassi_100g);

    return `
      <li class="cart-item">
        <div>
          <strong>${a.nome}</strong><br>
          <span class="mono" style="font-size:0.82rem; color:var(--colore-testo-tenue);">${qty} ${a.unita} · ${formattaEuro(subCosto)}</span>
        </div>
        <button type="button" class="btn btn-secondary btn-small" onclick="rimuoviDalCarrello(${a.id})" aria-label="Rimuovi ${a.nome}">✕</button>
      </li>
    `;
  }).join("");

  kpiCostoEl.textContent = formattaEuro(totaleCosto);
  kpiCo2El.textContent = totaleCo2.toFixed(2).replace(".", ",") + " kg";

  const budgetMax = Number(budgetMaxEl.value) || 0;
  statoBudgetEl.style.display = "block";
  if (totaleCosto <= budgetMax) {
    statoBudgetEl.className = "status-box status-ok";
    statoBudgetEl.textContent = `Rientri nel budget: ti restano ${formattaEuro(budgetMax - totaleCosto)}.`;
  } else {
    statoBudgetEl.className = "status-box status-error";
    statoBudgetEl.textContent = `Hai superato il budget di ${formattaEuro(totaleCosto - budgetMax)}.`;
  }

  aggiornaGrafico(Math.round(totProt), Math.round(totCarb), Math.round(totGrassi));
  aggiornaRicette(ids);
}

function aggiornaGrafico(prot, carb, grassi) {
  const ctx = document.getElementById("grafico-macro");
  const dati = (prot + carb + grassi) > 0 ? [prot, carb, grassi] : [1, 1, 1];
  const colori = (prot + carb + grassi) > 0 ? ["#1f5c43", "#d96b27", "#c9a227"] : ["#e5e2d9", "#e5e2d9", "#e5e2d9"];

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
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

function aggiornaRicette(idsNelCarrello) {
  if (idsNelCarrello.length === 0) {
    listaRicetteEl.innerHTML = `<p style="margin:0;">Aggiungi degli ingredienti per scoprire cosa puoi preparare.</p>`;
    return;
  }

  const valutate = ricette.map(r => {
    const richiesti = relRicette.filter(rel => rel.ricetta_id === r.id).map(rel => rel.alimento_id);
    const mancanti = richiesti.filter(id => !idsNelCarrello.includes(id));
    return { ...r, richiesti, mancanti };
  }).filter(r => r.mancanti.length <= 1);

  if (valutate.length === 0) {
    listaRicetteEl.innerHTML = `<p style="margin:0;">Nessuna ricetta pronta al momento. Prova ad aggiungere <strong>Olio EVO, pasta, riso o uova</strong>.</p>`;
    return;
  }

  listaRicetteEl.innerHTML = valutate.map(r => {
    const statoBadge = r.mancanti.length === 0
      ? `<span class="badge badge-green">Pronta subito!</span>`
      : `<span class="badge badge-orange">Manca 1 ingrediente</span>`;
    return `
      <div style="padding:0.75rem 0; border-bottom:1px solid var(--colore-bordo);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <strong>${r.titolo}</strong>
          ${statoBadge}
        </div>
        <p style="margin:0.25rem 0 0; font-size:0.85rem;">${r.tempo_min} min · ${r.difficolta} — ${r.descrizione}</p>
      </div>
    `;
  }).join("");
}

filtroRicercaEl.addEventListener("input", renderCatalogo);
filtroCategoriaEl.addEventListener("change", renderCatalogo);
budgetMaxEl.addEventListener("input", aggiornaCarrello);

btnSvuota.addEventListener("click", () => {
  carrello = {};
  localStorage.removeItem("dispensa_carrello");
  aggiornaCarrello();
});

btnExportCsv.addEventListener("click", () => {
  const righe = Object.keys(carrello).map(Number).map(id => {
    const a = alimenti.find(item => item.id === id);
    const qty = carrello[id];
    return {
      Alimento: a.nome,
      Categoria: a.categoria,
      Quantita: `${qty} ${a.unita}`,
      Costo_Euro: (qty * Number(a.prezzo_medio)).toFixed(2),
      CO2_kg: (qty * Number(a.co2_kg)).toFixed(2)
    };
  });

  if (righe.length === 0) return;

  const csv = Papa.unparse(righe);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "lista-spesa-dispensa-consapevole.csv";
  link.click();
  URL.revokeObjectURL(url);
});

caricaDati();
