import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { Modal } from "./Dashboard";

const STATUSES = ["To Do", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];

const statusBadge = (s) => {
  if (s === "Done") return "badge badge-done";
  if (s === "In Progress") return "badge badge-progress";
  return "badge badge-todo";
};

const priorityBadge = (p) => {
  if (p === "High") return "badge badge-high";
  if (p === "Medium") return "badge badge-medium";
  return "badge badge-low";
};

export default function ProjectPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTask, setShowTask] = useState(false);
  const [showMember, setShowMember] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", priority: "Medium", dueDate: "", assignedTo: "" });
  const [memberEmail, setMemberEmail] = useState("");
  const [memberId, setMemberId] = useState("");

  const isAdmin = project?.admin?._id === user?._id;

  useEffect(() => {
    fetchProject();
    fetchTasks();
  }, [id]);

  const fetchProject = async () => {
    const res = await api.get(`/projects/${id}`);
    setProject(res.data.project);
    setLoading(false);
  };

  const fetchTasks = async () => {
    const res = await api.get(`/tasks/project/${id}`);
    setTasks(res.data.tasks);
  };

  const createTask = async () => {
    if (!newTask.title.trim()) return;
    try {
      const payload = { ...newTask, projectId: id };
      if (!payload.assignedTo) delete payload.assignedTo;
      if (!payload.dueDate) delete payload.dueDate;
      const res = await api.post("/tasks", payload);
      setTasks((prev) => [res.data.task, ...prev]);
      setShowTask(false);
      setNewTask({ title: "", description: "", priority: "Medium", dueDate: "", assignedTo: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create task");
    }
  };

  const updateStatus = async (taskId, status) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, { status });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.task : t)));
    } catch (err) {
      alert(err.response?.data?.message || "Cannot update task");
    }
  };

  const deleteTask = async (taskId) => {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${taskId}`);
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  const addMember = async () => {
    if (!memberId.trim()) return;
    try {
      await api.post(`/projects/${id}/members`, { userId: memberId });
      await fetchProject();
      setShowMember(false);
      setMemberId("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add member");
    }
  };

  const removeMember = async (userId) => {
    if (!confirm("Remove this member?")) return;
    await api.delete(`/projects/${id}/members/${userId}`);
    await fetchProject();
  };

  const isOverdue = (task) => task.dueDate && task.status !== "Done" && new Date(task.dueDate) < new Date();

  const tasksByStatus = STATUSES.reduce((acc, s) => {
    acc[s] = tasks.filter((t) => t.status === s);
    return acc;
  }, {});

  if (loading) return <div style={{ padding: 40, color: "var(--text-dim)" }}>Loading...</div>;

  return (
    <div style={{ padding: "32px 36px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)", letterSpacing: "0.1em", marginBottom: 6 }}>
            PROJECT
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 4 }}>{project?.name}</h1>
          {project?.description && <p style={{ color: "var(--text-dim)", fontSize: 13 }}>{project.description}</p>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {isAdmin && (
            <button className="btn-ghost" onClick={() => setShowMember(true)}>+ Member</button>
          )}
          <button className="btn-primary" onClick={() => setShowTask(true)}>+ Task</button>
        </div>
      </div>

      {/* Members */}
      <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>TEAM:</span>
        {project?.members?.map((m) => (
          <div key={m._id} style={{ display: "flex", alignItems: "center", gap: 6, background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: 20, padding: "3px 10px 3px 6px", fontSize: 12 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#000", fontWeight: 700 }}>
              {m.name[0].toUpperCase()}
            </div>
            {m.name}
            {isAdmin && m._id !== project.admin._id && (
              <button onClick={() => removeMember(m._id)} style={{ background: "none", color: "var(--red)", fontSize: 14, marginLeft: 2, lineHeight: 1 }}>×</button>
            )}
          </div>
        ))}
      </div>

      {/* Kanban board */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {STATUSES.map((status) => (
          <div key={status}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <span className={statusBadge(status)}>{status}</span>
              <span style={{ fontSize: 12, color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
                {tasksByStatus[status].length}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {tasksByStatus[status].map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  isAdmin={isAdmin}
                  currentUserId={user._id}
                  onStatusChange={updateStatus}
                  onDelete={deleteTask}
                  isOverdue={isOverdue(task)}
                />
              ))}

              {tasksByStatus[status].length === 0 && (
                <div style={{ padding: "20px 0", textAlign: "center", color: "var(--text-dim)", fontSize: 12, fontFamily: "var(--font-mono)", borderRadius: 4, border: "1px dashed var(--border)" }}>
                  empty
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create Task Modal */}
      {showTask && (
        <Modal onClose={() => setShowTask(false)}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)", marginBottom: 6 }}>NEW TASK</div>
            <h2 style={{ fontSize: 18 }}>Create Task</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label className="label">Title</label>
              <input placeholder="Task title" value={newTask.title} onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))} autoFocus />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea rows={3} placeholder="Details..." value={newTask.description} onChange={(e) => setNewTask((p) => ({ ...p, description: e.target.value }))} style={{ resize: "vertical" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label className="label">Priority</label>
                <select value={newTask.priority} onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}>
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Due Date</label>
                <input type="date" value={newTask.dueDate} onChange={(e) => setNewTask((p) => ({ ...p, dueDate: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="label">Assign To</label>
              <select value={newTask.assignedTo} onChange={(e) => setNewTask((p) => ({ ...p, assignedTo: e.target.value }))}>
                <option value="">Unassigned</option>
                {project?.members?.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setShowTask(false)}>Cancel</button>
              <button className="btn-primary" onClick={createTask}>Create →</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Member Modal */}
      {showMember && (
        <Modal onClose={() => setShowMember(false)}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 18 }}>Add Member</h2>
            <div style={{ fontSize: 12, color: "var(--text-dim)", marginTop: 4 }}>Enter the user's MongoDB ID</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label className="label">User ID</label>
              <input placeholder="User ObjectId" value={memberId} onChange={(e) => setMemberId(e.target.value)} />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn-ghost" onClick={() => setShowMember(false)}>Cancel</button>
              <button className="btn-primary" onClick={addMember}>Add →</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function TaskCard({ task, isAdmin, currentUserId, onStatusChange, onDelete, isOverdue }) {
  const canEdit = isAdmin || task.assignedTo?._id === currentUserId;

  return (
    <div style={{
      background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: 5, padding: "12px 14px",
      borderLeft: isOverdue ? "3px solid var(--red)" : "3px solid transparent"
    }}>
      <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6 }}>{task.title}</div>

      {task.description && (
        <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 8 }}>
          {task.description.slice(0, 80)}{task.description.length > 80 ? "…" : ""}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
        <span className={priorityBadge(task.priority)}>{task.priority}</span>
        {isOverdue && <span className="badge badge-overdue">OVERDUE</span>}
      </div>

      {task.dueDate && (
        <div style={{ fontSize: 11, color: isOverdue ? "var(--red)" : "var(--text-dim)", marginBottom: 8, fontFamily: "var(--font-mono)" }}>
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </div>
      )}

      {task.assignedTo && (
        <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 8 }}>
          → {task.assignedTo.name}
        </div>
      )}

      {canEdit && (
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            style={{ fontSize: 11, padding: "4px 8px", flex: 1 }}
          >
            {["To Do", "In Progress", "Done"].map((s) => <option key={s}>{s}</option>)}
          </select>
          {isAdmin && (
            <button onClick={() => onDelete(task._id)} style={{ background: "var(--bg-3)", border: "1px solid var(--border)", color: "var(--red)", padding: "4px 10px", borderRadius: 3, fontSize: 12 }}>
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
}
