import React, { useEffect, useState, useRef } from "react";
import { getShorts } from "../utils/rapidapi";
import { FaThumbsUp, FaThumbsDown, FaShare, FaVolumeUp, FaVolumeMute } from "react-icons/fa";
import { BiMessageSquare } from "react-icons/bi";
import { HiDotsVertical } from "react-icons/hi";

const formatCount = (count) => {
  if (!count) return "0";
  const num = Number(count);
  if (isNaN(num)) return count;
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return num.toString();
};

const Shorts = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nextPageToken, setNextPageToken] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const observerRef = useRef(null);

  const fetchShortsData = async (token = "") => {
    if (loading) return;
    setLoading(true);

    const { items, nextPageToken: newToken } = await getShorts(token);

    setVideos((prev) => (token ? [...prev, ...items] : items));
    setNextPageToken(newToken);
    setLoading(false);
  };

  useEffect(() => {
    fetchShortsData();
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
  }, [nextPageToken, loading]);

  return (
    <div className="h-screen ml-0 lg:ml-[15%] pt-[10px] bg-gray-50 flex flex-col items-center overflow-y-scroll snap-y snap-mandatory scroll-smooth">
      {/* Render Shorts Feed */}
      {videos.map((video) => (
        <div
          key={video.id}
          className="h-[calc(100vh-10px)] w-full flex items-center justify-center gap-4 snap-center shrink-0 py-4"
        >
          {/* Video Player */}
          <div className="relative w-[340px] sm:w-[380px] h-[92vh] mt-[50px] max-h-[720px] bg-black rounded-2xl overflow-hidden shadow-xl">
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&mute=${
                isMuted ? 1 : 0
              }&loop=1&playlist=${video.id}&controls=0&modestbranding=1&rel=0`}
              title={video.title}
              className="w-full h-full object-cover"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />

            {/* Mute Button */}
            <button
              onClick={() => setIsMuted((prev) => !prev)}
              className="absolute top-4 left-4 p-2.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition backdrop-blur-md z-10"
            >
              {isMuted ? <FaVolumeMute size={18} /> : <FaVolumeUp size={18} />}
            </button>

            {/* Channel Info & Title */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white flex flex-col gap-3 z-10">
              <div className="flex items-center gap-3">
                {video.channelThumbnail ? (
                  <img
                    src={video.channelThumbnail}
                    alt={video.channelTitle}
                    className="w-9 h-9 rounded-full object-cover border border-white/20"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-slate-600" />
                )}
                <span className="font-semibold text-sm truncate">
                  @{video.channelTitle}
                </span>
                <button className="ml-auto bg-white text-black font-medium text-xs px-3 py-1.5 rounded-full hover:bg-gray-200 transition">
                  Subscribe
                </button>
              </div>

              <p className="text-sm font-normal line-clamp-2 leading-snug">
                {video.title}
              </p>
            </div>
          </div>

          {/* Action Sidebar */}
          <div className="flex flex-col items-center gap-5 text-slate-800 self-end pb-4">
            <div className="flex flex-col items-center gap-1">
              <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full transition active:scale-90">
                <FaThumbsUp size={20} />
              </button>
              <span className="text-xs font-semibold">
                {formatCount(video.likeCount)}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full transition active:scale-90">
                <FaThumbsDown size={20} />
              </button>
              <span className="text-xs font-semibold">Dislike</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full transition active:scale-90">
                <BiMessageSquare size={20} />
              </button>
              <span className="text-xs font-semibold">
                {formatCount(video.commentCount)}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full transition active:scale-90">
                <FaShare size={20} />
              </button>
              <span className="text-xs font-semibold">Share</span>
            </div>

            <button className="p-3 bg-gray-200 hover:bg-gray-300 rounded-full transition">
              <HiDotsVertical size={20} />
            </button>
          </div>
        </div>
      ))}

      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center items-center py-6 shrink-0">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Sentinel Element */}
      <div ref={observerRef} className="h-10 w-full shrink-0" />
    </div>
  );
};

export default Shorts;