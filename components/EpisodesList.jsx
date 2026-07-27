import React, { useEffect, useState } from "react";
import { Download, Search, ChevronDown, Loader2, Play } from "lucide-react";
import { getTVSeasonDetails, stillUrl, backdropUrl, posterUrl } from "@/lib/tmdb";

// Custom SVG Icons matching exact reference screenshots
function SortIcon({ asc = true, className = "w-5 h-5" }) {
  return asc ? (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 20V4M6 4L2 8M6 4l4 4" />
      <path d="M13 7h8M13 12h6M13 17h4" />
    </svg>
  ) : (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4v16M6 20l-4-4M6 20l4-4" />
      <path d="M13 7h8M13 12h6M13 17h4" />
    </svg>
  );
}

// Mode 1 Icon: Bullet list (Image 1 reference)
function BulletListIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="4" cy="7" r="1" fill="currentColor" />
      <circle cx="4" cy="12" r="1" fill="currentColor" />
      <circle cx="4" cy="17" r="1" fill="currentColor" />
      <path d="M9 7h11M9 12h11M9 17h11" />
    </svg>
  );
}

// Mode 2 Icon: Compact text list with corner arrow (Image 2 reference)
function CompactListIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h12M4 11h10M4 16h8" />
      <path d="M18 11v6a1 1 0 0 1-1 1h-3" />
      <path d="m16 16-2 2 2 2" />
    </svg>
  );
}

// Mode 3 Icon: Screen box with 4 dots below (Image 3 reference)
function GridDotsIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="12" rx="3" />
      <circle cx="6" cy="19" r="1" fill="currentColor" />
      <circle cx="10" cy="19" r="1" fill="currentColor" />
      <circle cx="14" cy="19" r="1" fill="currentColor" />
      <circle cx="18" cy="19" r="1" fill="currentColor" />
    </svg>
  );
}

