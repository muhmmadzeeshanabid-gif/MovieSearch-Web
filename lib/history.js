const HISTORY_STORAGE_KEY = "movie_watch_history";
const HISTORY_PAUSED_KEY = "movie_watch_history_paused";

export function getWatchHistory() {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(HISTORY_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Error reading watch history:", err);
    return [];
  }
}

export function addToWatchHistory(movieItem) {
  if (typeof window === "undefined" || !movieItem || !movieItem.id) return;
  
  // Check if history is paused
  if (isHistoryPaused()) return;

  try {
    const history = getWatchHistory();
    const existingIndex = history.findIndex((h) => String(h.id) === String(movieItem.id));
    
    const newItem = {
      id: movieItem.id,
      title: movieItem.title || movieItem.name || "Untitled",
      poster_path: movieItem.poster_path || "",
      backdrop_path: movieItem.backdrop_path || "",
      media_type: movieItem.first_air_date || movieItem.media_type === "tv" ? "tv" : "movie",
      vote_average: movieItem.vote_average || 7.0,
      timestamp: Date.now(),
      season: movieItem.season || null,
      episode: movieItem.episode || null,
    };

    if (existingIndex !== -1) {
      history.splice(existingIndex, 1);
    }

    history.unshift(newItem);

    // Keep up to 200 items in history
    const trimmed = history.slice(0, 200);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.error("Error saving watch history:", err);
  }
}

export function removeFromWatchHistory(id) {
  if (typeof window === "undefined") return;
  try {
    const history = getWatchHistory();
    const updated = history.filter((h) => String(h.id) !== String(id));
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Error removing history item:", err);
    return [];
  }
}

export function clearWatchHistory() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch (err) {
    console.error("Error clearing watch history:", err);
  }
}

export function isHistoryPaused() {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(HISTORY_PAUSED_KEY) === "true";
  } catch (err) {
    return false;
  }
}

export function setHistoryPaused(paused) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(HISTORY_PAUSED_KEY, String(paused));
  } catch (err) {
    console.error("Error setting history pause state:", err);
  }
}
