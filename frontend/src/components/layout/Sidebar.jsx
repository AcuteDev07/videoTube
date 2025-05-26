import React from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FiHome, FiClock, FiThumbsUp,
  FiUsers, FiBarChart2, FiTrendingUp,
} from "react-icons/fi";
import "./Sidebar.css";

const guestLinks = [
  { to: "/", icon: <FiHome />, label: "Home" },
  { to: "/search?q=trending", icon: <FiTrendingUp />, label: "Trending" },
];

const userLinks = [
  { to: "/", icon: <FiHome />, label: "Home" },
  { to: "/subscriptions", icon: <FiUsers />, label: "Subscriptions" },
  { to: "/history", icon: <FiClock />, label: "History" },
  { to: "/liked", icon: <FiThumbsUp />, label: "Liked videos" },
  { to: "/dashboard", icon: <FiBarChart2 />, label: "Dashboard" },
];

export default function Sidebar({ open }) {
  const { user } = useSelector((s) => s.auth);
  const links = user ? userLinks : guestLinks;

  return (
    <aside className={`sidebar ${open ? "sidebar--open" : ""}`}>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            <span className="sidebar-icon">{link.icon}</span>
            <span className="sidebar-label">{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
