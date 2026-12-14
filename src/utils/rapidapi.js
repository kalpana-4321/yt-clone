import axios from "axios";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

const CATEGORY_DISCOVERY_QUERIES = {
  1: "popular movie trailers clips",
  2: "car reviews automotive",
  10: "trending music hits songs",
  15: "cute animals pets",
  17: "sports highlights",
  19: "travel vlog places",
  20: "gaming trending gameplay",
  22: "trending vlogs",
  23: "comedy skits standup",
  24: "entertainment trending shows",
  25: "world news",
  26: "diy howto lifestyle",
  27: "science education documentary",
  28: "tech review gadgets",
};

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
  "this", "that", "these", "those", "it", "its", "as", "into", "about",
  "how", "what", "why", "when", "where", "who", "which", "your", "my",
  "official", "video", "audio", "lyrics", "lyric", "visualizer", "visualiser",
  "hd", "4k", "full", "ft", "feat", "vs", "ep", "part", "new", "live", "shorts",
  "music", "song", "topic",
]);

function getCoreTitleTokens(title = "") {
  return title
    .replace(/\[[^\]]*\]|\([^)]*\)/g, " ")
    .replace(/[^\w\s]/g, " ")
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
}

function isNearDuplicateTitle(candidateTitle, existingTokenSets) {
  const candidateTokens = getCoreTitleTokens(candidateTitle);
  if (candidateTokens.length === 0) return false;
  const candidateSet = new Set(candidateTokens);

  for (const existing of existingTokenSets) {
    let overlap = 0;
    for (const token of candidateSet) {
      if (existing.has(token)) overlap++;
    }
    const minLen = Math.min(candidateSet.size, existing.size);
    if (minLen > 0 && overlap >= Math.min(2, minLen) && overlap / minLen >= 0.6) {
      return true;
    }
  }
  return false;
}

function extractTopicKeywords(title = "", tags = [], channelTitle = "") {
  const channelTokens = new Set(
    channelTitle
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
  );

  const titleTokens = getCoreTitleTokens(title).filter(
    (word) => !channelTokens.has(word)
  );

  const tagTokens = (tags || [])
    .slice(0, 4)
    .map((t) => t.replace(/[^\w\s]/g, " ").trim())
    .filter((t) => t && !channelTokens.has(t.toLowerCase()));

  const unique = [];
  const seen = new Set();

  for (const token of [...tagTokens, ...titleTokens.slice(0, 3)]) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(token);
    }
    if (unique.length >= 4) break;
  }

  return unique.join(" ") || title.slice(0, 40);
}

export const fetchData = async (videoId) => {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("VITE_YOUTUBE_API_KEY is not configured.");
  }

  const { data } = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
    params: {
      part: "snippet,contentDetails,statistics",
      id: videoId,
      key: apiKey,
    },
  });

  const videoItem = data?.items?.[0];
  if (!videoItem) {
    throw new Error("Video not found.");
  }

  let channelThumbnail = "";
  let subscriberCount = "0";

  if (videoItem.snippet?.channelId) {
    try {
      const { data: channelResponse } = await axios.get(
        `${YOUTUBE_API_BASE}/channels`,
        {
          params: {
            part: "snippet,statistics",
            id: videoItem.snippet.channelId,
            key: apiKey,
          },
        }
      );
      const channel = channelResponse?.items?.[0];
      channelThumbnail =
        channel?.snippet?.thumbnails?.medium?.url ||
        channel?.snippet?.thumbnails?.high?.url ||
        channel?.snippet?.thumbnails?.default?.url ||
        "";
      subscriberCount = channel?.statistics?.subscriberCount || "0";
    } catch (channelErr) {
      console.warn("Could not fetch channel details:", channelErr?.message);
    }
  }

  return {
    data,
    channelDetails: {
      thumbnails: channelThumbnail,
      subscriberCount,
    },
  };
};

/**
 * YouTube-style recommendation engine:
 * Blends topic-related videos across different creators, category popular videos,
 * and a capped number of videos from the current channel so recommendations
 * reflect real YouTube "Up Next" diversity rather than only the same channel.
 */
