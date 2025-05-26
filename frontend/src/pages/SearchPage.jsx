import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { videoService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) return;
    setLoading(true);
    videoService.getAll({ query, limit: 20 })
      .then((res) => setVideos(res.data.data.videos || []))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div style={{ maxWidth: 1200 }}>
      <h2 style={{ marginBottom: 20, fontSize: 16, color: "var(--text-secondary)" }}>
        {query ? `Results for "${query}"` : "Search something"}
      </h2>
      {loading ? <Spinner /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: "20px 16px" }}>
          {videos.map((v) => <VideoCard key={v._id} video={v} />)}
          {!videos.length && query && (
            <p style={{ color: "var(--text-muted)", padding: "40px 0" }}>No results found.</p>
          )}
        </div>
      )}
    </div>
  );
}
