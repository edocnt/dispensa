const SUPABASE_URL = "https://lkkxniwvntoopzzrinnh.supabase.co";
const SUPABASE_KEY = "sb_publishable_EpJEd-9wzdlFJ5Ew_R2nMw_cAS-sELP";

window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Gestione carrello unico condiviso tra tutte le pagine (array di oggetti)
const CHIAVE_CARRELLO = "dispensa_carrello_v2";

window.leggiCarrello = function () {
  try {
    const dati = JSON.parse(localStorage.getItem(CHIAVE_CARRELLO) || "[]");
    return Array.isArray(dati) ? dati : [];
  } catch {
    return [];
  }
};

window.salvaCarrello = function (lista) {
  localStorage.setItem(CHIAVE_CARRELLO, JSON.stringify(lista));
  window.aggiornaBadgeNav();
};

window.aggiornaBadgeNav = function () {
  const badge = document.getElementById("nav-count");
  if (!badge) return;
  const n = window.leggiCarrello().length;
  badge.textContent = String(n);
  badge.hidden = n === 0;
};

document.addEventListener("DOMContentLoaded", window.aggiornaBadgeNav);
