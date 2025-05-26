import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { videoService } from "../services";
import toast from "react-hot-toast";
import "./UploadPage.css";

const CATEGORIES = ["Education","Entertainment","Gaming","Music","News","Science","Sports","Technology","Travel","Other"];

export default function UploadPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", category: "Other", tags: "", isPublished: true });
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!videoFile) return toast.error("Please select a video file");
    setUploading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append("videoFile", videoFile);
    if (thumbnail) fd.append("thumbnail", thumbnail);
    try {
      const res = await videoService.upload(fd, {
        onUploadProgress: (e) => setProgress(Math.round((e.loaded * 100) / e.total)),
      });
      toast.success("Video uploaded!");
      navigate(`/watch/${res.data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="upload-page">
      <h1 className="upload-title">Upload video</h1>
      <form onSubmit={onSubmit} className="upload-form">
        <div className="form-section">
          <label className="upload-label">Video file <span className="req">*</span></label>
          <div className="file-drop" onClick={() => document.getElementById("vf").click()}>
            {videoFile ? (
              <p className="file-name">{videoFile.name}</p>
            ) : (
              <>
                <p>Click to select a video</p>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>MP4, MOV, AVI, MKV up to 500MB</p>
              </>
            )}
            <input id="vf" type="file" accept="video/*" hidden onChange={(e) => setVideoFile(e.target.files[0])} />
          </div>
        </div>

        <div className="form-section">
          <label className="upload-label">Title <span className="req">*</span></label>
          <input className="upload-input" type="text" name="title" value={form.title} onChange={onChange} required maxLength={150} />
        </div>

        <div className="form-section">
          <label className="upload-label">Description</label>
          <textarea className="upload-input" name="description" value={form.description} onChange={onChange} rows={4} maxLength={5000} />
        </div>

        <div className="form-row">
          <div className="form-section">
            <label className="upload-label">Category</label>
            <select className="upload-input" name="category" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-section">
            <label className="upload-label">Tags (comma separated)</label>
            <input className="upload-input" type="text" name="tags" value={form.tags} onChange={onChange} placeholder="react, tutorial, coding" />
          </div>
        </div>

        <div className="form-section">
          <label className="upload-label">Thumbnail</label>
          <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files[0])} className="upload-input" />
        </div>

        <label className="upload-check">
          <input type="checkbox" name="isPublished" checked={form.isPublished} onChange={onChange} />
          Publish immediately
        </label>

        {uploading && (
          <div className="upload-progress">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
            <span>{progress}%</span>
          </div>
        )}

        <button type="submit" className="upload-btn" disabled={uploading}>
          {uploading ? `Uploading ${progress}%...` : "Upload video"}
        </button>
      </form>
    </div>
  );
}
