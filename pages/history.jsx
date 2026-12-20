import { useState, useEffect, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import {
  History as HistoryIcon,
  Trash2,
  PauseCircle,
  PlayCircle,
  Search,
  ArrowLeft,
  Film,
  Tv,
  Clock,
  MoreVertical,
  X,
  ExternalLink
} from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  getWatchHistory,
  removeFromWatchHistory,
  clearWatchHistory,
  isHistoryPaused,
  setHistoryPaused
} from "@/lib/history";
import { posterUrl } from "@/lib/tmdb";

function formatRelativeTime(timestamp) {
  if (!timestamp) return "recently";
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;
  return new Date(timestamp).toLocaleDateString();
}

function formatDateGroup(timestamp) {
  if (!timestamp) return "Today";
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today - " + date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday - " + date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function HistoryPage() {
  const [historyItems, setHistoryItems] = useState([]);
  const [searchVal, setSearchVal] = useState("");
  const [isPausedState, setIsPausedState] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHistoryItems(getWatchHistory());
    setIsPausedState(isHistoryPaused());
  }, []);

  const handleRemoveItem = (id) => {
    const updated = removeFromWatchHistory(id);
    setHistoryItems(updated);
  };

  const handleClearAll = () => {
    if (historyItems.length === 0) return;
    if (confirm("Are you sure you want to clear your entire watch history?")) {
      clearWatchHistory();
      setHistoryItems([]);
    }
  };

  const handleTogglePause = () => {
    const nextState = !isPausedState;
    setHistoryPaused(nextState);
    setIsPausedState(nextState);
  };

  // Filter items by search text
  const filteredItems = useMemo(() => {
    if (!searchVal.trim()) return historyItems;
    const q = searchVal.toLowerCase().trim();
    return historyItems.filter((item) =>
      item.title.toLowerCase().includes(q)
    );
  }, [historyItems, searchVal]);

  // Group items by date string
  const groupedHistory = useMemo(() => {
    const groups = {};
    filteredItems.forEach((item) => {
      const groupKey = formatDateGroup(item.timestamp);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
    });
    return groups;
  }, [filteredItems]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07080e] text-slate-900 dark:text-white transition-colors duration-200">
      <Head>
        <title>Watch History - Zeebox Streaming</title>
      </Head>

      {/* Top Navbar Header */}
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-5 pb-24">
        {/* Header Title */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-2xl bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 hover:bg-yellow-500 hover:text-black transition-colors shrink-0 shadow-sm"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <span>Watch History</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold">
                {isPausedState
                  ? "Watch history tracking is currently paused"
                  : "Track movies and series you watched recently"}
              </p>
            </div>
          </div>
        </div>

        {/* Search Input Box */}
        <div className="relative">
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search watch history..."
            className="w-full rounded-2xl bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 pl-10 pr-10 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-400 focus:outline-none focus:border-yellow-500 shadow-sm transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 dark:text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          {searchVal && (
            <button
              type="button"
              onClick={() => setSearchVal("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Action Controls Row */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleTogglePause}
            className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm ${
              isPausedState
                ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                : "bg-white dark:bg-white/10 border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/20 text-slate-800 dark:text-white"
            }`}
          >
            {isPausedState ? (
              <>
                <PlayCircle className="w-4 h-4 text-amber-500" />
                <span>Resume History</span>
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
                <span>Pause History</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="py-2.5 px-3 rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/10 hover:bg-red-500/10 hover:text-red-500 text-slate-800 dark:text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>Clear History</span>
          </button>
        </div>

        {/* History List Grouped by Date */}
        {Object.keys(groupedHistory).length > 0 ? (
          <div className="space-y-6 pt-2">
            {Object.entries(groupedHistory).map(([dateGroup, items]) => (
              <div key={dateGroup} className="space-y-2.5">
                {/* Date Group Header */}
                <h3 className="text-xs font-black text-slate-800 dark:text-zinc-200 tracking-wide border-b border-slate-200 dark:border-white/10 pb-1.5 pt-1">
                  {dateGroup}
                </h3>

                {/* Date Items Cards */}
                <div className="space-y-2">
                  {items.map((item) => {
                    const itemUrl = `/movie?id=${item.id}&media_type=${item.media_type || "movie"}`;
                    const imgUrl = posterUrl(item.poster_path, "w185");

                    return (
                      <div
                        key={`${item.id}-${item.timestamp}`}
                        className="group flex items-center gap-3.5 p-2.5 rounded-2xl bg-white dark:bg-[#0c0e18] hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 transition-all shadow-sm"
                      >
                        {/* Poster Thumbnail */}
                        <Link href={itemUrl} className="shrink-0">
                          <img
                            src={imgUrl}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "/placeholder-backdrop.svg";
                            }}
                            className="w-14 h-18 object-cover rounded-xl border border-slate-200 dark:border-white/10 group-hover:scale-105 transition-transform"
                          />
                        </Link>

                        {/* Info details */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <Link href={itemUrl} className="block group-hover:text-yellow-500 transition-colors">
                            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate leading-tight">
                              {item.title}
                            </h4>
                          </Link>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400 font-bold">
                            <span className="uppercase text-[10px] px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200">
                              {item.media_type === "tv" ? "TV" : "Movie"}
                            </span>
                            {item.season && (
                              <span>S{item.season} E{item.episode}</span>
                            )}
                          </div>

                          <p className="text-[10px] text-slate-500 dark:text-zinc-400 flex items-center gap-1 font-semibold">
                            <Clock className="w-3 h-3 text-slate-400 dark:text-zinc-400" />
                            <span>watched {formatRelativeTime(item.timestamp)}</span>
                          </p>
                        </div>

                        {/* Action Menu (Delete Item) */}
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 text-slate-400 hover:text-red-500 rounded-xl hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                          title="Remove from history"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center space-y-4 bg-white dark:bg-[#0c0e18] border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-sm">
            <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center mx-auto text-slate-600 dark:text-zinc-300">
              <HistoryIcon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">No watch history found</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold mt-1">
                {searchVal ? "No items match your search query." : "Movies and series you watch will appear here automatically."}
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xs transition-colors shadow-md"
            >
              <span>Explore Movies</span>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
