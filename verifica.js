const formEl = document.getElementById("form-barcode");
const inputEl = document.getElementById("input-barcode");
const statoEl = document.getElementById("stato-verifica");
const risultatoEl = document.getElementById("risultato-prodotto");

function impostaStato(msg, tipo = "info") {
  statoEl.textContent = msg;
  statoEl.className = "status-box";
  if (tipo === "errore") statoEl.classList.add("status-error");
  if (tipo === "ok") statoEl.classList.add("status-ok");
  statoEl.style.display = "block";
}

async function cercaProdotto(codice) {
  const barcode = codice.trim();
  if (!barcode) return;

  risultatoEl.innerHTML = "";
  impostaStato(`Ricerca del codice ${barcode} su Open Food Facts…`);

  try {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();

    if (json.status !== 1 || !json.product) {
      impostaStato(`Nessun prodotto trovato per il codice ${barcode}. Verifica le cifre e riprova.`, "info");
      return;
    }

    const p = json.product;
    const nome = p.product_name || "Nome non disponibile";
    const marca = p.brands || "Marca non specificata";
    const nutriscore = p.nutriscore_grade ? p.nutriscore_grade.toUpperCase() : "N.D.";
    const imgUrl = p.image_front_small_url || "";
    const nutr = p.nutriments || {};
    const kcal = nutr["energy-kcal_100g"] ?? "N.D.";
    const zuccheri = nutr["sugars_100g"] ?? "N.D.";
    const grassi = nutr["fat_100g"] ?? "N.D.";
    const proteine = nutr["proteins_100g"] ?? "N.D.";

    statoEl.style.display = "none";

    risultatoEl.innerHTML = `
      <article class="card grid-2" style="align-items:center;">
        <div>
          ${imgUrl ? `<img src="${imgUrl}" alt="Confezione di ${nome}" style="max-height:220px; margin-inline:auto; border-radius:8px;">` : `<p style="color:var(--colore-testo-tenue);">Immagine non disponibile</p>`}
        </div>
        <div>
          <span class="badge badge-green">Nutri-Score: ${nutriscore}</span>
          <h2 style="margin-top:0.5rem;">${nome}</h2>
          <p style="margin:0 0 1rem; color:var(--colore-testo-tenue);">Marca: <strong>${marca}</strong> · Codice: <span class="mono">${barcode}</span></p>
          <div class="kpi-row">
            <div class="kpi-item"><span class="kpi-label">Energia (100g)</span><span class="kpi-value">${kcal} kcal</span></div>
            <div class="kpi-item"><span class="kpi-label">Zuccheri</span><span class="kpi-value">${zuccheri} g</span></div>
            <div class="kpi-item"><span class="kpi-label">Grassi</span><span class="kpi-value">${grassi} g</span></div>
            <div class="kpi-item"><span class="kpi-label">Proteine</span><span class="kpi-value">${proteine} g</span></div>
          </div>
        </div>
      </article>
    `;
  } catch (err) {
    console.error(err);
    impostaStato("Il servizio Open Food Facts non risponde al momento. Riprova più tardi.", "errore");
  }
}

formEl.addEventListener("submit", e => {
  e.preventDefault();
  cercaProdotto(inputEl.value);
});

document.querySelectorAll(".preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const code = btn.dataset.code;
    inputEl.value = code;
    cercaProdotto(code);
  });
});
