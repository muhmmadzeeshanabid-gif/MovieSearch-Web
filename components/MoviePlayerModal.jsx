import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Maximize2, Minimize2, X, Server, Shield, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { getTVDetails } from "@/lib/tmdb";
import { SERVERS_LIST, getServerEmbedUrl } from "@/lib/servers";

export default function MoviePlayerModal({ open, movie, mediaType = "movie", onClose }) {
  const modalRef = useRef(null);
  const [viewMode, setViewMode] = useState("half");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeServer, setActiveServer] = useState("vidlink");

  // TV specific state
  const [tvDetails, setTvDetails] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [loadingTV, setLoadingTV] = useState(false);

  useEffect(() => {
    if (open) {
      setViewMode("half");
      setActiveServer("vidlink");

      if (mediaType === "tv" && movie) {
        setLoadingTV(true);
        setSelectedSeason(1);
        setSelectedEpisode(1);
        setTvDetails(null);
        getTVDetails(movie.id)
          .then((details) => {
            setTvDetails(details);
          })
          .catch((err) => console.error(err))
          .finally(() => setLoadingTV(false));
      }
      return;
    }
  }, [open, movie, mediaType]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const servers = useMemo(() => {
    if (!movie) return [];

    const imdbId = movie.imdb_id;
    const tmdbId = movie.id;

    return SERVERS_LIST.map((srv) => ({
      id: srv.id,
      name: `${srv.flag} ${srv.name}`,
      url: getServerEmbedUrl(srv.id, {
        tmdbId,
        imdbId,
        mediaType,
        season: selectedSeason,
        episode: selectedEpisode,
      }),
      description: `Fast streaming server (${srv.country.toUpperCase()})`,
    }));
  }, [movie, mediaType, selectedSeason, selectedEpisode]);

  const activeServerUrl = useMemo(() => {
    const server = servers.find((s) => s.id === activeServer);
    return server ? server.url : "";
  }, [activeServer, servers]);

  const handleToggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (modalRef.current?.requestFullscreen) {
        await modalRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen blocked or not supported
    }
  };

  const containerClassName = isFullscreen
    ? "h-full w-full rounded-none border-0"
    : viewMode === "full"
      ? "w-[96vw] max-w-7xl rounded-[24px]"
      : "w-full max-w-5xl rounded-[24px]";

  const playerHeightClassName = isFullscreen
    ? "h-full"
    : viewMode === "full"
      ? "h-[75vh]"
      : "h-[50vh] sm:h-[60vh]";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 px-4 py-6 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(event) => event.stopPropagation()}
            className={`relative flex w-full flex-col overflow-hidden border border-primary/20 bg-slate-900/95 text-slate-100 shadow-[0_30px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl ${containerClassName}`}
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 bg-slate-950/80 px-4 py-3 sm:px-6">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-400">
                    {mediaType === "tv" ? "Streaming TV Series" : "Streaming Full Movie"}
                  </p>
                </div>
                <h3 className="truncate font-display text-xl sm:text-2xl text-white font-semibold">
                  {movie?.title || movie?.name} <span className="text-xs text-white/40">({movie?.imdb_id || movie?.id})</span>
                </h3>
              </div>

              {/* Server selector and controls */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                {/* Server Dropdown */}
                <div className="flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2 py-1.5 text-xs text-white">
                  <Server className="h-3.5 w-3.5 text-primary" />
                  <select
                    value={activeServer}
                    onChange={(e) => setActiveServer(e.target.value)}
                    className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    {servers.map((srv) => (
                      <option key={srv.id} value={srv.id} className="bg-slate-900 text-white">
                        {srv.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode((previous) => (previous === "half" ? "full" : "half"))}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  {viewMode === "half" ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{viewMode === "half" ? "Wide Screen" : "Normal"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
                </button>

                <a
                  href={activeServerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Open in New Tab
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Close player"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* TV Show Seasons & Episodes selectors */}
            {mediaType === "tv" && tvDetails && !loadingTV && (
              <div className="flex flex-wrap items-center gap-4 bg-slate-950/60 px-4 py-2 sm:px-6 border-b border-white/5 text-xs text-white">
                <div className="flex items-center gap-2">
                  <span className="text-white/60">Season:</span>
                  <select
                    value={selectedSeason}
                    onChange={(e) => {
                      setSelectedSeason(Number(e.target.value));
                      setSelectedEpisode(1);
                    }}
                    className="rounded border border-white/10 bg-slate-900 px-2 py-1 text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    {tvDetails.seasons
                      ?.filter((s) => s.season_number > 0)
                      ?.map((s) => (
                        <option key={s.season_number} value={s.season_number}>
                          {s.name || `Season ${s.season_number}`}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white/60">Episode:</span>
                  <select
                    value={selectedEpisode}
                    onChange={(e) => setSelectedEpisode(Number(e.target.value))}
                    className="rounded border border-white/10 bg-slate-900 px-2 py-1 text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    {Array.from(
                      { length: tvDetails.seasons?.find((s) => s.season_number === selectedSeason)?.episode_count || 1 },
                      (_, i) => i + 1
                    ).map((ep) => (
                      <option key={ep} value={ep}>
                        Episode {ep}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Video Player */}
            <div className={`relative w-full overflow-hidden bg-black ${playerHeightClassName}`}>
              {mediaType === "tv" && loadingTV ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center px-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-white/60 text-sm font-semibold">Loading TV show seasons & episodes...</p>
                </div>
              ) : activeServerUrl ? (
                <iframe
                  src={activeServerUrl}
                  title={`Play ${movie?.title || movie?.name}`}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center px-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-white/60 text-sm">Preparing stream source...</p>
                </div>
              )}
            </div>

            {/* Bottom info bar */}
            <div className="bg-slate-950/90 px-4 py-3 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs border-t border-white/5 text-white/70">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
                <p>
                  <strong>Tip:</strong> If the video does not load or is slow, try switching to another server from the top menu.
                </p>
              </div>
              <div className="flex items-center gap-1 text-primary-light">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                <span>We recommend using an Ad-blocker (like uBlock Origin) for an ad-free experience.</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
