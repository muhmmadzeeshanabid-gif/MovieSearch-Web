import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PaginationControls({ currentPage, totalPages, onPageChange }) {
  const maxVisible = 5;
  const capped = Math.min(totalPages, 500);

  const getPages = () => {
    const pages = [];

    if (capped <= maxVisible + 2) {
      for (let pageNumber = 1; pageNumber <= capped; pageNumber += 1) {
        pages.push(pageNumber);
      }
      return pages;
    }

    pages.push(1);
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(capped - 1, currentPage + 1);

    if (start > 2) {
      pages.push("...");
    }

    for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
      pages.push(pageNumber);
    }

    if (end < capped - 1) {
      pages.push("...");
    }

    pages.push(capped);
    return pages;
  };

  if (capped <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-center gap-1.5 pt-8">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800 hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none shadow"
      >
        <ChevronLeft className="w-4 h-4" /> Prev
      </button>

      {getPages().map((pageNumber, index) =>
        pageNumber === "..." ? (
          <span key={`ellipsis-${index}`} className="px-2 text-zinc-500 text-xs font-semibold">
            ...
          </span>
        ) : (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all shadow ${
              pageNumber === currentPage
                ? "bg-yellow-500 text-black border border-yellow-400 font-black scale-105 shadow-yellow-500/20"
                : "bg-card text-foreground border border-border hover:bg-muted"
            }`}
          >
            {pageNumber}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= capped}
        className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800 hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none shadow"
      >
        Next <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