export const suggestedVideo = async (videoId) => {
  try {
    if (!videoId) return [];

    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey) return [];

    // 1. Get current video metadata
    const { data: videoData } = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
      params: {
        part: "snippet",
        id: videoId,
        key: apiKey,
      },
    });

    const currentSnippet = videoData?.items?.[0]?.snippet;
    if (!currentSnippet) return [];

    const { title, channelId, channelTitle, categoryId, tags } = currentSnippet;
    const topicQuery = extractTopicKeywords(title, tags, channelTitle);
    const broadQuery =
      CATEGORY_DISCOVERY_QUERIES[categoryId] || "trending popular videos";

    // 2. Fetch category-popular, broad-genre discovery, and topic-related videos in parallel
    const [popularRes, broadSearchRes, topicSearchRes] =
      await Promise.allSettled([
        axios.get(`${YOUTUBE_API_BASE}/videos`, {
          params: {
            part: "snippet,statistics,contentDetails",
            chart: "mostPopular",
            regionCode: "US",
            videoCategoryId: categoryId || undefined,
            maxResults: 15,
            key: apiKey,
          },
        }),
        axios.get(`${YOUTUBE_API_BASE}/search`, {
          params: {
            part: "snippet",
            type: "video",
            q: broadQuery,
            videoCategoryId: categoryId || undefined,
            maxResults: 12,
            key: apiKey,
          },
        }),
        axios.get(`${YOUTUBE_API_BASE}/search`, {
          params: {
            part: "snippet",
            type: "video",
            q: topicQuery,
            videoCategoryId: categoryId || undefined,
            maxResults: 10,
            key: apiKey,
          },
        }),
      ]);

    // If category-filtered mostPopular failed (some categories don't support chart=mostPopular),
    // fall back to general popular videos
    let popularItems =
      popularRes.status === "fulfilled"
        ? popularRes.value?.data?.items || []
        : [];

    if (popularItems.length === 0) {
      try {
        const { data: fallbackPop } = await axios.get(
          `${YOUTUBE_API_BASE}/videos`,
          {
            params: {
              part: "snippet,statistics,contentDetails",
              chart: "mostPopular",
              regionCode: "US",
              maxResults: 12,
              key: apiKey,
            },
          }
        );
        popularItems = fallbackPop?.items || [];
      } catch {
        // Ignore fallback failure
      }
    }

    const broadSearchItems =
      broadSearchRes.status === "fulfilled"
        ? broadSearchRes.value?.data?.items || []
        : [];

    const topicSearchItems =
      topicSearchRes.status === "fulfilled"
        ? topicSearchRes.value?.data?.items || []
        : [];

    // 3. Hydrate search items (broad genre + topic) with stats & duration in one batch
    const broadIds = broadSearchItems
      .map((item) => item.id?.videoId)
      .filter((id) => id && id !== videoId);

    const topicIds = topicSearchItems
      .map((item) => item.id?.videoId)
      .filter((id) => id && id !== videoId);

    const allSearchIds = [...new Set([...broadIds, ...topicIds])];
    const hydratedMap = {};

    if (allSearchIds.length > 0) {
      const { data: statsData } = await axios.get(
        `${YOUTUBE_API_BASE}/videos`,
        {
          params: {
            part: "snippet,statistics,contentDetails",
            id: allSearchIds.join(","),
            key: apiKey,
          },
        }
      );
      (statsData?.items || []).forEach((v) => {
        hydratedMap[v.id] = v;
      });
    }

    const hydratedBroadItems = broadIds
      .map((id) => hydratedMap[id])
      .filter(Boolean);
    const hydratedTopicItems = topicIds
      .map((id) => hydratedMap[id])
      .filter(Boolean);

    // 4. Interleave & diversify: deduplicate reuploads of the same song/title and cap per channel
    const seenIds = new Set([videoId]);
    const channelCounts = new Map();
    const seenTitleSets = [new Set(getCoreTitleTokens(title))];
    const mixed = [];

    const tryAdd = (video, categoryTag, allowSimilarTitle = false) => {
      if (!video?.id || seenIds.has(video.id)) return false;
      const vTitle = video.snippet?.title || "";
      if (!allowSimilarTitle && isNearDuplicateTitle(vTitle, seenTitleSets)) {
        return false;
      }

      const cId = video.snippet?.channelId || "unknown";
      const count = channelCounts.get(cId) || 0;
      if (count >= 1) return false;

      seenIds.add(video.id);
      channelCounts.set(cId, count + 1);
      const tokens = getCoreTitleTokens(vTitle);
      if (tokens.length > 0) {
        seenTitleSets.push(new Set(tokens));
      }
      mixed.push({ video, categoryTag });
      return true;
    };

    // Combine category popular + broad genre items into a rich discovery pool
    const discoveryPool = [...popularItems, ...hydratedBroadItems];

    // Interleave: 1 topic-related video, then 2 discovery (category/genre) videos
    let tIdx = 0;
    let dIdx = 0;
    while (
      mixed.length < 18 &&
      (tIdx < hydratedTopicItems.length || dIdx < discoveryPool.length)
    ) {
      while (tIdx < hydratedTopicItems.length && mixed.length < 18) {
        const item = hydratedTopicItems[tIdx++];
        const tag =
          item.snippet?.channelId === channelId ? "channel" : "related";
        if (tryAdd(item, tag, false)) break;
      }

      let addedDiscovery = 0;
      while (
        addedDiscovery < 2 &&
        dIdx < discoveryPool.length &&
        mixed.length < 18
      ) {
        const discItem = discoveryPool[dIdx++];
        if (tryAdd(discItem, "popular", false)) addedDiscovery++;
      }
    }

    // 5. Batch-fetch channel avatars for clean UI cards
    const channelIds = [
      ...new Set(
        mixed.map((m) => m.video.snippet?.channelId).filter(Boolean)
      ),
    ].join(",");

    const channelMap = {};
    if (channelIds) {
      try {
        const { data: channelsRes } = await axios.get(
          `${YOUTUBE_API_BASE}/channels`,
          {
            params: {
              part: "snippet",
              id: channelIds,
              key: apiKey,
            },
          }
        );
        channelsRes?.items?.forEach((c) => {
          channelMap[c.id] =
            c.snippet?.thumbnails?.default?.url ||
            c.snippet?.thumbnails?.medium?.url ||
            "";
        });
      } catch {
        // Non-critical
      }
    }

    return mixed.map(({ video, categoryTag }) => ({
      id: video.id,
      title: video.snippet?.title || "",
      channelId: video.snippet?.channelId || "",
      channelTitle: video.snippet?.channelTitle || "",
      channelThumbnail: channelMap[video.snippet?.channelId] || "",
      thumbnail:
        video.snippet?.thumbnails?.medium?.url ||
        video.snippet?.thumbnails?.high?.url ||
        video.snippet?.thumbnails?.default?.url ||
        "",
      publishedAt: video.snippet?.publishedAt || "",
      viewCount: video.statistics?.viewCount || "0",
      likeCount: video.statistics?.likeCount || "0",
      duration: video.contentDetails?.duration || "",
      recommendationType: categoryTag,
      isSameChannel: video.snippet?.channelId === channelId,
    }));
  } catch (error) {
    console.error(
      "Failed to fetch suggested videos:",
      error?.response?.data || error.message
    );
    return [];
  }
};

