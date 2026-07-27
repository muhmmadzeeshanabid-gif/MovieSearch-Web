import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Search,
  ChevronDown,
  Play,
  Bookmark,
  User,
  Settings,
  SunMedium,
  MoonStar,
  X,
  SlidersHorizontal,
  Star,
  Film,
  Menu
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { searchMulti, posterUrl } from "@/lib/tmdb";

const NAV_GENRES = [
  { id: 53, name: "Thriller" },
  { id: 35, name: "Comedy" },
  { id: 28, name: "Action" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 18, name: "Drama" },
  { id: 27, name: "Horror" },
  { id: 12, name: "Adventure" },
  { id: 80, name: "Crime" },
  { id: 14, name: "Fantasy" },
  { id: 16, name: "Animation" },
  { id: 9648, name: "Mystery" },
  { id: 10751, name: "Family" },
  { id: 99, name: "Documentary" },
  { id: 36, name: "History" },
  { id: 10752, name: "War" },
  { id: 10402, name: "Music" }
];

export default function Navbar() {
  const { user, logout, openLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [router.asPath]);

  const mediaType = router.query.media_type || "movie";
  const activeType = router.query.type || "";
  const activeLetter = router.query.letter || "";
  const activeGenre = router.query.genre || "";

  const ALPHABET = ["#", ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))];

  // Debounced Live TMDB Multi-Search for Auto-suggestions
  useEffect(() => {
    if (!searchVal.trim()) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      searchMulti(searchVal.trim())
        .then((data) => {
          const results = (data.results || [])
            .filter((item) => (item.media_type === "movie" || item.media_type === "tv" || item.title || item.name) && item.poster_path)
            .slice(0, 5);
          setSuggestions(results);
          setIsSearching(false);
        })
        .catch(() => {
          setSuggestions([]);
          setIsSearching(false);
        });
    }, 250);

    return () => clearTimeout(timer);
  }, [searchVal]);

  // Click outside listener to close suggestion dropdown
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSuggestions([]);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (searchVal.trim()) {
      setSuggestions([]);
      router.push(`/filter?search=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-card text-card-foreground backdrop-blur-md shadow-md border-b border-border transition-colors duration-200">
      {/* Main Top Header Bar */}
      <div className="container mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Left Section: Logo & Primary Nav */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-1 group">
            <span className="font-extrabold text-2xl tracking-wider text-yellow-500 font-display transition-transform group-hover:scale-105">
              VIDBOX
            </span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs uppercase tracking-wider font-semibold text-muted-foreground">
            <Link
              href="/"
              className={`transition-colors hover:text-foreground ${router.pathname === "/" && !router.query.media_type && !activeType
                  ? "text-yellow-500 font-bold"
                  : ""
                }`}
            >
              Home
            </Link>

            {/* Movies Dropdown */}
            <div className="relative group py-2">
              <Link
                href="/?media_type=movie"
                className={`flex items-center gap-1 transition-colors hover:text-foreground ${mediaType === "movie" && !activeType ? "text-yellow-500 font-bold" : ""
                  }`}
              >
                <span>Movies</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-yellow-500" />
              </Link>
              <div className="absolute top-full left-0 mt-0.5 w-48 bg-card border border-border rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible z-50 backdrop-blur-xl transition-all duration-200">
                <div className="py-2">
                  {NAV_GENRES.map((g) => (
                    <Link
                      key={g.id}
                      href={`/?genre=${g.id}&media_type=movie`}
                      className={`flex items-center gap-2 px-4 py-1.5 hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors text-[11px] font-medium group/item ${activeGenre === String(g.id) && mediaType === "movie"
                          ? "text-yellow-500 font-bold"
                          : "text-foreground"
                        }`}
                    >
                      <Play className="w-2.5 h-2.5 text-muted-foreground fill-current group-hover/item:text-yellow-500 transition-transform" />
                      {g.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* TV Series Dropdown */}
            <div className="relative group py-2">
              <Link
                href="/?media_type=tv"
                className={`flex items-center gap-1 transition-colors hover:text-foreground ${mediaType === "tv" && !activeType ? "text-yellow-500 font-bold" : ""
                  }`}
              >
                <span>TV Series</span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-yellow-500" />
              </Link>
              <div className="absolute top-full left-0 mt-0.5 w-48 bg-card border border-border rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible z-50 backdrop-blur-xl transition-all duration-200">
                <div className="py-2">
                  {NAV_GENRES.map((g) => (
                    <Link
                      key={g.id}
                      href={`/?genre=${g.id}&media_type=tv`}
                      className={`flex items-center gap-2 px-4 py-1.5 hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors text-[11px] font-medium group/item ${activeGenre === String(g.id) && mediaType === "tv"
                          ? "text-yellow-500 font-bold"
                          : "text-foreground"
                        }`}
                    >
                      <Play className="w-2.5 h-2.5 text-muted-foreground fill-current group-hover/item:text-yellow-500 transition-transform" />
                      {g.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href={`/?type=hollywood&media_type=${mediaType}`}
              className={`transition-colors hover:text-foreground ${activeType === "hollywood" ? "text-yellow-500 font-bold" : ""
                }`}
            >
              Hollywood
            </Link>
            <Link
              href={`/?type=bollywood&media_type=${mediaType}`}
              className={`transition-colors hover:text-foreground ${activeType === "bollywood" ? "text-yellow-500 font-bold" : ""
                }`}
            >
              Bollywood
            </Link>
          </nav>
        </div>

        {/* Center/Right Section: Prominent Search Bar & Live Suggestions */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-xs sm:max-w-md mx-2">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <div className="flex items-center w-full bg-white dark:bg-[#12131a] border border-slate-300 dark:border-white/20 rounded-full px-2 py-1 shadow-sm focus-within:border-yellow-500 transition-colors">
              {/* [Filter] Pill Badge */}
              <button
                type="button"
                onClick={() => router.push("/filter")}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-[11px] font-extrabold text-slate-700 dark:text-zinc-200 hover:bg-yellow-500 hover:text-black transition-colors cursor-pointer shrink-0"
                title="Open Advanced Filter Page"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Filter</span>
              </button>

              {/* Main Search Input */}
              <input
                type="text"
                placeholder="Search..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onFocus={() => {
                  if (searchVal.trim()) {
                    searchMulti(searchVal.trim()).then((data) => {
                      const res = (data.results || []).filter((i) => i.poster_path).slice(0, 5);
                      setSuggestions(res);
                    });
                  }
                }}
                className="w-full bg-transparent px-3 py-1 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-400 focus:outline-none font-medium"
              />

              {/* Right Search / Clear Icon */}
              {searchVal ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchVal("");
                    setSuggestions([]);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button type="submit" className="p-1.5 text-slate-400 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-white">
                  <Search className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          {/* Live Auto-suggest Floating Modal Card (Matching Reference Screenshot) */}
          {searchVal.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-50 dark:bg-[#12131a] text-slate-900 dark:text-white border border-slate-200 dark:border-white/15 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fadeIn backdrop-blur-xl">
              {suggestions.length > 0 ? (
                <div className="divide-y divide-slate-200/80 dark:divide-white/10">
                  {suggestions.map((item) => {
                    const title = item.title || item.name;
                    const mediaLabel = item.first_air_date || item.media_type === "tv" ? "Tv" : "Movie";
                    const rawYear = item.release_date || item.first_air_date || "";
                    const year = typeof rawYear === "string" ? rawYear.split("-")[0] : "2026";
                    const rating = item.vote_average ? Number(item.vote_average).toFixed(1) : "7.0";

                    return (
                      <Link
                        key={`${item.media_type || "media"}-${item.id}`}
                        href={`/movie?id=${item.id}&media_type=${item.first_air_date || item.media_type === "tv" ? "tv" : "movie"}`}
                        onClick={() => {
                          setSuggestions([]);
                          setSearchVal("");
                        }}
                        className="flex items-center gap-3.5 px-4 py-3 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors group cursor-pointer"
                      >
                        {/* Poster Image */}
                        <img
                          src={posterUrl(item.poster_path, "w92")}
                          alt={title}
                          className="w-11 h-14 object-cover rounded-lg shrink-0 shadow-sm border border-slate-300 dark:border-white/10 group-hover:scale-105 transition-transform"
                        />

                        {/* Info Text */}
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate group-hover:text-yellow-500 transition-colors">
                            {title}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-zinc-400 pt-1">
                            <span>{mediaLabel}</span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 text-amber-500 dark:text-yellow-400 font-bold">
                              <Star className="w-3 h-3 fill-amber-500 dark:fill-yellow-400 text-amber-500 dark:text-yellow-400" />
                              {rating}
                            </span>
                            <span>•</span>
                            <span>{year}</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}

                  {/* Bottom Button: See more results */}
                  <button
                    type="button"
                    onClick={(e) => handleSearchSubmit(e)}
                    className="w-full py-3.5 text-center text-xs font-extrabold text-slate-800 dark:text-zinc-200 hover:text-yellow-500 dark:hover:text-yellow-400 hover:bg-slate-200/50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    See more results
                  </button>
                </div>
              ) : isSearching ? (
                <div className="py-6 text-center text-xs font-bold text-muted-foreground">
                  Searching movies & series...
                </div>
              ) : (
                <div className="py-6 text-center text-xs font-bold text-muted-foreground">
                  No results found for &quot;{searchVal}&quot;
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Section: Header Control Icons with Theme Toggle Button */}
        <div className="flex items-center gap-2.5">
          {/* Desktop Only Control Icons */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Watchlist / Favorites Icon */}
            <Link
              href="/favorites"
              className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-yellow-500 hover:text-black hover:border-yellow-500 border border-slate-200 dark:border-white/10 transition-all duration-200 shadow-sm hover:scale-105 cursor-pointer"
              title="Favorites / Watchlist"
            >
              <Bookmark className="w-4 h-4" />
            </Link>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-yellow-500 hover:text-black hover:border-yellow-500 border border-slate-200 dark:border-white/10 transition-all duration-200 shadow-sm hover:scale-105 cursor-pointer"
              title={mounted && theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {mounted && theme === "light" ? (
                <MoonStar className="w-4 h-4" />
              ) : (
                <SunMedium className="w-4 h-4" />
              )}
            </button>

            {/* User Profile / Avatar */}
            {mounted && user ? (
              <button
                type="button"
                onClick={logout}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-yellow-500 text-black font-black text-xs border border-yellow-400 shadow-sm hover:scale-105 transition-all cursor-pointer"
                title="Logout"
              >
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
              </button>
            ) : (
              <button
                type="button"
                onClick={openLogin}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-yellow-500 hover:text-black hover:border-yellow-500 border border-slate-200 dark:border-white/10 transition-all duration-200 shadow-sm hover:scale-105 cursor-pointer"
                title="User Account / Sign In"
              >
                <User className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Hamburger Menu Icon Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-yellow-500 hover:text-black hover:border-yellow-500 border border-slate-200 dark:border-white/10 transition-all duration-200 shadow-sm cursor-pointer"
            aria-label="Toggle Mobile Navigation Menu"
            title="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Responsive Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card text-foreground px-4 py-4 space-y-4 shadow-2xl animate-fadeIn">
          {/* Quick Actions Row (Watchlist, Theme, Account) */}
          <div className="flex items-center justify-around pb-3 border-b border-border">
            <Link
              href="/favorites"
              onClick={() => setMobileMenuOpen(false)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 group-hover:bg-yellow-500 group-hover:text-black border border-slate-200 dark:border-white/10 shadow-sm transition-all">
                <Bookmark className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-extrabold text-muted-foreground group-hover:text-yellow-500">Watchlist</span>
            </Link>

            <button
              type="button"
              onClick={() => toggleTheme()}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 group-hover:bg-yellow-500 group-hover:text-black border border-slate-200 dark:border-white/10 shadow-sm transition-all">
                {mounted && theme === "light" ? <MoonStar className="w-4 h-4" /> : <SunMedium className="w-4 h-4" />}
              </div>
              <span className="text-[10px] font-extrabold text-muted-foreground group-hover:text-yellow-500">Theme</span>
            </button>

            {mounted && user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="flex flex-col items-center gap-1 group"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-yellow-500 text-black font-black text-xs border border-yellow-400 shadow-sm transition-all">
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="text-[10px] font-extrabold text-yellow-500">Logout</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  openLogin();
                  setMobileMenuOpen(false);
                }}
                className="flex flex-col items-center gap-1 group"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 group-hover:bg-yellow-500 group-hover:text-black border border-slate-200 dark:border-white/10 shadow-sm transition-all">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-extrabold text-muted-foreground group-hover:text-yellow-500">Sign In</span>
              </button>
            )}
          </div>

          <nav className="flex flex-col gap-1.5 font-bold text-xs uppercase tracking-wider">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors flex items-center justify-between"
            >
              <span>Home</span>
              <Play className="w-3 h-3 text-muted-foreground fill-current" />
            </Link>

            <Link
              href="/?media_type=movie"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors flex items-center justify-between"
            >
              <span>Movies</span>
              <Play className="w-3 h-3 text-muted-foreground fill-current" />
            </Link>

            <Link
              href="/?media_type=tv"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors flex items-center justify-between"
            >
              <span>TV Series</span>
              <Play className="w-3 h-3 text-muted-foreground fill-current" />
            </Link>

            <Link
              href={`/?type=hollywood&media_type=${mediaType}`}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors flex items-center justify-between"
            >
              <span>Hollywood</span>
              <Play className="w-3 h-3 text-muted-foreground fill-current" />
            </Link>

            <Link
              href={`/?type=bollywood&media_type=${mediaType}`}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl hover:bg-yellow-500/10 hover:text-yellow-500 transition-colors flex items-center justify-between"
            >
              <span>Bollywood</span>
              <Play className="w-3 h-3 text-muted-foreground fill-current" />
            </Link>

            <Link
              href="/filter"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded-xl bg-yellow-500 text-black font-extrabold flex items-center justify-between mt-1 shadow-md"
            >
              <span>Advanced Filter Page</span>
              <SlidersHorizontal className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      )}

      {/* Alphabet Filter Sub-Bar */}
      <div className="bg-card/95 py-1.5 text-[11px] font-semibold text-muted-foreground transition-colors duration-200 border-t border-border">
        <div className="container mx-auto px-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {ALPHABET.map((char) => (
            <Link
              key={char}
              href={char === "#" ? `/?media_type=${mediaType}` : `/?letter=${char}&media_type=${mediaType}`}
              className={`hover:text-yellow-500 transition-colors px-1 uppercase ${activeLetter === char || (char === "#" && !activeLetter) ? "text-yellow-500 font-bold" : ""
                }`}
            >
              {char}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
