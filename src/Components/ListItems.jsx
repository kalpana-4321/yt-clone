import React from "react";

const ListItems = () => {
  const categories = [
    "All",
    "Music",
    "React routers",
    "Computer programming",
    "Reverberation",
    "Movie musicals",
    "India national cricket team",
    "News",
    "Mixes",
    "1990s",
    "Telugu cinema",
    "Live",
    "Drama",
    "Dubbing",
    "India soap opera",
    "Cricket",
    "Football",
    "Learning coding",
  ];

  return (
    <div className="ml-[15%] flex overflow-x-auto whitespace-nowrap scrollbar-none py-2 gap-2">
      <div className="flex space-x-4 flex-nowrap">
        {categories.map((category) => {
          return (
            <div key={category} className="flex-none bg-gray-200  duration-300 rounded-xl px-4 py-2 font-medium text-gray-700 cursor-pointer">
              {category}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ListItems;