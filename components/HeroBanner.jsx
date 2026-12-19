import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Play, Info, Star, Calendar } from "lucide-react";
import { backdropUrl, posterUrl } from "@/lib/tmdb";

const GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10765: "Sci-Fi & Fantasy",
};

function getGenresForItem(item) {
  if (item?.genre_ids && Array.isArray(item.genre_ids) && item.genre_ids.length > 0) {
    const names = item.genre_ids.map((id) => GENRE_MAP[id]).filter(Boolean);
    if (names.length > 0) {
      return names.slice(0, 2).join(", ");
    }
  }
  return item?.first_air_date ? "Tv Show" : "Action, Drama";
}

import ui from "@/styles/HomeCinema.module.css";

export default function HeroBanner({ featuredList }) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState(0);
  const start = useRef(null);
  const blockClick = useRef(false);
  const wheelTime = useRef(0);
  const n = featuredList.length;
  const active = ((step % n) + n) % n;
  const current = featuredList[active];
  const path = "/movie?id=" + current.id + "&media_type=" + (current.first_air_date ? "tv" : "movie");
  const advance = amount => setStep(value => value + amount);

  useEffect(() => {
    if (n < 2 || paused || drag || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.hidden && !start.current) setStep(value => value + 1);
    }, 5500);
    return () => clearInterval(timer);
  }, [step, n, paused, drag]);

  function down(e) {
    if (e.button !== 0 || !e.isPrimary || e.target.closest("a")) return;
    start.current = { x:e.clientX, y:e.clientY };
    blockClick.current = false;
  }
  function move(e) {
    if (!start.current || !e.isPrimary) return;
    const dx = e.clientX - start.current.x;
    if (!blockClick.current && (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY-start.current.y))) return;
    blockClick.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(Math.max(-160,Math.min(160,dx)));
  }
  function end(e) {
    if (!start.current || !e.isPrimary) return;
    const dx = e.clientX - start.current.x;
    if (e.type === "pointerup" && blockClick.current && Math.abs(dx) > 32) advance(dx < 0 ? 1 : -1);
    start.current = null;
    setDrag(0);
  }
  return (
    <section className={ui.stage} aria-label="Featured movies and TV" aria-roledescription="carousel"
      onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
      onPointerLeave={e => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) end(e); }}
      onClickCapture={e => { if (blockClick.current && e.detail) { e.stopPropagation(); e.preventDefault(); blockClick.current=false; } }}
      onKeyDown={e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault(); advance(e.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <div className={ui.canvas}>
        {featuredList.map((item,i) => (
          <img key={item.id} draggable={false} alt="" aria-hidden="true"
            src={backdropUrl(item.backdrop_path,"w1280")} loading={i<3 ? "eager" : "lazy"}
            onError={e=>{ if (!e.currentTarget.dataset.retry) { e.currentTarget.dataset.retry="1"; e.currentTarget.src=posterUrl(item.poster_path,"w780"); } }}
            style={{opacity:i===active?1:0,transform:"translateX("+drag*.23+"px)"}} />
        ))}
      </div>
      <div className={ui.details}>
        <div key={current.id} className={ui.description}>
          <h1>
            {current.logo && <img src={backdropUrl("/"+current.logo,"w300")} alt={current.title} draggable={false}
              onError={e=>{e.currentTarget.style.display="none";e.currentTarget.nextElementSibling.hidden=false;}} />}
            <span hidden={!!current.logo}>{current.title || current.name}</span>
          </h1>
          <div className={ui.meta}>
            <span>{current.first_air_date ? "TV" : "Movie"}</span>
            <span><Star size={16}/>{Number(current.vote_average || 0).toFixed(1)}</span>
            <span><Calendar size={16}/>{(current.release_date || current.first_air_date || "").slice(0,4)}</span>
          </div>
          <p>{current.overview}</p>
        </div>
        <div className={ui.actions}>
          <Link href={path+"&play=true"}><Play size={16} fill="currentColor"/>Play</Link>
          <Link href={path}><Info size={19}/>See More</Link>
        </div>
      </div>
      <div className={ui.dock} onWheel={e=>{
        if (Math.abs(e.deltaX) <= Math.max(6, Math.abs(e.deltaY))) return;
        const now=Date.now();
        if (now-wheelTime.current > 480) { advance(e.deltaX>0?1:-1); wheelTime.current=now; }
      }}>
        <div className={ui.track} style={{"--drag":drag+"px"}} data-drag={drag!==0}>
          {featuredList.map((item,i)=>{
            const offset=(i-active+n)%n;
            const slot=offset===n-1 ? -1 : offset;
            return <button className={ui.thumb} type="button" key={item.id} style={{"--slot":slot}}
              data-hidden={slot>5 && slot<n-1} tabIndex={slot===0?0:-1} aria-current={slot===0?"true":undefined}
              aria-label={item.title || item.name} onClick={()=>slot ? advance(slot) : setPaused(v=>!v)}>
              <img src={backdropUrl(item.backdrop_path,"w300")} alt="" draggable={false}/>
              <strong>{item.title || item.name}</strong><small>{getGenresForItem(item)}</small>
            </button>
          })}
          <button type="button" className={ui.prev} aria-label="Previous slide" onClick={()=>advance(-1)}>‹</button>
          <button type="button" className={ui.next} aria-label="Next slide" onClick={()=>advance(1)}>›</button>
          <button type="button" className={ui.pause} aria-label={paused?"Resume slideshow":"Pause slideshow"} onClick={()=>setPaused(v=>!v)}>{paused?"▶":"Ⅱ"}</button>
        </div>
      </div>
    </section>
  );
}
