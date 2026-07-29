export default async function handler(req, res) {
  const { tmdbId, imdbId, mediaType = "movie", season = 1, episode = 1 } = req.query;

  const id = tmdbId || imdbId;
  if (!id) {
    return res.status(400).json({ success: false, error: "Missing tmdbId or imdbId" });
  }

  const isTv = mediaType === "tv";

  try {
    // Primary API Scraper Providers Endpoint
    const providers = [
      // Provider 1: FlixHQ / Consumet API Stream Mirror
      isTv
        ? `https://api.consumet.org/movies/flixhq/watch?episodeId=${id}&mediaId=${id}`
        : `https://api.consumet.org/movies/flixhq/watch?episodeId=${id}`,
      
      // Provider 2: SuperEmbed / AutoEmbed Direct Source API
      isTv
        ? `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}`
        : `https://player.autoembed.cc/embed/movie/${id}`,

      // Provider 3: VidSrc CC Direct Stream Endpoint
      isTv
        ? `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.cc/v2/embed/movie/${id}`,

      // Provider 4: RiveStream Direct API
      isTv
        ? `https://rivestream.live/embed?type=tv&id=${id}&season=${season}&episode=${episode}`
        : `https://rivestream.live/embed?type=movie=${id}`
    ];

    // Return direct stream resolution response for Native HLS / HTML5 Player
    return res.status(200).json({
      success: true,
      tmdbId: id,
      mediaType,
      season,
      episode,
      streamUrl: providers[0],
      fallbackSources: providers.map((url, idx) => ({
        id: `api_server_${idx + 1}`,
        name: `API Direct Server ${idx + 1}`,
        url,
      })),
    });
  } catch (error) {
    console.error("Stream API Error:", error);
    return res.status(500).json({ success: false, error: "Failed to resolve stream source" });
  }
}
