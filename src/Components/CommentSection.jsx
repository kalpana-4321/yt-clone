import { useEffect, useState } from "react";
import { fetchVideoComments } from "../utils/CommentsApi";
import { FaThumbsUp } from "react-icons/fa";
import { BiMessageSquare } from "react-icons/bi";
import { formatPublishedDate, formatViews } from "../utils/formatters";

const CommentSection = ({ videoid }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const loadComments = async () => {
      if (!videoid) return;
      setLoading(true);
      const data = await fetchVideoComments(videoid);
      if (active) {
        setComments(data || []);
        setLoading(false);
      }
    };

    loadComments();
    return () => {
      active = false;
    };
  }, [videoid]);

  return (
    <section className="w-full my-2 text-yt-black">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-4">
        <BiMessageSquare className="w-5 h-5 text-yt-black" />
        <h2 className="text-base sm:text-lg font-bold text-yt-black">
          {comments.length} Comments
        </h2>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="flex flex-col gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="w-9 h-9 bg-zinc-200 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3.5 bg-zinc-200 rounded w-1/4" />
                <div className="h-3 bg-zinc-200 rounded w-full" />
                <div className="h-3 bg-zinc-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && comments.length === 0 && (
        <div className="bg-yt-surface rounded-xl p-5 text-center text-sm text-yt-muted">
          No comments available or comments are disabled for this video.
        </div>
      )}

      {/* Comments List */}
      {!loading && comments.length > 0 && (
        <div className="flex flex-col gap-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="flex items-start gap-3 rounded-xl p-1.5 -mx-1.5 transition-colors hover:bg-zinc-50"
            >
              <img
                src={
                  comment.authorImage ||
                  "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                }
                alt={comment.authorName}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover flex-shrink-0 mt-0.5 bg-zinc-200"
                loading="lazy"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-xs sm:text-[13px] text-yt-black truncate">
                    {comment.authorName}
                  </span>
                  {comment.publishedAt && (
                    <span className="text-xs text-yt-muted">
                      {formatPublishedDate(comment.publishedAt)}
                    </span>
                  )}
                </div>

                <p
                  className="comment-html mt-1 text-xs sm:text-sm text-zinc-800 break-words leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: comment.text }}
                />

                <div className="flex items-center gap-4 mt-2 text-xs text-yt-muted">
                  <button
                    type="button"
                    className="flex items-center gap-1.5 hover:text-yt-black transition-colors"
                  >
                    <FaThumbsUp size={13} />
                    <span>
                      {comment.likeCount > 0
                        ? formatViews(comment.likeCount)
                        : ""}
                    </span>
                  </button>

                  {comment.totalReplyCount > 0 && (
                    <span className="font-semibold text-blue-600">
                      {comment.totalReplyCount}{" "}
                      {comment.totalReplyCount === 1 ? "reply" : "replies"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default CommentSection;
