import React, { useEffect, useRef } from "react";
import Video from "./Videos.jsx";
import ListItems from "./ListItems.jsx";
import { useAuth } from "../context/AuthProvider.jsx";

const Home = () => {
  const { data, loading, channelThumbnails, fetchMore, hasMore, setValue } = useAuth();
  const observerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry.isIntersecting && !loading && hasMore) {
          fetchMore();
        }
      },
      { threshold: 0.5 }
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
    <main className="px-5 pt-[80px]">
      <div className="ml-0">
        {/* Category List */}
        <ListItems onSelectCategory={(cat) => setValue(cat)} />

        {/* Videos Grid */}
        <Video loading={loading && data.length === 0} data={data} channelThumbnails={channelThumbnails} />

        {/* Loading Spinner for Infinite Scroll */}
        {loading && data.length > 0 && (
          <div className="flex justify-center my-6">
            <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Sentinel element to trigger load on scroll */}
        <div ref={observerRef} className="h-10 w-full" />
      </div>
    </main>
  );
};

export default Home;