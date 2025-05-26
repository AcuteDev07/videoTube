import React, { useEffect, useState } from "react";
import { likeService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import "./SimpleListPage.css";

export default function LikedVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    likeService.getLiked()
      .then((res) => setVideos(res.data.data || []))
      .catch(() => toast.error("Failed to load liked videos"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="list-page">
      <div className="list-header">
        <h1 className="list-title">Liked videos</h1>
        <span className="list-count">{videos.length} videos</span>
      </div>

      {loading ? <Spinner /> : (
        videos.length === 0
          ? <p className="list-empty">No liked videos yet.</p>
          : (
            <div className="list-grid">
              {videos.map((v) => <VideoCard key={v._id} video={v} />)}
            </div>
          )
      )}
    </div>
  );
}
