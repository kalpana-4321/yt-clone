import { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { getShorts } from "../utils/rapidapi";
import {
  FaThumbsUp,
  FaThumbsDown,
  FaShare,
  FaVolumeUp,
  FaVolumeMute,
} from "react-icons/fa";
import { BiMessageSquare } from "react-icons/bi";
import { HiDotsVertical } from "react-icons/hi";
import { formatViews } from "../utils/formatters";
import { useAuth } from "../context/AuthContext";

const Shorts = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nextPageToken, setNextPageToken] = useState("");
  const [isMuted, setIsMuted] = useState(true);
  const observerRef = useRef(null);
  const { sidebarOpen } = useAuth();

  const fetchShortsData = useCallback(async (token = "") => {
    setLoading(true);
    try {
      const { items, nextPageToken: newToken } = await getShorts(token);
      setVideos((prev) => (token ? [...prev, ...items] : items));
      setNextPageToken(newToken);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      setLoading(true);
      try {
        const { items, nextPageToken: newToken } = await getShorts("");
        if (!active) return;
        setVideos(items);
        setNextPageToken(newToken);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && nextPageToken && !loading) {
          fetchShortsData(nextPageToken);
        }
      },
      { threshold: 0.5 }
    );

    const currentRef = observerRef.current;
    if (currentRef) observer.observe(currentRef);

    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [nextPageToken, loading, fetchShortsData]);

  return (
    <main
      className={`mt-14 h-[calc(100vh-56px-56px)] md:h-[calc(100vh-56px)] bg-zinc-50 flex flex-col items-center overflow-y-scroll snap-y snap-mandatory scroll-smooth transition-all duration-200 ${
        sidebarOpen ? "md:ml-60" : "md:ml-[72px]"
      }`}
    >
      {videos.map((video) => (
        <div
          key={video.id}
          className="h-full w-full flex items-center justify-center gap-4 snap-center shrink-0 sm:py-4 px-0 sm:px-4"
        >
          {/* Video Player Card */}
          <div className="relative w-full h-full sm:w-[360px] sm:h-[82vh] sm:max-h-[700px] bg-black sm:rounded-2xl overflow-hidden shadow-xl">
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&mute=${
                isMuted ? 1 : 0
              }&loop=1&playlist=${video.id}&controls=0&modestbranding=1&rel=0`}
              title={video.title}
              className="w-full h-full object-cover"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />

            {/* Mute Toggle */}
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="absolute top-4 left-4 p-2.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition backdrop-blur-md z-10"
            >
              {isMuted ? <FaVolumeMute size={18} /> : <FaVolumeUp size={18} />}
            </button>

            {/* Mobile Overlaid Action Buttons */}
            <div className="sm:hidden absolute right-3 bottom-24 flex flex-col items-center gap-4 text-white z-20">
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  className="p-3 bg-black/45 backdrop-blur-sm rounded-full active:scale-90 transition"
                >
                  <FaThumbsUp size={18} />
                </button>
                <span className="text-[11px] font-semibold drop-shadow">
                  {formatViews(video.likeCount)}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  className="p-3 bg-black/45 backdrop-blur-sm rounded-full active:scale-90 transition"
                >
                  <FaThumbsDown size={18} />
                </button>
                <span className="text-[11px] font-semibold drop-shadow">
                  Dislike
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  className="p-3 bg-black/45 backdrop-blur-sm rounded-full active:scale-90 transition"
                >
                  <BiMessageSquare size={18} />
                </button>
                <span className="text-[11px] font-semibold drop-shadow">
                  {formatViews(video.commentCount)}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  className="p-3 bg-black/45 backdrop-blur-sm rounded-full active:scale-90 transition"
                >
                  <FaShare size={18} />
                </button>
                <span className="text-[11px] font-semibold drop-shadow">
                  Share
                </span>
              </div>
            </div>

            {/* Channel Info & Title Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 pr-16 sm:pr-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white flex flex-col gap-2.5 z-10">
              <div className="flex items-center gap-2.5">
                <Link
                  to={video.channelId ? `/channel/${video.channelId}` : "#"}
                  className="flex items-center gap-2.5 min-w-0 hover:underline"
                >
                  {video.channelThumbnail ? (
                    <img
                      src={video.channelThumbnail}
                      alt={video.channelTitle}
                      className="w-9 h-9 rounded-full object-cover border border-white/20 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-zinc-600 flex-shrink-0" />
                  )}
                  <span className="font-semibold text-sm truncate">
                    @{video.channelTitle}
                  </span>
                </Link>
                <button
                  type="button"
                  className="ml-auto bg-white text-black font-semibold text-xs px-3.5 py-1.5 rounded-full hover:bg-zinc-200 transition flex-shrink-0"
                >
                  Subscribe
                </button>
              </div>

              <p className="text-sm font-normal line-clamp-2 leading-snug">
                {video.title}
              </p>
            </div>
          </div>

          {/* Desktop Action Sidebar */}
          <div className="hidden sm:flex flex-col items-center gap-5 text-yt-black self-end pb-4">
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                className="p-3 bg-yt-surface hover:bg-yt-hover rounded-full transition active:scale-90"
              >
                <FaThumbsUp size={18} />
              </button>
              <span className="text-xs font-semibold">
                {formatViews(video.likeCount)}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                className="p-3 bg-yt-surface hover:bg-yt-hover rounded-full transition active:scale-90"
              >
                <FaThumbsDown size={18} />
              </button>
              <span className="text-xs font-semibold">Dislike</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                className="p-3 bg-yt-surface hover:bg-yt-hover rounded-full transition active:scale-90"
              >
                <BiMessageSquare size={18} />
              </button>
              <span className="text-xs font-semibold">
                {formatViews(video.commentCount)}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                className="p-3 bg-yt-surface hover:bg-yt-hover rounded-full transition active:scale-90"
              >
                <FaShare size={18} />
              </button>
              <span className="text-xs font-semibold">Share</span>
            </div>

            <button
              type="button"
              className="p-3 bg-yt-surface hover:bg-yt-hover rounded-full transition"
            >
              <HiDotsVertical size={18} />
            </button>
          </div>
        </div>
      ))}

      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center items-center py-8 shrink-0">
          <div className="w-8 h-8 border-4 border-yt-red border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Sentinel Element */}
      <div ref={observerRef} className="h-10 w-full shrink-0" />
    </main>
  );
};

export default Shorts;
