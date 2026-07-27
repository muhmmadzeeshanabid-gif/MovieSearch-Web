const STORAGE_KEY = "cineverse_continue_watching";

export function getContinueWatching() {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addContinueWatching(movie) {
  if (typeof window === "undefined" || !movie || !movie.id) return;
  try {
    const list = getContinueWatching();
    const existingIndex = list.findIndex((item) => Number(item.id) === Number(movie.id));

    const updatedItem = {
      id: movie.id,
      title: movie.title || movie.name || "Untitled",
      poster_path: movie.poster_path,
      backdrop_path: movie.backdrop_path,
      media_type: movie.media_type || (movie.first_air_date ? "tv" : "movie"),
      vote_average: movie.vote_average,
      release_date: movie.release_date || movie.first_air_date,
      season: movie.season || 1,
      episode: movie.episode || 1,
      watchedAt: Date.now(),
    };

    if (existingIndex >= 0) {
      list.splice(existingIndex, 1);
    }

    list.unshift(updatedItem);
    // Keep top 20 items
    const trimmed = list.slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch (err) {
    console.error("Failed to update continue watching:", err);
  }
}

export function removeContinueWatching(id) {
  if (typeof window === "undefined") return [];
  try {
    const list = getContinueWatching();
    const filtered = list.filter((item) => Number(item.id) !== Number(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return filtered;
  } catch {
    return [];
  }
}

export function formatTimeAgo(timestamp) {
  if (!timestamp) return "Watched recently";
  const now = Date.now();
  const elapsedMs = now - timestamp;
  const minutes = Math.floor(elapsedMs / (1000 * 60));
  const hours = Math.floor(elapsedMs / (1000 * 60 * 60));
  const days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "Watched just now";
  if (minutes < 60) return `Watched ${minutes} ${minutes === 1 ? "min" : "mins"} ago`;
  if (hours < 24) return `Watched ${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  return `Watched ${days} ${days === 1 ? "day" : "days"} ago`;
}
