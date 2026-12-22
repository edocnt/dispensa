const SUPABASE_URL = "https://lkkxniwvntoopzzrinnh.supabase.co";
const SUPABASE_KEY = "sb_publishable_EpJEd-9wzdlFJ5Ew_R2nMw_cAS-sELP";

// Espone il client Supabase globalmente per pianificatore.js
window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);