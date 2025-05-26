import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { dashboardService, videoService } from "../services";
import Spinner from "../components/common/Spinner";
import toast from "react-hot-toast";
import { FiEye, FiThumbsUp, FiUsers, FiVideo, FiTrash2, FiToggleLeft, FiToggleRight } from "react-icons/fi";
import "./DashboardPage.css";

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: color + "22", color }}>
        {icon}
      </div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{typeof value === "number" ? value.toLocaleString() : value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dashboardService.getStats(), dashboardService.getVideos()])
      .then(([sRes, vRes]) => {
        setStats(sRes.data.data);
        setVideos(vRes.data.data.videos || []);
      })
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (videoId) => {
    if (!window.confirm("Delete this video? This cannot be undone.")) return;
    try {
      await videoService.delete(videoId);
      setVideos((v) => v.filter((x) => x._id !== videoId));
      toast.success("Video deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleTogglePublish = async (videoId, current) => {
    try {
      await videoService.togglePublish(videoId);
      setVideos((v) =>
        v.map((x) => x._id === videoId ? { ...x, isPublished: !current } : x)
      );
    } catch {
      toast.error("Failed to update");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-sub">Welcome back, {user?.fullName}</p>
        </div>
        <Link to="/upload" className="new-video-btn">+ Upload video</Link>
      </div>

      {stats && (
        <div className="stats-grid">
          <StatCard icon={<FiEye />}       label="Total views"       value={stats.totalViews}       color="#378ADD" />
          <StatCard icon={<FiUsers />}     label="Subscribers"       value={stats.totalSubscribers} color="#5DCAA5" />
          <StatCard icon={<FiThumbsUp />}  label="Total likes"       value={stats.totalLikes}       color="#EF9F27" />
          <StatCard icon={<FiVideo />}     label="Videos uploaded"   value={stats.totalVideos}      color="#D85A30" />
        </div>
      )}

      <div className="dashboard-section">
        <h2 className="section-heading">Your videos</h2>

        {videos.length === 0 ? (
          <div className="empty-dash">
            <p>No videos yet.</p>
            <Link to="/upload" className="new-video-btn" style={{ display: "inline-block", marginTop: 12 }}>
              Upload your first video
            </Link>
          </div>
        ) : (
          <div className="video-table-wrap">
            <table className="video-table">
              <thead>
                <tr>
                  <th>Video</th>
                  <th>Status</th>
                  <th>Views</th>
                  <th>Likes</th>
                  <th>Comments</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((v) => (
                  <tr key={v._id}>
                    <td>
                      <div className="table-video-info">
                        <img
                          src={v.thumbnail?.url || "/placeholder-thumb.jpg"}
                          alt={v.title}
                          className="table-thumb"
                        />
                        <div>
                          <p className="table-title">{v.title}</p>
                          <p className="table-date">
                            {new Date(v.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${v.isPublished ? "published" : "draft"}`}>
                        {v.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="table-num">{(v.views || 0).toLocaleString()}</td>
                    <td className="table-num">{v.likesCount || 0}</td>
                    <td className="table-num">{v.commentsCount || 0}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="tbl-btn"
                          title={v.isPublished ? "Set to draft" : "Publish"}
                          onClick={() => handleTogglePublish(v._id, v.isPublished)}
                        >
                          {v.isPublished ? <FiToggleRight size={18} color="#5DCAA5" /> : <FiToggleLeft size={18} />}
                        </button>
                        <Link to={`/watch/${v._id}`} className="tbl-btn" title="View">
                          <FiEye size={16} />
                        </Link>
                        <button
                          className="tbl-btn danger"
                          title="Delete"
                          onClick={() => handleDelete(v._id)}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {stats?.topVideos?.length > 0 && (
        <div className="dashboard-section">
          <h2 className="section-heading">Top performing videos</h2>
          <div className="top-videos">
            {stats.topVideos.map((v, i) => (
              <div key={v._id} className="top-video-row">
                <span className="top-rank">#{i + 1}</span>
                <img src={v.thumbnail?.url || "/placeholder-thumb.jpg"} alt={v.title} className="top-thumb" />
                <div className="top-meta">
                  <Link to={`/watch/${v._id}`} className="top-title">{v.title}</Link>
                  <p className="top-stats">{(v.views || 0).toLocaleString()} views · {v.likesCount || 0} likes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
