import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Bot,
  X,
  Send,
  Sparkles,
  Star,
  Film,
  Flame,
  ThumbsUp,
  RotateCcw,
  CheckCircle2
} from "lucide-react";
import { searchMulti, posterUrl } from "@/lib/tmdb";

const DEFAULT_RECOMMENDATIONS = [
  {
    id: 157336,
    title: "Interstellar",
    media_type: "movie",
    poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    vote_average: 8.4,
    year: "2014",
    reason: "Mind-bending space odyssey with legendary Hans Zimmer score!"
  },
  {
    id: 27205,
    title: "Inception",
    media_type: "movie",
    poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    vote_average: 8.4,
    year: "2010",
    reason: "Christopher Nolan masterpiece about dream heist thrillers."
  },
  {
    id: 66732,
    title: "Stranger Things",
    media_type: "tv",
    poster_path: "/49WJfeN0mOxb9IPYGnPrJQs9A9P.jpg",
    vote_average: 8.6,
    year: "2016",
    reason: "80s sci-fi nostalgia, horror mysteries & unforgettable cast."
  },
  {
    id: 93405,
    title: "Squid Game",
    media_type: "tv",
    poster_path: "/dSlROYrU2G2t0g23n81xR8gC2zO.jpg",
    vote_average: 7.8,
    year: "2021",
    reason: "High-stakes survival thriller keeping you on the edge of your seat."
  }
];