export const searchVideo = async (searchText) => {
  try {
    if (!searchText) return [];

    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey) {
      console.error("[searchVideo] Google API Key is missing in .env file.");
      return [];
    }

    const { data: searchData } = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: "snippet",
        q: searchText,
        maxResults: 20,
        type: "video",
        key: apiKey,
      },
    });

    if (!searchData?.items?.length) {
      return [];
    }

    const videoIds = searchData.items
      .map((item) => item.id?.videoId)
      .filter(Boolean)
      .join(",");

    const channelIds = [
      ...new Set(
        searchData.items.map((item) => item.snippet?.channelId).filter(Boolean)
      ),
    ].join(",");

    const [statsResponse, channelsResponse] = await Promise.all([
      axios.get(`${YOUTUBE_API_BASE}/videos`, {
        params: {
          part: "snippet,statistics,contentDetails",
          id: videoIds,
          key: apiKey,
        },
      }),
      axios.get(`${YOUTUBE_API_BASE}/channels`, {
        params: {
          part: "snippet",
          id: channelIds,
          key: apiKey,
        },
      }),
    ]);

    const statsMap = {};
    statsResponse.data?.items?.forEach((video) => {
      statsMap[video.id] = {
        viewCount: video.statistics?.viewCount || "0",
        likeCount: video.statistics?.likeCount || "0",
        duration: video.contentDetails?.duration || "",
      };
    });

    const channelMap = {};
    channelsResponse.data?.items?.forEach((channel) => {
      channelMap[channel.id] =
        channel.snippet?.thumbnails?.medium?.url ||
        channel.snippet?.thumbnails?.high?.url ||
        channel.snippet?.thumbnails?.default?.url ||
        "";
    });

    return searchData.items
      .filter((item) => item.id?.videoId)
      .map((item) => {
        const vId = item.id.videoId;
        const cId = item.snippet?.channelId;
        const stats = statsMap[vId] || {};

        return {
          id: vId,
          title: item.snippet?.title || "",
          channelId: cId || "",
          channelTitle: item.snippet?.channelTitle || "",
          thumbnail:
            item.snippet?.thumbnails?.high?.url ||
            item.snippet?.thumbnails?.medium?.url ||
            item.snippet?.thumbnails?.default?.url ||
            "",
          uploadedDate: item.snippet?.publishedAt || "",
          description: item.snippet?.description || "",
          viewCount: stats.viewCount || "0",
          duration: stats.duration || "",
          channelThumbnail: channelMap[cId] || "",
        };
      });
  } catch (error) {
    console.error(
      "Google YouTube API Error:",
      error?.response?.data?.error || error.message
    );
    return [];
  }
};

