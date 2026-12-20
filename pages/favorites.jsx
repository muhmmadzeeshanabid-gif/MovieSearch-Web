import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import MovieCard from "@/components/MovieCard";
import { SkeletonGrid } from "@/components/MovieCardSkeleton";
import { useAuth } from "@/contexts/AuthContext";
import { getFavorites, subscribeFavorites } from "@/lib/favorites";
import { getMovieDetails, getTVDetails } from "@/lib/tmdb";
import TrailerModal from "@/components/TrailerModal";
import { useTrailerPlayer } from "@/hooks/useTrailerPlayer";

export default function FavoritesPage() {
  const router = useRouter();
  const { user, isReady } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { trailerState, openTrailer, closeTrailer } = useTrailerPlayer();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    let alive = true;
    function refresh() {
      const ids = getFavorites();
      const pending = {};
      for (const key of ids) {
        const tv = String(key).startsWith("tv:");
        const id = tv ? Number(key.slice(3)) : key;
        pending[key] = (tv ? getTVDetails(id) : getMovieDetails(id))
          .then(data => ({...data,media_type:tv?"tv":"movie"})).catch(()=>null);
      }
      Promise.all(ids.map(key=>pending[key])).then(results=>{
        if (!alive) return;
        const latest = getFavorites();
        setMovies(results.filter((m,i)=>m && latest.includes(ids[i])));
        setLoading(false);
      });
    }
    refresh();
    const stop=subscribeFavorites(()=>{
      const ids=getFavorites();
      setMovies(prev=>prev.filter(m=>ids.includes(m.media_type==="tv"?"tv:"+m.id:m.id)));
    });
    return ()=>{alive=false;stop()};
  }, [isReady, router, user]);

  if (!isReady || (!user && loading)) {
    return (
      <div className="min-h-screen bg-background"><Navbar />
        <div className="container mx-auto px-4 py-8">
          <SkeletonGrid count={6} />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background"><Navbar />
      <TrailerModal
        open={trailerState.open}
        movie={trailerState.movie}
        trailer={trailerState.trailer}
        loading={trailerState.loading}
        error={trailerState.error}
        onClose={closeTrailer}
      />
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 rounded-full bg-secondary text-foreground hover:bg-accent transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold text-3xl text-foreground">Watchlist</h1>
        </div>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : movies.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No favorites yet. Start adding movies you love!</div>
        ) : (
          <div className="zb-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {movies.map((movie, index) => (
              <MovieCard key={movie.media_type+movie.id} movie={movie} index={index} onPlayTrailer={openTrailer} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
