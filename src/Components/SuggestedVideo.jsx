import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { suggestedVideo } from '../utils/rapidapi';
import {formatViews} from "./PlayingVideo";
import { formatPublishedDate } from './Videos';
import {formatDuration} from './Videos'

const SuggestedVideo = ({ videoid }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuggested = async () => {
      setLoading(true);
      const data = await suggestedVideo(videoid);
      
      // RapidAPI endpoints usually return array under `contents` or `items`
      const videoItems = data
      setVideos(videoItems);
      debugger
      setLoading(false);
    };

    if (videoid) {
      fetchSuggested();
    }
  }, [videoid]);

  if (loading) {
    return (
      <div className="flex flex-col gap-3 w-full max-w-[400px]">
        {/* Simple Skeleton Loader */}
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-2 animate-pulse">
            <div className="w-[120px] sm:w-[168px] aspect-video bg-gray-200 dark:bg-zinc-800 rounded-lg flex-shrink-0" />
            <div className="flex flex-col gap-2 flex-grow pt-1">
              <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-full" />
              <div className="h-3 bg-gray-200 dark:bg-zinc-800 rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <aside className="flex flex-col gap-3 w-full max-w-[600px] font-sans">
      {videos.map((item, index) => {
        // Handle variable RapidAPI video payload shapes safely
        const video =  item;
        const id = videoid 

        if (!id) return null;
        const publishedAt=video?.publishedAt

        const title = video?.title 
        const channel = video?.channelTitle;
        const thumbnail = video?.thumbnail
        const views = video?.viewCount;

        return (
          <Link
            key={id || index}
            to={`/video/${id}`}
            className="flex gap-2 group hover:bg-black/5 dark:hover:bg-white/10 p-1 rounded-xl transition-colors duration-150"
          >
            {/* Thumbnail */}
            <div className="relative flex-shrink-0 w-[120px] sm:w-[168px] aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-zinc-800">
              <img
                src={thumbnail}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
               <span className="absolute bottom-2 right-2 rounded bg-black px-2 py-1 text-xs font-semibold text-white">
                    {formatDuration(video?.duration)}
                  </span>
            </div>

            {/* Metadata */}
            <div className="flex flex-col min-w-0 pt-0.5">
              {/* 2-line title clamp */}
              <h4 className="text-sm font-medium text-gray-900 dark:text-zinc-100 line-clamp-2 leading-tight mb-1">
                {title}
              </h4>
              
              {/* Channel name */}
              <p className="text-xs text-gray-600 dark:text-zinc-400 truncate leading-snug">
                {channel}
              </p>
              
              {/* View count */}
              {views && (
                <p className="text-xs text-gray-500 dark:text-zinc-500 truncate leading-snug">
                  {`${formatViews(views)} views`}
                    <br></br>
                   {formatPublishedDate(video?.publishedAt)}
                  {/* {typeof views === 'number' ? `${views.toLocaleString()} views` : `${views} views`} */}
                </p>
              )}
               
            </div>
          </Link>
        );
      })}
    </aside>
  );
};

export default SuggestedVideo;