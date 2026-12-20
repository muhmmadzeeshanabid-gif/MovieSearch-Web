import Navbar from "@/components/Navbar";
import Link from "next/link";
export default function Privacy(){
 return <><Navbar/><section className="zb-page zb-info"><h1>Privacy</h1>
 <h2>On this browser</h2><p>ZEEBOX uses browser storage for your theme, saved titles and viewing history. Other people using this browser profile may see these records.</p>
 <h2>Your controls</h2><p>Remove a title with its bookmark, clear viewing history from History, or export your watchlist from Settings before clearing site data.</p>
 <h2>Connected services</h2><p>Signing in, searching for titles and opening a player can connect your browser to external services, including Firebase, TMDB and video providers.</p>
 <Link href="/settings">Open settings</Link></section></>
}
