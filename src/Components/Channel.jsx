import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  fetchChannelDetails,
  fetchChannelVideos,
} from "../utils/rapidapi";
import {
  formatDuration,
  formatExactDate,
  formatPublishedDate,
  formatViews,
} from "../utils/formatters";
import { useAuth } from "../context/AuthContext";

const ChannelView = ({ channelId }) => {
  const { sidebarOpen } = useAuth();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [nextPageToken, setNextPageToken] = useState("");
  const [loadingChannel, setLoadingChannel] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("videos");
  const [sortOrder, setSortOrder] = useState("date");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    let active = true;

    const loadChannel = async () => {
      try {
        setLoadingChannel(true);
        setError(null);
        const info = await fetchChannelDetails(channelId);
        if (!active) return;
        setChannel(info);

        setLoadingVideos(true);
        const res = await fetchChannelVideos({
          channelId,
          uploadsPlaylistId: info.uploadsPlaylistId,
          sort: "date",
        });
        if (!active) return;
        setVideos(res.items);
        setNextPageToken(res.nextPageToken);
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Failed to load channel.");
      } finally {
        if (active) {
          setLoadingChannel(false);
          setLoadingVideos(false);
        }
      }
    };

    if (channelId) {
      loadChannel();
    }

    return () => {
      active = false;
    };
  }, [channelId]);

  const handleSortChange = async (nextSort) => {
    if (nextSort === sortOrder || !channel) return;
    setSortOrder(nextSort);
    setLoadingVideos(true);
    const res = await fetchChannelVideos({
      channelId,
      uploadsPlaylistId: channel.uploadsPlaylistId,
      sort: nextSort,
    });
    setVideos(res.items);
    setNextPageToken(res.nextPageToken);
    setLoadingVideos(false);
  };

  const handleLoadMore = async () => {
    if (!nextPageToken || loadingMore || !channel) return;
    setLoadingMore(true);
    const res = await fetchChannelVideos({
      channelId,
      uploadsPlaylistId: channel.uploadsPlaylistId,
      sort: sortOrder,
      pageToken: nextPageToken,
    });
    setVideos((prev) => [...prev, ...res.items]);
    setNextPageToken(res.nextPageToken);
    setLoadingMore(false);
  };

  return (
    <main
      className={`min-h-screen bg-white pt-14 pb-mobile-nav md:pb-10 transition-all duration-200 ${
        sidebarOpen ? "md:ml-60" : "md:ml-[72px]"
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-3 sm:px-6">
        {error ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : loadingChannel ? (
          <div className="py-4 animate-pulse">
            <div className="h-28 sm:h-44 w-full rounded-xl bg-zinc-200" />
            <div className="mt-5 flex items-center gap-4">
              <div className="h-16 w-16 sm:h-24 sm:w-24 rounded-full bg-zinc-200 flex-shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-6 w-48 rounded bg-zinc-200" />
                <div className="h-4 w-64 rounded bg-zinc-200" />
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Channel Banner */}
            <div className="mt-2 overflow-hidden rounded-xl bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-700">
              {channel.banner ? (
                <img
                  src={`${channel.banner}=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj`}
                  alt={`${channel.title} banner`}
                  className="h-28 w-full object-cover sm:h-44 md:h-52"
                />
              ) : (
                <div className="h-20 sm:h-32 w-full" />
              )}
            </div>

            {/* Channel Header */}
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start sm:items-center gap-4">
                {channel.avatar ? (
                  <img
                    src={channel.avatar}
                    alt={channel.title}
                    className="h-16 w-16 sm:h-24 sm:w-24 flex-shrink-0 rounded-full object-cover ring-1 ring-zinc-200 bg-zinc-100"
                  />
                ) : (
                  <div className="flex h-16 w-16 sm:h-24 sm:w-24 flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-2xl font-bold text-zinc-600">
                    {channel.title?.[0]?.toUpperCase() || "Y"}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-yt-black truncate">
                    {channel.title}
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-yt-muted">
                    {channel.customUrl ? `${channel.customUrl} • ` : ""}
                    {formatViews(channel.subscriberCount)} subscribers •{" "}
                    {formatViews(channel.videoCount)} videos
                  </p>
                  {channel.description && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("about")}
                      className="mt-1.5 text-left text-xs sm:text-sm text-yt-muted line-clamp-1 hover:text-yt-black"
                    >
                      {channel.description}
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubscribed((prev) => !prev)}
                className={`self-start sm:self-center rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  subscribed
                    ? "bg-yt-surface text-yt-black hover:bg-yt-hover"
                    : "bg-yt-black text-white hover:bg-zinc-800"
                }`}
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </div>

            {/* Channel Navigation Tabs */}
            <div className="mt-5 flex items-center gap-6 border-b border-zinc-200">
              <button
                type="button"
                onClick={() => setActiveTab("videos")}
                className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
                  activeTab === "videos"
                    ? "border-yt-black text-yt-black"
                    : "border-transparent text-yt-muted hover:text-yt-black"
                }`}
              >
                Videos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("about")}
                className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
                  activeTab === "about"
                    ? "border-yt-black text-yt-black"
                    : "border-transparent text-yt-muted hover:text-yt-black"
                }`}
              >
                About
              </button>
            </div>

            {activeTab === "videos" ? (
              <div className="pt-4">
                {/* Sort Chips */}
                <div className="mb-4 flex items-center gap-2">
                  {[
                    { key: "date", label: "Latest" },
                    { key: "popular", label: "Popular" },
                  ].map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => handleSortChange(chip.key)}
                      className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                        sortOrder === chip.key
                          ? "bg-yt-black text-white"
                          : "bg-yt-surface text-yt-black hover:bg-yt-hover"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {loadingVideos ? (
                  <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="space-y-2.5 animate-pulse">
                        <div className="aspect-video w-full rounded-xl bg-zinc-200" />
                        <div className="h-4 w-full rounded bg-zinc-200" />
                        <div className="h-3 w-2/3 rounded bg-zinc-200" />
                      </div>
                    ))}
                  </div>
                ) : videos.length === 0 ? (
                  <div className="py-16 text-center text-sm text-yt-muted">
                    This channel has no public videos.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {videos.map((video) => {
                        const thumbUrl =
                          video?.snippet?.thumbnails?.high?.url ||
                          video?.snippet?.thumbnails?.medium?.url ||
                          video?.snippet?.thumbnails?.default?.url;
                        const duration = video?.contentDetails?.duration;

                        return (
                          <Link
                            key={video.id}
                            to={`/video/${video.id}`}
                            className="group flex flex-col"
                          >
                            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-100">
                              <img
                                src={thumbUrl}
                                alt={video?.snippet?.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                              {duration && (
                                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-white">
                                  {formatDuration(duration)}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-2.5 line-clamp-2 text-sm font-semibold leading-snug text-yt-black">
                              {video?.snippet?.title}
                            </h3>
                            <p className="mt-1 text-xs text-yt-muted">
                              {formatViews(video?.statistics?.viewCount)} views
                              {video?.snippet?.publishedAt
                                ? ` • ${formatPublishedDate(video.snippet.publishedAt)}`
                                : ""}
                            </p>
                          </Link>
                        );
                      })}
                    </div>

                    {nextPageToken && (
                      <div className="mt-8 flex justify-center">
                        <button
                          type="button"
                          onClick={handleLoadMore}
                          disabled={loadingMore}
                          className="rounded-full bg-yt-surface px-6 py-2.5 text-sm font-semibold text-yt-black transition-colors hover:bg-yt-hover disabled:opacity-50"
                        >
                          {loadingMore ? "Loading..." : "Load more videos"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              /* About Tab */
              <div className="mt-5 grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2 rounded-xl bg-yt-surface p-4 sm:p-6">
                  <h2 className="text-base font-bold text-yt-black mb-2">
                    Description
                  </h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800">
                    {channel.description || "No channel description provided."}
                  </p>
                </div>

                <div className="rounded-xl bg-yt-surface p-4 sm:p-6 space-y-3 h-fit">
                  <h2 className="text-base font-bold text-yt-black">
                    Channel details
                  </h2>
                  <div className="text-sm text-zinc-700 space-y-2">
                    <p>
                      <span className="text-yt-muted">Joined: </span>
                      {formatExactDate(channel.publishedAt) || "N/A"}
                    </p>
                    <p>
                      <span className="text-yt-muted">Total views: </span>
                      {Number(channel.viewCount || 0).toLocaleString()}
                    </p>
                    <p>
                      <span className="text-yt-muted">Subscribers: </span>
                      {formatViews(channel.subscriberCount)}
                    </p>
                    {channel.country && (
                      <p>
                        <span className="text-yt-muted">Country: </span>
                        {channel.country}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};

const Channel = () => {
  const { channelId } = useParams();
  return <ChannelView key={channelId} channelId={channelId} />;
};

export default Channel;
