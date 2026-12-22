const statoEl = document.getElementById("stato-ricette");
const riepilogoEl = document.getElementById("riepilogo-dispensa");
const testoRiepilogoEl = document.getElementById("testo-riepilogo");
const grigliaCompatibiliEl = document.getElementById("griglia-ricette-compatibili");
const grigliaTutteEl = document.getElementById("griglia-ricette-tutte");

// Normalizza un nome per incrociare anche i prodotti confezionati (es. "Spaghetti Barilla" -> matcha "pasta" / "riso")
function matchaIngrediente(nomeIngrediente, itemCarrello) {
  if (itemCarrello.tipo === "fresco" && itemCarrello.alimentoId !== undefined) {
    return itemCarrello.nome.toLowerCase() === nomeIngrediente.toLowerCase();
  }
  const testoCarrello = (itemCarrello.nome || "").toLowerCase();
  const paroleChiave = nomeIngrediente
    .toLowerCase()
    .split(/[\s\/,()]+/)
    .filter(p => p.length >= 4 && !["fresco", "freschi", "fresche", "secco", "secchi", "secche", "sfuso", "sfusi", "sfuse", "intero", "comuni", "pasta"].includes(p));

  if (paroleChiave.some(parola => testoCarrello.includes(parola))) return true;
  if (nomeIngrediente.toLowerCase().includes("riso") && (testoCarrello.includes("riso") || testoCarrello.includes("pasta") || testoCarrello.includes("spaghetti"))) {
    return true;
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
          ${badge}
          <span class="mono" style="font-size:0.82rem; color:var(--colore-testo-tenue);">~${r.tempo_min} min</span>
        </div>
        <h3 style="margin-bottom:0.25rem;">${r.titolo}</h3>
        <p style="margin:0; font-size:0.88rem; color:var(--colore-testo-tenue);">${r.difficolta} · ${r.descrizione}</p>
        ${mancantiHtml}
      </div>
    </article>
  `;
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

    const ricette = resRicette.data || [];
    const relazioni = resRel.data || [];
    const mappaAlimenti = new Map((resAlimenti.data || []).map(a => [a.id, a.nome]));
    const carrello = window.leggiCarrello();

    statoEl.style.display = "none";

    if (carrello.length > 0) {
      riepilogoEl.hidden = false;
      testoRiepilogoEl.innerHTML = `Nel tuo carrello hai <strong>${carrello.length}</strong> ${carrello.length === 1 ? "prodotto" : "prodotti"} (tra freschi e confezionati).`;
    } else {
      riepilogoEl.hidden = false;
      testoRiepilogoEl.innerHTML = `Il tuo carrello è vuoto: aggiungi qualche ingrediente per vedere subito cosa puoi cucinare.`;
    }

    const valutate = ricette.map(r => {
      const richiestiIds = relazioni.filter(rel => rel.ricetta_id === r.id).map(rel => rel.alimento_id);
      const richiestiNomi = richiestiIds.map(id => mappaAlimenti.get(id)).filter(Boolean);

      const mancantiNomi = richiestiNomi.filter(nomeIng => {
        return !carrello.some(item => matchaIngrediente(nomeIng, item));
      });

      return { ...r, richiestiNomi, mancantiNomi };
    });

    const compatibili = valutate.filter(r => r.mancantiNomi.length <= 1);
    if (carrello.length === 0) {
      grigliaCompatibiliEl.innerHTML = `<p style="color:var(--colore-testo-tenue);">Nessun abbinamento attivo perché il carrello è vuoto.</p>`;
    } else if (compatibili.length === 0) {
      grigliaCompatibiliEl.innerHTML = `<p style="color:var(--colore-testo-tenue);">Nessuna ricetta pronta con questi ingredienti. Prova ad aggiungere uova, riso, pasta o verdure di base.</p>`;
    } else {
      grigliaCompatibiliEl.innerHTML = compatibili
        .map(r => renderCardRicetta(r, r.mancantiNomi.length === 0 ? "pronta" : "quasi"))
        .join("");
    }

    grigliaTutteEl.innerHTML = valutate
      .map(r => {
        const stato = carrello.length > 0
          ? (r.mancantiNomi.length === 0 ? "pronta" : (r.mancantiNomi.length === 1 ? "quasi" : "base"))
          : "base";
        return renderCardRicetta(r, stato);
      })
      .join("");
  } catch (err) {
    console.error(err);
    statoEl.textContent = "Impossibile caricare le ricette al momento. Riprova più tardi.";
    statoEl.className = "status-box status-error";
  }
}

caricaRicette();
