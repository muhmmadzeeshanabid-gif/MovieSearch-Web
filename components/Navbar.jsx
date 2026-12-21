import Wordmark from "./Wordmark";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  ArrowLeft,
  Download,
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
  Menu,
  Home,
  Tv,
  Sword,
  BookOpen,
  Library,
  Sparkles,
  Radio,
  Trophy,
  History,
  Coins,
  Clock,
  Heart,
  LogOut
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { searchMulti, posterUrl } from "@/lib/tmdb";

const MENU_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Movies", href: "/filter?type=movie", icon: Film },
  { label: "Series", href: "/filter?type=tv", icon: Tv },
  { label: "Anime", href: "/filter?type=anime", icon: Sword },
  { label: "Providers", href: "/providers", icon: Library },
  { label: "Now Playing", href: "/filter?type=movie&feed=now", icon: Sparkles },
  { label: "Trending", href: "/filter?type=movie&feed=trending", icon: Trophy },
  { label: "Drama", href: "/filter?genre=18", icon: Heart },
  { label: "Continue Watching", href: "/continue", icon: Clock },
  { label: "Contact", href: "/contact", icon: BookOpen },
  { label: "History", href: "/history", icon: History },
  { label: "Watchlist", href: "/favorites", icon: Bookmark },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Help", href: "/faq", icon: BookOpen },
];

