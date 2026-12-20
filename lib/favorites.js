const key = "movie_favorites";
export function favoriteKey(id, type = "movie") {
  const num = Number(id);
  if (!Number.isSafeInteger(num) || num < 1) return null;
  return type === "tv" ? "tv:" + num : num;
}
export function normalizeFavorites(records) {
  if (!Array.isArray(records)) return [];
  return [...new Set(records.map(item => {
    if (typeof item === "string" && item.startsWith("tv:")) return favoriteKey(item.slice(3),"tv");
    if (item && typeof item === "object") return favoriteKey(item.id, item.media_type);
    return favoriteKey(item);
  }).filter(Boolean))];
}
export function getFavorites() {
  if (typeof window === "undefined") return [];
  try { return normalizeFavorites(JSON.parse(localStorage.getItem(key) || "[]")); }
  catch { return []; }
}
export function subscribeFavorites(fn) {
  window.addEventListener("zeebox-saved",fn);
  window.addEventListener("storage",fn);
  return () => {
    window.removeEventListener("zeebox-saved",fn);
    window.removeEventListener("storage",fn);
  };
}
export function saveFavorites(list) {
  localStorage.setItem(key,JSON.stringify(normalizeFavorites(list)));
  window.dispatchEvent(new Event("zeebox-saved"));
}
export function toggleFavorite(id,type) {
  const entry = favoriteKey(id,type);
  if (!entry) return false;
  const items = getFavorites();
  const adding = !items.includes(entry);
  saveFavorites(adding ? [...items,entry] : items.filter(x => x !== entry));
  return adding;
}
export function isFavorite(id,type) {
  return getFavorites().includes(favoriteKey(id,type));
}
