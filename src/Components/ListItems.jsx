const categories = [
  "All",
  "Music",
  "React routers",
  "Computer programming",
  "Gaming",
  "News",
  "Live",
  "Podcasts",
  "Cricket",
  "Football",
  "Movie musicals",
  "Drama",
  "Mixes",
  "1990s",
  "Telugu cinema",
  "Learning coding",
];

const ListItems = ({ selectedCategory = "New", onSelectCategory }) => {
  const normalizedSelected =
    selectedCategory === "New" ? "All" : selectedCategory;

  return (
    <div className="sticky top-14 z-30 -mx-3 bg-white/95 px-3 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6">
      <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none">
        {categories.map((category) => {
          const isActive = normalizedSelected === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() =>
                onSelectCategory?.(category === "All" ? "New" : category)
              }
              className={`flex-none rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                isActive
                  ? "bg-yt-black text-white"
                  : "bg-yt-surface text-yt-black hover:bg-yt-hover"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ListItems;
