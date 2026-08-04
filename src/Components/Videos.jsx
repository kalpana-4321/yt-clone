import React from "react";
import { Link } from "react-router-dom";

const Videos = ({ loading, data, channelThumbnails }) => {
  debugger
   const getthumbnails=(channelId)=>{
    const thumbnails=channelThumbnails[channelId] 
    debugger
    return thumbnails
   }
  return (
    <div className="ml-[15%] px-5 pb-5 pt-[30px]">
      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-10">
          <p className="text-lg">Loading...</p>
        </div>
      )}

      {/* No Data */}
      {!loading && data?.length === 0 && (
        <div className="flex justify-center py-10">
          <p className="text-lg">No videos found.</p>
        </div>
      )}

      {/* Video Grid */}
      {!loading && data?.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 ">
          {data.map((item, index) => {
            const video = item;

            return (
              <Link
                to={`/video/${video?.id}`}
                key={video?.id || index}
                className="cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={video?.snippet.thumbnails?.high?.url}
                    alt={video?.snippet.title}
                    className="h-48 w-full object-cover transition-transform duration-300 hover:scale-105"
                  />

                  {/* Video Duration */}
                  <span className="absolute bottom-2 right-2 rounded bg-black px-2 py-1 text-xs font-semibold text-white">
                    {formatDuration(video?.contentDetails.duration)}
                  </span>
                </div>

                {/* Video Information */}
                <div className="mt-3 flex gap-3">
                  {/* Channel Avatar */}
                  <img
                    src={getthumbnails(video?.snippet.channelId)}
                    alt={video?.author?.title}
                    className="h-10 w-10 rounded-full object-cover"
                  />

                  {/* Text */}
                  <div className="flex-1">
                    {/* Video Title */}
                    <h2 className="line-clamp-2 text-base font-semibold leading-5">
                      {video?.snippet.title}
                    </h2>

                    {/* Channel Name */}
                    <p className="mt-2 text-sm text-gray-600">
                      {video?.snippet?.channelTitle}
                    </p>

                    {/* Views and Published Time */}
                    <p className="text-sm text-gray-600">
                      {formatViews(video?.statistics?.viewCount)} views •{" "}
                      {formatPublishedDate(video?.snippet.publishedAt)}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* Format Video Duration */
 export function formatDuration(duration) {
  if (!duration) return "0:00";

  // Regex to extract Hours, Minutes, and Seconds from ISO 8601 duration
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = duration.match(regex);

  if (!matches) return "0:00";

  const hours = parseInt(matches[1] || 0, 10);
  const minutes = parseInt(matches[2] || 0, 10);
  const secs = parseInt(matches[3] || 0, 10);

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  }

  return `${minutes}:${String(secs).padStart(2, "0")}`;
}



/* Format Views */
function formatViews(views) {
  if (!views) return "0";

  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M`;
  }

  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}K`;
  }

  return views;
}
  
  


    export const formatPublishedDate = (isoString) => {

  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Usage: formatPublishedDate(video?.snippet?.publishedAt) -> "Jul 28, 2026"

export default Videos;