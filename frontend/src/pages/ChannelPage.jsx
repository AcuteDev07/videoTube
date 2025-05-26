import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { userService, videoService, subscriptionService, playlistService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import "./ChannelPage.css";

const TABS = ["Videos", "Playlists", "About"];

export default function ChannelPage() {
  const { username } = useParams();
  const { user: authUser } = useSelector((s) => s.auth);
  const [channel, setChannel] = useState(null);
  const [videos, setVideos]   = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [tab, setTab] = useState("Videos");
  const [loading, setLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    setLoading(true);
    userService.getChannel(username)
      .then(async (res) => {
        const ch = res.data.data;
        setChannel(ch);
        setIsSubscribed(ch.isSubscribed || false);
        const [vRes, pRes] = await Promise.all([
          videoService.getAll({ userId: ch._id, limit: 20 }),
          playlistService.getByUser(ch._id),
        ]);
        setVideos(vRes.data.data.videos || []);
        setPlaylists(pRes.data.data || []);
      })
      .catch(() => toast.error("Channel not found"))
      .finally(() => setLoading(false));
  }, [username]);

  const handleSubscribe = async () => {
    if (!authUser) return toast.error("Sign in to subscribe");
    try {
      const res = await subscriptionService.toggle(channel._id);
      const subscribed = res.data.data.subscribed;
      setIsSubscribed(subscribed);
      setChannel((c) => ({
        ...c,
        subscribersCount: c.subscribersCount + (subscribed ? 1 : -1),
      }));
    } catch {
      toast.error("Failed to update subscription");
    }
  };

  if (loading) return <Spinner />;
  if (!channel) return <div className="channel-error">Channel not found.</div>;

  const isOwner = authUser?._id === channel._id;

  return (
    <div className="channel-page">
      {/* Cover image */}
      <div className="channel-cover">
        {channel.coverImage?.url
          ? <img src={channel.coverImage.url} alt="cover" />
          : <div className="channel-cover-placeholder" />}
      </div>

      {/* Channel info bar */}
      <div className="channel-info">
        <div className="channel-avatar-wrap">
          {channel.avatar?.url
            ? <img src={channel.avatar.url} alt={channel.username} className="channel-avatar" />
            : <div className="channel-avatar-fb">{channel.username?.[0]?.toUpperCase()}</div>}
        </div>
        <div className="channel-details">
          <h1 className="channel-name">{channel.fullName}</h1>
          <p className="channel-handle">@{channel.username}</p>
          <p className="channel-stats">
            {(channel.subscribersCount || 0).toLocaleString()} subscribers
            &nbsp;·&nbsp;
            {videos.length} videos
          </p>
        </div>
        {!isOwner && (
          <button
            className={`channel-sub-btn ${isSubscribed ? "subscribed" : ""}`}
            onClick={handleSubscribe}
          >
            {isSubscribed ? "Subscribed" : "Subscribe"}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="channel-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={`channel-tab ${tab === t ? "active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="channel-content">
        {tab === "Videos" && (
          videos.length === 0
            ? <p className="channel-empty">No videos yet.</p>
            : (
              <div className="channel-video-grid">
                {videos.map((v) => <VideoCard key={v._id} video={v} />)}
              </div>
            )
        )}

        {tab === "Playlists" && (
          playlists.length === 0
            ? <p className="channel-empty">No playlists yet.</p>
            : (
              <div className="playlist-grid">
                {playlists.map((pl) => (
                  <a key={pl._id} href={`/playlist/${pl._id}`} className="playlist-card">
                    <div className="playlist-thumb">
                      {pl.videos?.[0]?.thumbnail?.url
                        ? <img src={pl.videos[0].thumbnail.url} alt={pl.name} />
                        : <div className="playlist-thumb-ph" />}
                      <span className="playlist-count">{pl.videos?.length || 0} videos</span>
                    </div>
                    <p className="playlist-name">{pl.name}</p>
                    <p className="playlist-vis">{pl.isPublic ? "Public" : "Private"}</p>
                  </a>
                ))}
              </div>
            )
        )}

        {tab === "About" && (
          <div className="channel-about">
            <h3>About</h3>
            <p><strong>Joined:</strong> {new Date(channel.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}</p>
            <p><strong>Total subscribers:</strong> {(channel.subscribersCount || 0).toLocaleString()}</p>
          </div>
        )}
      </div>
    </div>
  );
}
