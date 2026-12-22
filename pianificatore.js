const EMOJI_ALIMENTI = {
  pomodori: "🍅", zucchine: "🥒", melanzane: "🍆", carote: "🥕", cipolle: "🧅",
  aglio: "🧄", broccoli: "🥦", patate: "🥔", mele: "🍎", pere: "🍐",
  banane: "🍌", limoni: "🍋", fragole: "🍓", uova: "🥚", pollo: "🍗",
  salmone: "🐟", pane: "🍞", riso: "🍚", formaggio: "🧀", mozzarella: "🧀"
};

function emojiPerNome(nome) {
  const t = (nome || "").toLowerCase();
  for (const [k, em] of Object.entries(EMOJI_ALIMENTI)) {
    if (t.includes(k)) return em + " ";
  }
  return "";
}

function aggiornaMacroRiepilogo(prot, carb, grassi) {
  const tot = prot + carb + grassi;
  const pct = v => (tot > 0 ? `${Math.round((v / tot) * 100)}%` : "0%");
  document.getElementById("macro-prot").textContent = `${prot} g`;
  document.getElementById("macro-carb").textContent = `${carb} g`;
  document.getElementById("macro-grassi").textContent = `${grassi} g`;
  document.getElementById("macro-prot-pct").textContent = pct(prot);
  document.getElementById("macro-carb-pct").textContent = pct(carb);
  document.getElementById("macro-grassi-pct").textContent = pct(grassi);
}

async function copiaListaPerNote() {
  const statoEl = document.getElementById("stato-export");
  if (carrello.length === 0) return;

  const righe = carrello.map(item => {
    const em = emojiPerNome(item.nome);
    const qty = formattaPeso(item.grammi, item.unitaBase);
    return `- ${em}**${item.nome}** — ${qty}`;
  });
  const testo = `Lista della spesa (${numPersone} ${numPersone === 1 ? "persona" : "persone"})\n` + righe.join("\n");

  try {
    await navigator.clipboard.writeText(testo);
    statoEl.textContent = "Copiata negli appunti, pronta da incollare nelle Note.";
  } catch {
    statoEl.textContent = testo;
  }
}
