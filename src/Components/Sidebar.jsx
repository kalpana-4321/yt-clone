import React from "react";
import { GoHome } from "react-icons/go";
import { SiYoutubeshorts } from "react-icons/si";
import { MdOutlineSubscriptions } from "react-icons/md";
import { FaChevronRight } from "react-icons/fa";
import { FaYoutube } from "react-icons/fa";
import { FaHistory } from "react-icons/fa";
import { FaRegClock } from "react-icons/fa";
import { FaRegThumbsUp } from "react-icons/fa";
import { SiYoutubestudio } from "react-icons/si";
import { SiYoutubekids } from "react-icons/si";
import { SiYoutubemusic } from "react-icons/si";
import { SiTrendmicro } from "react-icons/si";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { PiMusicNoteLight } from "react-icons/pi";
import { PiFilmSlateLight } from "react-icons/pi";
import { CgMediaLive } from "react-icons/cg";
import { SiYoutubegaming } from "react-icons/si";
import { FaRegNewspaper } from "react-icons/fa";
import { TfiCup } from "react-icons/tfi";
import { PiLightbulbLight } from "react-icons/pi";
import { SiStylelint } from "react-icons/si";
import { MdPodcasts } from "react-icons/md";
import { Link } from "react-router-dom";



const Sidebar = () => {
  
  const sidebarItems = [
    {
      id: 1,
      name: "Home",
      link: "/",
      icon: <GoHome />,
    },
    {
      id: 2,
      name: "Shorts",
      link: "/shorts",
      icon: <SiYoutubeshorts />,
    },
    {
      id: 3,
      name: "Subscriptions",
      link: "/",
      icon: <MdOutlineSubscriptions />,
    },
  ];

 //you section//
  const youItems = [
    {
      id: 1,
      name: "Your Channel",
      link: "/",
      icon: <FaYoutube />,
    },
    {
      id: 2,
      name: "History",
      link: "/",
      icon: <FaHistory />,
    },
    {
      id: 3,
      name: "Playlists",
      link: "/",
      icon: <MdOutlineSubscriptions />,
    },
    {
      id: 4,
      name: "Your Videos",
      link: "/",
      icon: <FaYoutube />,
    },
    {
      id: 5,
      name: "Watch Later",
      link: "/",
      icon: <FaRegClock />,
    },
    {
      id: 6,
      name: "Liked Videos",
      link: "/",
      icon: <FaRegThumbsUp />,
    },
  ];

  
  // explore section//

  const exploreItems = [
    {
      id: 1,
      name: "Trending",
      icon: <SiTrendmicro />,
    },
    {
      id: 2,
      name: "Shopping",
      icon: <HiOutlineShoppingBag />,
    },
    {
      id: 3,
      name: "Music",
      icon: <PiMusicNoteLight />,
    },
    {
      id: 4,
      name: "Movies & TV",
      icon: <PiFilmSlateLight />,
    },
    {
      id: 5,
      name: "Live",
      icon: <CgMediaLive />,
    },
    {
      id: 6,
      name: "Gaming",
      icon: <SiYoutubegaming />,
    },
    {
      id: 7,
      name: "News",
      icon: <FaRegNewspaper />,
    },
    {
      id: 8,
      name: "Sports",
      icon: <TfiCup />,
    },
    {
      id: 9,
      name: "Learning",
      icon: <PiLightbulbLight />,
    },
    {
      id: 10,
      name: "Fashion & Beauty",
      icon: <SiStylelint />,
    },
    {
      id: 11,
      name: "Podcasts",
      icon: <MdPodcasts />,
    },
  ];
//more from youtube//

  const moreYoutubeItems = [
    {
      id: 1,
      name: "YouTube Premium",
      icon: <FaYoutube />,
    },
    {
      id: 2,
      name: "YouTube Music",
      icon: <SiYoutubemusic />,
    },
    {
      id: 3,
      name: "YouTube Kids",
      icon: <SiYoutubekids />,
    },
    {
      id: 4,
      name: "YouTube Studio",
      icon: <SiYoutubestudio />,
    },
  ];

  // menu item component//
  const MenuItem = ({ item, redIcon = false }) => {
    return (
      <Link to={item.link}>
       <div
        className="
          flex
          items-center
          gap-6
          hover:bg-gray-200
          duration-300
          rounded-xl
          p-2
          cursor-pointer
        "
      >
        {/* Icon */}
        <span
          className={`text-xl ${
            redIcon ? "text-red-500" : ""
          }`}
        >
          {item.icon}
        </span>

        {/* Name */}
        <span className="text-sm">
          {item.name}
        </span>
      </div>
      </Link>
     
    );
  };

  return (
    <div className="fixed top-[60px] left-0 z-40 w-[15%] h-[calc(100vh-60px)] overflow-y-auto bg-white px-6">

     

      <div className="space-y-2">
        {sidebarItems.map((item) => (
          <MenuItem 
            key={item.id}
            item={item}
          />
        ))}
      </div>

    

      <hr className="my-4" />

      <div className="flex items-center gap-2 mb-3">
        <h2 className="font-semibold">
          You
        </h2>

        <FaChevronRight className="text-sm" />
      </div>

      <div className="space-y-2">
        {youItems.map((item) => (
          <MenuItem
            key={item.id}
            item={item}
          />
        ))}
      </div>


      <hr className="my-4" />

      <h2 className="font-semibold mb-3">
        Explore
      </h2>

      <div className="space-y-2">
        {exploreItems.map((item) => (
          <MenuItem
            key={item.id}
            item={item}
          />
        ))}
      </div>

      

      <hr className="my-4" />

      <h2 className="font-semibold m-3">
        More from YouTube
      </h2>

      <div className="space-y-2">
        {moreYoutubeItems.map((item) => (
          <MenuItem
            key={item.id}
            item={item}
            redIcon={true}
          />
        ))}
      </div>

      

      <hr className="my-4" />

      <div className="text-xs text-gray-600 leading-5 pb-6">

        <p>
          About &nbsp; Press &nbsp; Copyright
        </p>

        <p>
          Contact us &nbsp; Creators
        </p>

        <p>
          Advertise &nbsp; Developers
        </p>

        <br />

        <p>
          Terms &nbsp; Privacy &nbsp; Policy & Safety
        </p>

        <p>
          How YouTube works
        </p>

        <p>
          Test new features
        </p>

        <br />

        <p className="text-gray-400">
          © 2026 YouTube Clone
        </p>

      </div>

    </div>
  );
};

export default Sidebar;