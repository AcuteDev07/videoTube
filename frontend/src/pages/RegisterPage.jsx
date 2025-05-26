import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, clearError } from "../store/slices/authSlice";
import toast from "react-hot-toast";
import "./AuthPage.css";

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ username: "", email: "", fullName: "", password: "" });

  useEffect(() => { if (error) { toast.error(error); dispatch(clearError()); } }, [error, dispatch]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(registerUser(form));
    if (result.meta.requestStatus === "fulfilled") {
      toast.success("Account created! Please sign in.");
      navigate("/login");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span style={{ color: "#f1f1f1" }}>Video</span>
          <span style={{ color: "#ff4444" }}>Tube</span>
        </div>
        <h1 className="auth-title">Create account</h1>

        <form onSubmit={onSubmit} className="auth-form">
          <div className="form-group">
            <label>Full name</label>
            <input type="text" name="fullName" value={form.fullName} onChange={onChange} required placeholder="Your Name" />
          </div>
          <div className="form-group">
            <label>Username</label>
            <input type="text" name="username" value={form.username} onChange={onChange} required placeholder="yourusername" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={onChange} required placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={onChange} required placeholder="Min. 8 characters" minLength={8} />
          </div>
          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