export const getShorts = async (pageToken = "") => {
  try {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey) {
      console.error("[getShorts] API Key is missing!");
      return { items: [], nextPageToken: "" };
    }

    const { data: searchData } = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: "snippet",
        q: "shorts",
        type: "video",
        videoDuration: "short",
        maxResults: 10,
        pageToken,
        key: apiKey,
      },
    });

    if (!searchData?.items?.length) {
      return { items: [], nextPageToken: "" };
    }

    const videoIds = searchData.items
      .map((item) => item.id?.videoId)
      .filter(Boolean)
      .join(",");

    const channelIds = [
      ...new Set(
        searchData.items.map((item) => item.snippet?.channelId).filter(Boolean)
      ),
    ].join(",");

    const [statsResponse, channelsResponse] = await Promise.all([
      axios.get(`${YOUTUBE_API_BASE}/videos`, {
        params: {
          part: "snippet,statistics,contentDetails",
          id: videoIds,
          key: apiKey,
        },
      }),
      axios.get(`${YOUTUBE_API_BASE}/channels`, {
        params: {
          part: "snippet",
          id: channelIds,
          key: apiKey,
        },
      }),
    ]);

    const channelMap = {};
    channelsResponse.data?.items?.forEach((channel) => {
      channelMap[channel.id] =
        channel.snippet?.thumbnails?.medium?.url ||
        channel.snippet?.thumbnails?.high?.url ||
        channel.snippet?.thumbnails?.default?.url ||
        "";
    });

    const statsMap = {};
    statsResponse.data?.items?.forEach((video) => {
      statsMap[video.id] = {
        viewCount: video.statistics?.viewCount || "0",
        likeCount: video.statistics?.likeCount || "0",
        commentCount: video.statistics?.commentCount || "0",
      };
    });

    const items = searchData.items
      .filter((item) => item.id?.videoId)
      .map((item) => {
        const vId = item.id.videoId;
        const cId = item.snippet?.channelId;
        const stats = statsMap[vId] || {};

        return {
          id: vId,
          title: item.snippet?.title || "",
          channelId: cId || "",
          channelTitle: item.snippet?.channelTitle || "",
          channelThumbnail: channelMap[cId] || "",
          thumbnail:
            item.snippet?.thumbnails?.high?.url ||
            item.snippet?.thumbnails?.medium?.url ||
            "",
          viewCount: stats.viewCount,
          likeCount: stats.likeCount,
          commentCount: stats.commentCount,
        };
      });

    return {
      items,
      nextPageToken: searchData.nextPageToken || "",
    };
  } catch (error) {
    console.error(
      "Error fetching YouTube Shorts:",
      error?.response?.data || error.message
    );
    return { items: [], nextPageToken: "" };
  }
};


