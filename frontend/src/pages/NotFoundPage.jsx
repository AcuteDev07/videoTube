import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      minHeight: "60vh", gap: 16, textAlign: "center",
    }}>
      <h1 style={{ fontSize: 72, fontWeight: 800, color: "var(--accent)", lineHeight: 1 }}>404</h1>
      <h2 style={{ fontSize: 20, fontWeight: 600 }}>Page not found</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 15 }}>
        The page you&apos;re looking for doesn&apos;t exist or was removed.
      </p>
      <Link
        to="/"
        style={{
          marginTop: 8, padding: "10px 24px",
          background: "var(--accent)", borderRadius: 6,
          color: "#fff", fontWeight: 500, fontSize: 14,
        }}
      >
        Go home
      </Link>
    </div>
  );
}
