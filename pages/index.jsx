import cinema from "@/styles/HomeCinema.module.css";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import HeroBanner from "@/components/HeroBanner";
import ProvidersRow from "@/components/ProvidersRow";
import MediaCarouselRow from "@/components/MediaCarouselRow";
import ContinueWatchingRow from "@/components/ContinueWatchingRow";
import MovieCard from "@/components/MovieCard";
import { SkeletonGrid } from "@/components/MovieCardSkeleton";
import PaginationControls from "@/components/PaginationControls";
import TrailerModal from "@/components/TrailerModal";
import Sidebar from "@/components/Sidebar";
import { useTrailerPlayer } from "@/hooks/useTrailerPlayer";
import {
  getTrending,
  getTrendingTV,
  getNowPlaying,
  getNetworkTV,
  getIndianMovies,
  searchMovies,
  searchTV,
  discoverMovies,
  discoverTV,
} from "@/lib/tmdb";
import { useDebounce } from "@/hooks/useDebounce";

const SPOTLIGHT = [
  {
    "id": 940009,
    "title": "Ray Gunn",
    "backdrop_path": "/hhBoWDKmq9u8V2qi0Rtm3XGiydn.jpg",
    "poster_path": "/rpP29aOKpHy1FhX8OZQdUICEs2j.jpg",
    "overview": "In Metropia, a gigantic city in an alternate future as seen from 1939, private eye Raymond Gunn is drawn into a case involving aliens, murder and a multimedia star named Venus Nova.",
    "vote_average": 8,
    "release_date": "2026-12-02",
    "genre_ids": [
      16,
      878,
      80,
      9648
    ]
  },
  {
    "id": 1400940,
    "title": "Clayface",
    "backdrop_path": "/egKlexikp6Gty2xgd7TacPnS3oF.jpg",
    "poster_path": "/9l1NuFjel2j89hiuiJbsxfblqjy.jpg",
    "overview": "Matt Hagen's meteoric rise from Gotham street kid to Hollywood leading man is tragically cut short when a local crime boss's actions leave him horribly disfigured. Abandoned by his team and with nothing left, Matt seeks out a cutting edge treatment that miraculously returns him to his former self… but also unexpectedly affects his grip on reality, spiraling him down a destructive path of all-consuming revenge.",
    "vote_average": 7.7,
    "release_date": "2026-10-19",
    "genre_ids": [
      27,
      53,
      878
    ]
  },
  {
    "id": 969681,
    "title": "Spider-Man: Brand New Day",
    "backdrop_path": "/subj7knTn4DeS6KS7qI66EQKe9i.jpg",
    "poster_path": "/bjiS5ipwxb9JFy3XRRN4OAilSeX.jpg",
    "overview": "Fighting crime full-time as Spider-Man in a world that doesn't remember him—and the pressure of seeing his old friends move on without him—sparks a change in Peter Parker he may not have the power to control. But that transformation might also be the only thing that can stop a shocking new threat to the city and those he loves - a powerful villain no one can even see.",
    "vote_average": 8.41,
    "release_date": "2026-07-29",
    "genre_ids": [
      878,
      28,
      12
    ]
  },
  {
    "id": 1515392,
    "title": "Bad Day",
    "backdrop_path": "/rjZyftXMGmrMMxvbULQpacqhkSi.jpg",
    "poster_path": "/73tLeWhmuXxpLvAIkhvy94h5HQ.jpg",
    "overview": "On one of the worst and wildest days of her life, single mom Joy fights to keep one little promise to her daughter.",
    "vote_average": 6.118,
    "release_date": "2026-12-11",
    "genre_ids": [
      35
    ]
  },
  {
    "id": 1623160,
    "title": "Proxies",
    "backdrop_path": "/o8lwVSOsDpSrnxPi3C10lx1bPj3.jpg",
    "poster_path": "/3WZXLIvgxsz2S9DcGEgsg4mYa5l.jpg",
    "overview": "A man walks into a police station with a confession, but soon reveals a larger scheme that sets off a twisted game connected to an impossible murder.",
    "vote_average": 7.928,
    "release_date": "2026-12-11",
    "genre_ids": [
      9648,
      53,
      80
    ]
  }
];
const featuredIds = new Set(SPOTLIGHT.map(item => item.id));

