import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const [channelThumbnails, setChannelThumbnails] = useState({});
  const [data, setData] = useState([]);
  const [value, setValue] = useState("New");
  const [nextPageToken, setNextPageToken] = useState("");
  const [hasMore, setHasMore] = useState(true);

  // Reset data and fetch from start whenever category/value changes
  useEffect(() => {
    setData([]);
    setNextPageToken("");
    setHasMore(true);
    fetchAlldata(value, "");
  }, [value]);

  const fetchAlldata = async (query, pageToken = "") => {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

    if (!apiKey) {
      console.error("VITE_YOUTUBE_API_KEY is not defined in your .env file!");
      return;
    }

    try {
      setLoading(true);

      // Determine URL based on category selected ("New" vs custom query)
      let url = "";
      if (!query || query === "New" || query === "All") {
        url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&chart=mostPopular&maxResults=12&regionCode=US&key=${apiKey}`;
      } else {
        url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=${encodeURIComponent(
          query
        )}&key=${apiKey}`;
      }

      // Add pageToken if loading next page
      if (pageToken) {
        url += `&pageToken=${pageToken}`;
      }

      const response = await axios.get(url);

      if (response.status !== 200) {
        throw new Error("Failed to fetch data");
      }

      const newItems = response.data?.items || [];
      const newToken = response.data?.nextPageToken || "";

      // 1. Fetch channel thumbnails for all items in this batch
      const allChannelIds = [
        ...new Set(
          newItems.map((v) => v.snippet?.channelId).filter(Boolean)
        ),
      ].join(",");

      if (allChannelIds) {
        const channelResponse = await axios.get(
          `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${allChannelIds}&key=${apiKey}`
        );

        const channelMap = {};
        channelResponse.data?.items?.forEach((c) => {
          channelMap[c.id] = c.snippet?.thumbnails?.high?.url || c.snippet?.thumbnails?.default?.url;
        });

        // Merge existing channel thumbnails with new ones
        setChannelThumbnails((prev) => ({ ...prev, ...channelMap }));
      }

      // 2. Append data if fetching next page, otherwise replace
      setData((prev) => (pageToken ? [...prev, ...newItems] : newItems));
      setNextPageToken(newToken);
      setHasMore(Boolean(newToken));

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function triggered by infinite scroll
  const fetchMore = () => {
    if (nextPageToken && !loading && hasMore) {
      fetchAlldata(value, nextPageToken);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        loading,
        data,
        value,
        setValue,
        channelThumbnails,
        fetchMore,
        hasMore,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);