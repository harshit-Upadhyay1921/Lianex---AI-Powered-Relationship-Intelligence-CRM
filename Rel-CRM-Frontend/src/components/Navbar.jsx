import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { userName, userEmail } = useContext(AuthContext);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Trigger transition as soon as scrolled 5px or more
      if (window.scrollY > 5) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Derive avatar letter: prefer full name, fall back to email
  const avatarLetter = (() => {
    const source = (userName || userEmail || "?").trim();
    return source.charAt(0).toUpperCase();
  })();

  return (
    <header
      className={`fixed top-0 left-0 right-0 md:left-64 z-30 transition-all duration-300 ease-in-out pointer-events-none ${
        isScrolled
          ? "px-6 py-3"
          : "px-8 py-5"
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between transition-all duration-300 ease-in-out pointer-events-auto ${
          isScrolled
            ? "max-w-5xl rounded-full border border-white/10 bg-charcoal/70 px-6 py-3 shadow-2xl backdrop-blur-lg shadow-black/40"
            : "w-full max-w-full rounded-none border-b border-transparent bg-transparent py-2 px-0"
        }`}
      >
        {/* Left: Logo */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10">
            <svg
              className="h-5 w-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              {/* Custom Speech Bubble + Wave Icon */}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            REL-CRM
          </span>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden items-center gap-8 md:flex">
          <button className="flex items-center gap-1 text-sm font-medium text-accent-grey transition-colors duration-200 hover:text-white cursor-pointer">
            <span>Features</span>
            <svg
              className="h-3 w-3 text-accent-grey/70 group-hover:text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
          <a
            href="#how-it-works"
            className="text-sm font-medium text-accent-grey transition-colors duration-200 hover:text-white"
          >
            How It Works
          </a>
          <a
            href="#pricing"
            className="text-sm font-medium text-accent-grey transition-colors duration-200 hover:text-white"
          >
            Pricing
          </a>
          <button className="flex items-center gap-1 text-sm font-medium text-accent-grey transition-colors duration-200 hover:text-white cursor-pointer">
            <span>Resources</span>
            <svg
              className="h-3 w-3 text-accent-grey/70"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
        </nav>

        {/* Right: User Avatar */}
        <div className="flex items-center gap-4">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-purple text-matte-black shadow-lg shadow-brand-purple/20 font-bold text-sm cursor-pointer select-none transition-transform duration-200 hover:scale-105 active:scale-95"
            aria-label={`User profile - ${userName || userEmail || "User"}`}
            role="img"
            title={userName || userEmail || "User"}
          >
            {avatarLetter}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
