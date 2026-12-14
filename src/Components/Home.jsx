import { useEffect, useRef } from "react";
import Video from "./Videos.jsx";
import ListItems from "./ListItems.jsx";
import { useAuth } from "../context/AuthContext.js";

const Home = () => {
  const {
    data,
    loading,
    error,
    channelThumbnails,
    fetchMore,
    hasMore,
    value,
    setValue,
    sidebarOpen,
  } = useAuth();
  const observerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry.isIntersecting && !loading && hasMore) {
          fetchMore();
        }
      },
      { threshold: 0.25 }
    );

    const currentObserverRef = observerRef.current;
    if (currentObserverRef) {
      observer.observe(currentObserverRef);
    }

    return () => {
      if (currentObserverRef) {
        observer.unobserve(currentObserverRef);
      }
    };
  }, [loading, hasMore, fetchMore]);

  return (
    <main
      className={`min-h-screen pt-14 pb-mobile-nav md:pb-8 transition-all duration-200 px-3 sm:px-6 ${
        sidebarOpen ? "md:ml-60" : "md:ml-[72px]"
      }`}
    >
      {/* Category Pills */}
      <ListItems
        selectedCategory={value}
        onSelectCategory={(cat) => setValue(cat)}
      />

      {/* API Error Banner */}
      {error && (
        <div className="my-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Videos Grid */}
      <Video
        loading={loading && data.length === 0}
        data={data}
        channelThumbnails={channelThumbnails}
      />

      {/* Infinite Scroll Spinner */}
      {loading && data.length > 0 && (
        <div className="my-6 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-yt-red border-t-transparent" />
        </div>
      )}

      {/* Sentinel element for infinite scroll */}
      <div ref={observerRef} className="h-10 w-full" />
    </main>
  );
};

export default Home;
