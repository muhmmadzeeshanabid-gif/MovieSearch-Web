import Navbar from "@/components/Navbar";
import Link from "next/link";
export default function Terms(){
 return <><Navbar/><section className="zb-page zb-info"><h1>Terms of Service</h1>
 <h2>Using ZEEBOX</h2><p>Use ZEEBOX to discover movies and series, browse available titles and manage a personal watchlist. Only access content you have permission to watch.</p>
 <h2>Third-party services</h2><p>Availability, playback and account features may depend on external providers. Their terms apply when you use their services.</p>
 <Link href="/contact">Contact the site owner</Link></section></>
}
