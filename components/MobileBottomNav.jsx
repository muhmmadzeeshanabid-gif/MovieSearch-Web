import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Home,
  Search,
  Clapperboard,
  Tv,
  Sword,
  Settings,
  MoreHorizontal,
  Bookmark,
  Sparkles,
  X,
  Star,
  Film,
  SlidersHorizontal,
  Zap,
  BookOpen,
  Library,
  Radio,
  Trophy,
  History,
  Coins,
  Clock,
  Heart,
  HelpCircle,
  Smartphone,
  MessageSquare
} from "lucide-react";
import { searchMulti, posterUrl } from "@/lib/tmdb";
import ChatbotModal from "@/components/ChatbotModal";

// More Menu Items matching User Screenshot 1
const MORE_CARD_ITEMS = [
  { label: "4K", href: "/filter?type=4k", icon: Sparkles },
  { label: "Collection", href: "/favorites", icon: Library },
  { label: "Live TV", href: "/?type=livetv", icon: Tv },
  { label: "Live Sports", href: "/?type=sports", icon: Trophy },
  { label: "Drama", href: "/filter?genre=18", icon: Heart },
  { label: "Manga", href: "/filter?genre=16", icon: BookOpen },
  { label: "Radio", href: "/?type=radio", icon: Radio },
  { label: "Continue Watch", href: "/favorites", icon: Clock },
  { label: "History", href: "/history", icon: History },
  { label: "Watchlist", href: "/favorites", icon: Bookmark },
  { label: "FAQs", href: "/favorites", icon: HelpCircle },
  { label: "Donate", href: "/favorites", icon: Coins },
  { label: "Android APK", href: "/favorites", icon: Smartphone },
  { label: "Discord", href: "/favorites", icon: MessageSquare },
];

export default function MobileBottomNav() {
  const router = useRouter();
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const moreMenuRef = useRef(null);

  const pathname = router.pathname;
  const mediaType = router.query.media_type;

  // Close menu on route change
  useEffect(() => {
    setMoreMenuOpen(false);
    setSearchModalOpen(false);
  }, [router.asPath]);

  // Click outside to close More menu
  useEffect(() => {
    function handleClickOutside(e) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Live TMDB Search for Hero Search Bar
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const timer = setTimeout(() => {
      searchMulti(searchQuery.trim())
        .then((data) => {
          const filtered = (data.results || [])
            .filter((item) => item.poster_path && (item.title || item.name))
            .slice(0, 5);
          setSearchResults(filtered);
          setSearching(false);
        })
        .catch(() => {
          setSearchResults([]);
          setSearching(false);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (searchQuery.trim()) {
      setSearchModalOpen(false);
      router.push(`/filter?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      {/* Top Hero Floating Search Bar Pill Overlay */}
      {searchModalOpen && (
        <div className="fixed top-20 sm:top-24 left-0 right-0 z-50 animate-fadeIn flex flex-col items-center px-3 pointer-events-none">
          <div className="w-full max-w-lg space-y-2 pointer-events-auto">
            {/* Pill Shaped Search Bar */}
            <div className="flex items-center gap-2 p-1.5 rounded-full bg-slate-900/90 dark:bg-black/90 border border-white/20 shadow-2xl backdrop-blur-2xl text-white">
              {/* Filter Button */}
              <Link
                href="/filter"
                onClick={() => setSearchModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-yellow-500 hover:text-black text-xs font-bold transition-all shrink-0 border border-white/10"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
              </Link>

              {/* Search Input Field */}
              <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center">
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies, series, actors..."
                  className="w-full bg-transparent border-none text-xs text-white placeholder:text-zinc-400 focus:outline-none px-2"
                />
              </form>

              {/* Search Action Icon */}
              <button
                type="submit"
                onClick={handleSearchSubmit}
                className="p-2 rounded-full bg-yellow-500 text-black hover:bg-yellow-400 transition-colors shrink-0 cursor-pointer shadow-md"
                title="Search"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Search Suggestions Dropdown */}
            {searchQuery.trim() && (
              <div className="bg-[#0c0e18]/95 border border-purple-500/30 rounded-2xl p-2 shadow-2xl backdrop-blur-2xl space-y-1 text-white">
                {searching ? (
                  <div className="py-3 text-center text-xs font-bold text-zinc-400 animate-pulse">
                    Searching TMDB...
                  </div>
                ) : searchResults.length > 0 ? (
                  searchResults.map((item) => {
                    const title = item.title || item.name;
                    const year = (item.release_date || item.first_air_date || "").split("-")[0] || "2026";
                    return (
                      <Link
                        key={item.id}
                        href={`/movie?id=${item.id}&media_type=${item.first_air_date ? "tv" : "movie"}`}
                        onClick={() => setSearchModalOpen(false)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/10 transition-colors"
                      >
                        <img
                          src={posterUrl(item.poster_path, "w92")}
                          alt={title}
                          className="w-9 h-12 object-cover rounded-lg shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-extrabold text-white truncate">{title}</h4>
                          <span className="text-[10px] text-zinc-400">{year} • {item.media_type || "movie"}</span>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="py-3 text-center text-xs font-bold text-zinc-400">
                    No results found.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* More Button Click Menu Card (Slim No-Scroll Design) */}
      {moreMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs animate-fadeIn md:hidden flex items-end justify-end p-3">
          <div
            ref={moreMenuRef}
            className="w-44 sm:w-48 bg-white dark:bg-[#0c0e18] text-slate-900 dark:text-white rounded-2xl p-1.5 shadow-2xl border border-slate-200 dark:border-white/10 mb-13 animate-fadeIn backdrop-blur-2xl"
          >
            <div className="py-0.5 space-y-0.5">
              {MORE_CARD_ITEMS.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMoreMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-900 dark:text-white font-bold text-[11px] transition-colors"
                  >
                    <ItemIcon className="w-3.5 h-3.5 text-slate-700 dark:text-zinc-300 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Light & Dark Adaptive Fixed Bottom Mobile Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-card/95 text-card-foreground border-t border-border backdrop-blur-xl px-1 py-1.5 text-[10px] font-bold select-none shadow-2xl transition-colors duration-200">
        <div className="flex items-center justify-around">
          {/* 1. Home */}
          <Link
            href="/"
            className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl transition-colors ${
              pathname === "/" && !mediaType ? "text-yellow-500 font-extrabold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </Link>

          {/* 2. Search Pill Trigger */}
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5" />
            <span>Search</span>
          </button>

          {/* 3. Movies */}
          <Link
            href="/?media_type=movie"
            className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl transition-colors ${
              mediaType === "movie" ? "text-yellow-500 font-extrabold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clapperboard className="w-5 h-5" />
            <span>Movies</span>
          </Link>

          {/* 4. Series */}
          <Link
            href="/?media_type=tv"
            className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl transition-colors ${
              mediaType === "tv" ? "text-yellow-500 font-extrabold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Tv className="w-5 h-5" />
            <span>Series</span>
          </Link>

          {/* 5. Anime */}
          <Link
            href="/filter?genre=16"
            className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl transition-colors ${
              router.query.genre === "16" ? "text-yellow-500 font-extrabold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sword className="w-5 h-5" />
            <span>Anime</span>
          </Link>

          {/* 6. Settings Page Link */}
          <Link
            href="/settings"
            className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl transition-colors ${
              pathname === "/settings" ? "text-yellow-500 font-extrabold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </Link>

          {/* 7. More */}
          <button
            type="button"
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            className="flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* AI Assistant Chatbot Dialog Modal */}
      <ChatbotModal open={chatbotOpen} onClose={() => setChatbotOpen(false)} />
    </>
  );
}
