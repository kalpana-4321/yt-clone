import React, { useState } from "react";
import { AiOutlineMenu } from "react-icons/ai";
import { CiSearch } from "react-icons/ci";
import { IoMdMic } from "react-icons/io";
import { RiVideoAddLine } from "react-icons/ri";
import { AiOutlineBell } from "react-icons/ai";
import {Link} from "react-router-dom"

function Navbar() {
  const [search, setsearch] = useState(``);
  return (
    <div className="fixed top-0 left-0 z-50 flex h-14 w-full items-center justify-between bg-white px-6 py-2">
      {/* Left Section - Menu + YouTube Logo */}
      <div className="flex items-center gap-4">
        <AiOutlineMenu className="cursor-pointer text-xl" />

        <img src="/youtubelogo1.jpg" alt="YouTube Logo" className="w-32" />
        <span className="absolute -top-1 -right-4 text-[10px] font-normal text-gray-500">
        NP
      </span>
      </div>

      {/* Middle Section - Search */}
      <div className="flex w-[35%] items-center">
        {/* Search Input */}
        <div className="w-full rounded-l-full border px-3 py-2">
          <input
            type="text"
            placeholder="Search"
            className="w-full outline-none"
            onChange={(e) => setsearch(e.target.value)}
          />
        </div>

        {/* Search Button */}
        <Link key={`id`} to={`/search/${search}`}>
          <button className="rounded-r-full border bg-gray-100 px-4 py-2 hover:bg-gray-200">
            <CiSearch size={24} />
          </button>
        </Link>

        {/* Microphone */}
        <IoMdMic
          size={42}
          className="ml-3 cursor-pointer rounded-full border p-2 duration-200 hover:bg-gray-200"
        />
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-5">
        {/* Create Video */}
        <RiVideoAddLine className="cursor-pointer text-2xl" />

        {/* Notification */}
        <AiOutlineBell className="cursor-pointer text-2xl" />

        {/* Profile */}
        <img
          src="/lclogo.jpg"
          alt="Profile"
          className="h-10 w-10 cursor-pointer rounded-full object-cover"
        />
      </div>
    </div>
  );
}

export default Navbar;
