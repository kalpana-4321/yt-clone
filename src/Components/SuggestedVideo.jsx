import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { suggestedVideo } from "../utils/rapidapi";
import {
  formatDuration,
  formatPublishedDate,
  formatViews,
} from "../utils/formatters";

const SuggestedVideo = ({ videoid, currentChannelTitle }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(Boolean(videoid));
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    let active = true;
    const fetchSuggested = async () => {
      setLoading(true);
      setActiveFilter("all");
      const data = await suggestedVideo(videoid);
      if (active) {
        setVideos(data || []);
        setLoading(false);
      }
    };

    if (videoid) {
      fetchSuggested();
    }

    return () => {
      active = false;
    };
  }, [videoid]);

  const hasSameChannel = useMemo(
    () => videos.some((v) => v.isSameChannel),
    [videos]
  );

  const filteredVideos = useMemo(() => {
    if (activeFilter === "related") {
      return videos.filter((v) => v.recommendationType === "related");
    }
    if (activeFilter === "popular") {
      return videos.filter((v) => v.recommendationType === "popular");
    }
    if (activeFilter === "channel") {
      return videos.filter((v) => v.isSameChannel);
    }
    return videos;
  }, [videos, activeFilter]);

  if (loading) {
    return (
      <div className="flex flex-col gap-3 w-full">
        <div className="flex gap-2 mb-1">
          {[60, 76, 84].map((w, i) => (
            <div
              key={i}
              style={{ width: w }}
              className="h-8 rounded-lg bg-zinc-200 animate-pulse"
            />
          ))}
        </div>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-2.5 animate-pulse">
            <div className="w-full sm:w-[168px] aspect-video bg-zinc-200 rounded-xl flex-shrink-0" />
            <div className="flex flex-col gap-2 flex-grow pt-0.5">
              <div className="h-4 bg-zinc-200 rounded w-full" />
              <div className="h-3.5 bg-zinc-200 rounded w-3/4" />
              <div className="h-3 bg-zinc-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const filterChips = [
    { key: "all", label: "All" },
    { key: "related", label: "Related" },
    { key: "popular", label: "Discover" },
    ...(hasSameChannel
      ? [
          {
            key: "channel",
            label: currentChannelTitle
              ? `From ${currentChannelTitle}`
              : "From this channel",
          },
        ]
      : []),
  ];

  return (
    <aside className="flex flex-col gap-3 w-full font-sans">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-yt-black lg:hidden">Up next</h3>
      </div>

      {/* Recommendation Filter Chips */}
      {videos.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          {filterChips.map((chip) => {
            const isActive = activeFilter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setActiveFilter(chip.key)}
                className={`flex-none rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-yt-black text-white"
                    : "bg-yt-surface text-yt-black hover:bg-yt-hover"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      )}

      {filteredVideos.length === 0 ? (
        <div className="rounded-xl bg-yt-surface p-6 text-center text-sm text-yt-muted">
          No recommendations available for this filter.
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:gap-2.5">
          {filteredVideos.map((video) => {
            if (!video?.id) return null;

            return (
              <div
                key={video.id}
                className="flex flex-col sm:flex-row gap-2.5 group hover:bg-zinc-100/80 p-1.5 -mx-1.5 rounded-xl transition-colors duration-150"
              >
                {/* Thumbnail */}
                <Link
                  to={`/video/${video.id}`}
                  className="relative flex-shrink-0 w-full sm:w-[168px] aspect-video rounded-xl overflow-hidden bg-zinc-100"
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  {video.duration && (
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-white tracking-tight">
                      {formatDuration(video.duration)}
                    </span>
                  )}
                </Link>

                {/* Metadata */}
                <div className="flex gap-2.5 sm:gap-0 min-w-0 flex-1">
                  {/* Channel avatar visible on mobile card view */}
                  {video.channelThumbnail && (
                    <Link
                      to={
                        video.channelId
                          ? `/channel/${video.channelId}`
                          : `/video/${video.id}`
                      }
                      className="flex-shrink-0 sm:hidden mt-0.5"
                    >
                      <img
                        src={video.channelThumbnail}
                        alt={video.channelTitle}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    </Link>
                  )}
                  <div className="flex flex-col min-w-0 flex-1">
                    <Link to={`/video/${video.id}`}>
                      <h4 className="text-sm font-semibold text-yt-black line-clamp-2 leading-snug mb-1">
                        {video.title}
                      </h4>
                    </Link>
                    <Link
                      to={
                        video.channelId
                          ? `/channel/${video.channelId}`
                          : `/video/${video.id}`
                      }
                      className="text-xs text-yt-muted hover:text-yt-black truncate leading-snug"
                    >
                      {video.channelTitle}
                    </Link>
                    <Link
                      to={`/video/${video.id}`}
                      className="text-xs text-yt-muted truncate leading-snug mt-0.5"
                    >
                      {formatViews(video.viewCount)} views
                      {video.publishedAt
                        ? ` • ${formatPublishedDate(video.publishedAt)}`
                        : ""}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
};

export default SuggestedVideo;
