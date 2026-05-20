import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get("/projects").then((r) => setProjects(r.data.projects)).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        background: "var(--bg-2)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: "var(--accent)", letterSpacing: 2 }}>
            TASK<span style={{ color: "var(--text)" }}>FLOW</span>
          </span>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 8px" }}>
          <NavItem to="/dashboard" active={location.pathname === "/dashboard"} icon="◈">
            Dashboard
          </NavItem>

          <div style={{ margin: "16px 8px 6px", fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-dim)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Projects
          </div>

          {projects.map((p) => (
            <NavItem
              key={p._id}
              to={`/projects/${p._id}`}
              active={location.pathname === `/projects/${p._id}`}
              icon="▸"
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {p.name}
              </span>
            </NavItem>
          ))}
        </nav>

        {/* User footer */}
        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
          <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 4, fontFamily: "var(--font-mono)" }}>
            {user?.role === "Admin" ? "⬡ ADMIN" : "○ MEMBER"}
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>{user?.name}</div>
          <button className="btn-ghost" onClick={handleLogout} style={{ width: "100%", fontSize: 12 }}>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: "auto" }}>
        {children}
      </main>
    </div>
  );
}

function NavItem({ to, active, icon, children }) {
  return (
    <Link to={to} style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "7px 8px",
      borderRadius: 4,
      fontSize: 13,
      color: active ? "var(--accent)" : "var(--text-dim)",
      background: active ? "var(--accent-dim)" : "transparent",
      transition: "all 0.12s",
      marginBottom: 2,
      textDecoration: "none"
    }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>{icon}</span>
      {children}
    </Link>
  );
}
