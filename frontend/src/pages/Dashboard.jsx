import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [tasksByUser, setTasksByUser] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const [statsRes, projectsRes] = await Promise.all([
      api.get("/dashboard/stats"),
      api.get("/projects")
    ]);
    setStats(statsRes.data.stats);
    setTasksByUser(statsRes.data.tasksByUser);
    setProjects(projectsRes.data.projects);
  };

  const createProject = async () => {
    if (!newProject.name.trim()) return;
    setCreating(true);
    try {
      const res = await api.post("/projects", newProject);
      setProjects((prev) => [res.data.project, ...prev]);
      setShowNewProject(false);
      setNewProject({ name: "", description: "" });
      navigate(`/projects/${res.data.project._id}`);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  const PROJECT_COLORS = ["#f59e0b", "#3b82f6", "#22c55e", "#ec4899", "#8b5cf6"];

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.1em", marginBottom: 6 }}>
            OVERVIEW
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 600 }}>Welcome, {user?.name.split(" ")[0]}</h1>
        </div>
        <button className="btn-primary" onClick={() => setShowNewProject(true)}>
          + New Project
        </button>
      </div>

      {/* Stats row */}
      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 32 }}>
          <StatCard label="Total Tasks" value={stats.totalTasks} accent="var(--text)" />
          <StatCard label="In Progress" value={stats.byStatus["In Progress"]} accent="var(--accent)" />
          <StatCard label="Completed" value={stats.byStatus["Done"]} accent="var(--green)" />
          <StatCard label="Overdue" value={stats.overdueTasks} accent="var(--red)" />
        </div>
      )}

      {/* Status breakdown */}
      {stats && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="label" style={{ marginBottom: 14 }}>Status Breakdown</div>
          <div style={{ display: "flex", gap: 4, borderRadius: 4, overflow: "hidden", height: 8, background: "var(--bg-3)" }}>
            {Object.entries(stats.byStatus).map(([status, count]) => {
              const pct = stats.totalTasks ? (count / stats.totalTasks) * 100 : 0;
              const color = status === "Done" ? "var(--green)" : status === "In Progress" ? "var(--accent)" : "var(--text-dim)";
              return pct > 0 ? (
                <div key={status} style={{ width: `${pct}%`, background: color, transition: "width 0.3s" }} title={`${status}: ${count}`} />
              ) : null;
            })}
          </div>
          <div style={{ display: "flex", gap: 20, marginTop: 10 }}>
            {Object.entries(stats.byStatus).map(([status, count]) => {
              const color = status === "Done" ? "var(--green)" : status === "In Progress" ? "var(--accent)" : "var(--text-dim)";
              return (
                <div key={status} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                  <span style={{ fontSize: 12, color: "var(--text-dim)" }}>{status} ({count})</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Projects */}
      <div style={{ marginBottom: 12 }}>
        <div className="label">Your Projects ({projects.length})</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12, marginBottom: 32 }}>
        {projects.map((p, i) => (
          <div
            key={p._id}
            onClick={() => navigate(`/projects/${p._id}`)}
            style={{
              background: "var(--bg-2)", border: "1px solid var(--border)",
              borderRadius: 6, padding: "16px 18px",
              cursor: "pointer", transition: "border-color 0.15s",
              borderLeft: `3px solid ${PROJECT_COLORS[i % PROJECT_COLORS.length]}`
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--accent)"}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border)"}
          >
            <div style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>{p.name}</div>
            <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 10 }}>{p.description || "No description"}</div>
            <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
              {p.members?.length} member{p.members?.length !== 1 ? "s" : ""}
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <div style={{ color: "var(--text-dim)", fontSize: 13, padding: 20 }}>
            No projects yet. Create one to get started.
          </div>
        )}
      </div>

      {/* Tasks by user */}
      {tasksByUser.length > 0 && (
        <div className="card">
          <div className="label" style={{ marginBottom: 14 }}>Tasks Per Team Member</div>
          {tasksByUser.map((item) => (
            <div key={item._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 13 }}>{item.user?.name}</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent)" }}>{item.count} tasks</span>
            </div>
          ))}
        </div>
      )}

      {/* New Project Modal */}
      {showNewProject && (
        <Modal onClose={() => setShowNewProject(false)}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-dim)", marginBottom: 8 }}>NEW PROJECT</div>
            <h2 style={{ fontSize: 18 }}>Create Project</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label className="label">Project Name</label>
              <input
                placeholder="e.g. Website Redesign"
                value={newProject.name}
                onChange={(e) => setNewProject((p) => ({ ...p, name: e.target.value }))}
                autoFocus
              />
            </div>
            <div>
              <label className="label">Description (optional)</label>
              <textarea
                placeholder="What is this project about?"
                rows={3}
                value={newProject.description}
                onChange={(e) => setNewProject((p) => ({ ...p, description: e.target.value }))}
                style={{ resize: "vertical" }}
              />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setShowNewProject(false)}>Cancel</button>
              <button className="btn-primary" onClick={createProject} disabled={creating}>
                {creating ? "Creating..." : "Create →"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="card" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "var(--font-mono)", color: accent }}>{value ?? "—"}</div>
      <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

export function Modal({ children, onClose }) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card" style={{ width: "100%", maxWidth: 480, maxHeight: "90vh", overflow: "auto" }}>
        {children}
      </div>
    </div>
  );
}