const FALLBACK_HERO_MOVIES = [
  {
    id: 1081003,
    title: "Supergirl",
    overview: "When an unexpected and ruthless adversary strikes too close to home, Kara Zor-El, aka Supergirl, reluctantly joins forces with an unlikely companion on an epic, interstellar journey of vengeance and justice.",
    backdrop_path: "/8CIgg0gCHIYz0jrx5IcZEOy047J.jpg",
    poster_path: "/niSvU02l2BONH9ivubV6K1a5QiK.jpg",
    vote_average: 6.2,
    release_date: "2026-06-24",
    media_type: "movie",
    genre_ids: [28, 12, 878]
  },
  {
    id: 1368337,
    title: "The Odyssey",
    overview: "Odysseus, the legendary King of Ithaca, embarks on a long and perilous journey home following the Trojan War. Throughout his voyage, he is forced to confront the whims of gods, mythological monsters, and trials that stretch both his cunning and his humanity to the breaking point.",
    backdrop_path: "/tYuC9kUwqhpDQ3pv1kLMqyMF1Jw.jpg",
    poster_path: "/5rhTDKUhPYvpdQIijFIs5VoWsON.jpg",
    vote_average: 8.0,
    release_date: "2026-07-15",
    media_type: "movie",
    genre_ids: [12, 28, 14]
  },
  {
    id: 1275779,
    title: "Disclosure Day",
    overview: "A cybersecurity expert becomes a whistleblower after uncovering secrets about aliens, putting him on the run from a corporation. Meanwhile, a meteorologist experiencing strange phenomena joins forces with him to prove there's life beyond our understanding.",
    backdrop_path: "/flxau5Iu7bChQHsESqvGZ3FQRaI.jpg",
    poster_path: "/AnJ8IQJI23hNpYXVNaythu061Ru.jpg",
    vote_average: 7.4,
    release_date: "2026-06-10",
    media_type: "movie",
    genre_ids: [878, 53]
  },
  {
    id: 969681,
    title: "Spider-Man: Brand New Day",
    overview: "Fighting crime full-time as Spider-Man in a world that doesn't remember him—and the pressure of seeing his old friends move on without him—sparks a change in Peter Parker he may not have the power to control.",
    backdrop_path: "/vjMvFSmGUxEtqVdaZgvFee9XkZl.jpg",
    poster_path: "/6Q21yptoOCUq4ErwVncesLPVplb.jpg",
    vote_average: 9.1,
    release_date: "2026-07-28",
    media_type: "movie",
    genre_ids: [878, 28, 12]
  },
  {
    id: 454639,
    title: "Masters of the Universe",
    overview: "After being separated for 15 years, the Sword of Power leads Prince Adam back to Eternia, where he discovers his home shattered under the fiendish rule of Skeletor.",
    backdrop_path: "/piV2OnzTZCyGBP9JCjlHIgKGlfo.jpg",
    poster_path: "/oRuyGUHdoaQxWP3SDfafGkStxTC.jpg",
    vote_average: 7.3,
    release_date: "2026-06-03",
    media_type: "movie",
    genre_ids: [28, 14, 878]
  },
  {
    id: 1339713,
    title: "Obsession",
    overview: "After breaking the mysterious One Wish Willow to win his crush's heart, a hopeless romantic finds himself getting exactly what he asked for.",
    backdrop_path: "/diOZbaDnB2CIilwd0527AB1qMvW.jpg",
    poster_path: "/bRwnj8WEKBCvmfeUNOukJPwB43K.jpg",
    vote_average: 8.2,
    release_date: "2026-05-13",
    media_type: "movie",
    genre_ids: [27, 53]
  },
  {
    id: 1273221,
    title: "Scary Movie",
    overview: "Twenty-six years after outrunning a suspiciously familiar masked killer, the Core Four are back in the killer's crosshairs.",
    backdrop_path: "/xWBiXclrRmTggQHMRsIn84YHavs.jpg",
    poster_path: "/znHT8peERZRWG1ME3r0Db0EV8k8.jpg",
    vote_average: 6.5,
    release_date: "2026-06-03",
    media_type: "movie",
    genre_ids: [35]
  },
  {
    id: 1083381,
    title: "Backrooms",
    overview: "A strange doorway appears in the basement of a furniture showroom.",
    backdrop_path: "/dqmMWNWfLnExDRpMtIMqI97GQFR.jpg",
    poster_path: "/rhGx6E3qRNMgj3i5su2oukNHwIQ.jpg",
    vote_average: 7.1,
    release_date: "2026-05-27",
    media_type: "movie",
    genre_ids: [27, 9648, 878]
  }
];

