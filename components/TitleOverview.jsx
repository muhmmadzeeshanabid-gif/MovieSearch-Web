import { useState } from "react";
import { BookmarkCheck, Play, Plus, Share2, Star } from "lucide-react";
import { posterUrl, getYouTubeEmbedUrl } from "@/lib/tmdb";
import MovieCard from "./MovieCard";
import css from "@/styles/TitleOverview.module.css";

function Trailer({ video, art, name }) {
  const [playing, setPlaying] = useState(false);
  const [fallback, setFallback] = useState(false);
  return (
    <section>
      <h2>Trailer</h2>
      <div className={css.trailer}>
        {playing ? (
          <iframe src={getYouTubeEmbedUrl(video)} title={name + " trailer"}
            allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <button onClick={()=>setPlaying(true)} aria-label={"Play trailer for "+name}>
            <img src={fallback ? art : "https://i.ytimg.com/vi/"+video+"/maxresdefault.jpg"}
              alt="" onError={()=>setFallback(true)} />
            <span><Play size={26} fill="white" strokeWidth={0}/></span>
          </button>
        )}
      </div>
    </section>
  );
}

export default function TitleOverview({movie, year, mediaType, cast, similar, trailerKey,
  favorite, onPlay, onShare, onSave, backdrop}) {
  const score = Number(movie.vote_average);
  return (
    <div className={css.content}>
      <section className={css.intro}>
        {movie.poster_path && <img className={css.poster} src={posterUrl(movie.poster_path,"w500")} alt={movie.title}/>}
        <div className={css.info}>
          <h1>{movie.title}</h1>
          <div className={css.meta}>
            <b>{mediaType === "tv" ? "TV Show" : "Movie"}</b>
            {score>0 && <span><Star size={19} fill="#facc15" strokeWidth={0}/>{score.toFixed(1)}</span>}
            <span>{year}</span>
          </div>
          {!!movie.genres?.length && <div className={css.genres}>
            {movie.genres.map(genre=><span key={genre.id}>{genre.name}</span>)}
          </div>}
          {movie.overview && <p>{movie.overview}</p>}
          <div className={css.buttons}>
            <button onClick={onPlay}><Play fill="currentColor" size={17}/>Play</button>
            <button onClick={onSave} aria-pressed={favorite}>
              {favorite ? <BookmarkCheck size={17}/> : <Plus size={17}/>}
              {favorite?"In Watchlist":"Watchlist"}
            </button>
            <button onClick={onShare}><Share2 size={16}/>Share</button>
          </div>
        </div>
      </section>
      {cast.length>0 && <section><h2>Cast</h2>
        <ul className={css.cast}>
          {cast.slice(0,8).map(person=><li key={person.id}>
            <div>{person.name?.[0]}{person.profile_path &&
              <img src={posterUrl(person.profile_path,"w185")} alt="" onError={e=>e.currentTarget.hidden=true}/>}</div>
            <span><strong>{person.name}</strong><small>{person.character}</small></span>
          </li>)}
        </ul>
      </section>}
      {trailerKey && <Trailer key={trailerKey} video={trailerKey} name={movie.title} art={backdrop}/>}
      {similar.length>0 && <section>
        <h2>You may also like</h2>
        <div className={css.related}>
          {similar.filter(item=>item.id!==movie.id && item.poster_path).slice(0,20).map(item=>
            <MovieCard key={item.id} movie={item} quickPlay/>)}
        </div>
      </section>}
    </div>
  );
}
