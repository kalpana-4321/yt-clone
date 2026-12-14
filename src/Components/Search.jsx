import { useEffect, useState } from "react";
import { searchVideo } from "../utils/rapidapi";
import { useParams, Link } from "react-router-dom";
import {
  formatDuration,
  formatPublishedDate,
  formatViews,
} from "../utils/formatters";
import { useAuth } from "../context/AuthContext";

const Search = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const { searchQuery } = useParams();
  const { sidebarOpen } = useAuth();

  useEffect(() => {
    let active = true;
    const fetchSearch = async () => {
      setLoading(true);
      const decodedQuery = decodeURIComponent(searchQuery || "");
      const data = await searchVideo(decodedQuery);
      if (active) {
        setVideos(data || []);
        setLoading(false);
      }
    };

    if (searchQuery) {
      fetchSearch();
    }

    return () => {
      active = false;
    };
  }, [searchQuery]);

  return (
    <main
      className={`min-h-screen bg-white pt-16 pb-mobile-nav md:pb-8 px-3 sm:px-6 transition-all duration-200 ${
        sidebarOpen ? "md:ml-60" : "md:ml-[72px]"
      }`}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 py-2">
        {/* Loading Skeleton */}
        {loading &&
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 md:flex-row md:gap-4 animate-pulse"
            >
              <div className="aspect-video w-full flex-shrink-0 rounded-xl bg-zinc-200 md:w-80 lg:w-96" />
              <div className="flex-1 space-y-2.5 py-1">
                <div className="h-5 w-3/4 rounded bg-zinc-200" />
                <div className="h-4 w-1/2 rounded bg-zinc-200" />
                <div className="h-4 w-1/3 rounded bg-zinc-200" />
                <div className="hidden h-3 w-full rounded bg-zinc-200 md:block mt-3" />
              </div>
            </div>
          ))}

        {/* Empty State */}
        {!loading && videos.length === 0 && (
          <div className="py-20 text-center">
            <h2 className="text-lg font-medium text-yt-black">
              No results found for &ldquo;{decodeURIComponent(searchQuery || "")}&rdquo;
            </h2>
            <p className="mt-1.5 text-sm text-yt-muted">
              Try searching with different keywords.
            </p>
          </div>
        )}

        {/* Video Results List */}
        {!loading &&
          videos.map((video) => (
            <div
              key={video.id}
              className="group flex flex-col gap-3 rounded-xl p-1.5 -mx-1.5 transition-colors hover:bg-zinc-100/70 md:flex-row md:gap-4"
            >
              {/* Thumbnail Container */}
              <Link
                to={`/video/${video.id}`}
                className="relative aspect-video w-full flex-shrink-0 overflow-hidden rounded-xl bg-zinc-100 md:w-80 lg:w-96"
              >
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                {video.duration && (
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-white">
                    {formatDuration(video.duration)}
                  </span>
                )}
              </Link>

              {/* Video Info */}
              <div className="flex flex-1 flex-col justify-start min-w-0 py-0.5">
                <Link to={`/video/${video.id}`}>
                  <h2 className="line-clamp-2 text-base font-semibold leading-snug text-yt-black md:text-lg">
                    {video.title}
                  </h2>
                </Link>

                <div className="mt-1 flex items-center gap-1 text-xs text-yt-muted">
                  <span>{formatViews(video.viewCount)} views</span>
                  {video.uploadedDate && (
                    <>
                      <span>•</span>
                      <span>{formatPublishedDate(video.uploadedDate)}</span>
                    </>
                  )}
                </div>

                {/* Channel Avatar + Title Row */}
                <Link
                  to={
                    video.channelId
                      ? `/channel/${video.channelId}`
                      : `/video/${video.id}`
                  }
                  className="my-2 inline-flex w-fit items-center gap-2 group/channel"
                >
                  {video.channelThumbnail ? (
                    <img
                      src={video.channelThumbnail}
                      alt={video.channelTitle}
                      className="h-6 w-6 flex-shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-semibold text-zinc-600">
                      {video.channelTitle?.[0]?.toUpperCase() || "Y"}
                    </div>
                  )}
                  <span className="truncate text-xs font-medium text-yt-muted group-hover/channel:text-yt-black">
                    {video.channelTitle}
                  </span>
                </Link>

                {video.description && (
                  <Link to={`/video/${video.id}`}>
                    <p className="mt-1 hidden line-clamp-2 text-xs text-yt-muted md:block">
                      {video.description}
                    </p>
                  </Link>
                )}
              </div>
            </div>
          ))}
      </div>
    </main>
  );
};

export default Search;