export const fetchChannelDetails = async (channelId) => {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey || !channelId) {
    throw new Error("Missing channel ID or API key.");
  }

  const { data } = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
    params: {
      part: "snippet,statistics,brandingSettings,contentDetails",
      id: channelId,
      key: apiKey,
    },
  });

  const channel = data?.items?.[0];
  if (!channel) {
    throw new Error("Channel not found.");
  }

  return {
    id: channel.id,
    title: channel.snippet?.title || "",
    description: channel.snippet?.description || "",
    customUrl: channel.snippet?.customUrl || "",
    publishedAt: channel.snippet?.publishedAt || "",
    country: channel.snippet?.country || "",
    avatar:
      channel.snippet?.thumbnails?.high?.url ||
      channel.snippet?.thumbnails?.medium?.url ||
      channel.snippet?.thumbnails?.default?.url ||
      "",
    banner: channel.brandingSettings?.image?.bannerExternalUrl || "",
    subscriberCount: channel.statistics?.subscriberCount || "0",
    videoCount: channel.statistics?.videoCount || "0",
    viewCount: channel.statistics?.viewCount || "0",
    uploadsPlaylistId:
      channel.contentDetails?.relatedPlaylists?.uploads || "",
  };
};

export const fetchChannelVideos = async ({
  channelId,
  uploadsPlaylistId = "",
  sort = "date",
  pageToken = "",
}) => {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey || !channelId) {
    return { items: [], nextPageToken: "" };
  }

  try {
    let videoIds = [];
    let nextToken = "";

    // Use uploads playlist for "Latest" when available (reliable & quota-light)
    if (sort === "date" && uploadsPlaylistId) {
      const { data: playlistData } = await axios.get(
        `${YOUTUBE_API_BASE}/playlistItems`,
        {
          params: {
            part: "contentDetails",
            playlistId: uploadsPlaylistId,
            maxResults: 16,
            pageToken: pageToken || undefined,
            key: apiKey,
          },
        }
      );

      videoIds = (playlistData?.items || [])
        .map((item) => item.contentDetails?.videoId)
        .filter(Boolean);
      nextToken = playlistData?.nextPageToken || "";
    } else {
      const { data: searchData } = await axios.get(
        `${YOUTUBE_API_BASE}/search`,
        {
          params: {
            part: "snippet",
            channelId,
            type: "video",
            order: sort === "popular" ? "viewCount" : "date",
            maxResults: 16,
            pageToken: pageToken || undefined,
            key: apiKey,
          },
        }
      );

      videoIds = (searchData?.items || [])
        .map((item) => item.id?.videoId)
        .filter(Boolean);
      nextToken = searchData?.nextPageToken || "";
    }

    if (videoIds.length === 0) {
      return { items: [], nextPageToken: "" };
    }

    const { data: videosData } = await axios.get(
      `${YOUTUBE_API_BASE}/videos`,
      {
        params: {
          part: "snippet,contentDetails,statistics",
          id: videoIds.join(","),
          key: apiKey,
        },
      }
    );

    return {
      items: videosData?.items || [],
      nextPageToken: nextToken,
    };
  } catch (error) {
    console.error(
      "Error fetching channel videos:",
      error?.response?.data || error.message
    );
    return { items: [], nextPageToken: "" };
  }
};
