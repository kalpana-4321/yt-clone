import { useState } from "react";
import { AiOutlineMenu, AiOutlineBell, AiOutlineClose } from "react-icons/ai";
import { CiSearch } from "react-icons/ci";
import { IoMdMic } from "react-icons/io";
import { IoArrowBack } from "react-icons/io5";
import { RiVideoAddLine } from "react-icons/ri";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import YouTubeLogo from "./YouTubeLogo";

function Navbar() {
  const [search, setSearch] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { toggleSidebar, setValue } = useAuth();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) return;
    setMobileSearchOpen(false);
    navigate(`/search/${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="fixed top-0 left-0 z-50 flex h-14 w-full items-center justify-between border-b border-zinc-100 bg-white/95 px-3 backdrop-blur-md sm:px-4">
      {/* Mobile Full-Width Search Overlay */}
      {mobileSearchOpen ? (
        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full items-center gap-2 animate-fade-in md:hidden"
        >
          <button
            type="button"
            onClick={() => setMobileSearchOpen(false)}
            aria-label="Close search"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-yt-black hover:bg-yt-hover"
          >
            <IoArrowBack size={22} />
          </button>

          <div className="flex flex-1 items-center rounded-full border border-zinc-300 bg-yt-surface px-3 py-1.5 focus-within:border-blue-500 focus-within:bg-white">
            <input
              type="text"
              value={search}
              autoFocus
              placeholder="Search YouTube"
              className="w-full bg-transparent text-sm text-yt-black outline-none placeholder:text-zinc-500"
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="ml-1 rounded-full p-1 text-zinc-500 hover:bg-zinc-200"
              >
                <AiOutlineClose size={14} />
              </button>
            )}
          </div>

          <button
            type="submit"
            aria-label="Search"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-yt-surface text-yt-black hover:bg-yt-hover"
          >
            <CiSearch size={22} />
          </button>
        </form>
      ) : (
        <>
          {/* Left Section - Menu + YouTube Logo */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-yt-black transition-colors hover:bg-yt-hover"
            >
              <AiOutlineMenu className="text-xl" />
            </button>

            <Link
              to="/"
              onClick={() => setValue("New")}
              className="inline-flex items-center"
            >
              <YouTubeLogo />
            </Link>
          </div>

          {/* Middle Section - Desktop Search */}
          <div className="hidden max-w-[600px] flex-1 items-center justify-center px-4 md:flex">
            <form
              onSubmit={handleSearchSubmit}
              className="flex w-full items-center"
            >
              <div className="flex flex-1 items-center rounded-l-full border border-zinc-300 bg-white px-4 py-1.5 shadow-inner focus-within:border-blue-500">
                <input
                  type="text"
                  value={search}
                  placeholder="Search"
                  className="w-full bg-transparent text-sm text-yt-black outline-none placeholder:text-zinc-500"
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="ml-1 rounded-full p-1 text-zinc-500 hover:bg-zinc-100"
                  >
                    <AiOutlineClose size={14} />
                  </button>
                )}
              </div>

              <button
                type="submit"
                aria-label="Search"
                className="flex h-[38px] items-center justify-center rounded-r-full border border-l-0 border-zinc-300 bg-yt-surface px-5 text-yt-black transition-colors hover:bg-yt-hover"
              >
                <CiSearch size={22} />
              </button>
            </form>

            <button
              type="button"
              aria-label="Search with your voice"
              className="ml-3 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-yt-surface text-yt-black transition-colors hover:bg-yt-hover"
            >
              <IoMdMic size={20} />
            </button>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile Search Button */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Open search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-yt-black hover:bg-yt-hover md:hidden"
            >
              <CiSearch size={22} />
            </button>

            {/* Create Video */}
            <button
              type="button"
              aria-label="Create"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-yt-black transition-colors hover:bg-yt-hover sm:flex"
            >
              <RiVideoAddLine className="text-xl" />
            </button>

            {/* Notifications */}
            <button
              type="button"
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full text-yt-black transition-colors hover:bg-yt-hover"
            >
              <AiOutlineBell className="text-xl" />
            </button>

            {/* Profile */}
            <img
              src="/lclogo.jpg"
              alt="Profile"
              className="ml-1 h-8 w-8 cursor-pointer rounded-full object-cover ring-1 ring-zinc-200 sm:h-9 sm:w-9"
            />
          </div>
        </>
      )}
    </header>
  );
}

export default Navbar;
