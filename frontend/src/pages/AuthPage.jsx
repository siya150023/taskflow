import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Member" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password, form.role);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--bg)",
      padding: 24
    }}>
      {/* Decorative grid */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
        backgroundSize: "40px 40px", opacity: 0.4
      }} />

      <div style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 28, fontWeight: 700, letterSpacing: 4 }}>
            <span style={{ color: "var(--accent)" }}>TASK</span>
            <span style={{ color: "var(--text)" }}>FLOW</span>
          </div>
          <div style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 6 }}>
            Team Task Management
          </div>
        </div>

        <div className="card" style={{ padding: 28 }}>
          {/* Tab switcher */}
          <div style={{ display: "flex", marginBottom: 24, background: "var(--bg-3)", borderRadius: 4, padding: 3 }}>
            {["login", "signup"].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); }}
                style={{
                  flex: 1, padding: "7px 0", borderRadius: 3, fontSize: 13,
                  fontWeight: 500, fontFamily: "var(--font-mono)",
                  background: mode === m ? "var(--accent)" : "transparent",
                  color: mode === m ? "#000" : "var(--text-dim)",
                  transition: "all 0.15s",
                  letterSpacing: "0.05em"
                }}
              >
                {m.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Form fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "signup" && (
              <div>
                <label className="label">Full Name</label>
                <input placeholder="John Doe" value={form.name} onChange={update("name")} />
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={update("email")} />
            </div>

            <div>
              <label className="label">Password</label>
              <input type="password" placeholder="••••••••" value={form.password} onChange={update("password")} />
            </div>

            {mode === "signup" && (
              <div>
                <label className="label">Role</label>
                <select value={form.role} onChange={update("role")}>
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            )}

            {error && <div className="error-msg">⚠ {error}</div>}

            <button
              className="btn-primary"
              onClick={submit}
              disabled={loading}
              style={{ width: "100%", marginTop: 4, padding: "12px 0" }}
            >
              {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
