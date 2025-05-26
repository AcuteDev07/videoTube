import React, { useEffect, useState } from "react";
import { videoService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import "./HomePage.css";

const CATEGORIES = ["All", "Education", "Entertainment", "Gaming", "Music", "Technology", "Sports", "Travel"];

export default function HomePage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchVideos = async (cat, pg) => {
    setLoading(true);
    try {
      const params = { page: pg, limit: 16, sortBy: "createdAt", sortType: "desc" };
      if (cat !== "All") params.category = cat;
      const res = await videoService.getAll(params);
      const data = res.data.data;
      if (pg === 1) setVideos(data.videos);
      else setVideos((prev) => [...prev, ...data.videos]);
      setHasMore(data.pagination.page < data.pagination.pages);
    } catch {
      // error handled silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchVideos(category, 1);
  }, [category]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchVideos(category, next);
  };

  return (
    <div className="home-page">
      <div className="category-chips">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`chip ${category === c ? "chip--active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && page === 1 ? (
        <Spinner />
      ) : (
        <>
          <div className="video-grid">
            {videos.map((v) => <VideoCard key={v._id} video={v} />)}
          </div>
          {videos.length === 0 && (
            <div className="empty-state">
              <p>No videos found</p>
            </div>
          )}
          {hasMore && !loading && (
            <div className="load-more">
              <button onClick={loadMore} className="load-more-btn">Load more</button>
            </div>
          )}
          {loading && page > 1 && <Spinner />}
        </>
      )}
    </div>
  );
}
