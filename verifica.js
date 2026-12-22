const formEl = document.getElementById("form-ricerca-prodotto");
const inputEl = document.getElementById("input-ricerca");
const submitBtn = formEl.querySelector('button[type="submit"]');
const presetBtns = document.querySelectorAll(".preset-btn");
const statoEl = document.getElementById("stato-verifica");
const listaEl = document.getElementById("risultati-lista");
const risultatoEl = document.getElementById("risultato-prodotto");

let ricercaInCorso = false;
let cooldownTimer = null;

function impostaStato(msg, tipo = "info") {
  statoEl.textContent = msg;
  statoEl.className = "status-box";
  if (tipo === "errore") statoEl.classList.add("status-error");
  if (tipo === "ok") statoEl.classList.add("status-ok");
  statoEl.style.display = "block";
}

function impostaPulsantiDisabilitati(stato, testoBtn = "Cerca prodotto") {
  submitBtn.disabled = stato;
  submitBtn.textContent = testoBtn;
  presetBtns.forEach(btn => {
    btn.disabled = stato;
  });
}

function avviaCooldown(secondi = 3) {
  if (cooldownTimer) clearInterval(cooldownTimer);
  let rimasti = secondi;
  impostaPulsantiDisabilitati(true, `Attendi ${rimasti}s…`);

  cooldownTimer = setInterval(() => {
    rimasti -= 1;
    if (rimasti <= 0) {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
      impostaPulsantiDisabilitati(false, "Cerca prodotto");
    } else {
      impostaPulsantiDisabilitati(true, `Attendi ${rimasti}s…`);
    }
  }, 1000);
}

function eCodiceABarre(testo) {
  return /^\d{8,14}$/.test(testo.replace(/\s+/g, ""));
}

function rilevaUnita(prodotto) {
  const q = (prodotto.quantity || "").toLowerCase();
  const serving = (prodotto.serving_size || "").toLowerCase();
  const cats = (prodotto.categories || "").toLowerCase();
  if (
    /\b(ml|cl|l|litri|litro)\b/.test(q) ||
    /\b(ml|cl|l)\b/.test(serving) ||
    cats.includes("bevand") ||
    cats.includes("latte") ||
    cats.includes("succo") ||
    cats.includes("olio")
  ) {
    return "100 ml";
  }
  return "100 g";
}

function formattaValore(val, unita = "") {
  if (val === undefined || val === null || val === "") return "N.D.";
  const num = Number(val);
  if (isNaN(num)) return "N.D.";
  return `${num.toLocaleString("it-IT", { maximumFractionDigits: 1 })}${unita ? " " + unita : ""}`;
}

function formattaAllergeni(prodotto) {
  if (!prodotto.allergens_tags || prodotto.allergens_tags.length === 0) {
    return "Nessun allergene dichiarato o dato non presente";
  }
  return prodotto.allergens_tags
    .map(tag => tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " "))
    .map(s => s.charAt(0).toUpperCase() + s.slice(1))
    .join(", ");
}

function descriviNova(nova) {
  const mappa = {
    1: "NOVA 1 — Alimento non trasformato o minimamente trasformato",
    2: "NOVA 2 — Ingrediente culinario trasformato",
    3: "NOVA 3 — Alimento trasformato",
    4: "NOVA 4 — Alimento ultra-trasformato"
  };
  return mappa[nova] || "NOVA: N.D.";
}

function estraiInizialiBrand(marca) {
  if (!marca || marca === "Marca N.D." || marca === "Marca non specificata") return "?";
  const primaMarca = marca.split(",")[0].trim();
  const parole = primaMarca.split(/\s+/).filter(Boolean);
  if (parole.length >= 2) {
    return (parole[0][0] + parole[1][0]).toUpperCase();
  }
  return primaMarca.slice(0, 2).toUpperCase();
}

