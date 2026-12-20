import {useEffect,useState} from "react";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import { getContinueWatching,removeContinueWatching,formatTimeAgo } from "@/lib/continueWatching";
export default function ContinuePage(){
  const [list,setList]=useState([]);
  useEffect(()=>setList(getContinueWatching()),[]);
  return <><Navbar/><section className="zb-page"><h1>Continue Watching</h1>
    {!list.length && <p>Start a movie or series and it will appear here.</p>}
    <div className="zb-grid">{list.map(m=><MovieCard key={m.id} movie={m}
      resume={(m.media_type==="tv"?"S"+m.season+" E"+m.episode+" · ":"")+formatTimeAgo(m.watchedAt)}
      onRemove={()=>setList(removeContinueWatching(m.id))}/>)}</div>
  </section></>;
}
