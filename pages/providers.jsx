import Link from "next/link";
import Navbar from "@/components/Navbar";
import {PROVIDERS,providerIds} from "@/components/ProvidersRow";
export default function Providers(){
 return <><Navbar/><section className="zb-page"><h1>Providers</h1>
 <div className="zb-grid">{PROVIDERS.map(p=><Link key={p.id} className="zb-provider" href={"/filter?provider="+providerIds[p.id]}>
 <img src={p.logoUrl} alt=""/>{p.name}</Link>)}</div></section></>
}
