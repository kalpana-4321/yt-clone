import React from "react";
import Navbar from "./Components/Navbar";
import Sidebar from "./Components/Sidebar";
import { useAuth } from "./context/AuthProvider";
import { Routes,Route } from "react-router-dom";
import Home from "./Components/Home";
import Search from "./Components/Search";
import PlayingVideo from "./Components/PlayingVideo";
import ListItems from"./Components/ListItems";
import Shorts from "./Components/Shorts";

function App() {
  const { loading, data } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      
      {/* Fixed Navbar */}
      <Navbar />
      <Routes>
        <Route path="/" exact element={<Home/>}/>
        <Route path="/search/:searchQuery" element={<Search/>}/>
        <Route path="/video/:id" element={<PlayingVideo/>}/>
        <Route path="/shorts/:id" element={<Shorts/>}/>
        <Route path="/shorts" element={<Shorts/>}/>
      </Routes>

      {/* Fixed Sidebar */}
      <Sidebar />
       {/* <ListItems /> */}

      {/* Main Video Content */}
      
    </div>
  );
}

/* Format Video Duration */


export default App;