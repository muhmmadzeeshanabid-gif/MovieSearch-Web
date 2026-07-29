import { useState, useEffect } from "react";
import Link from "next/link";
import { Star, Play, Bookmark } from "lucide-react";
import { motion } from "framer-motion";
import { posterUrl } from "@/lib/tmdb";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { useAuth } from "@/contexts/AuthContext";

export default function MovieCard({ movie, index = 0 }) {
  const { user, openLogin } = useAuth();
  const title = movie.title || movie.name || "Untitled";
  const year = (movie.release_date || movie.first_air_date || "").split("-")[0] || "";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (movie?.id) {
      setSaved(isFavorite(movie.id));
    }
  }, [movie?.id]);

  const handleToggleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      openLogin();
      return;
    }
    if (movie?.id) {
      const newState = toggleFavorite(movie.id);
      setSaved(newState);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.25), duration: 0.25 }}
      className="group relative flex flex-col min-w-0"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-card shadow-lg border border-border transition-all duration-300 group-hover:border-yellow-500/60 group-hover:shadow-yellow-500/20 group-hover:scale-[1.02]">
        <img
          src={posterUrl(movie.poster_path, "w342")}
          alt={title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/placeholder-poster.svg";
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Hover Play Button Overlay */}
        <div className="absolute inset-0 bg-black/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex items-center justify-center pointer-events-none">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-500 text-black shadow-2xl scale-90 group-hover:scale-100 transition-transform duration-300">
            <Play className="ml-0.5 h-5 w-5 fill-black text-black" />
          </div>
        </div>

        {/* Top-Left Bookmark / Saved Icon Flush Against Top-Left Corner */}
        <button
          type="button"
          onClick={handleToggleSave}
          title={saved ? "Remove from Watchlist" : "Save to Watchlist"}
          className={`absolute top-0 left-0 z-20 flex h-7 w-7 items-center justify-center rounded-br-xl rounded-tl-xl transition-all shadow border-b border-r cursor-pointer pointer-events-auto ${
            saved
              ? "bg-yellow-500 text-black border-yellow-400 font-extrabold"
              : "bg-black/65 backdrop-blur-md text-slate-200 border-white/20 hover:text-yellow-400 hover:border-yellow-500/50"
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-black text-black" : ""}`} />
        </button>

        {/* Top-Right Star Rating / Quality Badge */}
        {rating ? (
          <div className="absolute top-0 right-0 z-20 flex items-center gap-1 rounded-bl-xl rounded-tr-xl bg-black/85 backdrop-blur-md px-2 py-1 text-[10px] font-extrabold text-yellow-400 border-b border-l border-yellow-400/30 shadow">
            <Star className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
            <span>{rating}</span>
          </div>
        ) : (
          <div className="absolute top-0 right-0 z-20 rounded-bl-xl rounded-tr-xl bg-black/85 backdrop-blur-md px-2 py-1 text-[9px] font-bold text-zinc-300 border-b border-l border-white/10 shadow uppercase">
            HD
          </div>
        )}

        {/* Card Click Overlay */}
        <Link
          href={`/movie?id=${movie.id}&media_type=${movie.media_type || (movie.first_air_date ? "tv" : "movie")}`}
          aria-label={`Watch ${title}`}
          className="absolute inset-0 z-10"
        />
      </div>

      {/* Info Label Below Card */}
      <div className="pt-2 px-0.5">
        <h3 className="truncate text-xs font-bold text-foreground group-hover:text-yellow-500 transition-colors leading-snug">
          {title}
        </h3>
        <div className="mt-0.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{year || "2024"}</span>
          <span className="text-[10px] text-yellow-500 font-semibold uppercase tracking-wider">
            {movie.media_type === "tv" || movie.first_air_date ? "TV" : "Movie"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
