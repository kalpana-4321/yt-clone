import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchData } from "../utils/rapidapi";
import ReactPlayer from "react-player";
import { AiOutlineLike } from "react-icons/ai";
import SuggestedVideo from "./SuggestedVideo";
import { formatPublishedDate } from "./Videos";
import CommentSection from "./CommentSection";

const PlayingVideo = () => {
  const [video, setVideo] = useState(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const { id } = useParams();
  const [videoId, setVideoId] = useState(``);
  const [channelDetails, setChannelDetails] = useState(null);

  useEffect(() => {
    fetchVideoDetails();
  }, [id]);

  const fetchVideoDetails = () => {
    fetchData(`${id}`).then((res) => {
      console.log(res);

      const video = res.data.items[0];
      setVideo(video);
      setVideoId(video.id);
      setChannelDetails(res.channelDeatils);
    });
  };

  

  return (
    <div className="flex justify-center flex-row h-[calc(100%-56px)] pt-16 ml-0 lg:ml-56 bg-white min-h-screen">
      <div className="w-full max-w-[1280px] flex flex-col lg:flex-row px-4 py-4 gap-6">
        
        {/* Main Left Column (Video Player + Metadata + Comments) */}
        <div className="flex flex-col w-full lg:w-[calc(100%-350px)] xl:w-[calc(100%-400px)]">
          {/* Video Player Container */}
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-black shadow-md">
            <ReactPlayer
              src={`https://www.youtube.com/watch?v=${videoId || id}`}
              height="100%"
              width="100%"
              controls
              playing={true}
              muted={true}
            />
          </div>

          {/* Video Title */}
          <h1 className="text-xl font-bold mt-4 line-clamp-2 text-slate-900">
            {video?.snippet.title}
          </h1>

          {/* Channel Info & Action Buttons Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3">
            {/* Channel Info */}
            <div className="flex items-center gap-3">
              <img
                src={
                  channelDetails?.thumbnails || "https://via.placeholder.com/40"
                }
                alt={video?.author?.title}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-slate-900 leading-4">
                  {video?.snippet.channelTitle}
                </span>
                <span className="text-xs text-slate-500 mt-0.5">
                  {formatViews(channelDetails?.subscriberCount) ||
                    "428K subscribers"}
                </span>
              </div>
              <button className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium text-sm rounded-full transition-colors">
                Subscribe
              </button>
            </div>

            {/* Action Buttons (Likes / Views) */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-full text-sm font-semibold text-slate-800 cursor-pointer transition-colors">
                <AiOutlineLike className="text-lg" />
                <span>
                  {formatViews(
                    video?.statistics?.likeCount ||
                      video?.statistics?.viewCount
                  )}{" "}
                  Likes
                </span>
              </div>
            </div>
          </div>

          {/* Video Description Box */}
          <div
            onClick={() => setShowFullDescription(!showFullDescription)}
            className="mt-4 p-3 bg-slate-100 hover:bg-slate-200/80 rounded-xl cursor-pointer transition-all text-sm text-slate-800"
          >
            <div className="font-semibold text-xs text-slate-600 mb-1">
              {formatViews(video?.statistics?.viewCount)} Views •{" "}
              {formatPublishedDate(video?.snippet.publishedAt) ||
                "Recently uploaded"}
            </div>

            <p
              className={`whitespace-pre-line ${
                showFullDescription ? "" : "line-clamp-3"
              }`}
            >
              {video?.snippet.description || "No description provided."}
            </p>

            <span className="text-xs font-semibold text-slate-600 mt-2 block">
              {showFullDescription ? "Show less" : "...more"}
            </span>
          </div>

          {/* Comment Section (Now positioned strictly under the video player) */}
          <div className="mt-6">
            <CommentSection videoid={videoId || id} />
          </div>
        </div>

        {/* Right Sidebar (Suggested / Related Videos) */}
        <div className="w-full lg:w-[350px] xl:w-[400px] flex flex-col gap-3">
          <SuggestedVideo videoid={videoId || id} />
        </div>

      </div>
    </div>
  );
};
 
 export const formatViews = (views) => {
    if (!views) return "0";
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views;
  };

export default PlayingVideo;