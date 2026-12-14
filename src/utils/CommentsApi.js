import axios from "axios";

export const fetchVideoComments = async (videoId) => {
  try {
    if (!videoId) return [];

    const url = "https://www.googleapis.com/youtube/v3/commentThreads";
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

    if (!apiKey) {
      console.error("[fetchVideoComments] API key is missing.");
      return [];
    }

    const { data } = await axios.get(url, {
      params: {
        part: "snippet",
        videoId,
        maxResults: 20,
        order: "relevance",
        key: apiKey,
      },
    });

    if (data && data.items) {
      return data.items.map((item) => {
        const topComment = item.snippet.topLevelComment.snippet;
        return {
          id: item.id,
          authorName: topComment.authorDisplayName,
          authorImage: topComment.authorProfileImageUrl,
          text: topComment.textDisplay,
          likeCount: topComment.likeCount,
          publishedAt: topComment.publishedAt,
          totalReplyCount: item.snippet.totalReplyCount,
        };
      });
    }

    return [];
  } catch (error) {
    console.error(
      "YouTube Comments API Error:",
      error?.response?.data?.error || error.message
    );
    return [];
  }
};
