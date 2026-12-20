import Navbar from "@/components/Navbar";
import Link from "next/link";
export default function Contact(){
 return <><Navbar/><section className="zb-page zb-info"><h1>Contact</h1>
 <p>For a playback or display issue, include the title, your device and what happened. Leave out passwords and personal details.</p>
 <a href="https://zeeshanabid-protfolio.vercel.app/" target="_blank" rel="noreferrer">Contact Zeeshan through his portfolio ↗</a>
 <Link href="/faq">Frequently asked questions</Link></section></>
}
