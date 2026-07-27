// 10 Distinct, Independent Global Streaming Provider Networks

export const SERVERS_LIST = [
  { id: "vidlink", name: "VidLink Fast", country: "pk", flag: "🇵🇰" },
  { id: "vidsrc_pro", name: "VidSrc Pro", country: "sa", flag: "🇸🇦" },
  { id: "autoembed", name: "AutoEmbed Cloud", country: "de", flag: "🇩🇪" },
  { id: "multiembed", name: "MultiEmbed Stream", country: "ps", flag: "🇵🇸" },
  { id: "embed_su", name: "EmbedSu Subtitles", country: "ru", flag: "🇷🇺" },
  { id: "smashystream", name: "SmashyStream Multi", country: "in", flag: "🇮🇳" },
  { id: "vidsrc_me", name: "VidSrc Main Engine", country: "tr", flag: "🇹🇷" },
  { id: "vidsrc_vip", name: "VidSrc VIP CDN", country: "gb", flag: "🇬🇧" },
  { id: "2embed", name: "2Embed Ultra", country: "ae", flag: "🇦🇪" },
  { id: "seapi", name: "SuperEmbed Global", country: "jp", flag: "🇯🇵" },
];

/**
 * Builds full embed URL for a given server ID and movie/TV parameters
 */
export function getServerEmbedUrl(serverId, { tmdbId, imdbId, mediaType = "movie", season = 1, episode = 1 }) {
  const numericId = tmdbId || (typeof imdbId === "number" ? imdbId : tmdbId);
  const id = numericId || tmdbId || imdbId;
  if (!id) return "";
  const isTv = mediaType === "tv";

  switch (serverId) {
    case "vidlink":
      return isTv
        ? `https://vidlink.pro/tv/${id}/${season}/${episode}?primaryColor=a855f7&autoplay=true`
        : `https://vidlink.pro/movie/${id}?primaryColor=a855f7&autoplay=true`;

    case "vidsrc_pro":
      return isTv
        ? `https://vidsrc.pro/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.pro/embed/movie/${id}`;

    case "autoembed":
      return isTv
        ? `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}`
        : `https://player.autoembed.cc/embed/movie/${id}`;

    case "multiembed":
      return isTv
        ? `https://multiembed.mov/?video_id=${id}&s=${season}&e=${episode}${imdbId ? "" : "&tmdb=1"}`
        : `https://multiembed.mov/?video_id=${id}${imdbId ? "" : "&tmdb=1"}`;

    case "embed_su":
      return isTv
        ? `https://embed.su/embed/tv/${id}/${season}/${episode}`
        : `https://embed.su/embed/movie/${id}`;

    case "smashystream":
      return isTv
        ? `https://embed.smashystream.com/playere.php?tmdb=${id}&season=${season}&episode=${episode}`
        : `https://embed.smashystream.com/playere.php?tmdb=${id}`;

    case "vidsrc_me":
      return isTv
        ? `https://vidsrc.me/embed/tv?${imdbId ? `imdb=${imdbId}` : `tmdb=${id}`}&season=${season}&episode=${episode}`
        : `https://vidsrc.me/embed/movie?${imdbId ? `imdb=${imdbId}` : `tmdb=${id}`}`;

    case "vidsrc_vip":
      return isTv
        ? `https://vidsrc.vip/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.vip/embed/movie/${id}`;

    case "2embed":
      return isTv
        ? `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${episode}`
        : `https://www.2embed.cc/embed/${id}`;

    case "seapi":
    default:
      return isTv
        ? `https://seapi.link/tv/${id}/${season}/${episode}`
        : `https://seapi.link/movie/${id}`;
  }
}
