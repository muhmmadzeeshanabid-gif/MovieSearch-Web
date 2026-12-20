import Navbar from "@/components/Navbar";
import Link from "next/link";
const answers=[
 ["Where are my saved titles?","Sign in and select the bookmark in the top left of any poster. Open Watchlist from the menu on the same browser to see your saved titles."],
 ["How do I resume a series?","Choose Continue Watching and select a series to reopen its last selected season and episode."],
 ["How do I move my watchlist?","Open Settings, export your watchlist and import the file in your other browser."],
 ["What does the star mean?","The number next to the star is the average viewer score out of ten. Titles without a score have no rating badge."]];
export default function Questions(){
 return <><Navbar/><section className="zb-page zb-info"><h1>Frequently asked questions</h1>
 {answers.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
 <Link href="/contact">Get help</Link></section></>
}
