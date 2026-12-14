import { GoHome } from "react-icons/go";
import { SiYoutubeshorts, SiYoutubestudio, SiYoutubekids, SiYoutubemusic, SiTrendmicro, SiYoutubegaming, SiStylelint } from "react-icons/si";
import { MdOutlineSubscriptions, MdPodcasts } from "react-icons/md";
import { FaChevronRight, FaYoutube, FaHistory, FaRegClock, FaRegThumbsUp, FaRegNewspaper } from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { PiMusicNoteLight, PiFilmSlateLight, PiLightbulbLight } from "react-icons/pi";
import { CgMediaLive } from "react-icons/cg";
import { TfiCup } from "react-icons/tfi";
import { AiOutlineMenu } from "react-icons/ai";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import YouTubeLogo from "./YouTubeLogo";

const SIDEBAR_ITEMS = [
  { id: 1, name: "Home", link: "/", icon: <GoHome />, category: "New" },
  { id: 2, name: "Shorts", link: "/shorts", icon: <SiYoutubeshorts /> },
  { id: 3, name: "Subscriptions", link: "/", icon: <MdOutlineSubscriptions /> },
];

const YOU_ITEMS = [
  { id: 1, name: "Your Channel", link: "/", icon: <FaYoutube /> },
  { id: 2, name: "History", link: "/", icon: <FaHistory /> },
  { id: 3, name: "Playlists", link: "/", icon: <MdOutlineSubscriptions /> },
  { id: 4, name: "Your Videos", link: "/", icon: <FaYoutube /> },
  { id: 5, name: "Watch Later", link: "/", icon: <FaRegClock /> },
  { id: 6, name: "Liked Videos", link: "/", icon: <FaRegThumbsUp /> },
];

const EXPLORE_ITEMS = [
  { id: 1, name: "Trending", category: "New", icon: <SiTrendmicro /> },
  { id: 2, name: "Shopping", category: "Shopping", icon: <HiOutlineShoppingBag /> },
  { id: 3, name: "Music", category: "Music", icon: <PiMusicNoteLight /> },
  { id: 4, name: "Movies & TV", category: "Movie trailers", icon: <PiFilmSlateLight /> },
  { id: 5, name: "Live", category: "Live", icon: <CgMediaLive /> },
  { id: 6, name: "Gaming", category: "Gaming", icon: <SiYoutubegaming /> },
  { id: 7, name: "News", category: "News", icon: <FaRegNewspaper /> },
  { id: 8, name: "Sports", category: "Sports", icon: <TfiCup /> },
  { id: 9, name: "Learning", category: "Computer programming", icon: <PiLightbulbLight /> },
  { id: 10, name: "Fashion & Beauty", category: "Fashion", icon: <SiStylelint /> },
  { id: 11, name: "Podcasts", category: "Podcasts", icon: <MdPodcasts /> },
];

const MORE_YOUTUBE_ITEMS = [
  { id: 1, name: "YouTube Premium", link: "/", icon: <FaYoutube /> },
  { id: 2, name: "YouTube Music", link: "/", category: "Music", icon: <SiYoutubemusic /> },
  { id: 3, name: "YouTube Kids", link: "/", icon: <SiYoutubekids /> },
  { id: 4, name: "YouTube Studio", link: "/", icon: <SiYoutubestudio /> },
];

const SidebarMenuItem = ({ item, active, onClick, redIcon = false }) => (
  <button
    type="button"
    onClick={() => onClick(item)}
    className={`flex w-full items-center gap-5 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
      active
        ? "bg-yt-surface font-semibold text-yt-black"
        : "text-yt-black hover:bg-yt-surface/70"
    }`}
  >
    <span className={`text-xl flex-shrink-0 ${redIcon ? "text-yt-red" : ""}`}>
      {item.icon}
    </span>
    <span className="truncate text-sm">{item.name}</span>
  </button>
);

