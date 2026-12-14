import { Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Sidebar from "./Components/Sidebar";
import Home from "./Components/Home";
import Search from "./Components/Search";
import PlayingVideo from "./Components/PlayingVideo";
import Shorts from "./Components/Shorts";
import Channel from "./Components/Channel";

function App() {
  return (
    <div className="min-h-screen bg-white text-yt-black">
      <Navbar />
      <Sidebar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search/:searchQuery" element={<Search />} />
        <Route path="/video/:id" element={<PlayingVideo />} />
        <Route path="/shorts/:id" element={<Shorts />} />
        <Route path="/shorts" element={<Shorts />} />
        <Route path="/channel/:channelId" element={<Channel />} />
      </Routes>
    </div>
  );
}

export default App;
