import { Children } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import {
  Search,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Play,
  Star,
  Film
} from "lucide-react";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import { discoverFilteredContent, searchMulti, discoverMovies, discoverTV, getNowPlaying, getTrending, getTrendingTV } from "@/lib/tmdb";

const GENRES = [
  { id: "", name: "All Genres" },
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

// All Years from 2026 down to 1950 (1950 to 2026)
const YEARS = [
  { id: "", name: "All Years" },
  ...Array.from({ length: 2026 - 1950 + 1 }, (_, i) => {
    const y = String(2026 - i);
    return { id: y, name: y };
  }),
];

// Sort options strictly matching User Screenshot 2
const SORT_OPTIONS = [
  { id: "popularity.desc", name: "Popular" },
  { id: "vote_average.desc", name: "Top Rated" },
  { id: "original_title.asc", name: "Title A-Z" },
  { id: "original_title.desc", name: "Title Z-A" },
  { id: "primary_release_date.desc", name: "Latest Release" },
  { id: "primary_release_date.asc", name: "Oldest Release" },
  { id: "revenue.desc", name: "Revenue" },
  { id: "vote_count.desc", name: "Most Voted" },
];

// All Networks
const NETWORKS = [
  { id: "", name: "All Networks" },
  { id:"3186", name:"Max" },
  { id: "213", name: "Netflix" },
  { id: "49", name: "HBO" },
  { id: "2739", name: "Disney+" },
  { id: "1024", name: "Amazon Prime Video" },
  { id: "2552", name: "Apple TV+" },
  { id: "4330", name: "Paramount+" },
  { id: "3353", name: "Peacock" },
  { id: "1025", name: "Hulu" },
  { id: "174", name: "AMC" },
  { id: "4", name: "BBC One" },
  { id: "88", name: "FX" },
  { id: "71", name: "CW" },
  { id: "67", name: "Showtime" },
  { id: "318", name: "Starz" },
  { id: "1112", name: "Crunchyroll" },
  { id: "43", name: "National Geographic" },
];

// Exhaustive Countries list
const LANGUAGES = [
  { id: "", name: "All Countries" },
  { id: "en", name: "United States (English)" },
  { id: "hi", name: "India (Hindi)" },
  { id: "ko", name: "South Korea (Korean)" },
  { id: "ja", name: "Japan (Japanese)" },
  { id: "fr", name: "France (French)" },
  { id: "de", name: "Germany (German)" },
  { id: "es", name: "Spain (Spanish)" },
  { id: "it", name: "Italy (Italian)" },
  { id: "zh", name: "China (Chinese)" },
  { id: "tr", name: "Turkey (Turkish)" },
  { id: "ru", name: "Russia (Russian)" },
  { id: "pt", name: "Brazil (Portuguese)" },
  { id: "nl", name: "Netherlands (Dutch)" },
  { id: "sv", name: "Sweden (Swedish)" },
  { id: "th", name: "Thailand (Thai)" },
  { id: "ur", name: "Pakistan (Urdu)" },
];

const RATINGS = [
  { id: "", name: "All Ratings" },
  { id: "8.5", name: "★ 8.5+" },
  { id: "7.5", name: "★ 7.5+" },
  { id: "6.5", name: "★ 6.5+" },
  { id: "5.0", name: "★ 5.0+" },
];

function FilterChoice({children, value, onChange, "aria-label": label}) {
  const options=Children.toArray(children);
  const selected=options.find(option=>String(option.props.value)===String(value)) || options[0];
  return (
    <label className="zb-choice">
      <span aria-hidden="true">{selected?.props.children}</span>
      <svg width="15" height="15" aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg>
      <select aria-label={label} value={value} onChange={onChange}>{children}</select>
    </label>
  );
}

export default function FilterPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(500);

  // Filter States
  const [searchVal, setSearchVal] = useState("");
  const [type, setType] = useState(router.query.type || "movie");
  const [genre, setGenre] = useState(router.query.genre || "");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [year, setYear] = useState(router.query.year || "");
  const [network, setNetwork] = useState("");
  const [country, setCountry] = useState("");
  const [rating, setRating] = useState("");

  const [feed,setFeed] = useState("");
  const [provider,setProvider] = useState("");
  const [region,setRegion] = useState("US");
  useEffect(() => {
    if (!router.isReady) return;
    const q=router.query;
    setType(["movie","tv","anime"].includes(q.type)?q.type:"movie");
    setGenre(q.genre || "");
    setYear(q.year || "");
    setSearchVal(q.search || q.q || "");
    setNetwork(q.network || "");
    setCountry(q.language || "");
    setFeed(q.feed || "");
    setProvider(q.provider || "");
    setRating(""); setSortBy("popularity.desc");setPage(1);
  }, [router.isReady,router.asPath]);

  useEffect(() => {
    if (!router.isReady) return;
    let stopped=false;
    setLoading(true);
    const timer=setTimeout(async()=>{
      try {
        const query=searchVal.trim();
        const media=type==="anime"?"tv":type;
        const plain=!genre && !year && !network && !rating && !country && !provider && type!=="anime" && sortBy==="popularity.desc";
        const data = query ? await searchMulti(query,page)
          : plain && feed==="now" && media==="movie" ? await getNowPlaying(page)
          : plain && feed==="trending" ? await (media==="tv"?getTrendingTV:getTrending)(page)
           : provider ? await (media==="tv"?discoverTV:discoverMovies)({
              with_watch_providers:provider,watch_region:region,sort_by:sortBy,page,
              ...((genre||type==="anime")?{with_genres:type==="anime"?"16":genre}:{}),
              ...((country||type==="anime")?{with_original_language:type==="anime"?"ja":country}:{}),
              ...(network&&media==="tv"?{with_networks:network}:{}),
              ...(rating?{"vote_average.gte":rating}:{}),
              ...(year?{[media==="tv"?"first_air_date_year":"primary_release_year"]:year}:{})
            })
          : await discoverFilteredContent({media_type:media,genre:type==="anime"?"16":genre,
              sort_by:sortBy,year,network:media==="tv"?network:"",vote_average_gte:rating,
              language:type==="anime"?"ja":country,page,provider});
        if (stopped) return;
        setItems((data.results||[]).filter(m=>m.media_type!=="person").map(item=>({...item,title:item.title||item.name,media_type:item.media_type||media})));
        setTotalPages(Math.min(data.total_pages||1,500));
      } catch {
        if (!stopped) setItems([]);
      } finally { if(!stopped) setLoading(false); }
    },searchVal.trim()?250:0);
    return ()=>{stopped=true;clearTimeout(timer)};
  },[router.isReady,type,genre,sortBy,year,network,country,rating,searchVal,page,feed,provider,region]);

  const handleReset = () => {
    setProvider("");setFeed("");
    setSearchVal("");
    setType("movie");
    setGenre("");
    setSortBy("popularity.desc");
    setYear("");
    setNetwork("");
    setCountry("");
    setRating("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col transition-colors duration-200">
      <Head>
        <title>Filter & Browse Movies & TV Shows | ZEEBOX</title>
        <meta
          name="description"
          content="Filter and discover thousands of movies, TV series, and animes by genre, year (1950-2026), rating, country, and networks."
        />
      </Head>

      <Navbar />

      <main className="flex-1 container mx-auto px-4 sm:px-6 py-6 space-y-6">
        <h1>{searchVal ? "Search results" : type==="anime"?"Anime":type==="tv"?"TV Shows":"Movies"}</h1>
        <div className="w-full max-w-full">
          <div className="relative flex items-center bg-card border border-border rounded-xl px-4 py-2 shadow-sm focus-within:border-yellow-500 transition-colors">
            <Search className="w-4 h-4 text-muted-foreground mr-3 shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              value={searchVal}
              onChange={(e) => {
                setSearchVal(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent text-sm text-foreground placeholder-muted-foreground focus:outline-none font-medium"
            />
          </div>
        </div>

        {/* Filter Controls Row (Horizontally Scrollable so NOTHING gets cut off) */}
        <div className="w-full overflow-x-auto pb-2 scrollbar-thin">
          <div className="flex items-center gap-2.5 min-w-max">
            {provider && <FilterChoice aria-label="Provider region" value={region} onChange={e=>{setRegion(e.target.value);setPage(1)}}>
              {["US","PK","IN","GB","CA","AU","DE","AE","FR"].map(code=><option key={code} value={code}>Region · {code}</option>)}
            </FilterChoice>}
            {/* Type */}
            <FilterChoice aria-label="Media type"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[130px]"
            >
              <option value="movie">Type: Movies</option>
              <option value="tv">Type: TV Shows</option>
              <option value="anime">Type: Anime</option>
            </FilterChoice>

            {/* Genre */}
            <FilterChoice aria-label="Genre"
              value={genre}
              onChange={(e) => {
                setGenre(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[130px]"
            >
              {GENRES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </FilterChoice>

            {/* Sort By / Popular (Matching User Screenshot 2 Options) */}
            <FilterChoice aria-label="Sort by"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[140px]"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </FilterChoice>

            {/* Year (1950 to 2026) */}
            <FilterChoice aria-label="Year"
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[120px]"
            >
              {YEARS.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name}
                </option>
              ))}
            </FilterChoice>

            {/* Networks */}
            <FilterChoice aria-label="Network"
              value={network}
              onChange={(e) => {
                setNetwork(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[130px]"
            >
              {NETWORKS.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </FilterChoice>

            {/* Country / Language */}
            <FilterChoice aria-label="Language"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[150px]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </FilterChoice>

            {/* Ratings */}
            <FilterChoice aria-label="Rating"
              value={rating}
              onChange={(e) => {
                setRating(e.target.value);
                setPage(1);
              }}
              className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-xs font-semibold focus:outline-none focus:border-yellow-500 cursor-pointer shadow-sm min-w-[120px]"
            >
              {RATINGS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </FilterChoice>

            {/* Reset Button (Red Accent Button) */}
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-bold shadow-md transition-all cursor-pointer shrink-0 min-w-[90px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Content Movie Cards Grid (7-column on desktop matching Screenshot 2) */}
        {loading ? (
          <div className="zb-grid grid gap-3 sm:gap-4 py-8">
            {Array.from({ length: 21 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[2/3] w-full rounded-2xl bg-muted/60 animate-pulse"
              />
            ))}
          </div>
        ) : items && items.length > 0 ? (
          <div className="zb-grid grid gap-3 sm:gap-4">
            {items.map((item, idx) => (
              <MovieCard key={`${item.id}-${idx}`} movie={item} index={idx} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
            <Film className="w-12 h-12 text-muted-foreground" />
            <h3 className="text-lg font-bold text-foreground">No results matched your filters</h3>
            <p className="text-xs text-muted-foreground">Try clearing filters or searching another keyword.</p>
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2 rounded-full bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xs shadow-lg transition-all"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Pagination Bar (Matching Screenshot 2 Bottom Pagination) */}
        {totalPages > 1 && (
          <div className="flex flex-col items-center space-y-2 pt-6 pb-10">
            <div className="flex items-center gap-1.5 text-xs font-bold flex-wrap justify-center">
              <button
                type="button"
                onClick={() => setPage(1)}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
              >
                «
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
              >
                ‹
              </button>

              <span className="px-3 py-1.5 rounded-lg bg-yellow-500 text-black font-black shadow-md">
                {page}
              </span>

              {page + 1 <= totalPages && (
                <button
                  type="button"
                  onClick={() => setPage(page + 1)}
                  className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted transition-colors"
                >
                  {page + 1}
                </button>
              )}
              {page + 2 <= totalPages && (
                <button
                  type="button"
                  onClick={() => setPage(page + 2)}
                  className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted transition-colors"
                >
                  {page + 2}
                </button>
              )}
              <span className="px-1 text-muted-foreground">...</span>
              <button
                type="button"
                onClick={() => setPage(totalPages)}
                className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted transition-colors"
              >
                {totalPages}
              </button>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
              >
                ›
              </button>
              <button
                type="button"
                onClick={() => setPage(totalPages)}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
              >
                »
              </button>
            </div>
            <div className="text-[11px] font-semibold text-muted-foreground">
              Page {page} of {totalPages}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