const FullSidebarContent = ({ isItemActive, onItemClick }) => (
  <div className="px-3 py-3">
    <div className="space-y-1">
      {SIDEBAR_ITEMS.map((item) => (
        <SidebarMenuItem
          key={item.id}
          item={item}
          active={isItemActive(item)}
          onClick={onItemClick}
        />
      ))}
    </div>

    <hr className="my-3 border-zinc-200" />

    <div className="mb-2 flex items-center gap-2 px-3 py-1">
      <h2 className="text-sm font-semibold text-yt-black">You</h2>
      <FaChevronRight className="text-xs text-yt-muted" />
    </div>

    <div className="space-y-1">
      {YOU_ITEMS.map((item) => (
        <SidebarMenuItem
          key={item.id}
          item={item}
          active={isItemActive(item)}
          onClick={onItemClick}
        />
      ))}
    </div>

    <hr className="my-3 border-zinc-200" />

    <h2 className="mb-2 px-3 text-sm font-semibold text-yt-black">Explore</h2>

    <div className="space-y-1">
      {EXPLORE_ITEMS.map((item) => (
        <SidebarMenuItem
          key={item.id}
          item={item}
          active={isItemActive(item)}
          onClick={onItemClick}
        />
      ))}
    </div>

    <hr className="my-3 border-zinc-200" />

    <h2 className="mb-2 px-3 text-sm font-semibold text-yt-black">
      More from YouTube
    </h2>

    <div className="space-y-1">
      {MORE_YOUTUBE_ITEMS.map((item) => (
        <SidebarMenuItem
          key={item.id}
          item={item}
          active={isItemActive(item)}
          onClick={onItemClick}
          redIcon
        />
      ))}
    </div>

    <hr className="my-3 border-zinc-200" />

    <div className="px-3 pb-6 text-[11px] leading-5 text-yt-muted">
      <p>About &nbsp; Press &nbsp; Copyright</p>
      <p>Contact us &nbsp; Creators</p>
      <p>Advertise &nbsp; Developers</p>
      <div className="my-2" />
      <p>Terms &nbsp; Privacy &nbsp; Policy &amp; Safety</p>
      <p>How YouTube works</p>
      <p>Test new features</p>
      <p className="mt-3 text-zinc-400">© 2026 YouTube Clone</p>
    </div>
  </div>
);

const Sidebar = () => {
  const {
    sidebarOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    value,
    setValue,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isWatchPage = location.pathname.startsWith("/video/");

  const handleItemClick = (item) => {
    setMobileSidebarOpen(false);
    if (item.category) {
      setValue(item.category);
      navigate("/");
    } else if (item.link) {
      navigate(item.link);
    }
  };

  const isItemActive = (item) => {
    if (item.link === "/shorts") {
      return location.pathname.startsWith("/shorts");
    }
    if (item.name === "Home") {
      return location.pathname === "/" && (value === "New" || value === "All");
    }
    if (item.category) {
      return location.pathname === "/" && value === item.category;
    }
    return false;
  };

  return (
    <>
      {/* Desktop Docked Sidebar (hidden on Watch page & hidden on mobile) */}
      {!isWatchPage && (
        <aside
          className={`fixed top-14 left-0 z-40 hidden h-[calc(100vh-56px)] overflow-y-auto bg-white transition-all duration-200 md:block ${
            sidebarOpen ? "w-60" : "w-[72px]"
          }`}
        >
          {sidebarOpen ? (
            <FullSidebarContent
              isItemActive={isItemActive}
              onItemClick={handleItemClick}
            />
          ) : (
            <div className="flex flex-col items-center gap-1 px-1 py-3">
              {[...SIDEBAR_ITEMS, { id: 4, name: "You", link: "/", icon: <FaYoutube /> }].map(
                (item) => {
                  const active = isItemActive(item);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl py-3 px-1 transition-colors ${
                        active ? "bg-yt-surface font-semibold" : "hover:bg-yt-surface/70"
                      }`}
                    >
                      <span className="text-xl text-yt-black">{item.icon}</span>
                      <span className="text-[10px] text-yt-black truncate max-w-full">
                        {item.name}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </aside>
      )}

      {/* Mobile Slide-Over Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/50 animate-fade-in"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="fixed top-0 left-0 bottom-0 z-50 w-64 max-w-[80vw] overflow-y-auto bg-white shadow-2xl animate-slide-in-left">
            <div className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-zinc-100 bg-white px-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-yt-hover"
              >
                <AiOutlineMenu className="text-xl" />
              </button>
              <Link
                to="/"
                onClick={() => setMobileSidebarOpen(false)}
                className="inline-flex items-center"
              >
                <YouTubeLogo />
              </Link>
            </div>
            <FullSidebarContent
              isItemActive={isItemActive}
              onItemClick={handleItemClick}
            />
          </aside>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-zinc-200 bg-white/95 px-2 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <button
          type="button"
          onClick={() => {
            setValue("New");
            navigate("/");
          }}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 ${
            location.pathname === "/" && (value === "New" || value === "All")
              ? "text-yt-black font-semibold"
              : "text-yt-muted"
          }`}
        >
          <GoHome className="text-xl" />
          <span className="text-[10px]">Home</span>
        </button>

        <Link
          to="/shorts"
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 ${
            location.pathname.startsWith("/shorts")
              ? "text-yt-black font-semibold"
              : "text-yt-muted"
          }`}
        >
          <SiYoutubeshorts className="text-xl" />
          <span className="text-[10px]">Shorts</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setValue("Music");
            navigate("/");
          }}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 ${
            location.pathname === "/" && value === "Music"
              ? "text-yt-black font-semibold"
              : "text-yt-muted"
          }`}
        >
          <SiTrendmicro className="text-xl" />
          <span className="text-[10px]">Explore</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-yt-muted"
        >
          <MdOutlineSubscriptions className="text-xl" />
          <span className="text-[10px]">Library</span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;
