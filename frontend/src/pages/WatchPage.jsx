import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatDistanceToNow } from "date-fns";
import { videoService, likeService, subscriptionService, commentService } from "../services";
import VideoCard from "../components/video/VideoCard";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import { FiThumbsUp, FiThumbsDown, FiShare2 } from "react-icons/fi";
import "./WatchPage.css";

export default function WatchPage() {
  const { videoId } = useParams();
  const { user } = useSelector((s) => s.auth);
  const [video, setVideo] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likeStatus, setLikeStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    Promise.all([
      videoService.getById(videoId),
      videoService.getRecommendations(videoId),
      commentService.getByVideo(videoId),
    ]).then(([vRes, rRes, cRes]) => {
      setVideo(vRes.data.data);
      setLikeStatus(vRes.data.data.userLikeStatus);
      setRecommendations(rRes.data.data || []);
      setComments(cRes.data.data.comments || []);
    }).catch(() => toast.error("Failed to load video"))
      .finally(() => setLoading(false));
  }, [videoId]);

  useEffect(() => {
    if (user && video?.owner?._id) {
      subscriptionService.check(video.owner._id)
        .then((res) => setIsSubscribed(res.data.data.isSubscribed));
    }
  }, [user, video]);

  const handleLike = async (type) => {
    if (!user) return toast.error("Sign in to like videos");
    try {
      const res = await likeService.toggle(videoId, type);
      const { action } = res.data.data;
      setLikeStatus(action === "removed" ? null : type);
      setVideo((v) => ({
        ...v,
        likesCount: v.likesCount + (type === "like" ? (action === "removed" ? -1 : action === "added" ? 1 : action === "switched" ? 1 : 0) : 0),
        dislikesCount: v.dislikesCount + (type === "dislike" ? (action === "removed" ? -1 : action === "added" ? 1 : 0) : 0),
      }));
    } catch { toast.error("Failed to update reaction"); }
  };

  const handleSubscribe = async () => {
    if (!user) return toast.error("Sign in to subscribe");
    try {
      const res = await subscriptionService.toggle(video.owner._id);
      setIsSubscribed(res.data.data.subscribed);
      toast.success(res.data.data.subscribed ? "Subscribed!" : "Unsubscribed");
    } catch { toast.error("Failed to update subscription"); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("Sign in to comment");
    if (!newComment.trim()) return;
    try {
      const res = await commentService.add(videoId, { content: newComment });
      setComments((c) => [res.data.data, ...c]);
      setNewComment("");
    } catch { toast.error("Failed to post comment"); }
  };

  if (loading) return <Spinner />;
  if (!video) return <div className="watch-error">Video not found.</div>;

  const { title, videoFile, description, owner, views, likesCount, createdAt } = video;

  return (
    <div className="watch-page">
      <div className="watch-main">
        <div className="watch-player">
          <video src={videoFile?.url} controls autoPlay playsInline />
        </div>

        <h1 className="watch-title">{title}</h1>

        <div className="watch-meta">
          <div className="watch-owner">
            <Link to={`/channel/${owner?.username}`}>
              {owner?.avatar?.url
                ? <img src={owner.avatar.url} alt={owner.username} className="watch-avatar" />
                : <div className="watch-avatar-fallback">{owner?.username?.[0]?.toUpperCase()}</div>
              }
            </Link>
            <div>
              <Link to={`/channel/${owner?.username}`} className="watch-owner-name">
                {owner?.fullName}
              </Link>
              <p className="watch-subs">{owner?.subscribersCount?.toLocaleString()} subscribers</p>
            </div>
            {user?._id !== owner?._id && (
              <button
                className={`subscribe-btn ${isSubscribed ? "subscribed" : ""}`}
                onClick={handleSubscribe}
              >
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          <div className="watch-actions">
            <button
              className={`action-btn ${likeStatus === "like" ? "active" : ""}`}
              onClick={() => handleLike("like")}
            >
              <FiThumbsUp /> {likesCount || 0}
            </button>
            <button
              className={`action-btn ${likeStatus === "dislike" ? "active" : ""}`}
              onClick={() => handleLike("dislike")}
            >
              <FiThumbsDown />
            </button>
            <button className="action-btn" onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Link copied!"); }}>
              <FiShare2 /> Share
            </button>
          </div>
        </div>

        <div className="watch-description">
          <p className="watch-stats">
            {(views || 0).toLocaleString()} views &middot;{" "}
            {createdAt ? formatDistanceToNow(new Date(createdAt), { addSuffix: true }) : ""}
          </p>
          {description && <p>{description}</p>}
        </div>

        <div className="watch-comments">
          <h3>{comments.length} Comments</h3>
          {user && (
            <form onSubmit={handleComment} className="comment-form">
              <img
                src={user.avatar?.url || ""}
                alt={user.username}
                className="comment-avatar"
                onError={(e) => { e.target.style.display = "none"; }}
              />
              <div className="comment-input-wrap">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button type="submit" disabled={!newComment.trim()}>Post</button>
              </div>
            </form>
          )}
          <div className="comment-list">
            {comments.map((c) => (
              <div key={c._id} className="comment-item">
                <div className="comment-item-avatar">
                  {c.owner?.avatar?.url
                    ? <img src={c.owner.avatar.url} alt={c.owner.username} />
                    : <div className="comment-avatar-fb">{c.owner?.username?.[0]?.toUpperCase()}</div>
                  }
                </div>
                <div>
                  <p className="comment-author">
                    {c.owner?.fullName || c.owner?.username}
                    <span className="comment-time"> &middot; {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
                  </p>
                  <p className="comment-content">{c.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="watch-sidebar">
        <h3 className="recommendations-title">Up next</h3>
        <div className="recommendations-list">
          {recommendations.map((v) => <VideoCard key={v._id} video={v} />)}
        </div>
      </aside>
    </div>
  );
}
