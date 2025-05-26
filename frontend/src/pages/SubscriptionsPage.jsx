import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { subscriptionService, videoService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import "./SimpleListPage.css";
import "./SubscriptionsPage.css";

export default function SubscriptionsPage() {
  const [channels, setChannels] = useState([]);
  const [feed, setFeed]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeChannel, setActiveChannel] = useState(null);

  useEffect(() => {
    subscriptionService.getSubscribed()
      .then(async (res) => {
        const ch = res.data.data || [];
        setChannels(ch);
        if (ch.length > 0) {
          const ids = ch.map((c) => c._id);
          // Fetch recent videos from all subscribed channels
          const vRes = await videoService.getAll({ limit: 24, sortBy: "createdAt", sortType: "desc" });
          const allVideos = vRes.data.data.videos || [];
          setFeed(allVideos.filter((v) => ids.includes(v.owner?._id)));
        }
      })
      .catch(() => toast.error("Failed to load subscriptions"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="list-page">
      <h1 className="list-title" style={{ marginBottom: 20 }}>Subscriptions</h1>

      {channels.length === 0 ? (
        <p className="list-empty">You haven't subscribed to any channels yet.</p>
      ) : (
        <>
          {/* Channel strip */}
          <div className="subs-channel-strip">
            {channels.map((ch) => (
              <Link
                key={ch._id}
                to={`/channel/${ch.username}`}
                className={`subs-channel-pill ${activeChannel === ch._id ? "active" : ""}`}
                onClick={() => setActiveChannel((a) => a === ch._id ? null : ch._id)}
              >
                {ch.avatar?.url
                  ? <img src={ch.avatar.url} alt={ch.username} />
                  : <div className="subs-avatar-fb">{ch.username?.[0]?.toUpperCase()}</div>}
                <span>{ch.username}</span>
              </Link>
            ))}
          </div>

          {/* Feed */}
          <h2 className="subs-feed-heading">Latest videos</h2>
          {feed.length === 0
            ? <p className="list-empty">No recent videos from subscribed channels.</p>
            : (
              <div className="list-grid">
                {feed.map((v) => <VideoCard key={v._id} video={v} />)}
              </div>
            )}
        </>
      )}
    </div>
  );
}
