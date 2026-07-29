import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "@/components/MovieCard";
import { SkeletonGrid } from "@/components/MovieCardSkeleton";

export default function MediaCarouselRow({
  title,
  items = [],
  loading = false,
  onSeeAll,
}) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const amount = direction === "left" ? -420 : 420;
      scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
    }
  };

  return (
    <section className="space-y-3 my-6">
      {/* Header Row matching VIDBOX screenshot - Adaptive for Light and Dark mode */}
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-yellow-500 tracking-wide">
            {title}
          </h2>
          <button
            type="button"
            onClick={onSeeAll}
            className="text-xs text-yellow-500/80 font-semibold cursor-pointer hover:underline focus:outline-none"
          >
            | View all
          </button>
        </div>

        {/* Carousel Arrow Controls - Adaptive for Light and Dark mode */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="flex h-7 w-7 items-center justify-center rounded bg-card text-foreground hover:bg-yellow-500 hover:text-black transition-colors border border-border cursor-pointer shadow-sm"
            aria-label={`Scroll ${title} left`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="flex h-7 w-7 items-center justify-center rounded bg-card text-foreground hover:bg-yellow-500 hover:text-black transition-colors border border-border cursor-pointer shadow-sm"
            aria-label={`Scroll ${title} right`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Media Items Scroll Container - Saved Bookmark Icon on ALL cards */}
      {loading && items.length === 0 ? (
        <SkeletonGrid />
      ) : (
        <div
          ref={scrollRef}
          className="flex items-stretch gap-4 overflow-x-auto no-scrollbar scroll-smooth py-1"
        >
          {items.map((movie, index) => (
            <div
              key={`${movie.id}-${index}`}
              className="w-[calc((100%-1.25rem)/3)] min-w-[95px] xs:w-36 sm:w-44 md:w-48 shrink-0"
            >
              <MovieCard
                movie={movie}
                index={index}
                showBookmark={true}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
