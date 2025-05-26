import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../store/slices/authSlice";
import { FiMenu, FiSearch, FiUpload, FiUser, FiLogOut, FiSettings } from "react-icons/fi";
import "./Navbar.css";

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="icon-btn" onClick={onMenuClick} aria-label="Toggle menu">
          <FiMenu size={22} />
        </button>
        <Link to="/" className="navbar-logo">
          <span className="logo-vt">Video</span><span className="logo-tube">Tube</span>
        </Link>
      </div>

      <form className="navbar-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search videos..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" aria-label="Search"><FiSearch size={18} /></button>
      </form>

      <div className="navbar-right">
        {user ? (
          <>
            <Link to="/upload" className="icon-btn upload-btn" title="Upload video">
              <FiUpload size={20} />
            </Link>
            <div className="avatar-wrapper" onClick={() => setDropdownOpen((o) => !o)}>
              {user.avatar?.url ? (
                <img src={user.avatar.url} alt={user.username} className="nav-avatar" />
              ) : (
                <div className="nav-avatar-fallback">
                  {user.username?.[0]?.toUpperCase()}
                </div>
              )}
              {dropdownOpen && (
                <div className="nav-dropdown">
                  <Link to={`/channel/${user.username}`} className="dropdown-item">
                    <FiUser size={15} /> My Channel
                  </Link>
                  <Link to="/dashboard" className="dropdown-item">
                    <FiSettings size={15} /> Dashboard
                  </Link>
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <FiLogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link to="/login" className="signin-btn">Sign in</Link>
        )}
      </div>
    </header>
  );
}
