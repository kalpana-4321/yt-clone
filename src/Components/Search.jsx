import React, { useEffect, useState } from "react";
import { searchVideo } from "../utils/rapidapi"; // or serchVideo from your utils
import { useParams, Link } from "react-router-dom";
import { formatPublishedDate } from "./Videos";
import { formatDuration } from "./Videos";
import { formatViews } from "./PlayingVideo";

const Search = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const { searchQuery } = useParams();

  const fetchSearch = async () => {
    setLoading(true);
    const data = await searchVideo(searchQuery);
    setVideos(data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (searchQuery) {
      fetchSearch();
    }
  }, [searchQuery]); // Re-run search if URL param changes

  return (
    <div className="min-h-screen ml-[15%] pt-[50px]  text-black">
      {/* Header Info */}
      {/* <div className="max-w-6xl mx-auto mb-6">
        <h1 className="text-xl md:text-2xl font-bold">
          Search results for: <span className="text-red-500">"{searchQuery}"</span>
        </h1>
      </div> */}

      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        {/* Loading Skeleton */}
        {loading &&
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col md:flex-row gap-4 animate-pulse"
            >
              {/* Thumbnail Skeleton */}
              <div className="w-full md:w-80 h-48  rounded-xl flex-shrink-0" />

              {/* Details Skeleton */}
              <div className="flex-1 space-y-3 py-2">
                <div className="h-5 bg-gray-800 rounded w-3/4" />
                <div className="h-4 bg-gray-800 rounded w-1/2" />
                <div className="h-4 bg-gray-800 rounded w-1/4" />
                <div className="h-3 bg-gray-800 rounded w-full mt-4" />
              </div>
            </div>
          ))}

        {/* Empty State */}
        {!loading && videos.length === 0 && (
          <div className="text-center py-20">
            <h2 className="text-xl text-gray-400 font-medium">
              No results found for "{searchQuery}".
            </h2>
            <p className="text-gray-500 mt-2">
              Try searching with different keywords.
            </p>
          </div>
        )}

        {/* Video Results List */}
        {!loading &&
          videos.map((video) => (
            <Link
              to={`/video/${video.id}`}
              key={video.id}
              className="flex flex-col md:flex-row gap-4 group  p-2 rounded-xl transition duration-200"
            >
              {/* Thumbnail Container */}
              <div className="relative w-full md:w-[28rem] h-[17rem] flex-shrink-0 overflow-hidden rounded-xl ">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  loading="lazy"
                />
                <span className="absolute bottom-2 right-2 rounded bg-black px-2 py-1 text-xs font-semibold text-white">
                  {formatDuration(video?.duration)}
                </span>
              </div>

              {/* Video Info */}
              <div className="flex flex-col justify-start flex-1 py-1">
                <h2 className="text-lg md:text-xl font-sans line-clamp-2   transition">
                  {video.title}
                </h2>

                <div className="text-xs text-gray-600 mt-2 flex flex-col-reverse gap-2">
                  {/* Channel Avatar + Title Row */}
                  <div className="flex items-center gap-2 my-1">
                    {video.channelThumbnail ? (
                      <img
                        src={video.channelThumbnail}
                        alt={video.channelTitle}
                        className="h-6 w-6 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-gray-300 flex-shrink-0" />
                    )}
                    <span className="font-medium text-gray-700 hover:text-black transition">
                      {video.channelTitle}
                    </span>
                  </div>

                  {/* Views & Formatted Date Meta Row */}
                  <div className="flex items-center gap-1 text-gray-500 font-normal">
                    <span>{formatViews(video?.viewCount)} views</span>
                    {video.uploadedDate && (
                      <>
                        <span>•</span>
                        <span>{formatPublishedDate(video.uploadedDate)}</span>
                      </>
                    )}
                  </div>
                </div>

                {video.description && (
                  <p className="text-sm text-black mt-3 line-clamp-3 hidden md:block">
                    {video.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
};

export default Search;
