import { useSyncExternalStore } from "react";
import Link from "next/link";
import { BookmarkPlus, BookmarkCheck, Star, X } from "lucide-react";
import { posterUrl } from "@/lib/tmdb";
import { isFavorite, subscribeFavorites, toggleFavorite } from "@/lib/favorites";
import { useAuth } from "@/contexts/AuthContext";

export default function MovieCard({ movie, resume, onRemove, quickPlay }) {
  const { user, openLogin } = useAuth();
  const title = movie.title || movie.name || "Untitled";
  const type = movie.media_type === "tv" || movie.first_air_date ? "tv" : "movie";
  const saved = useSyncExternalStore(subscribeFavorites,
    () => isFavorite(movie.id,type), () => false);
  const score = Number(movie.vote_average);
  let href = "/movie?id=" + movie.id + "&media_type=" + type;
  if (resume) {
    href += "&play=true";
    if (type === "tv") href += "&season=" + (movie.season||1) + "&episode=" + (movie.episode||1);
  }
  function bookmark() {
    if (!user) return openLogin();
    toggleFavorite(movie.id,type);
  }
  return (
    <article className="zb-poster">
      <Link href={href} aria-label={"Watch " + title} title={title}>
        <span className="zb-fallback">{title}</span>
        {movie.poster_path && <img src={posterUrl(movie.poster_path,"w342")} alt={title}
          loading="lazy" onError={e => e.currentTarget.hidden=true}/>}
        {resume && <span className="zb-resume">{resume}</span>}
      </Link>
      <button type="button" className="zb-save" onClick={bookmark} aria-pressed={saved}
        aria-label={(saved?"Remove from watchlist: ":"Add to watchlist: ")+title}
        title={saved?"Remove from watchlist":"Add to watchlist"}>
        {saved ? <BookmarkCheck size={16}/> : <BookmarkPlus size={16}/>}
      </button>
      {quickPlay && <Link className="zb-quick" href={href+"&play=true"} aria-label={"Play "+title}>▷ &nbsp; Watch Now</Link>}
      {onRemove ?
        <button type="button" className="zb-remove" aria-label={"Remove from Continue Watching: "+title}
          onClick={onRemove}><X size={14}/></button> :
        score > 0 && Number.isFinite(score) &&
          <span className="zb-rating" aria-label={"Rating "+score.toFixed(1)+" out of 10"}>
            <Star size={12} fill="currentColor" strokeWidth={0}/>{score.toFixed(1)}
          </span>}
    </article>
  );
}
