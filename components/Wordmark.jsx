import Link from "next/link";

export default function Wordmark() {
  return (
    <Link className="zb-brand" href="/" aria-label="Zeebox home">
      <svg viewBox="0 0 156 32" aria-hidden="true" fill="currentColor">
        <path fill="#ffad22" d="M4 2h30L12 24h17l-4 6H-1L21 8H0z"/>
        <path fill="#ff6943" d="M27 12l10 6-10 6z"/>
        <path d="M44 5h16v5H49v4h10v4H49v4h11v5H44zm19 0h16v5H68v4h10v4H68v4h11v5H63z"/>
        <path fillRule="evenodd" d="M82 5h11q8 0 8 6 0 3-3 4.5 4 1 4 5.5 0 6-8 6H82zm5 4.5V14h6q2.5 0 2.5-2.25T93 9.5zm0 9V23h6.5q3 0 3-2.25t-3-2.25zM116 4.5a11.5 11.5 0 1 1 0 23 11.5 11.5 0 1 1 0-23m0 5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13"/>
        <path d="M128 5h7l5 7 5-7h7l-8.5 11 8.5 11h-7l-5-7-5 7h-7l8.5-11z"/>
      </svg>
    </Link>
  );
}
