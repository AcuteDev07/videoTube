import React from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import "./VideoCard.css";

function formatViews(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export default function VideoCard({ video }) {
  const { _id, title, thumbnail, owner, views, createdAt, videoFile } = video;

  const duration = videoFile?.duration
    ? `${Math.floor(videoFile.duration / 60)}:${String(Math.floor(videoFile.duration % 60)).padStart(2, "0")}`
    : null;

  return (
    <div className="video-card">
      <Link to={`/watch/${_id}`} className="video-card-thumb">
        <img
          src={thumbnail?.url || "/placeholder-thumb.jpg"}
          alt={title}
          loading="lazy"
        />
        {duration && <span className="video-duration">{duration}</span>}
      </Link>
      <div className="video-card-info">
        {owner?.avatar?.url ? (
          <Link to={`/channel/${owner.username}`}>
            <img src={owner.avatar.url} alt={owner.username} className="video-card-avatar" />
          </Link>
        ) : (
          <Link to={`/channel/${owner?.username}`} className="video-card-avatar-fallback">
            {owner?.username?.[0]?.toUpperCase()}
          </Link>
        )}
        <div className="video-card-meta">
          <Link to={`/watch/${_id}`} className="video-card-title">{title}</Link>
          <Link to={`/channel/${owner?.username}`} className="video-card-channel">
            {owner?.fullName || owner?.username}
          </Link>
          <p className="video-card-stats">
            {formatViews(views || 0)} views &middot;{" "}
            {createdAt ? formatDistanceToNow(new Date(createdAt), { addSuffix: true }) : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
