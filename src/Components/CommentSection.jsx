import React, { useEffect, useState } from "react";
import { fetchVideoComments } from "../utils/CommentsApi";
// import { ThumbsUp, MessageSquare } from "lucide-react";
import { FaThumbsUp,  } from "react-icons/fa";
import { BiMessageSquare } from "react-icons/bi";
 // npm install lucide-react (or use your preferred icons)

const CommentSection = ({ videoid }) => {
  const [comments, setcomments] = useState([]);
  const [loading, setloading] = useState(false);

  const fetchComment = async () => {
    if (!videoid) return;
    setloading(true);
    const data = await fetchVideoComments(videoid);
    setcomments(data || []);
    setloading(false);
  };

  useEffect(() => {
    fetchComment();
  }, [videoid]);

  return (
    <div className="w-full max-w-5xl mx-auto my-6 text-gray-900 dark:text-white px-2 sm:px-4">
      {/* Header showing total loaded comments */}
      <div className="flex items-center gap-3 mb-6">
        <BiMessageSquare className="w-5 h-5 md:w-6 md:h-6 text-red-500" />
        <h2 className="text-lg md:text-xl font-bold">
          {comments.length} Comments
        </h2>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="flex flex-col gap-5 animate-pulse">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-start gap-3 md:gap-4">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-gray-300 dark:bg-gray-700 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-full" />
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && comments.length === 0 && (
        <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-6 text-center text-gray-500 dark:text-gray-400">
          No comments available or comments are disabled for this video.
        </div>
      )}

      {/* Comments List */}
      {!loading && comments.length > 0 && (
        <div className="flex flex-col gap-6">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="flex items-start gap-3 sm:gap-4 group hover:bg-gray-50 dark:hover:bg-gray-800/40 p-2 rounded-xl transition-colors duration-150"
            >
              {/* Author Avatar */}
              <img
                src={
                  comment.authorImage ||
                  "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt={comment.authorName}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover flex-shrink-0 mt-0.5"
                loading="lazy"
              />

              {/* Comment Content Body */}
              <div className="flex-1 min-w-0 text-sm md:text-base">
                {/* Author Name & Uploaded Time */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-xs sm:text-sm text-gray-800 dark:text-gray-200 truncate">
                    {comment.authorName}
                  </span>
                  {comment.publishedAt && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      • {new Date(comment.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {/* Comment Text with HTML parse (YouTube returns HTML formatted text) */}
                <p
                  className="mt-1 text-xs sm:text-sm text-gray-700 dark:text-gray-300 break-words leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: comment.text }}
                />

                {/* Like Count & Interaction Footer */}
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <button className="flex items-center gap-1.5 hover:text-red-500 transition-colors">
                    <FaThumbsUp size={14} className="sm:w-4 sm:h-4" />
                    <span>
                      {comment.likeCount > 0 ? comment.likeCount : ""}
                    </span>
                  </button>

                  {comment.totalReplyCount > 0 && (
                    <button className="font-semibold text-blue-500 dark:text-blue-400 hover:underline">
                      {comment.totalReplyCount}{" "}
                      {comment.totalReplyCount === 1 ? "reply" : "replies"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentSection;