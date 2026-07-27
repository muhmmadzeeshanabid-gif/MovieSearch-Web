import { useState, useEffect } from "react";
import Link from "next/link";
import { getTrending, getTrendingTV, backdropUrl } from "@/lib/tmdb";

const DEFAULT_BACKDROPS = [
  "https://image.tmdb.org/t/p/w1280/7Ry2V2R9Biy938yPJ9n23T1Lg02.jpg", // Avengers
  "https://image.tmdb.org/t/p/w1280/iQF4DpFiB991jZg7yH6nK5G89Z.jpg", // Spider-Man
  "https://image.tmdb.org/t/p/w1280/rAiYTfKGqDCRIIqo6LEuPJevZzC.jpg", // Interstellar
  "https://image.tmdb.org/t/p/w1280/o0Fmy1fL86v9g8B2G28z67W0d9v.jpg", // Avatar
  "https://image.tmdb.org/t/p/w1280/56v2Kj1hBq9zC7XvW7Z41829.jpg", // Stranger Things
];

export default function Footer() {
  const [backdrops, setBackdrops] = useState(DEFAULT_BACKDROPS);
  const [bgIndex, setBgIndex] = useState(0);

  // Fetch live trending movie & TV series backdrops dynamically
  useEffect(() => {
    Promise.allSettled([getTrending(1), getTrendingTV(1)])
      .then((results) => {
        const movieResults =
          results[0].status === "fulfilled" && results[0].value?.results
            ? results[0].value.results
            : [];
        const tvResults =
          results[1].status === "fulfilled" && results[1].value?.results
            ? results[1].value.results
            : [];

        const liveUrls = [...movieResults, ...tvResults]
          .map((item) => backdropUrl(item.backdrop_path, "w1280"))
          .filter(Boolean);

        if (liveUrls.length > 0) {
          setBackdrops(liveUrls);
        }
      })
      .catch((err) => console.error("Footer backdrops fetch error:", err));
  }, []);

  // Auto-change movie/series backdrop image every 15 seconds
  useEffect(() => {
    if (backdrops.length <= 1) return;

    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % backdrops.length);
    }, 15000);

    return () => clearInterval(timer);
  }, [backdrops]);

  const currentBg = backdrops[bgIndex] || DEFAULT_BACKDROPS[0];

  return (
    <footer className="relative w-full overflow-hidden bg-[#090a0f] text-white mt-0 pt-12 pb-10 shadow-2xl border-t border-slate-700/50 dark:border-white/10">
      {/* Auto-Rotating Movie & TV Series Backdrop Image - Lighter, Brighter & Vibrant */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
        <img
          key={currentBg}
          src={currentBg}
          alt="Movie Backdrop"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = DEFAULT_BACKDROPS[0];
          }}
          className="w-full h-full object-cover object-center filter opacity-95 brightness-115 contrast-110 saturate-110 transition-all duration-1000 animate-fadeIn"
        />
        {/* Softened Light Overlay for Maximum Background Movie Visibility & Clear Text */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/30 to-black/65" />
      </div>

      {/* Footer Content with Drop Shadows */}
      <div className="relative z-10 container mx-auto px-4 sm:px-8 space-y-6">
        {/* Top Header Row */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          {/* Left Column: Logo & Left Links */}
          <div className="space-y-3">
            <Link href="/" className="inline-block group">
              <span className="font-black text-3xl sm:text-4xl tracking-wider text-yellow-500 font-display transition-transform group-hover:scale-105 filter drop-shadow-md">
                VIDBOX
              </span>
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-xs font-bold text-zinc-200 drop-shadow">
              <Link href="/terms" className="hover:text-yellow-400 transition-colors">
                Terms of Service
              </Link>
              <Link href="/privacy" className="hover:text-yellow-400 transition-colors">
                Policy
              </Link>
              <Link href="/faq" className="hover:text-yellow-400 transition-colors">
                FAQs
              </Link>
              <Link href="/contact" className="hover:text-yellow-400 transition-colors">
                Contact
              </Link>
            </nav>
          </div>

          {/* Right Column: Nav Links */}
          <nav className="flex flex-wrap items-center gap-4 text-xs font-bold text-zinc-200 drop-shadow">
            <Link href="/?media_type=movie" className="hover:text-yellow-400 transition-colors">
              Movies
            </Link>
            <Link href="/?media_type=tv" className="hover:text-yellow-400 transition-colors">
              Tv shows
            </Link>
            <Link href="/?type=cartoons" className="hover:text-yellow-400 transition-colors">
              Animes
            </Link>
            <Link href="/favorites" className="hover:text-yellow-400 transition-colors">
              Favorites
            </Link>
          </nav>
        </div>

        {/* Divider Line */}
        <div className="border-b border-yellow-500/70 w-full my-4 shadow-sm" />

        {/* Bottom Disclaimer Paragraphs */}
        <div className="text-center space-y-3 max-w-4xl mx-auto pt-2">
          <p className="text-xs sm:text-sm font-bold text-yellow-400 leading-relaxed drop-shadow-md">
            vidbox.to is top of free streaming website, where to watch movies online free without registration required. With a big database and great features, we&apos;re confident. vidbox.to is the best free movies online website in the space that you can&apos;t simply miss!
          </p>

          <p className="text-[11px] sm:text-xs text-zinc-100 leading-relaxed font-semibold drop-shadow">
            This site does not store any files on our server, we only linked to the media which is hosted on 3rd party services.
          </p>

          <div className="text-[11px] text-zinc-300 font-semibold drop-shadow">
            Vidbox &copy; {new Date().getFullYear()}. All Rights Reserved
          </div>
        </div>
      </div>
    </footer>
  );
}
