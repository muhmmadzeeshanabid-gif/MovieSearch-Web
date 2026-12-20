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
  Check,
  Zap,
  Sparkles
} from "lucide-react";
import NoticeModal from "@/components/NoticeModal";
import TrailerModal from "@/components/TrailerModal";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import ServerSelectorModal from "@/components/ServerSelectorModal";
import EpisodesList from "@/components/EpisodesList";
import CustomNativePlayer from "@/components/CustomNativePlayer";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useTrailerPlayer } from "@/hooks/useTrailerPlayer";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { addContinueWatching } from "@/lib/continueWatching";
import { addToWatchHistory } from "@/lib/history";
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
      const search = new URLSearchParams(window.location.search);
      const searchId = search.get("id");
      if (searchId) return searchId;
    }
    return null;
  }, [router.query.id]);

  const mediaType = useMemo(() => {
    const fromRouter = Array.isArray(router.query.media_type) ? router.query.media_type[0] : router.query.media_type;
    if (fromRouter) return fromRouter;
    if (typeof window !== "undefined") {
      const search = new URLSearchParams(window.location.search);
      const searchMedia = search.get("media_type");
      if (searchMedia) return searchMedia;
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

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);
  const [notice, setNotice] = useState(null);
  const [showNoticeBanner, setShowNoticeBanner] = useState(true);
  const { trailerState, openTrailer, closeTrailer } = useTrailerPlayer();
  const { user, openLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [activeServer, setActiveServer] = useState("videasy");
  const [serverModalOpen, setServerModalOpen] = useState(false);
  const [useNativePlayer, setUseNativePlayer] = useState(false);
  const [nativeStreamUrl, setNativeStreamUrl] = useState("");
  const [iframeLoading, setIframeLoading] = useState(true);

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
      if (activeElement && (activeElement.tagName === "INPUT" || activeElement.tagName === "TEXTAREA")) {
        return;
      }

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
    if (!movie) return ["Hindi Dubbed", "English Original", "Dual Audio (Hindi + Eng)"];

    const list = [];
    const spokenList = (movie.spoken_languages || []).map((l) => l.english_name || l.name).filter(Boolean);
    const origLangCode = movie.original_language;

    const isIndianContent =
      origLangCode === "hi" ||
      origLangCode === "te" ||
      origLangCode === "ta" ||
      origLangCode === "ur" ||
      spokenList.some((s) => s.toLowerCase().includes("hindi"));

    if (isIndianContent) {
      list.push("Hindi Original", "Hindi Dubbed", "Dual Audio (Hindi + Eng)");
    } else {
      list.push("Hindi Dubbed", "English Original", "Dual Audio (Hindi + Eng)");
    }

    spokenList.forEach((lang) => {
      if (!list.includes(lang) && !lang.toLowerCase().includes("hindi") && !lang.toLowerCase().includes("english")) {
        list.push(lang);
      }
    });

    list.push("Urdu / Subtitled");
    return Array.from(new Set(list));
  }, [movie]);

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
    let targetId = movieId;
    if (!targetId && typeof window !== "undefined") {
      const search = new URLSearchParams(window.location.search);
      targetId = search.get("id");
    }

    if (!targetId) {
      if (!router.isReady) return;
      setLoading(false);
      return;
    }

    const numericId = Number(targetId);
    if (Number.isNaN(numericId) || numericId <= 0) {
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
        setFavorite(isFavorite(normalized.id,mediaType));

        setLoading(false);

        if (mediaType === "tv") {
          setTvDetails(details);
          setSelectedSeason(Math.max(1,parseInt(router.query.season,10)||1));
          setSelectedEpisode(Math.max(1,parseInt(router.query.episode,10)||1));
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

  useEffect(() => {
    setIframeLoading(true);
  }, [activeServer, selectedLanguage, selectedSeason, selectedEpisode]);

  useEffect(() => {
    if (!isWatching || !movie?.id || String(movie.id)!==String(movieId)) return;
    const entry={...movie,media_type:mediaType,season:selectedSeason,episode:selectedEpisode};
    addContinueWatching(entry);
    addToWatchHistory(entry);
  }, [isWatching,movie,movieId,mediaType,selectedSeason,selectedEpisode]);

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
      language: selectedLanguage,
    });
  }, [movie, activeServer, mediaType, selectedSeason, selectedEpisode, selectedLanguage]);

  useEffect(() => {
    if (useNativePlayer && movie?.id) {
      fetch(`/api/stream?tmdbId=${movie.id}&mediaType=${mediaType}&season=${selectedSeason}&episode=${selectedEpisode}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.streamUrl) {
            setNativeStreamUrl(data.streamUrl);
          } else if (autoplayUrl) {
            setNativeStreamUrl(autoplayUrl);
          }
        })
        .catch(() => {
          if (autoplayUrl) setNativeStreamUrl(autoplayUrl);
        });
    }
  }, [useNativePlayer, movie?.id, mediaType, selectedSeason, selectedEpisode, autoplayUrl]);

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

    const added = toggleFavorite(movie.id,mediaType);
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

  if (!mounted || loading || isTransitioning) {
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

  const bgImage = backdropUrl(movie?.backdrop_path) || posterUrl(movie?.poster_path, "original");
  const year = typeof movie?.release_date === "string" ? movie.release_date.split("-")[0] : "2026";

  // Dynamic SEO Metadata
  const pageTitle = movie ? `${movie.title} (${year}) - Watch Online Free | MovieSearch` : "Watch Free Movies & TV Shows";
  const pageDescription = movie?.overview ? movie.overview.slice(0, 160) : "Watch full movies and TV series online for free in HD quality.";
  const pageImage = movie ? posterUrl(movie.poster_path, "w500") : "/placeholder.svg";
  const canonicalUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div data-view={isWatching?"player":"details"} className="relative min-h-screen bg-background text-foreground flex flex-col font-body selection:bg-purple-500 selection:text-white transition-colors duration-200">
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
        <div className="zb-backdrop absolute top-0 left-0 right-0 h-[490px] sm:h-[550px] md:h-[590px] z-0 pointer-events-none overflow-hidden border-b border-border/40">
          <img
            src={bgImage}
            alt={movie?.title || "Movie"}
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

          {/* Mobile Friendly Notice Banner */}
          {showNoticeBanner && (
            <div className="w-full max-w-6xl mx-auto px-4 my-2">
              <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-purple-950 via-indigo-900 to-slate-900 text-white px-4 sm:px-6 py-2.5 rounded-xl shadow-lg border border-purple-500/40 text-xs sm:text-sm font-bold backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-yellow-400 animate-bounce shrink-0" />
                  <span>📱 <strong>Mobile Tip:</strong> If video doesn't play automatically, tap <strong>"Play"</strong> or <strong>"External Stream"</strong> below.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNoticeBanner(false)}
                  className="p-1 hover:bg-black/20 rounded-full transition-colors shrink-0 cursor-pointer text-zinc-300 hover:text-white"
                  title="Close notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Main Watch Player Container */}
          <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-4 flex-1 max-w-6xl space-y-4 sm:space-y-6">
            {/* Video Player & Attached Controls Box */}
            <div className="w-full rounded-2xl border border-white/15 bg-[#0a0c16] overflow-hidden shadow-2xl backdrop-blur-xl">
              
              {/* Dedicated Top Control Header Bar (Title, Server Switcher & Audio Language) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 bg-[#070913] px-3 sm:px-5 py-2.5 z-30">
                {/* Left: Watching Title */}
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm sm:text-base font-black text-white truncate tracking-wide">
                    {watchingTitle}
                  </h2>
                  <p className="text-[10px] sm:text-xs text-zinc-400 font-semibold uppercase tracking-widest truncate flex items-center gap-1.5 mt-0.5">
                    <span className="bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/30 text-[9px] font-black">{mediaType === "tv" ? "SERIES" : "MOVIE"}</span>
                    <span>•</span>
                    <span className="text-yellow-400 font-bold">{movie.genres?.map((g) => g.name).slice(0, 2).join(", ") || "HD STREAM"}</span>
                  </p>
                </div>

                {/* Right Actions: Floating Server Selector Modal Button & Audio Language Dropdown */}
                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-white/10">
                  {/* Select Server Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setServerModalOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/60 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-md hover:brightness-110 cursor-pointer"
                  >
                    <Server className="h-3.5 w-3.5 text-yellow-400 shrink-0" />
                    <span className="truncate max-w-[120px] sm:max-w-none">{activeServerObj?.name || "Select Server"}</span>
                    <ChevronDown className={`h-3 w-3 transition-transform ${serverModalOpen ? "rotate-180" : ""}`} />
                  </button>

                  {/* Audio Language Dropdown Button */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold shadow-md transition-all cursor-pointer ${
                        langDropdownOpen
                          ? "bg-yellow-500 text-black border-yellow-400"
                          : "bg-black/70 text-yellow-400 border-yellow-500/40 hover:bg-yellow-500 hover:text-black"
                      }`}
                      title="Select Audio Language"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0 text-yellow-500" />
                      <span className="truncate max-w-[90px] sm:max-w-none">{selectedLanguage}</span>
                      <ChevronDown className={`w-3 h-3 shrink-0 transition-transform ${langDropdownOpen ? "rotate-180" : ""}`} />
                    </button>

                    {/* Language Selection Modal Card */}
                    {langDropdownOpen && (
                      <div className="absolute right-0 top-full mt-1.5 w-48 sm:w-52 bg-[#0c0e18] text-white border border-yellow-500/60 rounded-xl shadow-2xl overflow-hidden backdrop-blur-xl z-50 animate-fadeIn text-xs">
                        <div className="px-3 py-2 border-b border-white/10 text-[10px] uppercase font-black text-yellow-400 tracking-wider flex items-center justify-between bg-white/5">
                          <span>Audio Language</span>
                          <span className="text-[9px] text-zinc-400 font-mono">Available</span>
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
                              className={`w-full flex items-center justify-between px-3 py-2 hover:bg-yellow-500/20 hover:text-yellow-400 text-left transition-colors font-bold ${
                                selectedLanguage === lang ? "text-yellow-400 bg-yellow-500/10 font-black" : "text-zinc-200"
                              }`}
                            >
                              <span className="truncate pr-2">{lang}</span>
                              {selectedLanguage === lang && <Check className="w-3.5 h-3.5 text-yellow-400 shrink-0" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Video Player Container */}
              <div
                ref={playerContainerRef}
                className="relative aspect-video w-full overflow-hidden bg-black group"
                onWheel={(e) => window.scrollBy({ top: e.deltaY })}
              >
                {/* Floating Server Selector Modal Card Overlay (NO Dark Backdrop Overlay) */}
                {serverModalOpen && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 animate-fadeIn pointer-events-auto w-[94%] sm:w-auto">
                    <div className="relative bg-[#0c0e18]/95 border border-purple-500/60 rounded-2xl p-2.5 sm:p-3.5 shadow-2xl backdrop-blur-2xl">
                      <div className="flex items-center justify-between mb-2 px-1 gap-4">
                        <span className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Server className="w-3.5 h-3.5 text-purple-400" /> Select Streaming Server
                        </span>
                        <button
                          type="button"
                          onClick={() => setServerModalOpen(false)}
                          className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs transition-colors flex items-center gap-1 shadow-md cursor-pointer"
                        >
                          <X className="w-3 h-3" /> Close
                        </button>
                      </div>
                      <ServerSelectorModal
                        open={serverModalOpen}
                        activeServer={activeServer}
                        onSelectServer={(srvId) => {
                          setActiveServer(srvId);
                          setServerModalOpen(false);
                        }}
                        onClose={() => setServerModalOpen(false)}
                      />
                    </div>
                  </div>
                )}

                {/* Embedded Stream Player */}
                <iframe
                  ref={iframeRef}
                  key={`player-${activeServer}-${selectedLanguage}-${selectedSeason}-${selectedEpisode}`}
                  src={autoplayUrl}
                  title={`Play ${movie.title}`}
                  className="absolute inset-0 h-full w-full border-0 z-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Bottom Controls Bar with Responsive Layout - Transparent */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 bg-transparent px-3 sm:px-6 py-2.5 text-xs font-bold text-zinc-300 select-none">
                {/* TV Show Navigation Controls */}
                {mediaType === "tv" && (
                  <div className="flex items-center justify-between w-full sm:w-auto gap-3 border-b sm:border-b-0 border-white/10 pb-2 sm:pb-0">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedEpisode((prev) => Math.max(1, prev - 1))}
                        disabled={selectedEpisode <= 1}
                        className="inline-flex items-center gap-1 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer text-xs"
                      >
                        <span>◄◄ Previous</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedEpisode((prev) => prev + 1)}
                        className="inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors cursor-pointer font-bold text-xs"
                      >
                        <span>Next ►►</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAutoNext(!autoNext)}
                      className="flex items-center gap-1.5 cursor-pointer text-zinc-300 hover:text-white transition-colors text-xs"
                    >
                      <div
                        className={`w-6 h-3.5 rounded-full transition-colors relative inline-flex items-center p-0.5 cursor-pointer shadow-sm ${
                          autoNext ? "bg-purple-500" : "bg-zinc-600"
                        }`}
                      >
                        <div
                          className={`w-2.5 h-2.5 rounded-full transition-transform duration-200 ${
                            autoNext ? "bg-white translate-x-2.5" : "bg-white translate-x-0"
                          }`}
                        />
                      </div>
                      <span>Auto Next</span>
                    </button>
                  </div>
                )}

                {/* Right Action Bar */}
                <div className="flex items-center justify-end w-full sm:w-auto gap-2 sm:gap-4">
                  <div className="flex items-center gap-1.5 sm:gap-4">
                    {/* Fullscreen Button */}
                    <button
                      type="button"
                      onClick={toggleFullScreen}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/10 text-zinc-300 hover:text-yellow-400 transition-colors cursor-pointer text-xs font-bold"
                      title="Toggle Fullscreen (Press F)"
                    >
                      {isFullscreen ? <Minimize className="w-4 h-4 text-yellow-400" /> : <Maximize className="w-4 h-4" />}
                      <span className="hidden md:inline">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
                    </button>

                    {/* Keyboard Shortcuts Button */}
                    <button
                      type="button"
                      onClick={() => setShortcutsModalOpen(true)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/10 text-zinc-300 hover:text-yellow-400 transition-colors cursor-pointer"
                      title="Keyboard Shortcuts"
                    >
                      <Keyboard className="w-4 h-4" />
                      <span className="hidden md:inline">Shortcuts</span>
                    </button>

                    {/* Add to Watchlist */}
                    <button
                      type="button"
                      onClick={handleFavorite}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer ${
                        favorite ? "text-yellow-400 font-extrabold" : "text-zinc-300 hover:text-white"
                      }`}
                      title="Watchlist"
                    >
                      <Bookmark className={`w-4 h-4 ${favorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
                      <span className="hidden sm:inline">{favorite ? "In Watchlist" : "Watchlist"}</span>
                    </button>

                    {/* External Direct Stream Link */}
                    <a
                      href={autoplayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/10 text-zinc-300 hover:text-yellow-400 transition-colors"
                      title="Open External Player Link"
                    >
                      <Download className="w-4 h-4" />
                      <span className="hidden sm:inline">Stream Link</span>
                    </a>
                  </div>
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
        <div className="zb-details relative z-10 flex-1 space-y-12 sm:space-y-16 pb-16">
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
          <section className="zb-overview container mx-auto px-4 sm:px-6 max-w-6xl pt-4 sm:pt-10 md:pt-14">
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
