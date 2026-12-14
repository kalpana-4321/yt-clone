import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [channelThumbnails, setChannelThumbnails] = useState({});
  const [data, setData] = useState([]);
  const [value, setValueState] = useState("New");
  const [nextPageToken, setNextPageToken] = useState("");
  const [hasMore, setHasMore] = useState(true);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const requestSeqRef = useRef(0);

  const toggleSidebar = useCallback(() => {
    if (window.innerWidth < 768) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  }, []);

  const fetchAlldata = useCallback(async (query, pageToken = "") => {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey) {
      setError("YouTube API key is missing in .env");
      return;
    }

    const currentSeq = ++requestSeqRef.current;

    try {
      setLoading(true);
      setError(null);

      const isPopularFeed = !query || query === "New" || query === "All";
      let normalizedItems = [];
      let newToken = "";

      if (isPopularFeed) {
        const { data: popData } = await axios.get(
          "https://www.googleapis.com/youtube/v3/videos",
          {
            params: {
              part: "snippet,contentDetails,statistics",
              chart: "mostPopular",
              maxResults: 12,
              regionCode: "US",
              pageToken: pageToken || undefined,
              key: apiKey,
            },
          }
        );

        normalizedItems = popData?.items || [];
        newToken = popData?.nextPageToken || "";
      } else {
        const { data: searchData } = await axios.get(
          "https://www.googleapis.com/youtube/v3/search",
          {
            params: {
              part: "snippet",
              type: "video",
              maxResults: 12,
              q: query,
              pageToken: pageToken || undefined,
              key: apiKey,
            },
          }
        );

        const rawItems = searchData?.items || [];
        newToken = searchData?.nextPageToken || "";
        const videoIds = rawItems
          .map((item) => item.id?.videoId)
          .filter(Boolean)
          .join(",");

        if (videoIds) {
          const { data: hydratedData } = await axios.get(
            "https://www.googleapis.com/youtube/v3/videos",
            {
              params: {
                part: "snippet,contentDetails,statistics",
                id: videoIds,
                key: apiKey,
              },
            }
          );
          normalizedItems = hydratedData?.items || [];
        }
      }

      if (currentSeq !== requestSeqRef.current) return;

      const allChannelIds = [
        ...new Set(
          normalizedItems.map((v) => v.snippet?.channelId).filter(Boolean)
        ),
      ].join(",");

      if (allChannelIds) {
        const { data: channelResponse } = await axios.get(
          "https://www.googleapis.com/youtube/v3/channels",
          {
            params: {
              part: "snippet",
              id: allChannelIds,
              key: apiKey,
            },
          }
        );

        if (currentSeq !== requestSeqRef.current) return;

        const channelMap = {};
        channelResponse?.items?.forEach((c) => {
          channelMap[c.id] =
            c.snippet?.thumbnails?.medium?.url ||
            c.snippet?.thumbnails?.high?.url ||
            c.snippet?.thumbnails?.default?.url ||
            "";
        });

        setChannelThumbnails((prev) => ({ ...prev, ...channelMap }));
      }

      setData((prev) =>
        pageToken ? [...prev, ...normalizedItems] : normalizedItems
      );
      setNextPageToken(newToken);
      setHasMore(Boolean(newToken));
    } catch (err) {
      if (currentSeq !== requestSeqRef.current) return;
      console.error("Error fetching videos:", err);
      setError(
        err?.response?.data?.error?.message || "Failed to load videos."
      );
    } finally {
      if (currentSeq === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const setValue = useCallback(
    (nextCategory) => {
      if (nextCategory === value) {
        if (data.length === 0 && !loading) {
          fetchAlldata(nextCategory, "");
        }
        return;
      }
      setData([]);
      setNextPageToken("");
      setHasMore(true);
      setValueState(nextCategory);
    },
    [value, data.length, loading, fetchAlldata]
  );

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchAlldata(value, "");
    };
    run();
    return () => {
      active = false;
    };
  }, [value, fetchAlldata]);

  const fetchMore = useCallback(() => {
    if (nextPageToken && !loading && hasMore) {
      fetchAlldata(value, nextPageToken);
    }
  }, [nextPageToken, loading, hasMore, value, fetchAlldata]);

  return (
    <AuthContext.Provider
      value={{
        loading,
        error,
        data,
        value,
        setValue,
        channelThumbnails,
        fetchMore,
        hasMore,
        sidebarOpen,
        setSidebarOpen,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        toggleSidebar,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
