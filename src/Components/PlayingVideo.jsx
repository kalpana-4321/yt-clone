import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ReactPlayer from "react-player";
import {
  AiOutlineLike,
  AiFillLike,
  AiOutlineDislike,
  AiOutlineShareAlt,
  AiOutlineCheck,
} from "react-icons/ai";
import { fetchData } from "../utils/rapidapi";
import {
  formatExactDate,
  formatPublishedDate,
  formatViews,
} from "../utils/formatters";
import SuggestedVideo from "./SuggestedVideo";
import CommentSection from "./CommentSection";

const PlayingVideoView = ({ id }) => {
  const [video, setVideo] = useState(null);
  const [channelDetails, setChannelDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [liked, setLiked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    let active = true;
    const fetchVideoDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchData(id);
        if (!active) return;
        setVideo(res.data.items[0]);
        setChannelDetails(res.channelDetails);
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Failed to load video.");
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) {
      fetchVideoDetails();
    }

    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const baseLikes = Number(video?.statistics?.likeCount || 0);
  const displayLikes = liked ? baseLikes + 1 : baseLikes;

  return (
    <main className="min-h-screen bg-white pt-14 pb-mobile-nav md:pb-10">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 lg:flex-row lg:px-6 lg:py-5">
        {/* Main Left Column (Video Player + Metadata + Comments) */}
        <div className="flex w-full flex-col lg:flex-1 lg:min-w-0">
          {/* Video Player Container (edge-to-edge on mobile, rounded on sm+) */}
          <div className="aspect-video w-full overflow-hidden bg-black sm:rounded-xl sm:shadow-md">
            <ReactPlayer
              src={`https://www.youtube.com/watch?v=${id}`}
              height="100%"
              width="100%"
              controls
              playing={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              muted={true}
            />
          </div>

          {error ? (
            <div className="mx-3 mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:mx-0">
              {error}
            </div>
          ) : loading ? (
            <div className="space-y-3 px-3 pt-4 sm:px-0 animate-pulse">
              <div className="h-6 w-4/5 rounded bg-zinc-200" />
              <div className="flex items-center gap-3 pt-1">
                <div className="h-10 w-10 rounded-full bg-zinc-200" />
                <div className="h-4 w-36 rounded bg-zinc-200" />
              </div>
              <div className="h-24 w-full rounded-xl bg-zinc-200" />
            </div>
          ) : (
            <div className="px-3 sm:px-0">
              {/* Video Title */}
              <h1 className="mt-3 text-base font-bold leading-snug text-yt-black sm:mt-4 sm:text-xl">
                {video?.snippet?.title}
              </h1>

              {/* Channel Info & Action Buttons Bar */}
              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                {/* Channel Info + Subscribe */}
                <div className="flex items-center justify-between gap-3 sm:justify-start">
                  <Link
                    to={
                      video?.snippet?.channelId
                        ? `/channel/${video.snippet.channelId}`
                        : "#"
                    }
                    className="flex items-center gap-3 min-w-0 group"
                  >
                    {channelDetails?.thumbnails ? (
                      <img
                        src={channelDetails.thumbnails}
                        alt={video?.snippet?.channelTitle || "Channel"}
                        className="h-10 w-10 flex-shrink-0 rounded-full object-cover bg-zinc-200"
                      />
                    ) : (
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-600">
                        {video?.snippet?.channelTitle?.[0]?.toUpperCase() || "Y"}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="truncate text-sm font-semibold text-yt-black group-hover:underline">
                        {video?.snippet?.channelTitle}
                      </span>
                      <span className="text-xs text-yt-muted">
                        {formatViews(channelDetails?.subscriberCount)} subscribers
                      </span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSubscribed((prev) => !prev)}
                    className={`flex-shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                      subscribed
                        ? "bg-yt-surface text-yt-black hover:bg-yt-hover"
                        : "bg-yt-black text-white hover:bg-zinc-800"
                    }`}
                  >
                    {subscribed ? "Subscribed" : "Subscribe"}
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
                  <div className="flex items-center rounded-full bg-yt-surface text-sm font-medium text-yt-black">
                    <button
                      type="button"
                      onClick={() => setLiked((prev) => !prev)}
                      className="flex items-center gap-1.5 rounded-l-full px-3.5 py-2 transition-colors hover:bg-yt-hover"
                    >
                      {liked ? (
                        <AiFillLike className="text-lg text-yt-black" />
                      ) : (
                        <AiOutlineLike className="text-lg" />
                      )}
                      <span className="text-xs sm:text-sm font-semibold">
                        {formatViews(displayLikes)}
                      </span>
                    </button>
                    <div className="h-5 w-px bg-zinc-300" />
                    <button
                      type="button"
                      aria-label="Dislike"
                      className="rounded-r-full px-3 py-2 transition-colors hover:bg-yt-hover"
                    >
                      <AiOutlineDislike className="text-lg" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-1.5 rounded-full bg-yt-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-yt-black transition-colors hover:bg-yt-hover"
                  >
                    {copied ? (
                      <>
                        <AiOutlineCheck className="text-lg text-green-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <AiOutlineShareAlt className="text-lg" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Video Description Box */}
              <div
                onClick={() => setShowFullDescription((prev) => !prev)}
                className="mt-3 cursor-pointer rounded-xl bg-yt-surface p-3 text-sm text-yt-black transition-colors hover:bg-yt-hover/70"
              >
                <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-yt-black">
                  <span>{formatViews(video?.statistics?.viewCount)} views</span>
                  <span>•</span>
                  <span>
                    {showFullDescription
                      ? formatExactDate(video?.snippet?.publishedAt)
                      : formatPublishedDate(video?.snippet?.publishedAt)}
                  </span>
                </div>

                <p
                  className={`whitespace-pre-line text-[13px] leading-relaxed text-zinc-800 ${
                    showFullDescription ? "" : "line-clamp-3"
                  }`}
                >
                  {video?.snippet?.description || "No description provided."}
                </p>

                <span className="mt-1.5 block text-xs font-semibold text-yt-black">
                  {showFullDescription ? "Show less" : "...more"}
                </span>
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="mt-5 px-3 sm:px-0">
            <CommentSection videoid={id} />
          </div>
        </div>

        {/* Right Sidebar (YouTube-style Recommendations) */}
        <div className="w-full px-3 sm:px-0 lg:w-[360px] xl:w-[400px] lg:flex-shrink-0">
          <SuggestedVideo
            videoid={id}
            currentChannelTitle={video?.snippet?.channelTitle}
          />
        </div>
      </div>
    </main>
  );
};

const PlayingVideo = () => {
  const { id } = useParams();
  return <PlayingVideoView key={id} id={id} />;
};

export default PlayingVideo;
