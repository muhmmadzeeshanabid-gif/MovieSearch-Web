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
  RotateCw,
  SkipForward,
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
import TitleOverview from "@/components/TitleOverview";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";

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
  const { trailerState, openTrailer, closeTrailer } = useTrailerPlayer();
  const { user, openLogin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [activeServer, setActiveServer] = useState("nxsha");
  const [serversOpen, setServersOpen] = useState(false);
  const serverTrigger = useRef(null);
  const serverPanel = useRef(null);
  function closeServers() {
    setServersOpen(false);
    serverTrigger.current?.focus({preventScroll:true});
  }
  useEffect(() => {
    if (!serversOpen) return;
    serverPanel.current?.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    const outside = e => {
      if (!serverPanel.current?.contains(e.target) && !serverTrigger.current?.contains(e.target)) setServersOpen(false);
    };
    document.addEventListener("pointerdown",outside);
    return () => document.removeEventListener("pointerdown",outside);
  },[serversOpen]);
  const [attempt, setAttempt] = useState(0);
  const [retry, setRetry] = useState(0);
  const [sourceError, setSourceError] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("Hindi");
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
      if (serversOpen) {
        if (e.key === "Escape") closeServers();
        return;
      }
      const activeElement = document.activeElement;
      if (activeElement?.matches("select,button,a") && e.key === " ") return;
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
  }, [mediaType, serversOpen]);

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

  const choices = useMemo(() => [
    activeServer, ...SERVERS_LIST.filter(s => s.id !== activeServer).map(s => s.id)
  ], [activeServer]);
  const currentSource = choices[attempt] || activeServer;
  const currentServer = SERVERS_LIST.find(s => s.id === currentSource);
  const isNx = currentSource === "nxsha" || Boolean(currentServer?.source);
  const resetAttempts = () => { setAttempt(0); setSourceError(false); };
  function chooseSource(id) {
    resetAttempts();
    setActiveServer(id);
    setRetry(n => n + 1);
    closeServers();
  }
  useEffect(() => {
    resetAttempts();
    setServersOpen(false);
  }, [movieId, selectedSeason, selectedEpisode, isWatching]);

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

    let cancelled=false;
    setMovie(null);
    setSimilar([]);
    setFavorite(false);
    setLoading(true);
    setTvDetails(null);
    setSelectedLanguage("Hindi");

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
            if (cancelled) return;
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

        const fetchSimilar = mediaType === "tv" ? getSimilarTV : getSimilarMovies;
        const fetchCredits = mediaType === "tv" ? getTVCredits : getMovieCredits;
        const fetchTrailer = mediaType === "tv" ? getTVTrailer : getMovieTrailer;

        fetchSimilar(numericId)
          .then((similarResponse) => {
            if (cancelled) return;
            const normalizedSimilar = (similarResponse.results || []).map((item) => ({
              ...item,
              title: item.title || item.name,
              release_date: item.release_date || item.first_air_date,
              media_type: item.media_type || mediaType,
            }));
            setSimilar(normalizedSimilar.slice(0, 20));
          })
          .catch((err) => console.error("Similar fetch error:", err));

        fetchCredits(numericId)
          .then((creditsResponse) => {
            if (cancelled) return;
            const castList = (creditsResponse.cast || []).slice(0, 8);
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
            if (cancelled) return;
            if (trailerObj?.key) {
              setTrailerKey(trailerObj.key);
            }
          })
          .catch((err) => console.error("Trailer fetch error:", err));
      })
      .catch((error) => {
        if (cancelled) return;
        console.error(error);
        setMovie(null);
        setLoading(false);
      });
    return () => { cancelled=true; };
  }, [movieId, mediaType, router.isReady]);

  useEffect(() => {
    if (!isWatching || !movie?.id || String(movie.id)!==String(movieId)) return;
    const entry={...movie,media_type:mediaType,season:selectedSeason,episode:selectedEpisode};
    addContinueWatching(entry);
    addToWatchHistory(entry);
  }, [isWatching,movie,movieId,mediaType,selectedSeason,selectedEpisode]);

  const autoplayUrl = useMemo(() => {
    if (!movie) return "";
    return getServerEmbedUrl(currentSource, {
      tmdbId: movie.id,
      imdbId: movie.imdb_id,
      mediaType,
      season: selectedSeason,
      episode: selectedEpisode,
      language: selectedLanguage,
    });
  }, [movie, currentSource, mediaType, selectedSeason, selectedEpisode, selectedLanguage]);

  // Sandbox blocks new windows. Only trust reports from the active player and its exact origin.
  useEffect(() => {
    const frame = iframeRef.current;
    if (!isWatching || !frame || !autoplayUrl || loading) return;
    let settled = false;
    const fail = () => {
      if (settled || frame !== iframeRef.current) return;
      settled = true;
      if (attempt + 1 < choices.length) setAttempt(attempt + 1);
      else setSourceError(true);
    };
    const origin = new URL(autoplayUrl).origin;
    const onReport = event => {
      if (event.origin !== origin || event.source !== frame.contentWindow) return;
      let payload = event.data;
      if (typeof payload === "string") {
        try { payload = JSON.parse(payload); } catch { return; }
      }
      const signal = payload?.type === "PLAYER_EVENT" ? payload.data?.event : payload?.type;
      if (payload?.fatal === false || payload?.data?.fatal === false) return;
      if (typeof signal === "string" && /^(?:player_error|media_error|playback_error|error|popup|popup_open|ad_popup|ad_start)$/i.test(signal)) fail();
    };
    window.addEventListener("message", onReport);
    window.addEventListener("zeebox:ad-blocked", fail);
    const timer = window.setTimeout(() => {
      if (frame.dataset.loaded !== "true") fail();
    }, 25000);
    frame.addEventListener("error", fail);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", onReport);
      window.removeEventListener("zeebox:ad-blocked", fail);
      frame.removeEventListener("error", fail);
    };
  }, [isWatching, loading, autoplayUrl, attempt, retry, choices, isNx]);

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

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: movie.title, url }); return; }
      catch (error) { if (error.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice({title:"Link copied",description:"Share the link from your clipboard."});
    } catch { window.prompt("Copy this link",url); }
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
      if (window.history.state?.idx > 0) router.back();
      else router.push("/");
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
  const pageTitle = movie ? `${movie.title} (${year}) - ZEEBOX` : "Watch Free Movies & TV Shows";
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
      <Navbar onBack={!isWatching ? handleBackFromWatch : undefined} />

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
          <div className="zb-theater">
            <div className="zb-head">
              <button type="button" onClick={handleBackFromWatch} aria-label="Back to overview"><ArrowLeft size={20}/></button>
              <h1>{watchingTitle}</h1>
              <button className="zb-watch-save" type="button" onClick={handleFavorite} aria-pressed={favorite}
                aria-label={favorite ? "Remove from Watchlist" : "Add to Watchlist"}>
                <Bookmark size={16} fill={favorite ? "currentColor" : "none"}/>
                <span>{favorite ? "In Watchlist" : "Add to Watchlist"}</span>
              </button>
              <button className="zb-trigger" type="button" ref={serverTrigger}
                aria-expanded={serversOpen} aria-controls="zb-server-panel"
                onClick={()=>setServersOpen(open=>!open)}>
                <Server size={18}/> Servers
              </button>
            </div>
            <div className="zb-screen">
              {/* Video Player Container */}
              <div
                ref={playerContainerRef}
                className="relative aspect-video w-full overflow-hidden bg-black group"
                onWheel={(e) => window.scrollBy({ top: e.deltaY })}
              >
                {serversOpen && (
                  <div className="zb-shade">
                    <section id="zb-server-panel" aria-label="Streaming servers" ref={serverPanel}>
                      <div className="zb-picker">
                        <button type="button" className="zb-next-source"
                          onClick={()=>chooseSource(choices[(attempt+1)%choices.length])}>
                          <SkipForward size={17}/> Next server
                        </button>
                        {SERVERS_LIST.map(s=>(
                          <button type="button" key={s.id} aria-pressed={s.id===currentSource}
                            onClick={()=>chooseSource(s.id)}>
                            {s.country ? <img src={`https://flagcdn.com/w40/${s.country}.png`} alt="" width="23" height="16"/> : <Globe size={17}/>}
                            {s.id==="nxsha" ? "Nxsha Auto" : s.name}
                            {s.id===currentSource && <Check className="zb-check" size={16}/>}
                          </button>
                        ))}
                      </div>
                      <div className="zb-panel-foot">
                        {(isNx || currentSource==="videasy") && <label><Volume2 size={16}/> Audio
                          <select aria-label="Preferred audio" value={selectedLanguage} onChange={e=>{
                            setSelectedLanguage(e.target.value);chooseSource(currentSource);
                          }}>
                            {["Hindi","English","Tamil","Telugu"].map(lang=><option key={lang}>{lang}</option>)}
                          </select>
                        </label>}
                        <button type="button" aria-label="Close servers" onClick={closeServers}>Close <X size={15}/></button>
                      </div>
                    </section>
                  </div>
                )}
                <div role="status" className="zb-fallback" key={autoplayUrl+retry} data-error={sourceError}>
                  {sourceError ? "No server responded. Choose a server to retry." : attempt ? "Switching to " + currentServer.name : ""}
                </div>
                {/* Embedded Stream Player */}
                <iframe
                  ref={iframeRef}
                  tabIndex={serversOpen ? -1 : 0}
                  onLoad={event => { event.currentTarget.dataset.loaded = "true"; }}
                  key={autoplayUrl + "#" + retry}
                  src={autoplayUrl}
                  title={`Play ${movie.title}`}
                  className="absolute inset-0 h-full w-full border-0 z-0"
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  sandbox="allow-scripts allow-same-origin allow-presentation"
                  referrerPolicy={isNx || currentSource === "stellar" ? "strict-origin-when-cross-origin" : "no-referrer"}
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

                    <button type="button" title="Share" onClick={handleShare}><Share2 size={16}/></button>
                    <button type="button" title="Next server" aria-label="Next server"
                      onClick={()=>chooseSource(choices[(attempt+1)%choices.length])}><SkipForward size={16}/></button>
                    <button type="button" title="Reload video" onClick={()=>{setSourceError(false);setRetry(n=>n+1)}}><RotateCw size={16}/></button>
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

            <section className="zb-about">
              {movie.poster_path && <img src={posterUrl(movie.poster_path,"w342")} alt="" />}
              <div>
                <h2>{movie.title}</h2>
                <div className="zb-stats">
                  {movie.vote_average>0 && <b>★ {movie.vote_average.toFixed(1)}</b>}
                  <span>{year}</span>
                  {movie.runtime>0 && <span>{movie.runtime} min</span>}
                  <span>{movie.production_countries?.[0]?.name}</span>
                </div>
                <p>{movie.overview}</p>
                <div className="zb-tags">{movie.genres?.map(g=><span key={g.id}>{g.name}</span>)}</div>
              </div>
            </section>
          </div>
        </div>
      ) : (
        <TitleOverview key={movie.id} movie={movie} year={year} mediaType={mediaType}
          cast={cast} similar={similar} favorite={favorite} trailerKey={trailerKey} backdrop={bgImage}
          onPlay={handleStartWatch} onSave={handleFavorite} onShare={handleShare} />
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
