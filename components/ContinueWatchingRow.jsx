import { useRef, useState, useEffect } from "react";
import MovieCard from "@/components/MovieCard";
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


  useEffect(() => {
    setItems(getContinueWatching());
  }, []);

  const handleRemove = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = removeContinueWatching(id);
    setItems(updated);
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
          return <div key={item.id} className="shrink-0">
            <MovieCard movie={item} resume={timeText} onRemove={e=>handleRemove(e,item.id)} />
          </div>;
        })}
      </div>
    </section>
  );
}
