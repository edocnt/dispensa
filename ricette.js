function matchaIngrediente(nomeIngrediente, itemCarrello) {
  const ing = (nomeIngrediente || "").toLowerCase().trim();
  const item = (itemCarrello.nome || "").toLowerCase().trim();
  if (!ing || !item) return false;
  if (item === ing) return true;

  // Match solo su parola intera principale dell'ingrediente (es. "ceci", "uova", "macinata")
  const paroleChiave = ing
    .replace(/\(.*?\)/g, "")
    .split(/[\s,/]+/)
    .filter(p => p.length >= 4 && !["freschi", "fresche", "sfusi", "sfuse", "banco", "comuni", "pasta", "gialla"].includes(p));

  return paroleChiave.some(p => new RegExp(`\\b${p.slice(0, -1)}[a-zàèéìòù]*\\b`, "i").test(item));
}