export default function ChatbotModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome-1",
      sender: "bot",
      text: "Hello! 🍿 I am Zeebox AI Assistant. What kind of movie or series are you looking for today?",
      options: [
        "🔥 Trending Action Movies",
        "🧠 Mind-Bending Sci-Fi",
        "🍿 IMDb 8+ Top Rated",
        "💬 Give App Feedback"
      ]
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto scroll chat to bottom when new messages arrive
  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (userQuery) => {
    const textToSend = userQuery || inputVal.trim();
    if (!textToSend) return;

    // Add User Message
    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text: textToSend
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    const queryLower = textToSend.toLowerCase();

    // Check if user wants to leave feedback
    if (queryLower.includes("feedback") || queryLower.includes("rate") || queryLower.includes("review")) {
      setTimeout(() => {
        setIsTyping(false);
        setFeedbackMode(true);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: "bot",
            text: "We'd love to hear your feedback! Please rate your streaming experience on Zeebox below:"
          }
        ]);
      }, 700);
      return;
    }

    // Try searching TMDB API or return curated recommendations
    try {
      let recs = [];
      const searchRes = await searchMulti(textToSend, 1);
      if (searchRes && searchRes.results && searchRes.results.length > 0) {
        recs = searchRes.results.slice(0, 3).map((item) => ({
          id: item.id,
          title: item.title || item.name || "Title",
          media_type: item.media_type || (item.first_air_date ? "tv" : "movie"),
          poster_path: item.poster_path,
          vote_average: item.vote_average ? Number(item.vote_average.toFixed(1)) : 8.0,
          year: (item.release_date || item.first_air_date || "").slice(0, 4) || "2024",
          reason: item.overview ? item.overview.slice(0, 90) + "..." : "Top recommended title on Zeebox!"
        }));
      }

      if (recs.length === 0) {
        recs = DEFAULT_RECOMMENDATIONS;
      }

      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: "bot",
            text: `Here are top recommended movies matching "${textToSend}":`,
            recommendations: recs
          }
        ]);
      }, 800);
    } catch (err) {
      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: "bot",
            text: "Here are some top trending recommendations for you:",
            recommendations: DEFAULT_RECOMMENDATIONS
          }
        ]);
      }, 700);
    }
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setFeedbackMode(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "bot",
          text: `Thank you for your feedback! ⭐ (${rating}/5 Stars). We appreciate your support in making Zeebox better!`
        }
      ]);
      setFeedbackSubmitted(false);
      setFeedbackText("");
    }, 900);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome-1",
        sender: "bot",
        text: "Hello! 🍿 I am Zeebox AI Assistant. What kind of movie or series are you looking for today?",
        options: [
          "🔥 Trending Action Movies",
          "🧠 Mind-Bending Sci-Fi",
          "🍿 IMDb 8+ Top Rated",
          "💬 Give App Feedback"
        ]
      }
    ]);
  };

  return (
    <div className="fixed bottom-20 right-3 sm:bottom-24 sm:right-4 md:bottom-6 md:right-6 z-50 select-none flex flex-col items-end gap-3">
      {/* Chatbot Modal Drawer Container - Light & Dark Theme Adaptive */}
      {isOpen && (
        <div className="w-[90vw] max-w-[360px] sm:w-96 bg-card text-card-foreground border border-yellow-500/50 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-2xl flex flex-col h-[520px] max-h-[75vh] animate-fadeIn border-t-4 border-t-yellow-500">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-muted/90 border-b border-border shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-500 text-black font-black shadow-md shadow-yellow-500/20">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-black tracking-wide text-yellow-600 dark:text-yellow-400 flex items-center gap-1.5">
                  <span>Zeebox AI Assistant</span>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                </h3>
                <p className="text-[10px] text-muted-foreground font-semibold flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                  <span>Online • Movie Recommendations</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors cursor-pointer"
                title="Reset Chat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors cursor-pointer"
                title="Close Chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar text-xs bg-background/50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-yellow-500 text-black font-extrabold rounded-tr-none shadow-yellow-500/10"
                      : "bg-muted text-foreground border border-border rounded-tl-none font-medium"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>

                {/* Quick Option Pills */}
                {msg.options && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[95%]">
                    {msg.options.map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSend(opt)}
                        className="px-2.5 py-1.5 rounded-xl bg-yellow-500/10 hover:bg-yellow-500 text-yellow-600 dark:text-yellow-400 hover:text-black border border-yellow-500/30 text-[11px] font-extrabold transition-all cursor-pointer text-left shadow-sm"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {/* Movie Recommendation Cards */}
                {msg.recommendations && (
                  <div className="space-y-2 mt-2 w-full">
                    {msg.recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center gap-3 p-2 rounded-xl bg-card border border-yellow-500/30 hover:border-yellow-500 transition-all shadow-md group"
                      >
                        <img
                          src={posterUrl(rec.poster_path, "w185")}
                          alt={rec.title}
                          className="h-16 w-11 object-cover rounded-lg shrink-0 shadow bg-slate-800"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/placeholder-poster.svg";
                          }}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <h4 className="text-xs font-black text-foreground truncate group-hover:text-yellow-500 transition-colors">{rec.title}</h4>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-semibold">
                            <span className="flex items-center gap-0.5 text-yellow-500 font-black">
                              <Star className="w-3 h-3 fill-yellow-500" />
                              {rec.vote_average}
                            </span>
                            <span>•</span>
                            <span>{rec.year}</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground line-clamp-1">{rec.reason}</p>
                        </div>
                        <Link
                          href={`/movie?id=${rec.id}&media_type=${rec.media_type}&play=true`}
                          onClick={() => setIsOpen(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-yellow-500 text-black font-black text-[10px] hover:bg-yellow-400 transition-colors shrink-0 shadow"
                        >
                          Watch
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 text-muted-foreground text-xs italic bg-muted px-3.5 py-2 rounded-2xl w-fit border border-border">
                <Bot className="w-3.5 h-3.5 text-yellow-500 animate-spin" />
                <span>Zeebox AI is thinking...</span>
              </div>
            )}

            {/* Inline Feedback Form Mode */}
            {feedbackMode && (
              <form onSubmit={handleFeedbackSubmit} className="p-3.5 rounded-2xl bg-card border border-yellow-500/40 space-y-3 shadow-md">
                <h4 className="text-xs font-black text-yellow-500 flex items-center gap-1.5">
                  <ThumbsUp className="w-3.5 h-3.5 text-yellow-500" />
                  <span>Rate Zeebox Streaming</span>
                </h4>

                {/* Rating Stars */}
                <div className="flex items-center gap-1 justify-center py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-125"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? "text-yellow-500 fill-yellow-500" : "text-muted"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  rows={2}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell us what you love or how we can improve..."
                  className="w-full rounded-xl bg-background border border-border p-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-yellow-500"
                />

                <button
                  type="submit"
                  disabled={feedbackSubmitted}
                  className="w-full py-2 rounded-xl bg-yellow-500 text-black font-black text-xs hover:bg-yellow-400 transition-colors shadow flex items-center justify-center gap-1.5"
                >
                  {feedbackSubmitted ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-black" />
                      <span>Submitted! Thank You</span>
                    </>
                  ) : (
                    <span>Submit Feedback</span>
                  )}
                </button>
              </form>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Field */}
          <div className="p-3 bg-muted/80 border-t border-border shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Ask for movies, genres, actors..."
                className="flex-1 rounded-xl bg-background border border-border px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-yellow-500"
              />
              <button
                type="submit"
                disabled={!inputVal.trim()}
                className="p-2 rounded-xl bg-yellow-500 text-black font-black hover:bg-yellow-400 disabled:opacity-40 transition-all cursor-pointer shadow"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Floating Chatbot Trigger Button - Switches to Close (X) icon when chatbot is open */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="group relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-yellow-500 text-black shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-yellow-400 cursor-pointer border border-yellow-400 shrink-0"
        title={isOpen ? "Close Zeebox AI Assistant" : "Open Zeebox AI Assistant"}
      >
        {isOpen ? (
          <X className="w-5 h-5 stroke-[2.8] text-black" />
        ) : (
          <>
            <Bot className="w-5 h-5 stroke-[2.2]" />
            {/* Glowing pulse indicator when closed */}
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500 border border-black"></span>
            </span>
          </>
        )}
      </button>
    </div>
  );
}
