const SUPABASE_URL = "https://lkkxniwvntoopzzrinnh.supabase.co";
const SUPABASE_KEY = "sb_publishable_EpJEd-9wzdlFJ5Ew_R2nMw_cAS-sELP";

window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const CHIAVE_CARRELLO = "dispensa_carrello_v2";
const CHIAVE_PERSONE = "dispensa_persone_v1";

window.escapeHtml = function (str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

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

window.leggiPersone = function () {
  const n = parseInt(localStorage.getItem(CHIAVE_PERSONE) || "2", 10);
  if (isNaN(n) || n < 1) return 2;
  return Math.min(n, 50);
};

window.salvaPersone = function (n) {
  const val = Math.max(1, Math.min(50, parseInt(n, 10) || 1));
  localStorage.setItem(CHIAVE_PERSONE, String(val));
  return val;
};

window.aggiornaBadgeNav = function () {
  const badge = document.getElementById("nav-count");
  if (!badge) return;
  const n = window.leggiCarrello().length;
  badge.textContent = String(n);
  badge.hidden = n === 0;
};

document.addEventListener("DOMContentLoaded", window.aggiornaBadgeNav);