export default function Navbar({ landing = true, onBack }) {
  const [install, setInstall] = useState(null);
  const help = useRef(null);
  useEffect(() => {
    if (!landing) return;
    const capture = e => { e.preventDefault(); setInstall(e); };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, [landing]);
  const router = useRouter();
  const { user, logout, openLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [searchVal, setSearchVal] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const menuRef = useRef(null);
  const menuList = useRef(null);
  const thumb = useRef(null);
  useEffect(() => {
    const el = menuList.current;
    if (!menuOpen || !el) return;
    const sync = () => {
      if (!thumb.current || !el.scrollHeight) return;
      thumb.current.style.height = el.scrollHeight <= el.clientHeight ? "0px" : (100 * el.clientHeight / el.scrollHeight) + "%";
      thumb.current.style.top = (100 * el.scrollTop / el.scrollHeight) + "%";
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    el.addEventListener("scroll", sync);
    return () => { observer.disconnect(); el.removeEventListener("scroll", sync); };
  }, [menuOpen]);
  const profileRef = useRef(null);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  }, [router.asPath]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSuggestions([]);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced Live TMDB Multi-Search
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

  const handleSearchSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (searchVal.trim()) {
      setSuggestions([]);
      router.push(`/filter?search=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-card/95 text-card-foreground border-b border-border backdrop-blur-xl shadow-md transition-colors duration-200 select-none">
      {/* Top Main Navigation Bar */}
      <div className="container mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-4">
        {onBack ? <button onClick={onBack} className="flex w-10 h-10 items-center text-white" aria-label="Back"><ArrowLeft size={24}/></button> : <>
        <Wordmark />

        {/* Center Section: Desktop Search Input with Filter Button */}
        <div className="hidden md:flex flex-1 max-w-lg relative" ref={searchContainerRef}>
          <div className="flex items-center w-full gap-2 p-1 rounded-2xl bg-background border border-border focus-within:border-yellow-500 transition-all shadow-xs">
            {/* Filter Button */}
            <Link
              href="/filter"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted hover:bg-yellow-500 hover:text-black text-foreground font-bold text-xs transition-colors shrink-0 border border-border"
              title="Advanced Filters"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
            </Link>

            {/* Search Input Form */}
            <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center pr-1">
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                aria-label="Search movies, TV series and anime" placeholder={landing ? "Search" : "Search movies, TV series, actors..."}
                className="w-full bg-transparent border-none text-xs text-foreground placeholder:text-muted-foreground focus:outline-none px-2"
              />
              <button
                type="submit"
                className="p-1.5 rounded-xl hover:bg-yellow-500 hover:text-black text-muted-foreground transition-colors shrink-0 cursor-pointer"
                title="Search"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </div>

          {/* Live Search Suggestions Dropdown */}
          {searchVal.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden backdrop-blur-2xl z-50">
              {suggestions.length > 0 ? (
                <div className="divide-y divide-border">
                  {suggestions.map((item) => {
                    const title = item.title || item.name;
                    const year = (item.release_date || item.first_air_date || "").split("-")[0] || "2026";
                    return (
                      <Link
                        key={item.id}
                        href={`/movie?id=${item.id}&media_type=${item.first_air_date ? "tv" : "movie"}`}
                        onClick={() => setSearchVal("")}
                        className="flex items-center gap-3 p-2.5 hover:bg-muted transition-colors"
                      >
                        <img
                          src={posterUrl(item.poster_path, "w92")}
                          alt={title}
                          className="w-9 h-12 object-cover rounded-lg shrink-0 border border-border"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-foreground truncate">{title}</h4>
                          <span className="text-[10px] text-muted-foreground">{year} • {item.media_type || "movie"}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}
        </div>

        </>}
        <div className="flex items-center gap-2 relative" data-tools="">
          {landing && <>
            <button title="Install app" aria-label="Install app" onClick={async () => {
              if (!install) return help.current?.showModal();
              try { await install.prompt(); } catch { help.current?.showModal(); }
              finally { setInstall(null); }
            }}><Download /></button>
            <dialog ref={help} className="m-auto max-w-sm rounded-xl p-6 bg-card text-card-foreground">
              <h2 className="font-bold">Add ZEEBOX to your device</h2>
              <p className="my-4 text-sm">Open your browser menu and choose Install app or Add to Home Screen if available. On iPhone, choose Share, then Add to Home Screen.</p>
              <button onClick={() => help.current.close()} className="px-4 py-2 bg-white text-black rounded-lg">Close</button>
            </dialog>
            <Link href="/settings" title="Settings" aria-label="Settings"><Settings /></Link>
          </>}
          {/* 1. Hamburger Menu Icon Button */}
          <div className="relative" data-menu="" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-zinc-100 hover:bg-yellow-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black border border-slate-200 dark:border-white/15 transition-all cursor-pointer shadow-sm"
              title="Menu"
              aria-expanded={menuOpen} aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Hamburger Menu Floating Dropdown Card */}
            {menuOpen && (
              <div className="absolute top-11 right-0 w-44 sm:w-48 bg-card text-card-foreground rounded-2xl p-1.5 shadow-2xl border border-border z-50 animate-fadeIn backdrop-blur-2xl">
                <div className="zb-menu-track" aria-hidden="true"><i ref={thumb}/></div>
                <div ref={menuList} className="py-0.5 space-y-0.5 zb-menu">
                  {MENU_ITEMS.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <Link
                        key={item.label}
                        aria-current={router.asPath.split("#")[0] === item.href ? "page" : undefined}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1 rounded-lg hover:bg-yellow-500/10 hover:text-yellow-500 text-foreground font-bold text-[11px] transition-colors"
                      >
                        <ItemIcon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Theme Toggle Button */}
          <button
            type="button"
            data-theme-button="" onClick={toggleTheme}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-zinc-100 hover:bg-yellow-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black border border-slate-200 dark:border-white/15 transition-all cursor-pointer shadow-sm"
            title={mounted && theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {mounted && theme === "light" ? <MoonStar className="w-4 h-4" /> : <SunMedium className="w-4 h-4" />}
          </button>

          {/* 3. User Profile / Account Button */}
          {mounted && user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center justify-center w-9 h-9 rounded-full bg-yellow-500 text-black font-black text-xs border-2 border-yellow-400 shadow-md transition-transform hover:scale-105 cursor-pointer overflow-hidden"
                title="User Profile Menu"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.name || "User Profile"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{user.name ? user.name.charAt(0).toUpperCase() : "U"}</span>
                )}
              </button>

              {/* User Account Dropdown Card */}
              {profileMenuOpen && (
                <div className="absolute top-11 right-0 w-64 bg-card text-card-foreground rounded-2xl p-4 shadow-2xl border border-border z-50 animate-fadeIn backdrop-blur-2xl space-y-3">
                  {/* User Profile Info Header */}
                  <div className="flex items-center gap-3 pb-3 border-b border-border">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.name || "User"}
                        className="w-10 h-10 rounded-full border-2 border-yellow-500 object-cover shrink-0 shadow-sm"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-yellow-500 text-black font-black text-sm flex items-center justify-center border border-yellow-400 shrink-0 shadow-sm">
                        {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-black text-foreground truncate">{user.name || "Logged In Account"}</h4>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>

                  {/* Navigation Links & Actions */}
                  <div className="space-y-1 text-xs font-bold">
                    <Link
                      href="/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <Settings className="w-4 h-4 text-yellow-500" />
                      <span>Account Settings</span>
                    </Link>

                    <Link
                      href="/history"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-muted text-foreground transition-colors"
                    >
                      <History className="w-4 h-4 text-yellow-500" />
                      <span>Watch History</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 font-bold transition-all cursor-pointer mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={openLogin}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-zinc-100 hover:bg-yellow-500 hover:text-black dark:hover:bg-yellow-500 dark:hover:text-black border border-slate-200 dark:border-white/15 transition-all cursor-pointer shadow-sm"
              title="Sign In"
            >
              <User className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