export default function EpisodesList({
  tvId,
  backdropPath,
  posterPath,
  seasons = [],
  selectedSeason = 1,
  selectedEpisode = 1,
  onSelectSeason,
  onSelectEpisode,
}) {
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [viewMode, setViewMode] = useState("compact"); // 'list' | 'compact' | 'grid'

  useEffect(() => {
    if (!tvId || !selectedSeason) return;

    setLoading(true);
    getTVSeasonDetails(tvId, selectedSeason)
      .then((data) => {
        setEpisodes(data.episodes || []);
      })
      .catch((err) => {
        console.error("Error fetching season episodes:", err);
        setEpisodes([]);
      })
      .finally(() => setLoading(false));
  }, [tvId, selectedSeason]);

  const filteredEpisodes = episodes
    .filter((ep) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const epNum = String(ep.episode_number);
      const title = (ep.name || "").toLowerCase();
      const overview = (ep.overview || "").toLowerCase();
      return epNum.includes(q) || title.includes(q) || overview.includes(q);
    })
    .sort((a, b) => {
      return sortAsc
        ? a.episode_number - b.episode_number
        : b.episode_number - a.episode_number;
    });

  const availableSeasons = seasons.filter((s) => s.season_number > 0);

  const cycleViewMode = () => {
    setViewMode((prev) => {
      if (prev === "compact") return "list";
      if (prev === "list") return "grid";
      return "compact";
    });
  };

  return (
    <div className="w-full my-6 select-none">
      {/* Title */}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-4 tracking-tight filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
        Episodes
      </h2>

      {/* Header Controls Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        {/* Season Selector Dropdown */}
        <div className="relative min-w-[150px]">
          <select
            value={selectedSeason}
            onChange={(e) => onSelectSeason(Number(e.target.value))}
            className="w-full appearance-none rounded-md bg-white dark:bg-[#0a0b10] border border-zinc-300 dark:border-zinc-800 px-3.5 py-1.5 pr-8 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none cursor-pointer shadow-sm"
          >
            {availableSeasons.length > 0 ? (
              availableSeasons.map((s) => (
                <option key={s.season_number} value={s.season_number} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium">
                  {s.name || `Season ${s.season_number}`}
                </option>
              ))
            ) : (
              <option value={1} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium">
                Limited Series
              </option>
            )}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Search Bar & Custom View Mode / Sort Icons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-48">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="w-full rounded-md bg-white dark:bg-[#0a0b10] border border-zinc-300 dark:border-zinc-800 px-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-zinc-400 focus:outline-none shadow-sm font-medium"
            />
          </div>

          {/* Sort Toggle Button with Container */}
          <button
            type="button"
            onClick={() => setSortAsc(!sortAsc)}
            className="flex items-center justify-center p-1.5 rounded-md bg-white dark:bg-[#0a0b10] border border-zinc-300 dark:border-zinc-800 text-slate-900 dark:text-white hover:border-purple-500 dark:hover:border-purple-500 hover:text-purple-500 transition-all cursor-pointer shadow-sm"
            title="Sort Episodes"
          >
            <SortIcon asc={sortAsc} className="w-4 h-4" />
          </button>

          {/* View Mode Toggle Button with Container */}
          <button
            type="button"
            onClick={cycleViewMode}
            className="flex items-center justify-center p-1.5 rounded-md bg-white dark:bg-[#0a0b10] border border-zinc-300 dark:border-zinc-800 text-slate-900 dark:text-white hover:border-purple-500 dark:hover:border-purple-500 hover:text-purple-500 transition-all cursor-pointer shadow-sm"
            title={`Current: ${viewMode}. Click to switch view mode.`}
          >
            {viewMode === "list" ? (
              <BulletListIcon className="w-4 h-4" />
            ) : viewMode === "compact" ? (
              <CompactListIcon className="w-4 h-4" />
            ) : (
              <GridDotsIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex flex-col gap-3 py-12 items-center justify-center text-zinc-500 dark:text-zinc-400">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-xs font-medium">Loading episodes list...</p>
        </div>
      ) : filteredEpisodes.length === 0 ? (
        <div className="py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
          No episodes found for this season.
        </div>
      ) : viewMode === "compact" ? (
        /* COMPACT SINGLE-LINE TITLE LIST MODE */
        <div className="space-y-2.5 max-h-[520px] sm:max-h-[550px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredEpisodes.map((ep) => {
            const isPlaying = selectedEpisode === ep.episode_number;

            return (
              <div
                key={ep.id || ep.episode_number}
                onClick={() => {
                  onSelectEpisode(ep.episode_number);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 120, behavior: "smooth" });
                  }
                }}
                className={`group flex items-center justify-between gap-4 rounded-lg px-4 sm:px-5 py-3 transition-all duration-200 cursor-pointer h-11 sm:h-12 select-none ${
                  isPlaying
                    ? "bg-[#94a3b8] dark:bg-[#3b4259] text-slate-900 dark:text-white font-extrabold shadow-md border-2 border-purple-500"
                    : "bg-[#f2f4f8] hover:bg-[#e4e8f0] dark:bg-[#202332] dark:hover:bg-[#282d40] text-slate-900 dark:text-white font-extrabold border border-zinc-200/80 dark:border-white/5 shadow-sm"
                }`}
              >
                {/* Episode Number + Title */}
                <span className="text-xs sm:text-sm font-extrabold truncate">
                  Episode {ep.episode_number}: {ep.name || `Episode ${ep.episode_number}`}
                </span>

                {/* Download Icon */}
                <button
                  type="button"
                  title="Download Episode"
                  className="p-1 text-slate-900 dark:text-white hover:text-purple-500 transition-colors shrink-0"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW MODE */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 max-h-[520px] sm:max-h-[550px] overflow-y-auto pr-2 custom-scrollbar py-1">
          {filteredEpisodes.map((ep) => {
            const isPlaying = selectedEpisode === ep.episode_number;
            const fallbackImg = backdropPath ? backdropUrl(backdropPath) : posterUrl(posterPath, "w342");
            const imageSrc = ep.still_path ? stillUrl(ep.still_path, "w300") : fallbackImg;

            return (
              <div
                key={ep.id || ep.episode_number}
                onClick={() => {
                  onSelectEpisode(ep.episode_number);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 120, behavior: "smooth" });
                  }
                }}
                className={`group relative aspect-video rounded-xl overflow-hidden cursor-pointer transition-all duration-200 shadow-md ${
                  isPlaying
                    ? "border-2 border-purple-500 ring-2 ring-purple-500/40 scale-[1.02] z-10 shadow-xl"
                    : "border border-zinc-200/80 dark:border-white/10 hover:border-purple-400 hover:scale-[1.02] bg-white dark:bg-[#0e1018]"
                }`}
              >
                {/* Thumbnail Image */}
                <img
                  src={imageSrc}
                  alt={ep.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    if (fallbackImg && e.currentTarget.src !== fallbackImg) {
                      e.currentTarget.src = fallbackImg;
                    }
                  }}
                />

                {/* Episode Number Badge on top-left of thumbnail */}
                <div className="absolute top-1.5 left-1.5 bg-black/85 text-white font-extrabold text-xs px-2 py-0.5 rounded shadow border border-white/10">
                  {ep.episode_number}
                </div>

                {/* Center Play Button Overlay */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                    isPlaying
                      ? "bg-black/30 opacity-100"
                      : "bg-black/40 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 hover:bg-white text-black shadow-lg transition-transform group-hover:scale-110">
                    <Play className="w-4 h-4 fill-black ml-0.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* DETAILED CARDS VIEW MODE */
        <div className="space-y-3.5 max-h-[520px] sm:max-h-[550px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredEpisodes.map((ep) => {
            const isPlaying = selectedEpisode === ep.episode_number;
            const fallbackImg = backdropPath ? backdropUrl(backdropPath) : posterUrl(posterPath, "w342");
            const imageSrc = ep.still_path ? stillUrl(ep.still_path, "w300") : fallbackImg;

            return (
              <div
                key={ep.id || ep.episode_number}
                onClick={() => {
                  onSelectEpisode(ep.episode_number);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 120, behavior: "smooth" });
                  }
                }}
                className={`group relative flex items-center justify-between gap-4 rounded-lg overflow-hidden transition-all duration-200 cursor-pointer h-20 sm:h-22 ${
                  isPlaying
                    ? "bg-[#e2e8f5] dark:bg-[#2d3040] border-2 border-purple-500 shadow-md"
                    : "bg-[#f2f4f8] hover:bg-[#e6eaef] dark:bg-[#252836] dark:hover:bg-[#2e3142] border border-zinc-200/80 dark:border-white/5 shadow-sm"
                }`}
              >
                {/* Left Thumbnail Image with Episode Number Badge */}
                <div className="relative h-full w-32 sm:w-44 shrink-0 overflow-hidden bg-black">
                  <img
                    src={imageSrc}
                    alt={ep.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      if (fallbackImg && e.currentTarget.src !== fallbackImg) {
                        e.currentTarget.src = fallbackImg;
                      }
                    }}
                  />

                  {/* Episode Number Badge on top-left of thumbnail */}
                  <div className="absolute top-0 left-0 bg-black/85 text-white font-bold text-xs px-2 py-0.5 rounded-br-md">
                    {ep.episode_number}
                  </div>
                </div>

                {/* Middle Episode Title & Synopsis */}
                <div className="flex-1 min-w-0 py-2 pr-2 space-y-0.5">
                  <h3
                    className={`text-sm sm:text-base font-extrabold truncate ${
                      isPlaying ? "text-purple-600 dark:text-purple-400" : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {ep.name || `Episode ${ep.episode_number}`}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 font-normal line-clamp-2 leading-relaxed">
                    {ep.overview || "No description available for this episode."}
                  </p>
                </div>

                {/* Right Download Button */}
                <div className="pr-4 shrink-0">
                  <button
                    type="button"
                    title="Download Episode"
                    className="p-2 text-slate-900 dark:text-white hover:text-purple-500 transition-colors"
                  >
                    <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
