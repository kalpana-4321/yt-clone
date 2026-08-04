import axios from "axios";

const BASE_URL =
  "https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=";

const options = {
  headers: {
    "x-rapidapi-key": import.meta.env.VITE_YOUTUBE_API_KEY,
    "x-rapidapi-host": "youtube138.p.rapidapi.com",
  },
};

export const fetchData = async (url) => {
  try {
    const { data } = await axios.get(
      `${BASE_URL}${url}&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`,
    );

    const { data: channelResponse } = await axios.get(
      `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${data.items[0].snippet.channelId}&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`,
    );

    const c = channelResponse.items[0].snippet.thumbnails.high.url;
    const subscriberCount = channelResponse.items[0].statistics.subscriberCount;

    const res = {
      data,
      channelDeatils: {
        thumbnails: c,
        subscriberCount,
      },
      // c?.items
    };
    return res;
  } catch (error) {
    console.error("Error fetching API data:", error);
    throw error;
  }
};



export const suggestedVideo = async (videoId) => {
  try {
    if (!videoId) return [];

    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

    // Step 1: Fetch current video details (snippet)
    const videoDetailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`;
    const { data: videoData } = await axios.get(videoDetailsUrl);

    if (!videoData.items || videoData.items.length === 0) {
      return [];
    }

    const { title, channelTitle, categoryId } = videoData.items[0].snippet;

    // Clean title to extract general search query (remove special chars, take main keywords)
    const cleanQuery = title
      .replace(/[^\w\s]/gi, '')
      .split(' ')
      .slice(0, 4)
      .join(' ');

    // Step 2: Search for related videos using clean query and category
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(
      `${cleanQuery} ${channelTitle}`
    )}&videoCategoryId=${categoryId}&maxResults=15&key=${apiKey}`;

    const { data: suggestionsData } = await axios.get(searchUrl);

    if (!suggestionsData.items || suggestionsData.items.length === 0) {
      return [];
    }

    // Filter out the video that is currently playing
    const searchItems = suggestionsData.items.filter(
      (item) => item.id?.videoId && item.id.videoId !== videoId
    );

    // Extract video IDs to fetch view counts & stats
    const videoIds = searchItems.map((item) => item.id.videoId).join(',');

    // Step 3: Fetch video statistics & contentDetails (views, duration, like counts)
    const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoIds}&key=${apiKey}`;
    const { data: statsData } = await axios.get(statsUrl);

    if (!statsData.items) return [];
     debugger
    // Map statistics back into a clean structure
    const finalSuggestion= statsData.items.map((video) => ({
      id: video.id,
      title: video.snippet.title,
      channelTitle: video.snippet.channelTitle,
      thumbnail:
        video.snippet.thumbnails?.medium?.url ||
        video.snippet.thumbnails?.default?.url,
      publishedAt: video.snippet.publishedAt,
      viewCount: video.statistics?.viewCount || '0',
      likeCount: video.statistics?.likeCount || '0',
      duration: video.contentDetails?.duration || '',
    }));
     return finalSuggestion
  } catch (error) {
    console.error(
      'Failed to fetch suggested videos:',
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
      console.error('[searchVideo] Google API Key is missing in .env file.');
      return [];
    }

    // Step 1: Initial search to get video IDs and Channel IDs
    const searchUrl = 'https://www.googleapis.com/youtube/v3/search';
    const { data: searchData } = await axios.get(searchUrl, {
      params: {
        part: 'snippet',
        q: searchText,
        maxResults: 20,
        type: 'video',
        key: apiKey,
      },
    });

    if (!searchData || !searchData.items || searchData.items.length === 0) {
      return [];
    }

    // Extract unique Video IDs and Channel IDs
    const videoIds = searchData.items
      .map((item) => item.id?.videoId)
      .filter(Boolean)
      .join(',');

    const channelIds = [
      ...new Set(searchData.items.map((item) => item.snippet?.channelId).filter(Boolean)),
    ].join(',');

    // Step 2: Fetch Statistics/Duration (/videos) & Channel Avatars (/channels) in parallel
    const [statsResponse, channelsResponse] = await Promise.all([
      axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,statistics,contentDetails',
          id: videoIds,
          key: apiKey,
        },
      }),
      axios.get('https://www.googleapis.com/youtube/v3/channels', {
        params: {
          part: 'snippet',
          id: channelIds,
          key: apiKey,
        },
      }),
    ]);

    // Create lookup maps for quick association
    const statsMap = {};
    statsResponse.data?.items?.forEach((video) => {
      statsMap[video.id] = {
        viewCount: video.statistics?.viewCount || '0',
        likeCount: video.statistics?.likeCount || '0',
        duration: video.contentDetails?.duration || '',
      };
    });

    const channelMap = {};
    channelsResponse.data?.items?.forEach((channel) => {
      channelMap[channel.id] =
        channel.snippet?.thumbnails?.high?.url ||
        channel.snippet?.thumbnails?.default?.url ||
        '';
    });
     debugger
    // Step 3: Combine all data into your final normalized output
    const finalResponse= searchData.items.map((item) => {
      const vId = item.id?.videoId;
      const cId = item.snippet?.channelId;
      const stats = statsMap[vId] || {};

      return {
        id: vId || '',
        title: item.snippet?.title || '',
        channelTitle: item.snippet?.channelTitle || '',
        thumbnail:
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url ||
          '',
        uploadedDate: item.snippet?.publishedAt || '',
        description: item.snippet?.description || '',
        viewCount: stats.viewCount || '0',
        duration: stats.duration || '',
        channelThumbnail: channelMap[cId] || '',
      };
    });
    return finalResponse
  } catch (error) {
    console.error(
      'Google YouTube API Error:',
      error?.response?.data?.error || error.message
    );
    return [];
  }
};

  



export const getShorts = async (pageToken = '') => {
  try {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

    if (!apiKey) {
      console.error('[getShorts] API Key is missing!');
      return { items: [], nextPageToken: '' };
    }

    // Step 1: Search for short vertical videos
    const searchUrl = 'https://www.googleapis.com/youtube/v3/search';
    const { data: searchData } = await axios.get(searchUrl, {
      params: {
        part: 'snippet',
        q: 'shorts',
        type: 'video',
        videoDuration: 'short',
        maxResults: 10,
        pageToken: pageToken, // Pass token for pagination
        key: apiKey,
      },
    });

    if (!searchData?.items || searchData.items.length === 0) {
      return { items: [], nextPageToken: '' };
    }

    const videoIds = searchData.items
      .map((item) => item.id?.videoId)
      .filter(Boolean)
      .join(',');

    const channelIds = [
      ...new Set(
        searchData.items.map((item) => item.snippet?.channelId).filter(Boolean)
      ),
    ].join(',');

    // Step 2: Fetch detailed statistics and channel avatars in parallel
    const [statsResponse, channelsResponse] = await Promise.all([
      axios.get('https://www.googleapis.com/youtube/v3/videos', {
        params: {
          part: 'snippet,statistics,contentDetails',
          id: videoIds,
          key: apiKey,
        },
      }),
      axios.get('https://www.googleapis.com/youtube/v3/channels', {
        params: {
          part: 'snippet',
          id: channelIds,
          key: apiKey,
        },
      }),
    ]);

    // Build lookup maps
    const channelMap = {};
    channelsResponse.data?.items?.forEach((channel) => {
      channelMap[channel.id] =
        channel.snippet?.thumbnails?.high?.url ||
        channel.snippet?.thumbnails?.default?.url ||
        '';
    });

    const statsMap = {};
    statsResponse.data?.items?.forEach((video) => {
      statsMap[video.id] = {
        viewCount: video.statistics?.viewCount || '0',
        likeCount: video.statistics?.likeCount || '0',
        commentCount: video.statistics?.commentCount || '0',
      };
    });

    // Step 3: Format video items
    const items = searchData.items.map((item) => {
      const vId = item.id?.videoId;
      const cId = item.snippet?.channelId;
      const stats = statsMap[vId] || {};

      return {
        id: vId,
        title: item.snippet?.title || '',
        channelTitle: item.snippet?.channelTitle || '',
        channelThumbnail: channelMap[cId] || '',
        thumbnail:
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url ||
          '',
        viewCount: stats.viewCount,
        likeCount: stats.likeCount,
        commentCount: stats.commentCount,
      };
    });

    // Return items along with nextPageToken for scrolling
    return {
      items,
      nextPageToken: searchData.nextPageToken || '',
    };
  } catch (error) {
    console.error(
      'Error fetching YouTube Shorts:',
      error?.response?.data || error.message
    );
    return { items: [], nextPageToken: '' };
  }
};