function coloreDaTesto(testo) {
  const palette = ["#1f5c43", "#d96b27", "#2b5b84", "#6b4c7a", "#8c3b2b", "#3a6b5c"];
  let hash = 0;
  for (let i = 0; i < testo.length; i++) {
    hash = testo.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

function creaBadgeBrand(marca) {
  const nomePulito = (marca || "Marca non specificata").split(",")[0].trim();
  const iniziali = estraiInizialiBrand(nomePulito);
  const colore = coloreDaTesto(nomePulito);
  return `
    <div class="brand-pill">
      <span class="brand-monogram" style="background-color:${colore};" aria-hidden="true">${iniziali}</span>
      <span class="brand-name">${nomePulito}</span>
    </div>
  `;
}

function renderSchedaProdotto(p, barcode) {
  const nome = p.product_name_it || p.product_name || "Nome non disponibile";
  const marca = p.brands || "Marca non specificata";
  const quantita = p.quantity || "Formato non indicato";
  const unitaRif = rilevaUnita(p);
  const nutriscore = p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : "N.D.";
  const ecoscore = p.ecoscore_grade && p.ecoscore_grade !== "unknown" ? p.ecoscore_grade.toUpperCase() : "N.D.";
  const nova = p.nova_group ? Number(p.nova_group) : null;
  const imgUrl = p.image_front_small_url || p.image_url || "";
  const ingredienti = p.ingredients_text_it || p.ingredients_text || "Elenco ingredienti non disponibile nel database.";
  const allergeni = formattaAllergeni(p);
  const nutr = p.nutriments || {};

  statoEl.style.display = "none";

  risultatoEl.innerHTML = `
    <article class="card">
      <div class="grid-2" style="align-items:start; margin-bottom:1.5rem;">
        <div style="text-align:center;">
          ${imgUrl
            ? `<img src="${imgUrl}" alt="Confezione di ${nome}" style="max-height:240px; margin-inline:auto; border-radius:10px; border:1px solid var(--colore-bordo);">`
            : `<p style="color:var(--colore-testo-tenue); padding:2rem; background:var(--colore-sfondo); border-radius:10px;">Immagine non disponibile</p>`}
        </div>
        <div>
          <div style="margin-bottom:0.75rem;">
            ${creaBadgeBrand(marca)}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.65rem;">
            <span class="badge badge-green">Nutri-Score: ${nutriscore}</span>
            <span class="badge">Eco-Score: ${ecoscore}</span>
            ${nova ? `<span class="badge ${nova === 4 ? "badge-orange" : "badge-green"}">${descriviNova(nova)}</span>` : ""}
          </div>
          <h2 style="margin-bottom:0.35rem;">${nome}</h2>
          <p style="margin:0 0 0.75rem; color:var(--colore-testo-tenue);">
            Formato: <strong>${quantita}</strong> · Codice: <span class="mono">${barcode}</span>
          </p>
          <p style="margin:0; font-size:0.9rem;">
            <a href="https://it.openfoodfacts.org/product/${encodeURIComponent(barcode)}" target="_blank" rel="noopener noreferrer" style="color:var(--colore-primario); font-weight:600;">
              Apri la scheda completa su Open Food Facts →
            </a>
          </p>
        </div>
      </div>

      <h3>Valori nutrizionali medi per <span class="badge badge-green">${unitaRif}</span></h3>
      <p style="margin:0 0 0.75rem; font-size:0.85rem; color:var(--colore-testo-tenue);">
        Tutti i valori riportati qui sotto sono riferiti a <strong>${unitaRif} di prodotto</strong>.
      </p>

      <div class="kpi-row">
        <div class="kpi-item"><span class="kpi-label">Energia</span><span class="kpi-value">${formattaValore(nutr["energy-kcal_100g"], "kcal")}</span></div>
        <div class="kpi-item"><span class="kpi-label">Grassi</span><span class="kpi-value">${formattaValore(nutr["fat_100g"], "g")}</span></div>
        <div class="kpi-item"><span class="kpi-label">di cui saturi</span><span class="kpi-value">${formattaValore(nutr["saturated-fat_100g"], "g")}</span></div>
        <div class="kpi-item"><span class="kpi-label">Carboidrati</span><span class="kpi-value">${formattaValore(nutr["carbohydrates_100g"], "g")}</span></div>
        <div class="kpi-item"><span class="kpi-label">di cui zuccheri</span><span class="kpi-value">${formattaValore(nutr["sugars_100g"], "g")}</span></div>
        <div class="kpi-item"><span class="kpi-label">Fibre</span><span class="kpi-value">${formattaValore(nutr["fiber_100g"], "g")}</span></div>
        <div class="kpi-item"><span class="kpi-label">Proteine</span><span class="kpi-value">${formattaValore(nutr["proteins_100g"], "g")}</span></div>
        <div class="kpi-item"><span class="kpi-label">Sale</span><span class="kpi-value">${formattaValore(nutr["salt_100g"], "g")}</span></div>
      </div>

      <div class="grid-2" style="margin-top:1.25rem;">
        <div style="background:var(--colore-sfondo); padding:1rem; border-radius:10px; border:1px solid var(--colore-bordo);">
          <h3 style="margin-bottom:0.35rem;">Allergeni dichiarati</h3>
          <p style="margin:0; font-size:0.9rem;">${allergeni}</p>
        </div>
        <div style="background:var(--colore-sfondo); padding:1rem; border-radius:10px; border:1px solid var(--colore-bordo);">
          <h3 style="margin-bottom:0.35rem;">Ingredienti</h3>
          <p style="margin:0; font-size:0.88rem; color:var(--colore-testo-tenue);">${ingredienti}</p>
        </div>
      </div>
    </article>
  `;
}

function renderListaProdotti(prodotti, nomeQuery) {
  impostaStato(`Trovati ${prodotti.length} prodotti per "${nomeQuery}". Clicca su un risultato per aprire la scheda dettagliata.`, "ok");

  listaEl.innerHTML = `
    <div class="grid-3">
      ${prodotti.map(p => {
        const nome = p.product_name_it || p.product_name;
        const marca = p.brands || "Marca N.D.";
        const nutri = p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : "N.D.";
        const thumb = p.image_front_small_url || "";
        return `
          <article class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:0.85rem;">
            <div>
              ${creaBadgeBrand(marca)}
              ${thumb
                ? `<div style="margin:0.75rem 0; text-align:center;">
                     <img src="${thumb}" alt="Confezione di ${nome}" style="max-height:110px; margin-inline:auto; border-radius:8px; object-fit:contain;">
                   </div>`
                : ""}
              <span class="badge badge-green">Nutri-Score: ${nutri}</span>
              <h3 style="margin-top:0.5rem; margin-bottom:0.25rem;">${nome}</h3>
              ${p.quantity ? `<p style="margin:0; font-size:0.85rem; color:var(--colore-testo-tenue);">Formato: ${p.quantity}</p>` : ""}
            </div>
            <button type="button" class="btn btn-primary btn-small" onclick="cercaPerBarcode('${p.code}')">
              Vedi scheda completa
            </button>
          </article>
        `;
      }).join("")}
    </div>
  `;
}

async function cercaPerBarcode(codice) {
  if (ricercaInCorso) return;
  const barcode = codice.replace(/\s+/g, "");
  const cacheKey = `off_barcode_${barcode}`;
  const cached = sessionStorage.getItem(cacheKey);

  risultatoEl.innerHTML = "";

  if (cached) {
    renderSchedaProdotto(JSON.parse(cached), barcode);
    risultatoEl.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  ricercaInCorso = true;
  impostaPulsantiDisabilitati(true, "Ricerca in corso…");
  impostaStato(`Ricerca del codice a barre ${barcode} su Open Food Facts…`);

  try {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`;
    const res = await fetch(url);
    if (res.status === 429) {
      impostaStato("Troppe ricerche ravvicinate: attendi qualche secondo prima di riprovare.", "errore");
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    if (json.status !== 1 || !json.product) {
      impostaStato(`Nessun prodotto trovato per il codice ${barcode}. Verifica le cifre o prova a cercarlo per nome.`, "info");
      return;
    }

    sessionStorage.setItem(cacheKey, JSON.stringify(json.product));
    renderSchedaProdotto(json.product, barcode);
    risultatoEl.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error(err);
    impostaStato("Il servizio Open Food Facts non risponde al momento. Riprova più tardi.", "errore");
  } finally {
    ricercaInCorso = false;
    avviaCooldown(3);
  }
}

async function cercaPerNome(nomeQuery) {
  if (ricercaInCorso) return;
  const cacheKey = `off_search_${nomeQuery.toLowerCase()}`;
  const cached = sessionStorage.getItem(cacheKey);

  listaEl.innerHTML = "";
  risultatoEl.innerHTML = "";

  if (cached) {
    renderListaProdotti(JSON.parse(cached), nomeQuery);
    return;
  }

  ricercaInCorso = true;
  impostaPulsantiDisabilitati(true, "Ricerca in corso…");
  impostaStato(`Ricerca di "${nomeQuery}" su Open Food Facts…`);

  try {
    const url = `https://it.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(nomeQuery)}&search_simple=1&action=process&json=1&page_size=6&fields=code,product_name,product_name_it,brands,quantity,nutriscore_grade,image_front_small_url`;
    const res = await fetch(url);
    if (res.status === 429) {
      impostaStato("Troppe ricerche ravvicinate: attendi qualche secondo prima di riprovare.", "errore");
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const prodotti = (json.products || []).filter(p => p.code && (p.product_name_it || p.product_name));

    if (prodotti.length === 0) {
      impostaStato(`Nessun prodotto trovato per "${nomeQuery}". Prova con un nome più generico o inserisci il codice a barre.`, "info");
      return;
    }

    sessionStorage.setItem(cacheKey, JSON.stringify(prodotti));
    renderListaProdotti(prodotti, nomeQuery);
  } catch (err) {
    console.error(err);
    impostaStato("Il servizio di ricerca Open Food Facts non risponde al momento. Riprova più tardi.", "errore");
  } finally {
    ricercaInCorso = false;
    avviaCooldown(3);
  }
}

function avviaRicerca(valore) {
  const testo = valore.trim();
  if (!testo) return;
  if (eCodiceABarre(testo)) {
    listaEl.innerHTML = "";
    cercaPerBarcode(testo);
  } else {
    cercaPerNome(testo);
  }
}

window.cercaPerBarcode = cercaPerBarcode;

formEl.addEventListener("submit", e => {
  e.preventDefault();
  avviaRicerca(inputEl.value);
});

presetBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const q = btn.dataset.query;
    inputEl.value = q;
    avviaRicerca(q);
  });
});
