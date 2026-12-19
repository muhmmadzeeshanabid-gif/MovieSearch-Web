import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Play, Info, Star, Calendar } from "lucide-react";
import { backdropUrl, posterUrl } from "@/lib/tmdb";

const GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10765: "Sci-Fi & Fantasy",
};

function getGenresForItem(item) {
  if (item?.genre_ids && Array.isArray(item.genre_ids) && item.genre_ids.length > 0) {
    const names = item.genre_ids.map((id) => GENRE_MAP[id]).filter(Boolean);
    if (names.length > 0) {
      return names.slice(0, 2).join(", ");
    }
  }
  return item?.first_air_date ? "Tv Show" : "Action, Drama";
}

export default function HeroBanner({
  featuredList = [],
  movie,
  loading = false,
}) {
  const [activeMovieIndex, setActiveMovieIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const thumbnailScrollRef = useRef(null);
  const prevFeaturedRef = useRef(featuredList);

  // Preserve active movie index or match by ID when featuredList updates
  useEffect(() => {
    if (featuredList && featuredList.length > 0) {
      const prevList = prevFeaturedRef.current;
      if (prevList && prevList.length > 0 && prevList !== featuredList) {
        const activeItem = prevList[activeMovieIndex];
        if (activeItem && activeItem.id) {
          const newIdx = featuredList.findIndex((item) => item && item.id === activeItem.id);
          if (newIdx !== -1) {
            setActiveMovieIndex(newIdx);
          } else if (activeMovieIndex >= featuredList.length) {
            setActiveMovieIndex(0);
          }
        }
      } else if (activeMovieIndex >= featuredList.length) {
        setActiveMovieIndex(0);
      }
    }
    prevFeaturedRef.current = featuredList;
  }, [featuredList, activeMovieIndex]);

  // Auto-slide effect every 12 seconds
  useEffect(() => {
    const listLen = featuredList && Array.isArray(featuredList) ? Math.min(featuredList.length, 10) : 0;
    if (listLen <= 1 || isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setActiveMovieIndex((prev) => (prev + 1) % listLen);
    }, 12000);

    return () => clearInterval(timer);
  }, [featuredList, isPaused]);

  // Smooth scroll active card into view
  useEffect(() => {
    if (thumbnailScrollRef.current && thumbnailScrollRef.current.children) {
      const children = thumbnailScrollRef.current.children;
      const activeElement = children[activeMovieIndex === 0 ? 0 : activeMovieIndex - 1];
      if (activeElement) {
        const container = thumbnailScrollRef.current;
        const elementLeft = activeElement.offsetLeft || 0;
        const elementWidth = activeElement.offsetWidth || 0;
        const containerWidth = container.offsetWidth || 0;
        container.scrollTo({
          left: elementLeft - containerWidth / 2 + elementWidth / 2,
          behavior: "smooth"
        });
      }
    }
  }, [activeMovieIndex]);

  const DEFAULT_FALLBACK_FEATURED = {
    id: 1081003,
    title: "Supergirl",
    overview: "When an unexpected and ruthless adversary strikes too close to home, Kara Zor-El, aka Supergirl, reluctantly joins forces with an unlikely companion on an epic, interstellar journey of vengeance and justice.",
    backdrop_path: "/8CIgg0gCHIYz0jrx5IcZEOy047J.jpg",
    poster_path: "/niSvU02l2BONH9ivubV6K1a5QiK.jpg",
    vote_average: 6.2,
    release_date: "2026-06-24",
    media_type: "movie",
  };

  const currentMovie =
    (featuredList && featuredList[activeMovieIndex]) ||
    movie ||
    (featuredList && featuredList[0]) ||
    DEFAULT_FALLBACK_FEATURED;

  const bgImage = backdropUrl(currentMovie?.backdrop_path, "w1280") || posterUrl(currentMovie?.poster_path, "w780");
  const rawDate = currentMovie?.release_date || currentMovie?.first_air_date || "2026";
  const year = typeof rawDate === "string" ? rawDate.split("-")[0] : "2026";
  const mediaTypeLabel = currentMovie?.first_air_date ? "Tv" : "Movie";
  const rating = currentMovie?.vote_average ? Number(currentMovie.vote_average).toFixed(1) : "6.5";
  const movieUrl = `/movie?id=${currentMovie?.id || 1}&media_type=${currentMovie?.first_air_date ? "tv" : "movie"}`;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full bg-transparent mb-32 sm:mb-28 md:mb-32 group/hero select-none"
    >
      {/* Hero Backdrop Canvas Container - Image clearly visible behind top half of cards */}
      <div className="relative h-[480px] sm:h-[540px] md:h-[600px] lg:h-[650px] w-full overflow-hidden bg-black shadow-none">
        {bgImage && (
          <img
            key={currentMovie?.id || activeMovieIndex}
            src={bgImage}
            alt={currentMovie?.title || currentMovie?.name || "Movie"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              if (currentMovie?.poster_path && e.currentTarget.src !== posterUrl(currentMovie.poster_path, "w780")) {
                e.currentTarget.src = posterUrl(currentMovie.poster_path, "w780");
              } else {
                e.currentTarget.src = "/placeholder-backdrop.svg";
              }
            }}
            className="absolute inset-0 h-full w-full object-cover object-top transition-all duration-1000 animate-fadeIn filter brightness-105 contrast-105"
          />
        )}

        {/* Soft Dark Overlay - Subtle bottom gradient so hero backdrop image is clearly visible behind cards */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent w-full md:w-3/4" />

        {/* Hero Metadata & Action Buttons */}
        <div className="absolute top-0 left-0 bottom-28 sm:bottom-32 md:bottom-36 p-6 sm:p-10 md:p-14 flex flex-col justify-end max-w-3xl space-y-3.5 z-10">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-none filter drop-shadow-xl uppercase">
            {currentMovie?.id === 940009 ? (
              <img src="https://image.tmdb.org/t/p/w500/eddnqbuR4wCD8qLwHbtuDIgoCTE.png"
                alt="Ray Gunn" fetchPriority="high"
                onError={e => { e.currentTarget.hidden = true; e.currentTarget.nextElementSibling.hidden = false; }}
              />
            ) : currentMovie?.title || currentMovie?.name}
            {currentMovie?.id === 940009 && <span hidden>Ray Gunn</span>}
          </h1>

          <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-zinc-300 drop-shadow">
            <span>{mediaTypeLabel}</span>
            <span className="flex items-center gap-1 text-white">
              <Star className="h-3.5 w-3.5 fill-white text-white" />
              <span>{rating}</span>
            </span>
            <span className="flex items-center gap-1 text-white">
              <Calendar className="h-3.5 w-3.5 text-white" />
              <span>{year}</span>
            </span>
          </div>

          <p className="text-xs sm:text-sm text-zinc-200 line-clamp-2 sm:line-clamp-3 leading-relaxed max-w-xl font-normal filter drop-shadow">
            {currentMovie?.overview || "After an unprecedented attack on his unit, a high-ranking officer set to leave the field leads a perilous mission that forces him to confront his past."}
          </p>

          <div className="flex items-center gap-3 pt-2">
            <Link
              href={movieUrl + "&play=true"}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-white hover:bg-zinc-200 text-black rounded-xl font-black text-xs sm:text-sm transition-all shadow-xl hover:scale-105 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-black text-black" />
              <span>Play</span>
            </Link>

            <Link
              href={movieUrl}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white/15 hover:bg-white/25 text-white rounded-xl font-bold text-xs sm:text-sm transition-all border border-white/25 backdrop-blur-md cursor-pointer shadow-md"
            >
              <Info className="h-4 w-4 text-white" />
              <span>See More</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 
        Bottom Thumbnail Slider Container 
        - Centered vertically on the bottom edge line of Hero Banner (bottom-0 translate-y-1/2)
        - Hero image clearly visible behind top half of cards
        - Card shadows removed
      */}
      {featuredList && featuredList.length > 0 && (
        <div className="absolute bottom-0 translate-y-1/2 left-0 right-0 z-30 px-6 sm:px-12 md:px-16 lg:px-20">
          <div
            ref={thumbnailScrollRef}
            className="flex items-center gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth py-3"
          >
            {[...featuredList.slice(1, 10), featuredList[0]].map((item, position) => {
              const idx = (position + 1) % Math.min(featuredList.length, 10);
              if (!item) return null;
              const isActive = idx === activeMovieIndex;
              const itemThumb = backdropUrl(item.backdrop_path, "w780") || posterUrl(item.poster_path, "w500");
              const genreText = getGenresForItem(item);

              return (
                <button
                  key={`hero-thumb-${item.id || idx}-${idx}`}
                  type="button"
                  onClick={() => setActiveMovieIndex(idx)}
                  className={`group/card relative w-full sm:w-[calc(50%-8px)] md:w-[calc(33.333%-11px)] lg:w-[calc(25%-15px)] h-52 sm:h-44 md:h-48 lg:h-52 shrink-0 snap-start rounded-2xl overflow-hidden text-left transition-all duration-300 shadow-none cursor-pointer bg-slate-900 ${
                    isActive
                      ? "border-2 border-yellow-500 scale-100 z-10 opacity-100 shadow-lg shadow-yellow-500/20"
                      : "border border-white/20 opacity-95 hover:opacity-100 hover:scale-[1.02] hover:border-white/40"
                  }`}
                >
                  {/* Original vivid picture colors */}
                  <img
                    src={itemThumb}
                    alt={item.title || item.name || "Movie"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      if (item?.poster_path && e.currentTarget.src !== posterUrl(item.poster_path, "w500")) {
                        e.currentTarget.src = posterUrl(item.poster_path, "w500");
                      } else {
                        e.currentTarget.src = "/placeholder-backdrop.svg";
                      }
                    }}
                    className="h-full w-full object-cover filter brightness-100 contrast-105 transition-transform duration-300 group-hover/card:scale-105"
                  />

                  {/* Text Gradient Overlay strictly at bottom half */}
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/95 via-black/50 to-transparent p-3.5 sm:p-4 flex flex-col justify-end">
                    <p className="text-xs sm:text-sm font-extrabold text-white truncate drop-shadow-md">
                      {item.title || item.name}
                    </p>
                    <p className="text-[10px] sm:text-xs text-zinc-300 font-semibold truncate mt-0.5">
                      {genreText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
