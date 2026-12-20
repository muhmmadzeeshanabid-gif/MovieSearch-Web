import Navbar from "@/components/Navbar";
import Link from "next/link";
export default function Missing(){
 return <><Navbar/><section className="zb-page zb-empty"><strong>404</strong><h1>Page not found</h1>
 <p>This link may be out of date.</p><Link href="/">Back to Home</Link></section></>
}
