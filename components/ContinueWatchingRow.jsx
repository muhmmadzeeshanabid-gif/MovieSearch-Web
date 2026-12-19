import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X, Bookmark, Play } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import { useAuth } from "@/contexts/AuthContext";
import {
  getContinueWatching,
  removeContinueWatching,
  formatTimeAgo,
} from "@/lib/continueWatching";

export default function ContinueWatchingRow({ onSeeAll }) {
  const [items, setItems] = useState([]);
  const scrollRef = useRef(null);
  const { user, isFavorite, toggleFavorite, openLogin } = useAuth();

  useEffect(() => {
    setItems(getContinueWatching());
  }, []);

  const handleRemove = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = removeContinueWatching(id);
    setItems(updated);
  };

  const handleBookmarkClick = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      if (openLogin) openLogin();
    } else if (toggleFavorite) {
      toggleFavorite(item);
    }
  };

  const scroll = (direction) => {
    if (scrollRef.current) {
      const amount = direction === "left" ? -350 : 350;
      scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  if (!items || items.length === 0) {
    return (
      <section>
        <h2>Continue Watching</h2>
        <p className="mt-2 text-sm text-muted-foreground">Start a movie or episode to see it here.</p>
      </section>
    );
  }

  return (
    <section className="space-y-3 my-6">
      {/* Header matching VIDBOX screenshot - Adaptive for Light & Dark mode */}
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-yellow-500 tracking-wide">
            Continue Watching
          </h2>
          <button
            type="button"
            onClick={onSeeAll}
            className="text-xs text-yellow-500/80 font-semibold cursor-pointer hover:underline focus:outline-none"
          >
            | View all
          </button>
        </div>

        {/* Carousel Arrow Navigation */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="flex h-7 w-7 items-center justify-center rounded bg-card text-foreground hover:bg-yellow-500 hover:text-black transition-colors border border-border cursor-pointer shadow-sm"
            aria-label="Scroll continue watching left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="flex h-7 w-7 items-center justify-center rounded bg-card text-foreground hover:bg-yellow-500 hover:text-black transition-colors border border-border cursor-pointer shadow-sm"
            aria-label="Scroll continue watching right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Media Cards Horizontal Scroll Row */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-4 overflow-x-auto no-scrollbar scroll-smooth py-1"
      >
        {items.map((item, index) => {
          const title = item.title || "Untitled";
          const timeText = (item.media_type === "tv" ? "S" + item.season + " E" + item.episode + " · " : "") + formatTimeAgo(item.watchedAt);
          const isFav = user && isFavorite ? isFavorite(item.id) : false;

          return (
            <div
              key={`cw-${item.id}-${index}`}
              className="group relative w-[calc((100%-1.25rem)/3)] min-w-[95px] xs:w-36 sm:w-44 md:w-48 shrink-0 flex flex-col overflow-hidden rounded-xl bg-card border border-border shadow-lg transition-all duration-300 hover:scale-[1.02]"
            >
              {/* Poster Image Container */}
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-black">
                <img
                  src={posterUrl(item.poster_path, "w342")}
                  alt={title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Hover Play Button Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center pointer-events-none">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-500 text-black shadow-xl scale-90 group-hover:scale-100 transition-transform duration-300 font-extrabold">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </div>
                </div>

                {/* Top-Left Bookmark Button - Flush against top-left corner (User Screenshot 2) */}
                <button
                  type="button"
                  onClick={(e) => handleBookmarkClick(e, item)}
                  title={isFav ? "Remove from Watchlist" : "Add to Watchlist"}
                  className={`absolute top-0 left-0 z-30 flex h-7 w-7 items-center justify-center rounded-br-xl rounded-tl-xl transition-all shadow border-b border-r cursor-pointer ${
                    isFav
                      ? "bg-yellow-500 text-black border-yellow-400 font-extrabold"
                      : "bg-black/65 backdrop-blur-md text-slate-200 border-white/20 hover:text-yellow-400 hover:border-yellow-500/50"
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isFav ? "fill-black text-black" : ""}`} />
                </button>

                {/* Top-Right Red Close (✕) Remove Button - Flush against top-right corner (User Screenshot 2) */}
                <button
                  type="button"
                  onClick={(e) => handleRemove(e, item.id)}
                  title="Remove from Continue Watching"
                  className="absolute top-0 right-0 z-30 flex h-7 w-7 items-center justify-center rounded-bl-xl rounded-tr-xl bg-red-600 hover:bg-red-500 text-white transition-all shadow cursor-pointer border-b border-l border-red-400/40"
                >
                  <X className="h-3.5 w-3.5 stroke-[3]" />
                </button>

                {/* Bottom Single-Line Watched Time Bar - Always Yellow Background */}
                <div className="absolute bottom-0 left-0 right-0 z-20 bg-yellow-500 text-black py-1 px-1 text-center text-[10px] sm:text-[11px] font-black tracking-tight shadow-md whitespace-nowrap truncate uppercase">
                  {timeText}
                </div>

                {/* Navigation Overlay - Directly Opens Video Player */}
                <Link
                  href={`/movie?id=${item.id}&media_type=${item.media_type || "movie"}&play=true${item.media_type === "tv" || item.season ? `&season=${item.season || 1}&episode=${item.episode || 1}` : ""}`}
                  aria-label={`Continue watching ${title}`}
                  className="absolute inset-0 z-10"
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
