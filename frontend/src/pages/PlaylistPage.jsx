import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { playlistService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import { FiTrash2, FiLock, FiUnlock } from "react-icons/fi";
import "./PlaylistPage.css";

export default function PlaylistPage() {
  const { playlistId } = useParams();
  const { user } = useSelector((s) => s.auth);
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    playlistService.getById(playlistId)
      .then((res) => setPlaylist(res.data.data))
      .catch(() => toast.error("Playlist not found"))
      .finally(() => setLoading(false));
  }, [playlistId]);

  const removeVideo = async (videoId) => {
    try {
      await playlistService.removeVideo(playlistId, videoId);
      setPlaylist((p) => ({ ...p, videos: p.videos.filter((v) => v._id !== videoId) }));
      toast.success("Removed from playlist");
    } catch {
      toast.error("Failed to remove video");
    }
  };

  if (loading) return <Spinner />;
  if (!playlist) return <div className="playlist-error">Playlist not found.</div>;

  const isOwner = user?._id === playlist.owner?._id;

  return (
    <div className="playlist-page">
      <div className="playlist-header">
        <div className="playlist-hero">
          {playlist.videos?.[0]?.thumbnail?.url
            ? <img src={playlist.videos[0].thumbnail.url} alt={playlist.name} className="playlist-hero-img" />
            : <div className="playlist-hero-ph" />}
        </div>

        <div className="playlist-meta">
          <h1 className="playlist-title">{playlist.name}</h1>
          {playlist.description && <p className="playlist-desc">{playlist.description}</p>}
          <div className="playlist-info-row">
            <Link to={`/channel/${playlist.owner?.username}`} className="playlist-owner">
              {playlist.owner?.fullName || playlist.owner?.username}
            </Link>
            <span className="playlist-badge">
              {playlist.isPublic ? <><FiUnlock size={12} /> Public</> : <><FiLock size={12} /> Private</>}
            </span>
          </div>
          <p className="playlist-count-info">{playlist.videos?.length || 0} videos</p>
        </div>
      </div>

      <div className="playlist-videos">
        {playlist.videos?.length === 0 ? (
          <p className="playlist-empty">This playlist is empty.</p>
        ) : (
          playlist.videos.map((v, i) => (
            <div key={v._id} className="playlist-video-row">
              <span className="playlist-index">{i + 1}</span>
              <div className="playlist-video-card">
                <VideoCard video={v} />
              </div>
              {isOwner && (
                <button className="remove-btn" onClick={() => removeVideo(v._id)} title="Remove">
                  <FiTrash2 size={15} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
