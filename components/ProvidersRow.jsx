export const providerIds={netflix:8,prime_video:9,appletv:350,disney:337,hulu:15,paramount:531,peacock:386,crunchyroll:283,youtube:192,playstore:3,fubo:257,mgm:34,starz:43,amc:526};
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Apple Logo SVG component to prevent broken character box (☐) on Windows
const AppleSvg = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 170 170">
    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.16-1.9-14.49-6.1-3.32-2.76-7.27-7.46-11.85-14.12-7.58-10.9-13.55-22.75-17.91-35.54-4.36-12.8-6.54-24.87-6.54-36.22 0-14.67 3.8-26.68 11.41-36.03 7.61-9.35 17.06-14.07 28.34-14.17 4.79 0 10.02 1.25 15.69 3.75 5.67 2.5 9.77 3.79 12.3 3.87 2.17 0 6.38-1.37 12.64-4.11 6.26-2.74 11.59-4.04 16-3.9 8.26.43 15.68 3.1 22.25 8 5.76 4.29 10.09 9.87 13 16.74-11.63 7.02-17.34 16.59-17.13 28.7.22 9.68 3.97 17.65 11.26 23.9 7.29 6.25 15.82 9.71 25.59 10.37-2.61 7.84-6.1 15.71-10.47 23.6zM119.22 31.84c0-6.74 2.47-13.43 7.4-20.06 4.94-6.63 11.23-10.87 18.89-12.72.11 1.09.16 2.07.16 2.94 0 6.63-2.58 13.37-7.74 20.22-5.16 6.85-11.47 11.03-18.93 12.54-.11-1.09-.17-2.07-.17-2.92z" />
  </svg>
);

export const PROVIDERS = [
  {
    id: "netflix",
    name: "Netflix",
    logoUrl: "https://image.tmdb.org/t/p/w185/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg",
  },
  {
    id: "prime_video",
    name: "Prime Video",
    logoUrl: "https://image.tmdb.org/t/p/w185/pvske1MyAoymrs5bguRfVqYiM9a.jpg",
  },
  {
    id: "appletv",
    name: "Apple TV",
    logoUrl: "https://image.tmdb.org/t/p/w185/mcbz1LgtErU9p4UdbZ0rG6RTWHX.jpg",
  },
  {
    id: "disney",
    name: "Disney+",
    logoUrl: "https://image.tmdb.org/t/p/w185/97yvRBw1GzX7fXprcF80er19ot.jpg",
  },
  {
    id: "hulu",
    name: "Hulu",
    logoUrl: "https://image.tmdb.org/t/p/w185/bxBlRPEPpMVDc4jMhSrTf2339DW.jpg",
  },
  {
    id: "paramount",
    name: "Paramount+",
    logoUrl: "https://image.tmdb.org/t/p/w185/fts6X10Jn4QT0X6ac3udKEn2tJA.jpg",
  },
  {
    id: "peacock",
    name: "Peacock",
    logoUrl: "https://image.tmdb.org/t/p/w185/2aGrp1xw3qhwCYvNGAJZPdjfeeX.jpg",
  },
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    logoUrl: "https://image.tmdb.org/t/p/w185/fzN5Jok5Ig1eJ7gyNGoMhnLSCfh.jpg",
  },
  {
    id: "youtube",
    name: "YouTube",
    logoUrl: "https://image.tmdb.org/t/p/w185/pTnn5JwWr4p3pG8H6VrpiQo7Vs0.jpg",
  },
  {
    id: "playstore",
    name: "Google Play",
    logoUrl: "https://image.tmdb.org/t/p/w185/8z7rC8uIDaTM91X0ZfkRf04ydj2.jpg",
  },
  {
    id: "fubo",
    name: "fuboTV",
    logoUrl: "https://image.tmdb.org/t/p/w185/9BgaNQRMDvVlji1JBZi6tcfxpKx.jpg",
  },
  {
    id: "mgm",
    name: "MGM+",
    logoUrl: "https://image.tmdb.org/t/p/w185/efu1Cqc63XrPBoreYnf2mn0Nizj.jpg",
  },
  {
    id: "starz",
    name: "STARZ",
    logoUrl: "https://image.tmdb.org/t/p/w185/1C5EVCWyQD798CE1DFfcm6oAbxP.jpg",
  },
  {
    id: "amc",
    name: "AMC+",
    logoUrl: "https://image.tmdb.org/t/p/w185/oTQdXIqM9iewlN4MC2nhKB0gHw.jpg",
  },
];

export default function ProvidersRow() {
  const scrollRef = useRef(null);

  // Scroll 1 card step at a time
  const scroll = (direction) => {
    if (scrollRef.current) {
      const firstChild = scrollRef.current.children[0];
      const cardStep = firstChild ? firstChild.offsetWidth + 12 : 120;
      const amount = direction === "left" ? -cardStep : cardStep;
      scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  return (
    <section className="space-y-3 my-6">
      {/* Section Header with Yellow Accent */}
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-yellow-500 tracking-wide">
            Providers
          </h2>
          <a href="/providers" className="text-xs text-yellow-500/80 font-semibold cursor-pointer hover:underline">
            | View All
          </a>
        </div>

        {/* Carousel Arrow Buttons */}
        <div className="flex items-center gap-1 bg-card p-0.5 rounded-lg border border-border shadow-sm">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="flex h-7 w-7 items-center justify-center rounded text-foreground hover:bg-yellow-500 hover:text-black transition-colors cursor-pointer"
            aria-label="Scroll left 1 item"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="flex h-7 w-7 items-center justify-center rounded text-foreground hover:bg-yellow-500 hover:text-black transition-colors cursor-pointer"
            aria-label="Scroll right 1 item"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Carousel with Modern Glass Cards featuring Official Provider Logos */}
      <div
        ref={scrollRef}
        className="flex items-center gap-3 overflow-x-auto no-scrollbar scroll-smooth py-2 px-1"
      >
        {PROVIDERS.map((provider) => (
          <a href={"/filter?type=movie&provider="+providerIds[provider.id]}
            key={provider.id}
            title={provider.name}
            style={{ "--provider-art": "url(" + provider.logoUrl + ")" }}
            className="group relative w-[calc((100%-1rem)/3.2)] min-w-[85px] xs:w-28 sm:w-32 py-3 px-2 shrink-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-yellow-500/80 hover:bg-slate-200 dark:hover:bg-white/10 hover:shadow-xl hover:shadow-yellow-500/10 hover:scale-105 transition-all duration-200 cursor-pointer"
          >
            {/* Top Official Real Brand Logo Badge */}
            <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl overflow-hidden shadow-md border border-slate-200/60 dark:border-white/10 shrink-0 bg-black flex items-center justify-center">
              <img
                src={provider.logoUrl}
                alt={provider.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                loading="lazy"
              />
            </div>

            {/* Bottom Provider Name Label */}
            <span className="text-xs font-extrabold text-slate-800 dark:text-zinc-200 truncate max-w-full group-hover:text-yellow-500 transition-colors text-center">
              {provider.name}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
