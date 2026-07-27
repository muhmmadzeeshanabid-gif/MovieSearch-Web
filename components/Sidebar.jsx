import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getTrending, getTrendingTV, posterUrl } from "@/lib/tmdb";

const SIDEBAR_GENRES = [
  { id: 28, name: "Action", count: 1755 },
  { id: 12, name: "Adventure", count: 1451 },
  { id: 16, name: "Animation", count: 1043 },
  { id: 18, name: "Drama", count: 2830 },
  { id: 878, name: "Sci-Fi", count: 780 },
  { id: 35, name: "Comedy", count: 852 },
  { id: 53, name: "Thriller", count: 1210 },
  { id: 27, name: "Horror", count: 954 },
  { id: 10749, name: "Romance", count: 1403 },
  { id: 9648, name: "Mystery", count: 642 }
];

const YEARS = Array.from({ length: 15 }, (_, i) => 2026 - i);

export default function Sidebar({ mediaType = "movie", activeGenre, activeYear, onGenreSelect, onYearSelect, onMovieSelect }) {
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const fetchFunc = mediaType === "tv" ? getTrendingTV : getTrending;
    fetchFunc(1)
      .then((data) => {
        setPopular((data.results || []).slice(0, 6));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [mediaType]);

  return (
    <aside className="w-full space-y-6 shrink-0 md:w-64 lg:w-72">
      {/* Genres Widget */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-lg">
        <h3 className="border-b border-border pb-2.5 text-xs font-bold uppercase tracking-wider text-foreground">
          Genres
        </h3>
        <div className="mt-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
          <ul className="space-y-1.5 text-xs">
            {SIDEBAR_GENRES.map((g) => {
              const isActive = activeGenre === g.id;
              return (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() => onGenreSelect(isActive ? null : g.id)}
                    className={`flex w-full items-center justify-between py-1 px-1.5 rounded transition-colors ${
                      isActive
                        ? "font-bold bg-yellow-500/20 text-yellow-500 border border-yellow-500/30"
                        : "text-muted-foreground hover:text-yellow-500 hover:bg-secondary"
                    }`}
                  >
                    <span>{g.name}</span>
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground font-semibold border border-border">
                      {g.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Release Year Widget */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-lg">
        <h3 className="border-b border-border pb-2.5 text-xs font-bold uppercase tracking-wider text-foreground">
          Release Year
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {YEARS.map((year) => {
            const isActive = activeYear === year;
            return (
              <button
                key={year}
                type="button"
                onClick={() => onYearSelect(isActive ? null : year)}
                className={`rounded-lg border py-1.5 text-center text-xs font-semibold transition-all ${
                  isActive
                    ? "border-yellow-500 bg-yellow-500 text-black font-extrabold shadow-md"
                    : "border-border bg-secondary text-muted-foreground hover:border-yellow-500 hover:text-foreground"
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
      </div>

      {/* Popular Series/Movies Widget */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-lg">
        <h3 className="border-b border-border pb-2.5 text-xs font-bold uppercase tracking-wider text-foreground">
          {mediaType === "tv" ? "Popular Series" : "Popular Movies"}
        </h3>
        <div className="mt-4 space-y-3.5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="h-16 w-11 shrink-0 skeleton-shimmer rounded bg-secondary" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-3/4 skeleton-shimmer rounded bg-secondary" />
                  <div className="h-3 w-1/2 skeleton-shimmer rounded bg-secondary" />
                </div>
              </div>
            ))
          ) : (
            popular.map((movie) => {
              const title = movie.title || movie.name;
              const dateField = movie.release_date || movie.first_air_date;
              const year = dateField ? dateField.split("-")[0] : "N/A";
              return (
                <div
                  key={movie.id}
                  onClick={() => onMovieSelect?.(movie)}
                  className="group flex cursor-pointer gap-3 transition-colors p-1 rounded hover:bg-secondary"
                >
                  <img
                    src={posterUrl(movie.poster_path, "w92")}
                    alt={title}
                    className="h-16 w-11 shrink-0 rounded object-cover shadow-md border border-border transition-transform group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1 py-1">
                    <h4 className="truncate text-xs font-semibold text-foreground group-hover:text-yellow-500 transition-colors">
                      {title}
                    </h4>
                    <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
                      <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star className="h-3 w-3 fill-current text-amber-500" />
                        {movie.vote_average?.toFixed(1) || "N/A"}
                      </span>
                      <span>|</span>
                      <span>{year}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
