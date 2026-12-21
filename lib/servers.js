export const SERVERS_LIST = [
  { id: "nxsha", name: "Nxsha Hindi", country: "in", flag: "🇮🇳" },
  { id: "cast", name: "CastVid", source: "CastVid", country: "in", flag: "🇮🇳" },
  { id: "multi", name: "Multi-bill", source: "Multi-bill-[Multi-Lang]", country: "in", flag: "🇮🇳" },
  { id: "videasy", name: "Videasy HD", country: "de", flag: "🇩🇪" },

  { id: "vidlink", name: "VidLink Fast", country: "pk", flag: "🇵🇰" },
  { id: "vidsrc_me", name: "VidSrc Main Engine", country: "tr", flag: "🇹🇷" },
  { id: "stellar", name: "Stellar", multiAudio: true },
];

/**
 * Maps user-selected audio language to ISO language code (e.g. hi, en, ta, te, ur)
 */
function getLanguageCode(language = "") {
  const lower = language.toLowerCase();
  if (lower.includes("english")) return "en";
  if (lower.includes("hindi") || lower.includes("dual")) return "hi";
  if (lower.includes("tamil")) return "ta";
  if (lower.includes("telugu")) return "te";
  if (lower.includes("urdu")) return "ur";
  if (lower.includes("spanish")) return "es";
  if (lower.includes("french")) return "fr";
  return "hi";
}

/**
 * Stellar handles track selection in its own player. Nxsha and Videasy receive an audio preference.
 */
export function getServerEmbedUrl(serverId, { tmdbId, imdbId, mediaType = "movie", season = 1, episode = 1, language = "Hindi Dubbed" }) {
  const numericId = tmdbId || (typeof imdbId === "number" ? imdbId : tmdbId);
  const id = numericId || tmdbId || imdbId;
  if (!id) return "";
  const isTv = mediaType === "tv";
  const langCode = getLanguageCode(language);

  switch (serverId) {
    case "cast":
    case "multi":
    case "nxsha": {
      const parts = isTv ? [tmdbId, season, episode] : [tmdbId];
      if (!parts.every(value => /^[1-9]\d*$/.test(String(value)))) return "";
      const path = [isTv ? "tv" : "movie", ...parts].join("/");
      const params = new URLSearchParams({
        lang: langCode,
        disable_app_ad: "true",
        disable_dl_button: "true",
      });
      // Prefer this source but allow Nxsha to recover from missing streams.
      const source = SERVERS_LIST.find(item => item.id === serverId)?.source;
      if (source) params.set("server", source);
      return `https://nxsha.space/embed/${path}?${params}`;
    }
    case "stellar": {
      if (!Number.isSafeInteger(Number(tmdbId)) || Number(tmdbId) < 1) return "";
      const path = isTv ? `tv/${tmdbId}-${season}-${episode}` : `movie/${tmdbId}`;
      return `https://stellar.rip/en/watch/embed/${path}?theme=FF983D&autoPlay=false`;
    }
    case "videasy": {
      const langQuery = `?lang=${langCode}&ds_lang=${langCode}`;
      return isTv
        ? `https://player.videasy.net/tv/${id}/${season}/${episode}${langQuery}`
        : `https://player.videasy.net/movie/${id}${langQuery}`;
    }

    case "vidlink":
      return isTv
        ? `https://vidlink.pro/tv/${id}/${season}/${episode}?primaryColor=a855f7&autoplay=true`
        : `https://vidlink.pro/movie/${id}?primaryColor=a855f7&autoplay=true`;

    case "vidsrc_me":
      return isTv
        ? `https://vidsrc.me/embed/tv?${imdbId ? `imdb=${imdbId}` : `tmdb=${id}`}&season=${season}&episode=${episode}`
        : `https://vidsrc.me/embed/movie?${imdbId ? `imdb=${imdbId}` : `tmdb=${id}`}`;
    default: return "";
  }
}
