import { Link } from "react-router-dom";
import {
  formatDuration,
  formatPublishedDate,
  formatViews,
} from "../utils/formatters";

const Videos = ({ loading, data, channelThumbnails = {} }) => {
  const getThumbnail = (channelId) => channelThumbnails[channelId] || "";

  return (
    <div className="pt-3 pb-4">
      {/* Skeleton Loading Grid */}
      {loading && (
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-3 animate-pulse">
              <div className="aspect-video w-full rounded-xl bg-zinc-200" />
              <div className="flex gap-3">
                <div className="h-9 w-9 flex-shrink-0 rounded-full bg-zinc-200" />
                <div className="flex-1 space-y-2 py-0.5">
                  <div className="h-4 w-full rounded bg-zinc-200" />
                  <div className="h-4 w-3/4 rounded bg-zinc-200" />
                  <div className="h-3 w-1/2 rounded bg-zinc-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Data */}
      {!loading && data?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-base font-medium text-yt-black">No videos found.</p>
          <p className="mt-1 text-sm text-yt-muted">
            Try selecting a different category or refreshing.
          </p>
        </div>
      )}

      {/* Video Grid */}
      {!loading && data?.length > 0 && (
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.map((video, index) => {
            const videoId =
              typeof video?.id === "string"
                ? video.id
                : video?.id?.videoId || "";
            if (!videoId) return null;

            const channelId = video?.snippet?.channelId;
            const channelAvatar = getThumbnail(channelId);
            const thumbUrl =
              video?.snippet?.thumbnails?.high?.url ||
              video?.snippet?.thumbnails?.medium?.url ||
              video?.snippet?.thumbnails?.default?.url;
            const duration = video?.contentDetails?.duration;

            return (
              <div
                key={`${videoId}-${index}`}
                className="group flex flex-col"
              >
                {/* Thumbnail */}
                <Link
                  to={`/video/${videoId}`}
                  className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-100"
                >
                  <img
                    src={thumbUrl}
                    alt={video?.snippet?.title || "Video thumbnail"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  {duration && (
                    <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-white">
                      {formatDuration(duration)}
                    </span>
                  )}
                </Link>

                {/* Video Information */}
                <div className="mt-3 flex gap-3">
                  {/* Channel Avatar -> Channel Page */}
                  <Link
                    to={channelId ? `/channel/${channelId}` : `/video/${videoId}`}
                    className="flex-shrink-0"
                  >
                    {channelAvatar ? (
                      <img
                        src={channelAvatar}
                        alt={video?.snippet?.channelTitle || "Channel"}
                        loading="lazy"
                        className="h-9 w-9 rounded-full object-cover bg-zinc-200 hover:opacity-90"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600">
                        {video?.snippet?.channelTitle?.[0]?.toUpperCase() || "Y"}
                      </div>
                    )}
                  </Link>

                  {/* Text */}
                  <div className="min-w-0 flex-1">
                    <Link to={`/video/${videoId}`}>
                      <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-yt-black sm:text-[15px]">
                        {video?.snippet?.title}
                      </h2>
                    </Link>

                    <Link
                      to={channelId ? `/channel/${channelId}` : `/video/${videoId}`}
                      className="mt-1 block truncate text-xs text-yt-muted hover:text-yt-black sm:text-[13px]"
                    >
                      {video?.snippet?.channelTitle}
                    </Link>

                    <Link
                      to={`/video/${videoId}`}
                      className="block text-xs text-yt-muted sm:text-[13px]"
                    >
                      {formatViews(video?.statistics?.viewCount)} views
                      {video?.snippet?.publishedAt
                        ? ` • ${formatPublishedDate(video.snippet.publishedAt)}`
                        : ""}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Videos;
