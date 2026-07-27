import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Heart,
  Bookmark,
  Play,
  Star,
  ChevronDown,
  Server,
  Download,
  Bell,
  X,
  Settings,
  Menu,
  User,
  SunMedium,
  MoonStar,
  Film,
  Shield,
  Plus,
  Share2,
  Maximize,
  Minimize,
  Keyboard,
  Volume2,
  VolumeX,
  Globe,
  Check
} from "lucide-react";
import NoticeModal from "@/components/NoticeModal";
import TrailerModal from "@/components/TrailerModal";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import ServerSelectorModal from "@/components/ServerSelectorModal";
import EpisodesList from "@/components/EpisodesList";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useTrailerPlayer } from "@/hooks/useTrailerPlayer";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { addContinueWatching } from "@/lib/continueWatching";
import {
  backdropUrl,
  getMovieDetails,
  getSimilarMovies,
  getTVDetails,
  getTVSeasonDetails,
  getSimilarTV,
  getMovieCredits,
  getTVCredits,
  getMovieTrailer,
  getTVTrailer,
  posterUrl
} from "@/lib/tmdb";
import { SITE_CONFIG } from "@/lib/config";
import { SERVERS_LIST, getServerEmbedUrl } from "@/lib/servers";

export default function MovieDetailPage() {
  const router = useRouter();

  // Safely resolve movieId, mediaType, and isWatching on both SSR, Next router hydration, and browser F5 refresh
  const movieId = useMemo(() => {
    const fromRouter = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;
    if (fromRouter) return fromRouter;
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("id");
    }
    return null;
  }, [router.query.id]);

  const mediaType = useMemo(() => {
    const fromRouter = Array.isArray(router.query.media_type) ? router.query.media_type[0] : router.query.media_type;
    if (fromRouter) return fromRouter;
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("media_type") || "movie";
    }
    return "movie";
  }, [router.query.media_type]);

  const isWatching = useMemo(() => {
    let watchParam = Array.isArray(router.query.watch) ? router.query.watch[0] : router.query.watch;
    let playParam = Array.isArray(router.query.play) ? router.query.play[0] : router.query.play;

    if (typeof window !== "undefined" && !watchParam && !playParam) {
      const search = new URLSearchParams(window.location.search);
      watchParam = search.get("watch");
      playParam = search.get("play");
    }

    return watchParam === "true" || playParam === "true";
  }, [router.query.watch, router.query.play]);

  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);
  const [notice, setNotice] = useState(null);
  const [showNoticeBanner, setShowNoticeBanner] = useState(true);
  const { trailerState, openTrailer, closeTrailer } = useTrailerPlayer();
  const { user, openLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [activeServer, setActiveServer] = useState("vidlink");
  const [serverModalOpen, setServerModalOpen] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState("Hindi Dubbed");
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  // TV show selectors dropdown state
  const [tvDetails, setTvDetails] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [autoNext, setAutoNext] = useState(false);
  const [seasonEpisodes, setSeasonEpisodes] = useState([]);

  // Video Player Ref & Keyboard Shortcuts State
  const playerContainerRef = useRef(null);
  const iframeRef = useRef(null);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [seekToast, setSeekToast] = useState(null);
  const seekTimerRef = useRef(null);

  // Focus iframe for native video player control & trigger toast
  const focusPlayer = () => {
    try {
      if (iframeRef.current) {
        iframeRef.current.focus();
      }
    } catch (err) {}
  };

  const triggerSeekToast = (msg) => {
    if (seekTimerRef.current) clearTimeout(seekTimerRef.current);
    setSeekToast(msg);
    seekTimerRef.current = setTimeout(() => {
      setSeekToast(null);
    }, 900);
  };

  // Sync fullscreen state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
    };
  }, []);

  const toggleFullScreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      if (playerContainerRef.current.requestFullscreen) {
        playerContainerRef.current.requestFullscreen();
      } else if (playerContainerRef.current.webkitRequestFullscreen) {
        playerContainerRef.current.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  };

  const exitFullScreen = () => {
    if (document.fullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  };

  // Keyboard Shortcuts Listener ('Space', 'k', 'f', 'Escape', 'ArrowRight', 'ArrowLeft', 'l', 'j', 'n', 'p', '?')
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeElement = document.activeElement;
      const isInput = activeElement && (activeElement.tagName === "INPUT" || activeElement.tagName === "TEXTAREA" || activeElement.isContentEditable);
      if (isInput) return;

      const key = e.key.toLowerCase();

      // Space or 'k' -> Focus iframe & toggle Play / Pause
      if (e.key === " " || key === "k") {
        e.preventDefault();
        focusPlayer();
        triggerSeekToast("Play / Pause");
      }

      // 'f' / 'F' -> Toggle Fullscreen
      if (key === "f") {
        e.preventDefault();
        toggleFullScreen();
      }

      // 'escape' -> Exit Fullscreen Mode
      if (key === "escape") {
        if (document.fullscreenElement) {
          e.preventDefault();
          exitFullScreen();
        }
      }

      // ArrowRight or 'l' -> 15 Seconds Forward
      if (e.key === "ArrowRight" || key === "l") {
        e.preventDefault();
        focusPlayer();
        triggerSeekToast("+15s ►►");
      }

      // ArrowLeft or 'j' -> 15 Seconds Rewind
      if (e.key === "ArrowLeft" || key === "j") {
        e.preventDefault();
        focusPlayer();
        triggerSeekToast("◄◄ -15s");
      }

      // '?' or 'h' -> Show Keyboard Shortcuts Help Cheat Sheet
      if (key === "?" || key === "h") {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
      }

      // Next & Previous Episode Shortcuts (n / p)
      if (mediaType === "tv") {
        if (key === "n") {
          e.preventDefault();
          setSelectedEpisode((prev) => prev + 1);
        }
        if (key === "p") {
          e.preventDefault();
          setSelectedEpisode((prev) => Math.max(1, prev - 1));
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mediaType]);

  // Fetch season episodes for episode title resolution
  useEffect(() => {
    if (mediaType === "tv" && movie?.id && selectedSeason) {
      getTVSeasonDetails(movie.id, selectedSeason)
        .then((data) => {
          setSeasonEpisodes(data.episodes || []);
        })
        .catch(() => setSeasonEpisodes([]));
    }
  }, [movie?.id, mediaType, selectedSeason]);

  const currentEpisodeObj = useMemo(() => {
    if (!seasonEpisodes || seasonEpisodes.length === 0) return null;
    return seasonEpisodes.find((ep) => ep.episode_number === selectedEpisode) || seasonEpisodes[0];
  }, [seasonEpisodes, selectedEpisode]);

  const availableLanguages = useMemo(() => {
    const defaultList = ["Hindi Dubbed", "English Original", "Dual Audio (Hindi + Eng)", "Urdu / Subtitled"];
    if (movie?.spoken_languages && Array.isArray(movie.spoken_languages) && movie.spoken_languages.length > 0) {
      const tmdbLangs = movie.spoken_languages.map((l) => l.english_name || l.name).filter(Boolean);
      return Array.from(new Set(["Hindi Dubbed", "Dual Audio (Hindi + Eng)", ...tmdbLangs, "Urdu / Subtitled"]));
    }
    return defaultList;
  }, [movie?.spoken_languages]);

  const watchingTitle = useMemo(() => {
    if (!movie) return "";
    if (mediaType === "tv") {
      if (currentEpisodeObj?.name) {
        return `${movie.title}: ${currentEpisodeObj.name}`;
      }
      return `${movie.title} (S${selectedSeason}:E${selectedEpisode})`;
    }
    return movie.title;
  }, [movie, mediaType, currentEpisodeObj, selectedSeason, selectedEpisode]);

  // Credits state
  const [cast, setCast] = useState([]);
  const [directors, setDirectors] = useState("");
  const [producers, setProducers] = useState("");

  useEffect(() => {
    if (!movieId) {
      if (!router.isReady) return;
      setLoading(false);
      return;
    }

    const numericId = Number(movieId);
    if (Number.isNaN(numericId)) {
      setLoading(false);
      return;
    }

    setMovie(null);
    setSimilar([]);
    setFavorite(false);
    setLoading(true);
    setTvDetails(null);
    setSelectedLanguage("Hindi Dubbed");
    setLangDropdownOpen(false);
    setCast([]);
    setDirectors("");
    setProducers("");
    setTrailerKey(null);

    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }

    const fetchDetails = mediaType === "tv" ? getTVDetails : getMovieDetails;

    fetchDetails(numericId)
      .then((details) => {
        const normalized = {
          ...details,
          title: details.title || details.name,
          release_date: details.release_date || details.first_air_date,
          media_type: mediaType,
        };
        setMovie(normalized);
        setFavorite(isFavorite(normalized.id));
        addContinueWatching(normalized);
        setLoading(false);

        if (mediaType === "tv") {
          setTvDetails(details);
          setSelectedSeason(1);
          setSelectedEpisode(1);
        }

        const spoken = details.spoken_languages || [];
        if (spoken.length > 0 && !spoken.some((l) => l.iso_639_1 === "hi")) {
          setSelectedLanguage("Hindi Dubbed");
        } else if (spoken.length > 0) {
          setSelectedLanguage(spoken[0].english_name || spoken[0].name);
        }

        const fetchSimilar = mediaType === "tv" ? getSimilarTV : getSimilarMovies;
        const fetchCredits = mediaType === "tv" ? getTVCredits : getMovieCredits;
        const fetchTrailer = mediaType === "tv" ? getTVTrailer : getMovieTrailer;

        fetchSimilar(numericId)
          .then((similarResponse) => {
            const normalizedSimilar = (similarResponse.results || []).map((item) => ({
              ...item,
              title: item.title || item.name,
              release_date: item.release_date || item.first_air_date,
              media_type: item.media_type || mediaType,
            }));
            setSimilar(normalizedSimilar.slice(0, 18));
          })
          .catch((err) => console.error("Similar fetch error:", err));

        fetchCredits(numericId)
          .then((creditsResponse) => {
            const castList = (creditsResponse.cast || []).slice(0, 12);
            setCast(castList);

            const crew = creditsResponse.crew || [];
            const directorsList = crew.filter((c) => c.job === "Director").map((c) => c.name).join(", ");
            setDirectors(directorsList);

            const producersList = crew
              .filter((c) => c.job === "Producer" || c.job === "Executive Producer")
              .map((c) => c.name)
              .slice(0, 3)
              .join(", ");
            setProducers(producersList);
          })
          .catch((err) => console.error("Credits fetch error:", err));

        fetchTrailer(numericId)
          .then((trailerObj) => {
            if (trailerObj?.key) {
              setTrailerKey(trailerObj.key);
            }
          })
          .catch((err) => console.error("Trailer fetch error:", err));
      })
      .catch((error) => {
        console.error(error);
        setMovie(null);
        setLoading(false);
      });
  }, [movieId, mediaType, router.isReady]);

  const activeServerObj = useMemo(() => {
    const list = SERVERS_LIST || [];
    return list.find((s) => s.id === activeServer) || list[0] || { id: "hindi", name: "Hindi", country: "in" };
  }, [activeServer]);

  const autoplayUrl = useMemo(() => {
    if (!movie) return "";
    return getServerEmbedUrl(activeServer, {
      tmdbId: movie.id,
      imdbId: movie.imdb_id,
      mediaType,
      season: selectedSeason,
      episode: selectedEpisode,
    });
  }, [movie, activeServer, mediaType, selectedSeason, selectedEpisode]);

  const handleFavorite = () => {
    if (!movie) return;

    if (!user) {
      setNotice({
        title: "Login required",
        description: "Please login to add content to your favorites.",
        actionLabel: "Go to login",
        onAction: () => openLogin(),
      });
      return;
    }

    const added = toggleFavorite(movie.id);
    setFavorite(added);
    setNotice({
      title: added ? "Added to Favorites" : "Removed from Favorites",
      description: added
        ? "This content has been saved to your favorites list."
        : "This content has been removed from your favorites list.",
      actionLabel: null,
      onAction: null,
    });
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.share) {
      navigator.share({
        title: movie?.title || "Movie",
        url: window.location.href,
      }).catch(() => {});
    } else if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setNotice({
        title: "Link Copied",
        description: "Page link has been copied to your clipboard.",
        actionLabel: null,
        onAction: null,
      });
    }
  };

  // Navigation between Overview Page (Page 1) and Watch Player Page (Page 2)
  const handleStartWatch = () => {
    router.push(
      {
        pathname: "/movie",
        query: { ...router.query, watch: "true" },
      },
      undefined,
      { shallow: true }
    );
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  };

  const handleBackFromWatch = () => {
    if (isWatching) {
      const newQuery = { ...router.query };
      delete newQuery.watch;
      delete newQuery.play;
      router.push(
        {
          pathname: "/movie",
          query: newQuery,
        },
        undefined,
        { shallow: true }
      );
      if (typeof window !== "undefined") {
        window.scrollTo(0, 0);
      }
    } else {
      router.back();
    }
  };

  const isTransitioning = movie && movieId && movie.id !== Number(movieId);

  if (loading || isTransitioning) {
    return (
      <div className="min-h-screen bg-[#090a0f] text-white flex flex-col">
        <Navbar />
        <div className="container mx-auto px-4 py-12 flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-sm font-bold text-zinc-300">Loading details...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#090a0f] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-4 text-center space-y-4 my-12">
          <div className="p-4 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Film className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-black text-white">No Content Selected</h2>
          <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
            Please click on a movie or TV show card from the home page to view details and start watching.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-sm transition-all shadow-lg"
          >
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const bgImage = backdropUrl(movie.backdrop_path) || posterUrl(movie.poster_path, "original");
  const year = movie.release_date ? movie.release_date.split("-")[0] : "2026";

  // Dynamic SEO Metadata
  const pageTitle = movie ? `${movie.title} (${year}) - Watch Online Free | MovieSearch` : "Watch Free Movies & TV Shows";
  const pageDescription = movie?.overview ? movie.overview.slice(0, 160) : "Watch full movies and TV series online for free in HD quality.";
  const pageImage = movie ? posterUrl(movie.poster_path, "w500") : "/placeholder.svg";
  const canonicalUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col font-body selection:bg-purple-500 selection:text-white transition-colors duration-200">
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:type" content={mediaType === "tv" ? "video.tv_show" : "video.movie"} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={pageImage} />
        {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={pageImage} />
        {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      </Head>

      {/* Prominent Movie Hero Backdrop Image */}
      {bgImage && (
        <div className="absolute top-0 left-0 right-0 h-[490px] sm:h-[550px] md:h-[590px] z-0 pointer-events-none overflow-hidden border-b border-border/40">
          <img
            src={bgImage}
            alt={movie.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/placeholder.svg";
            }}
            className="w-full h-full object-cover filter brightness-100 dark:brightness-90 contrast-105 opacity-95 dark:opacity-75"
          />
          {/* Soft Bottom Gradient Fade - Keeps image crisp & visible while defining clear bottom edge */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-background via-background/70 to-transparent" />
          <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-background/30 to-transparent" />
        </div>
      )}

      {/* Top Header Bar */}
      <Navbar />

      <TrailerModal
        open={trailerState.open}
        movie={trailerState.movie}
        trailer={trailerState.trailer}
        loading={trailerState.loading}
        error={trailerState.error}
        onClose={closeTrailer}
      />
      <NoticeModal
        open={Boolean(notice)}
        title={notice?.title}
        description={notice?.description}
        onClose={() => setNotice(null)}
        actionLabel={notice?.actionLabel}
        onAction={() => {
          const action = notice?.onAction;
          setNotice(null);
          if (action) {
            action();
          }
        }}
      />

      {/* 
        ========================================================================
        PAGE 2: VIDEO STREAMING WATCH PAGE (Image 2)
        Rendered when user clicks "Play" or has watch=true in URL
        ========================================================================
      */}
      {isWatching ? (
        <div className="relative z-10 flex-1 flex flex-col">
          {/* Top Minimal Bar */}
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 pt-4 pb-2 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleBackFromWatch}
              className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors cursor-pointer shadow-md backdrop-blur-md"
              title="Back to Overview"
            >
              <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <h1 className="text-sm sm:text-base md:text-lg font-extrabold text-white tracking-wide truncate max-w-2xl text-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              Now Watching: {watchingTitle}
            </h1>

            <div className="w-8 sm:w-10" />
          </div>

          {/* Red Alert Notice Banner */}
          {showNoticeBanner && (
            <div className="w-full max-w-6xl mx-auto px-4 my-2">
              <div className="flex items-center justify-between gap-3 bg-red-600/90 text-white px-4 sm:px-6 py-2.5 rounded-xl shadow-lg border border-red-500/40 text-xs sm:text-sm font-extrabold backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 animate-bounce shrink-0" />
                  <span>Please switch to other servers if default server doesnt work.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNoticeBanner(false)}
                  className="p-1 hover:bg-black/20 rounded-full transition-colors shrink-0 cursor-pointer"
                  title="Close notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Main Watch Player Container */}
          <div className="container mx-auto px-4 py-4 flex-1 max-w-6xl space-y-6">
            {/* Video Player & Attached Controls Box */}
            <div className="w-full rounded-2xl border border-white/15 bg-[#0c0e18]/90 overflow-hidden shadow-2xl backdrop-blur-md">
              <div
                ref={playerContainerRef}
                className="relative aspect-video w-full overflow-hidden bg-black group"
                onWheel={(e) => window.scrollBy({ top: e.deltaY })}
              >
                {/* Top Server Selector Container */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center w-[95%] sm:w-[85%] max-w-xl pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => setServerModalOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2 rounded-b-xl border-x border-b border-purple-400/60 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-4 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-extrabold text-white shadow-2xl transition-all hover:brightness-110 cursor-pointer shrink-0"
                  >
                    {serverModalOpen ? (
                      <>
                        <X className="h-4 w-4 stroke-[2.5]" />
                        <span>Close</span>
                      </>
                    ) : (
                      <>
                        <Server className="h-4 w-4" />
                        <span>Select a server</span>
                      </>
                    )}
                  </button>

                  <ServerSelectorModal
                    open={serverModalOpen}
                    activeServer={activeServer}
                    onSelectServer={setActiveServer}
                    onClose={() => setServerModalOpen(false)}
                  />
                </div>

                {/* Top Overlay Title & Right Audio Language Selector */}
                <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between gap-4 p-4 bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none">
                  <div className="min-w-0 space-y-0.5 pointer-events-auto max-w-[35%] sm:max-w-[40%]">
                    <h2 className="text-sm sm:text-base font-black text-white tracking-wide truncate filter drop-shadow">
                      {watchingTitle}
                    </h2>
                    <p className="text-[10px] text-zinc-300 font-semibold uppercase tracking-widest flex items-center gap-1.5 filter drop-shadow">
                      <span>{mediaType === "tv" ? "SERIES" : "MOVIE"}</span>
                      <span>•</span>
                      <span>{movie.genres?.map((g) => g.name).slice(0, 2).join(", ") || "HD STREAM"}</span>
                    </p>
                  </div>

                  {/* Audio Language Selection Dropdown (Equal Width & Theme Adaptive) */}
                  <div className="relative pointer-events-auto z-30 w-48 sm:w-52">
                    <button
                      type="button"
                      onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-xs font-extrabold shadow-xl backdrop-blur-md transition-all cursor-pointer border ${
                        langDropdownOpen
                          ? "rounded-t-lg bg-card text-foreground border-yellow-500/60"
                          : "rounded-lg bg-black/80 hover:bg-yellow-500 hover:text-black text-yellow-400 border-yellow-500/40"
                      }`}
                      title="Select Audio Language"
                    >
                      <div className="flex items-center gap-2 min-w-0 truncate">
                        <Globe className="w-4 h-4 shrink-0 text-yellow-500" />
                        <span className="truncate">{selectedLanguage}</span>
                      </div>
                      <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${langDropdownOpen ? "rotate-180 text-yellow-500" : ""}`} />
                    </button>

                    {/* Language Selection Modal Card - Equal Width & Theme Adaptive */}
                    {langDropdownOpen && (
                      <div className="absolute right-0 left-0 top-full w-full bg-card text-card-foreground border-x border-b border-yellow-500/60 rounded-b-lg shadow-2xl overflow-hidden backdrop-blur-xl z-50 animate-fadeIn text-xs">
                        <div className="px-3.5 py-2 border-b border-border text-[10px] uppercase font-black text-yellow-500 tracking-wider flex items-center justify-between bg-muted/40">
                          <span>Audio Language</span>
                          <span className="text-[9px] text-muted-foreground font-mono font-normal">Available</span>
                        </div>
                        <div className="py-1 max-h-48 overflow-y-auto no-scrollbar">
                          {availableLanguages.map((lang) => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => {
                                setSelectedLanguage(lang);
                                setLangDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3.5 py-2.5 hover:bg-yellow-500/20 hover:text-yellow-500 text-left transition-colors font-bold ${
                                selectedLanguage === lang ? "text-yellow-500 bg-yellow-500/10 font-black" : "text-foreground"
                              }`}
                            >
                              <span className="truncate pr-2">{lang}</span>
                              {selectedLanguage === lang && <Check className="w-3.5 h-3.5 text-yellow-500 shrink-0" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 15s Forward / 15s Rewind Seek Toast Overlay */}
                {seekToast && (
                  <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none animate-fadeIn">
                    <div className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-black/80 text-yellow-400 border border-yellow-500/50 shadow-2xl backdrop-blur-md text-lg sm:text-xl font-black font-mono tracking-wider">
                      <span>{seekToast}</span>
                    </div>
                  </div>
                )}

                {/* Embedded Stream Player */}
                <iframe
                  ref={iframeRef}
                  key={`${activeServer}-${selectedSeason}-${selectedEpisode}`}
                  src={autoplayUrl}
                  title={`Play ${movie.title}`}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>

              {/* Bottom Controls Bar with Shortcuts & Fullscreen */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0a0c16] px-4 sm:px-6 py-2.5 text-xs font-bold text-zinc-300 select-none">
                <div className="flex items-center gap-4 sm:gap-6">
                  {mediaType === "tv" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedEpisode((prev) => Math.max(1, prev - 1))}
                        disabled={selectedEpisode <= 1}
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <span>◄◄ Previous</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedEpisode((prev) => prev + 1)}
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors cursor-pointer font-bold"
                      >
                        <span>Next ►►</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAutoNext(!autoNext)}
                        className="flex items-center gap-2 cursor-pointer text-zinc-300 hover:text-white transition-colors"
                      >
                        <div
                          className={`w-7 h-4 rounded-full transition-colors relative inline-flex items-center p-0.5 cursor-pointer shadow-sm ${
                            autoNext ? "bg-white" : "bg-zinc-600"
                          }`}
                        >
                          <div
                            className={`w-3 h-3 rounded-full transition-transform duration-200 ${
                              autoNext ? "bg-slate-900 translate-x-3" : "bg-white translate-x-0"
                            }`}
                          />
                        </div>
                        <span>Auto Next</span>
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  {/* Outer Ad-Free Play / Pause Control Button */}
                  <button
                    type="button"
                    onClick={() => {
                      focusPlayer();
                      triggerSeekToast("Play / Pause");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-yellow-500 text-black font-black text-xs hover:bg-yellow-400 transition-all cursor-pointer shadow"
                    title="Play / Pause Video (Press Space or K)"
                  >
                    <Play className="w-3.5 h-3.5 fill-black text-black" />
                    <span>Play / Pause</span>
                  </button>
                  {/* Fullscreen Button (F / Esc) */}
                  <button
                    type="button"
                    onClick={toggleFullScreen}
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-yellow-400 transition-colors cursor-pointer"
                    title="Toggle Fullscreen (Press F)"
                  >
                    {isFullscreen ? <Minimize className="w-4 h-4 text-yellow-400" /> : <Maximize className="w-4 h-4" />}
                    <span className="hidden sm:inline">{isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen (F)"}</span>
                  </button>

                  {/* Keyboard Shortcuts Button */}
                  <button
                    type="button"
                    onClick={() => setShortcutsModalOpen(true)}
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-yellow-400 transition-colors cursor-pointer"
                    title="Keyboard Shortcuts (Press ? or H)"
                  >
                    <Keyboard className="w-4 h-4" />
                    <span className="hidden sm:inline">Shortcuts</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFavorite}
                    className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      favorite ? "text-yellow-400 font-extrabold" : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${favorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
                    <span>{favorite ? "In Watchlist" : "Add to Watchlist"}</span>
                  </button>

                  <a
                    href={autoplayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-yellow-400 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>

            {/* TV Show Episodes List Section */}
            {mediaType === "tv" && (
              <EpisodesList
                tvId={movie.id}
                backdropPath={movie.backdrop_path}
                posterPath={movie.poster_path}
                seasons={tvDetails?.seasons || []}
                selectedSeason={selectedSeason}
                selectedEpisode={selectedEpisode}
                onSelectSeason={(s) => {
                  setSelectedSeason(s);
                  setSelectedEpisode(1);
                }}
                onSelectEpisode={(e) => setSelectedEpisode(e)}
              />
            )}

            {/* Movie / Show Details Card at Bottom */}
            <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white/95 dark:bg-[#0c0e18]/90 p-6 flex flex-col md:flex-row gap-6 shadow-xl backdrop-blur-md">
              <img
                src={posterUrl(movie.poster_path, "w342")}
                alt={movie.title}
                className="w-36 md:w-44 rounded-xl object-cover shadow-2xl border border-zinc-200 dark:border-white/10 self-start shrink-0"
              />
              <div className="space-y-3 flex-1 min-w-0">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
                  {movie.title} ({year})
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 font-medium leading-relaxed">
                  {movie.overview}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 dark:text-zinc-300 font-semibold pt-1">
                  <span>{movie.release_date}</span>
                  <span>•</span>
                  <span>{movie.production_countries?.[0]?.name || "United States"}</span>
                  <span>•</span>
                  {movie.runtime && (
                    <>
                      <span>{movie.runtime} Min</span>
                      <span>•</span>
                    </>
                  )}
                  <span className="text-purple-500 dark:text-purple-400 font-bold">★ {movie.vote_average?.toFixed(1) || "8.5"}</span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {movie.genres?.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-lg bg-zinc-100 dark:bg-white/10 px-3 py-1 text-xs text-slate-800 dark:text-zinc-200 font-bold border border-zinc-200/80 dark:border-white/10"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 
          ========================================================================
          PAGE 1: OVERVIEW LANDING PAGE (Image 1)
          Rendered when user clicks a card from Home/Search (default state)
          ========================================================================
        */
        <div className="relative z-10 flex-1 space-y-12 sm:space-y-16 pb-16">
          {/* Back Button Bar */}
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleBackFromWatch}
              className="p-2.5 rounded-full bg-card hover:bg-muted text-foreground transition-colors cursor-pointer shadow-md backdrop-blur-md border border-border"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          {/* 1. HERO DETAILS SECTION (Sits cleanly on hero backdrop) */}
          <section className="container mx-auto px-4 sm:px-6 max-w-6xl pt-4 sm:pt-10 md:pt-14">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10">
              {/* Poster Image */}
              <div className="shrink-0 relative group">
                <img
                  src={posterUrl(movie.poster_path, "w500")}
                  alt={movie.title}
                  className="w-48 sm:w-56 md:w-64 rounded-2xl shadow-2xl border border-border object-cover"
                />
              </div>

              {/* Details Right Column */}
              <div className="flex-1 space-y-4 text-center md:text-left">
                {/* Title */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight drop-shadow-md">
                  {movie.title}
                </h1>

                {/* Meta Line */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs sm:text-sm font-extrabold text-slate-800 dark:text-zinc-100 drop-shadow">
                  <span className="capitalize text-slate-900 dark:text-zinc-100 font-extrabold">{mediaType === "tv" ? "TV Series" : "Movie"}</span>
                  <span className="text-slate-400 dark:text-zinc-400">•</span>
                  <span className="flex items-center gap-1 text-amber-500 dark:text-yellow-400 font-black">
                    <Star className="w-4 h-4 fill-amber-500 dark:fill-yellow-400 text-amber-500 dark:text-yellow-400" />
                    {movie.vote_average ? movie.vote_average.toFixed(1) : "0.0"}
                  </span>
                  <span className="text-slate-400 dark:text-zinc-400">•</span>
                  <span className="text-slate-900 dark:text-zinc-100 font-extrabold">{year}</span>
                </div>

                {/* Genre Badges */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
                  {movie.genres?.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-full bg-slate-200/90 dark:bg-white/20 px-3.5 py-1 text-xs font-black text-slate-900 dark:text-white border border-slate-300/80 dark:border-white/20 backdrop-blur-md shadow-sm"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>

                {/* Overview Paragraph */}
                <p className="text-xs sm:text-sm md:text-base text-slate-800 dark:text-zinc-200 font-medium leading-relaxed max-w-2xl text-balance md:text-left drop-shadow-sm">
                  {movie.overview}
                </p>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                  {/* ▷ Play Button -> Yellow Accent */}
                  <button
                    type="button"
                    onClick={handleStartWatch}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black font-black text-sm transition-all transform hover:scale-105 shadow-xl shadow-yellow-500/20 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-black text-black ml-0.5" />
                    <span>Play</span>
                  </button>

                  {/* + Watchlist Button */}
                  <button
                    type="button"
                    onClick={handleFavorite}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-900 dark:text-white font-extrabold text-sm border border-slate-300 dark:border-white/20 transition-all backdrop-blur-md cursor-pointer shadow-sm"
                  >
                    {favorite ? (
                      <Bookmark className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                    <span>{favorite ? "In Watchlist" : "Watchlist"}</span>
                  </button>

                  {/* Download Button */}
                  <a
                    href={autoplayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-900 dark:text-white border border-slate-300 dark:border-white/20 transition-all backdrop-blur-md cursor-pointer shadow-sm"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 2. CAST SECTION */}
          {cast && cast.length > 0 && (
            <section className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-wide">Cast</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {cast.map((actor) => (
                  <div
                    key={actor.id || actor.name}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-card hover:bg-muted border border-border transition-all shadow-sm group"
                  >
                    <img
                      src={actor.profile_path ? posterUrl(actor.profile_path, "w185") : "/placeholder.svg"}
                      alt={actor.name}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shrink-0 border border-border shadow group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs sm:text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                        {actor.name}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-muted-foreground truncate">
                        {actor.character || "Cast"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. TRAILER SECTION */}
          <section className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-4">
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-wide">Trailer</h2>
            {trailerKey ? (
              <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-border bg-black shadow-2xl">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${trailerKey}?rel=0&modestbranding=1`}
                  title={`${movie.title} Trailer`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-border bg-card flex flex-col items-center justify-center p-6 text-center shadow-xl backdrop-blur-md">
                {bgImage && (
                  <img
                    src={bgImage}
                    alt={movie.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-10 dark:opacity-20 blur-sm pointer-events-none"
                  />
                )}
                <div className="relative z-10 space-y-2">
                  <Film className="w-12 h-12 text-primary/80 mx-auto" />
                  <p className="text-sm font-bold text-foreground">Official trailer video preview</p>
                  <button
                    type="button"
                    onClick={handleStartWatch}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-lg cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Watch Movie</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 4. YOU MAY ALSO LIKE SECTION */}
          {similar && similar.length > 0 && (
            <section className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-wide">You may also like</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
                {similar.map((item, idx) => (
                  <MovieCard key={item.id} movie={item} index={idx} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Keyboard Shortcuts Cheat Sheet Modal */}
      {shortcutsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md bg-[#0e111d] border border-yellow-500/50 rounded-2xl p-6 shadow-2xl space-y-5 text-white">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-yellow-500" />
                <h3 className="text-base sm:text-lg font-black tracking-wide text-yellow-500">
                  Player Keyboard Shortcuts
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Shortcuts List Grid */}
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Play / Pause Video</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">SPACE / K</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Full Screen Video</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">F</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Exit Full Screen (Half Screen)</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">ESC</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Seek 15 Sec Forward</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">► / L</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Seek 15 Sec Rewind</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">◄ / J</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Mute / Unmute Player</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">M</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Next Episode (TV Series)</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">N</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-zinc-300 font-semibold">Previous Episode (TV Series)</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">P</kbd>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-zinc-300 font-semibold">Show Shortcuts Menu</span>
                <kbd className="px-2.5 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 font-mono font-black text-xs">? / H</kbd>
              </div>
            </div>

            {/* Bottom Close Button */}
            <button
              type="button"
              onClick={() => setShortcutsModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-yellow-500 text-black font-black text-xs shadow-lg hover:bg-yellow-400 transition-colors"
            >
              Got It! Close Menu
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
