import React, { useEffect, useState } from "react";
import { userService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
import "./SimpleListPage.css";

export default function HistoryPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userService.getHistory()
      .then((res) => setVideos(res.data.data || []))
      .catch(() => toast.error("Failed to load history"))
      .finally(() => setLoading(false));
  }, []);

  const clearAll = async () => {
    if (!window.confirm("Clear your entire watch history?")) return;
    try {
      await userService.clearHistory();
      setVideos([]);
      toast.success("History cleared");
    } catch {
      toast.error("Failed to clear history");
    }
  };

  return (
    <div className="list-page">
      <div className="list-header">
        <h1 className="list-title">Watch history</h1>
        {videos.length > 0 && (
          <button className="list-action-btn" onClick={clearAll}>
            <FiTrash2 size={15} /> Clear all
          </button>
        )}
      </div>

      {loading ? <Spinner /> : (
        videos.length === 0
          ? <p className="list-empty">No watch history yet.</p>
          : (
            <div className="list-grid">
              {videos.map((v) => <VideoCard key={v._id} video={v} />)}
            </div>
          )
      )}
    </div>
  );
}