let memoryHeroCache = null;

export default function HomePage() {
  const router = useRouter();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const { trailerState, openTrailer, closeTrailer } = useTrailerPlayer();
  const debouncedQuery = useDebounce(searchQuery, 400);

  // Sections State for Home Landing Page
  const [heroItems, setHeroItems] = useState(FALLBACK_HERO_MOVIES);

  // Hydrate hero items from session cache after client hydration to prevent React hydration mismatch
  useEffect(() => {
    if (memoryHeroCache && memoryHeroCache.length > 0) {
      setHeroItems(memoryHeroCache);
      return;
    }
    try {
      const saved = sessionStorage.getItem("vidbox_hero_items");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryHeroCache = parsed;
          setHeroItems(parsed);
        }
      }
    } catch (e) {}
  }, []);
  const [animeRows, setAnimeRows] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingTV, setTrendingTV] = useState([]);
  const [netflixShows, setNetflixShows] = useState([]);
  const [amazonShows, setAmazonShows] = useState([]);
  const [appleShows, setAppleShows] = useState([]);
  const [disneyShows, setDisneyShows] = useState([]);
  const [indianMovies, setIndianMovies] = useState([]);
  const [peacockShows, setPeacockShows] = useState([]);
  const [maxShows, setMaxShows] = useState([]);

  const mediaType = router.query.media_type || "movie";
  const activeGenre = router.query.genre || null;
  const activeYear = router.query.year || null;

  // Check if we are on the default landing page
  const isDefaultLanding =
    !debouncedQuery &&
    !activeGenre &&
    !activeYear &&
    !router.query.type &&
    !router.query.letter &&
    !router.query.search &&
    mediaType === "movie";

  // Sync search query from URL parameter if present
  useEffect(() => {
    if (router.isReady) {
      if (router.query.search) {
        setSearchQuery(router.query.search);
      } else if (!router.query.search && debouncedQuery) {
        setSearchQuery("");
      }
    }
  }, [router.query.search, router.isReady]);

  // Load section rows for landing page using Promise.allSettled
  useEffect(() => {
    if (!isDefaultLanding || !router.isReady) return;
    let cancelled = false;
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 86400000);
    const catalog = [
      ["Trending Anime", "#ec88b0", { "first_air_date.gte": new Date(today.getFullYear() - 1, today.getMonth(), 1).toISOString().slice(0, 10), "first_air_date.lte": today.toISOString().slice(0, 10) }],
      ["Airing Now: New Anime Episodes", "#41c7ad", { "air_date.gte": weekAgo.toISOString().slice(0, 10), "air_date.lte": today.toISOString().slice(0, 10) }],
      ["Most Popular Anime", "#f6b542", {}],
    ];
    Promise.allSettled(catalog.map(([, , params]) =>
      discoverTV({ with_genres: 16, with_original_language: "ja", ...params })
    )).then(results => {
      if (cancelled) return;
      setAnimeRows(results.flatMap((result, i) => {
        const items = result.status === "fulfilled" ? result.value?.results : null;
        if (!items?.length) return [];
        const [title, color] = catalog[i];
        return [{ title, color, items: items.map(item => ({ ...item, media_type: "tv" })) }];
      }));
    });
    return () => { cancelled = true; };
  }, [isDefaultLanding, router.isReady]);

  useEffect(() => {
    if (isDefaultLanding && router.isReady) {
      setLoading(true);

      Promise.allSettled([
        getTrending(1), // Hero & Trending Movies
        getNowPlaying(1), // Now Playing
        getTrendingTV(1), // Trending TV
        getNetworkTV(213, 1), // Netflix Originals
        getNetworkTV(1024, 1), // Amazon Prime
        getNetworkTV(2552, 1), // Apple TV+
        getNetworkTV(2739, 1), // Disney+
        getIndianMovies(1), // Indian Movies
        getNetworkTV(3353, 1), // Peacock
        getNetworkTV(3186, 1), // Max Shows
      ])
        .then((results) => {
          const getData = (res) =>
            res.status === "fulfilled" && res.value && Array.isArray(res.value.results)
              ? res.value.results
              : [];

          const trendingRes = getData(results[0]);
          const nowPlayingRes = getData(results[1]);
          const trendingTvRes = getData(results[2]);
          const netflixRes = getData(results[3]);
          const amazonRes = getData(results[4]);
          const appleRes = getData(results[5]);
          const disneyRes = getData(results[6]);
          const indianRes = getData(results[7]);
          const peacockRes = getData(results[8]);
          const maxRes = getData(results[9]);

          if (trendingRes.length > 0) {
            const top10 = trendingRes.slice(0, 10);
            memoryHeroCache = top10;
            if (typeof window !== "undefined") {
              try {
                sessionStorage.setItem("vidbox_hero_items", JSON.stringify(top10));
              } catch (e) {}
            }
            setHeroItems(top10);
            setTrendingMovies(trendingRes);
          } else {
            setHeroItems(FALLBACK_HERO_MOVIES);
          }

          if (nowPlayingRes.length > 0) setNowPlaying(nowPlayingRes);
          if (trendingTvRes.length > 0)
            setTrendingTV(trendingTvRes.map((item) => ({ ...item, media_type: "tv" })));
          if (netflixRes.length > 0)
            setNetflixShows(netflixRes.map((item) => ({ ...item, media_type: "tv" })));
          if (amazonRes.length > 0)
            setAmazonShows(amazonRes.map((item) => ({ ...item, media_type: "tv" })));
          if (appleRes.length > 0)
            setAppleShows(appleRes.map((item) => ({ ...item, media_type: "tv" })));
          if (disneyRes.length > 0)
            setDisneyShows(disneyRes.map((item) => ({ ...item, media_type: "tv" })));
          if (indianRes.length > 0) setIndianMovies(indianRes);
          if (peacockRes.length > 0)
            setPeacockShows(peacockRes.map((item) => ({ ...item, media_type: "tv" })));
          if (maxRes.length > 0)
            setMaxShows(maxRes.map((item) => ({ ...item, media_type: "tv" })));
        })
        .catch((err) => {
          console.error("Landing data load error:", err);
          setHeroItems(FALLBACK_HERO_MOVIES);
        })
        .finally(() => setLoading(false));
    }
  }, [isDefaultLanding, router.isReady]);

  // Fetch movies for search/category/filter modes
  const fetchMovies = useCallback(
    async (targetPage) => {
      setLoading(true);
      try {
        let data;
        if (debouncedQuery) {
          if (mediaType === "tv") {
            data = await searchTV(debouncedQuery, targetPage);
          } else {
            data = await searchMovies(debouncedQuery, targetPage);
          }
        } else if (router.query.letter) {
          if (mediaType === "tv") {
            data = await searchTV(router.query.letter, targetPage);
          } else {
            data = await searchMovies(router.query.letter, targetPage);
          }
        } else {
          let params = { page: targetPage };
          if (activeGenre) params.with_genres = activeGenre;
          if (activeYear) {
            if (mediaType === "tv") {
              params.first_air_date_year = activeYear;
            } else {
              params.primary_release_year = activeYear;
            }
          }
          const type = router.query.type;
          if (type === "hollywood") {
            params.with_original_language = "en";
          } else if (type === "bollywood") {
            params.with_original_language = "hi";
          } else if (type === "cartoons") {
            params.with_genres = params.with_genres ? `${params.with_genres},16` : 16;
          }

          if (activeGenre || activeYear || type) {
            if (mediaType === "tv") {
              data = await discoverTV(params);
            } else {
              data = await discoverMovies(params);
            }
          } else {
            if (mediaType === "tv") {
              data = await getTrendingTV(targetPage);
            } else {
              data = await getTrending(targetPage);
            }
          }
        }

        setMovies(data?.results || []);
        setTotalPages(data?.total_pages || 1);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    },
    [activeGenre, activeYear, debouncedQuery, router.query.letter, router.query.type, mediaType]
  );

  useEffect(() => {
    if (router.isReady && !isDefaultLanding) {
      setPage(1);
      setMovies([]);
      fetchMovies(1);
    }
  }, [fetchMovies, isDefaultLanding, router.isReady]);

  const handlePageChange = (targetPage) => {
    setPage(targetPage);
    fetchMovies(targetPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleGenreSelect = (genreId) => {
    const query = { ...router.query };
    if (genreId) query.genre = genreId;
    else delete query.genre;
    router.push({ pathname: "/", query });
  };

  const handleYearSelect = (year) => {
    const query = { ...router.query };
    if (year) query.year = year;
    else delete query.year;
    router.push({ pathname: "/", query });
  };

  const getSectionTitle = () => {
    const mediaLabel = mediaType === "tv" ? "TV Series" : "Movies";
    if (debouncedQuery) return `Search Results for "${debouncedQuery}"`;
    if (router.query.letter) return `${mediaLabel} starting with "${router.query.letter}"`;
    let titleParts = [];
    const type = router.query.type;
    if (type) titleParts.push(type.toUpperCase());
    else titleParts.push("LATEST");
    titleParts.push(mediaType === "tv" ? "TV SERIES" : "MOVIES");
    if (activeYear) titleParts.push(`(${activeYear})`);
    return titleParts.join(" ");
  };

  const displayHeroList = [...SPOTLIGHT, ...heroItems.filter(item => item && !featuredIds.has(item.id))];

  return (
    <div className={`min-h-screen bg-background text-foreground flex flex-col transition-colors duration-200 ${isDefaultLanding ? cinema.home : "font-body"}`}>
      <Navbar />

      <TrailerModal
        open={trailerState.open}
        movie={trailerState.movie}
        trailer={trailerState.trailer}
        loading={trailerState.loading}
        error={trailerState.error}
        onClose={closeTrailer}
      />

      <div className="flex-1 w-full">
        {isDefaultLanding ? (
          // ----------------------------------------------------
          // FULL-WIDTH LANDING PAGE
          // ----------------------------------------------------
          <main className="w-full min-w-0">
            {/* 1. Edge-to-Edge Hero Spotlight Container without side borders */}
            <div className={cinema.hero}>
              <HeroBanner
                featuredList={displayHeroList}
                movie={displayHeroList[0]}
                loading={false}
                onPlayTrailer={(item) => openTrailer(item)}
              />
            </div>

            {/* Content Rows inside Centered Container */}
            <div className={cinema.rows}>
              {/* 2. Providers Row */}
              <ProvidersRow />

              {/* 3. Continue Watching */}
              <div style={{ "--row-accent": "#5ec3a2" }}>
                <ContinueWatchingRow onSeeAll={() => router.push("/favorites")} />
              </div>

              {/* 4. Now Playing */}
              <div style={{ "--row-accent": "#ff8369" }}>
                <MediaCarouselRow
                  title="Now Playing"
                  items={nowPlaying}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=movie")}
                />
              </div>

              {/* 5. Trending Movies */}
              <div style={{ "--row-accent": "#769afa" }}>
                <MediaCarouselRow
                  title="Trending Movies"
                  items={trendingMovies}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=movie")}
                />
              </div>

              {/* 6. Trending TV Shows */}
              <div style={{ "--row-accent": "#c887eb" }}>
                <MediaCarouselRow
                  title="Trending TV Shows"
                  items={trendingTV}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>

              {animeRows.map(({ title, color, items }) => (
                <div key={title} style={{ "--row-accent": color }}>
                  <MediaCarouselRow title={title} items={items}
                    onSeeAll={() => router.push("/filter?type=tv&genre=16")} />
                </div>
              ))}

              {/* 7. Netflix Originals */}
              <div style={{ "--row-accent": "#ef6268" }}>
                <MediaCarouselRow
                  title="Netflix Originals"
                  items={netflixShows}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>

              {/* 8. Amazon Prime Shows */}
              <div style={{ "--row-accent": "#52cf89" }}>
                <MediaCarouselRow
                  title="Amazon Prime Shows"
                  items={amazonShows}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>

              {/* 9. Apple TV+ Shows */}
              <div style={{ "--row-accent": "#ff924a" }}>
                <MediaCarouselRow
                  title="Apple TV+ Shows"
                  items={appleShows}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>

              {/* 10. Disney+ Shows */}
              <div style={{ "--row-accent": "#fac751" }}>
                <MediaCarouselRow
                  title="Disney+ Shows"
                  items={disneyShows}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>

              {/* 11. Indian Movies */}
              <div style={{ "--row-accent": "#e27caa" }}>
                <MediaCarouselRow
                  title="Indian Movies"
                  items={indianMovies}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=movie")}
                />
              </div>

              {/* 12. Peacock TV Shows */}
              <div style={{ "--row-accent": "#6199e5" }}>
                <MediaCarouselRow
                  title="Peacock TV Shows"
                  items={peacockShows}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>

              {/* 13. Max Shows */}
              <div style={{ "--row-accent": "#e9ad55" }}>
                <MediaCarouselRow
                  title="Max Shows"
                  items={maxShows}
                  loading={loading}
                  onSeeAll={() => router.push("/filter?type=tv")}
                />
              </div>
            </div>
          </main>
        ) : (
          // ----------------------------------------------------
          // GRID WITH SIDEBAR FOR ACTIVE FILTER / SEARCH / GENRE
          // ----------------------------------------------------
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
              <main className="lg:col-span-3 w-full space-y-6 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                  <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-foreground border-l-4 border-yellow-500 pl-3">
                    {getSectionTitle()}
                  </h2>

                  <div className="relative w-full sm:w-80">
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-card border border-border rounded-lg px-4 py-2 pr-10 text-xs focus:outline-none focus:border-yellow-500 text-foreground placeholder-muted-foreground"
                    />
                    <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {loading && movies.length === 0 ? (
                  <SkeletonGrid />
                ) : movies.length === 0 ? (
                  <div className="text-center py-24 text-muted-foreground text-sm">
                    No content found. Try a different query or reset filters.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-6">
                      {movies.map((movie, index) => (
                        <MovieCard
                          key={`${movie.id}-${index}`}
                          movie={{
                            ...movie,
                            title: movie.title || movie.name,
                            release_date: movie.release_date || movie.first_air_date,
                            media_type: movie.media_type || mediaType,
                          }}
                          index={index}
                        />
                      ))}
                    </div>

                    <PaginationControls
                      currentPage={page}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </>
                )}
              </main>

              <div className="lg:col-span-1 w-full lg:sticky lg:top-24">
                <Sidebar
                  mediaType={mediaType}
                  activeGenre={activeGenre ? Number(activeGenre) : null}
                  activeYear={activeYear ? Number(activeYear) : null}
                  onGenreSelect={handleGenreSelect}
                  onYearSelect={handleYearSelect}
                  onMovieSelect={(m) =>
                    router.push(`/movie?id=${m.id}&media_type=${m.media_type || mediaType}`)
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
