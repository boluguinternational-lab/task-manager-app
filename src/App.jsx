import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const INITIAL_TASKS = [
  { id: "1", title: "Design system audit", description: "Review all UI components for consistency and accessibility compliance.", status: "todo", priority: "high", project: "Design", due: "2026-05-12", assignee: "AK" },
  { id: "2", title: "API rate limiting", description: "Implement token bucket algorithm for all public endpoints.", status: "in-progress", priority: "high", project: "Backend", due: "2026-05-10", assignee: "MR" },
  { id: "3", title: "Onboarding flow redesign", description: "Simplify the 7-step onboarding into 3 essential screens.", status: "in-progress", priority: "medium", project: "Design", due: "2026-05-15", assignee: "AK" },
  { id: "4", title: "Write unit tests for auth module", description: "Cover edge cases for OAuth2 and magic link flows.", status: "todo", priority: "medium", project: "Backend", due: "2026-05-18", assignee: "JS" },
  { id: "5", title: "Migrate to Postgres 16", description: "Schema migration and query optimization for new version.", status: "done", priority: "high", project: "Backend", due: "2026-05-05", assignee: "MR" },
  { id: "6", title: "Launch blog section", description: "CMS integration and SEO metadata setup for the marketing blog.", status: "done", priority: "low", project: "Marketing", due: "2026-05-03", assignee: "JS" },
  { id: "7", title: "Q2 performance review deck", description: "Compile metrics, OKR progress, and roadmap for board presentation.", status: "todo", priority: "high", project: "Marketing", due: "2026-05-20", assignee: "AK" },
  { id: "8", title: "Dark mode polish", description: "Fix remaining contrast issues in chart components and data tables.", status: "in-progress", priority: "low", project: "Design", due: "2026-05-14", assignee: "JS" },
];

const PROJECTS  = ["All", "Design", "Backend", "Marketing"];
const STATUSES  = ["todo", "in-progress", "done"];
const STATUS_LABELS = { todo: "To Do", "in-progress": "In Progress", done: "Done" };
const STATUS_ACCENT = { todo: "#6366f1", "in-progress": "#f59e0b", done: "#22c55e" };

const PRIORITIES = {
  high:   { label: "High", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
  medium: { label: "Med",  color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  low:    { label: "Low",  color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
};

const ASSIGNEES = {
  AK: { color: "#6366f1", name: "Ana K." },
  MR: { color: "#ec4899", name: "Mike R." },
  JS: { color: "#14b8a6", name: "Jay S." },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function genId() { return Math.random().toString(36).slice(2); }

function isOverdue(due) {
  if (!due) return false;
  return new Date(due) < new Date(new Date().toDateString());
}

function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ─── SMALL COMPONENTS ────────────────────────────────────────────────────────

const Avatar = ({ initials, color, size = 28 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: color + "22", border: `1.5px solid ${color}44`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.38, fontWeight: 700, color,
    fontFamily: "'DM Mono', monospace", flexShrink: 0,
  }}>
    {initials}
  </div>
);

const PriorityBadge = ({ priority }) => {
  const p = PRIORITIES[priority];
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
      padding: "2px 7px", borderRadius: 4,
      background: p.bg, color: p.color,
      fontFamily: "'DM Mono', monospace", textTransform: "uppercase",
    }}>
      {p.label}
    </span>
  );
};

// ─── TASK CARD ────────────────────────────────────────────────────────────────

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const [hovered, setHovered] = useState(false);
  const overdue   = isOverdue(task.due) && task.status !== "done";
  const assignee  = ASSIGNEES[task.assignee];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onEdit(task)}
      style={{
        background: hovered ? "#1e2235" : "#181c2e",
        border: "1px solid",
        borderColor: hovered ? "#334155" : "#1e2a3a",
        borderRadius: 12, padding: "14px 16px", cursor: "pointer",
        transition: "all 0.18s ease",
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? "0 8px 32px rgba(0,0,0,0.32)" : "0 2px 8px rgba(0,0,0,0.18)",
        position: "relative", overflow: "hidden",
      }}
    >
      {/* status strip */}
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: 3,
        borderRadius: "12px 0 0 12px", background: STATUS_ACCENT[task.status],
      }} />

      {/* title row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 8 }}>
        <span style={{
          fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14,
          color: task.status === "done" ? "#64748b" : "#e2e8f0",
          textDecoration: task.status === "done" ? "line-through" : "none",
          lineHeight: 1.35, flex: 1,
        }}>
          {task.title}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
          style={{
            background: "none", border: "none", color: "#475569",
            cursor: "pointer", fontSize: 16, lineHeight: 1, padding: "0 2px",
            opacity: hovered ? 1 : 0, transition: "opacity 0.15s",
          }}
        >×</button>
      </div>

      {/* description */}
      {task.description && (
        <p style={{
          fontSize: 12, color: "#64748b", marginBottom: 10, lineHeight: 1.5,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {task.description}
        </p>
      )}

      {/* footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <PriorityBadge priority={task.priority} />
          {task.due && (
            <span style={{
              fontSize: 10, fontFamily: "'DM Mono', monospace",
              color: overdue ? "#ef4444" : "#475569",
              background: overdue ? "rgba(239,68,68,0.1)" : "transparent",
              padding: overdue ? "2px 6px" : "0", borderRadius: 4,
            }}>
              {overdue ? "⚠ " : ""}{formatDate(task.due)}
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <select
            value={task.status}
            onChange={(e) => { e.stopPropagation(); onStatusChange(task.id, e.target.value); }}
            onClick={(e) => e.stopPropagation()}
            style={{
              fontSize: 10, background: "#0f1221", border: "1px solid #1e2a3a",
              color: STATUS_ACCENT[task.status], borderRadius: 6,
              padding: "2px 4px", cursor: "pointer", fontFamily: "'DM Mono', monospace",
            }}
          >
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          {assignee && <Avatar initials={task.assignee} color={assignee.color} size={24} />}
        </div>
      </div>
    </div>
  );
}

// ─── KANBAN COLUMN ────────────────────────────────────────────────────────────

function KanbanColumn({ status, tasks, onEdit, onDelete, onStatusChange, onAdd }) {
  const accent = STATUS_ACCENT[status];
  return (
    <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column" }}>
      {/* column header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, padding: "0 2px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: accent, boxShadow: `0 0 8px ${accent}88` }} />
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: "#94a3b8", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            {STATUS_LABELS[status]}
          </span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#334155", background: "#1e2235", padding: "1px 7px", borderRadius: 10 }}>
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAdd(status)}
          onMouseEnter={e => { e.currentTarget.style.borderColor = accent; e.currentTarget.style.color = accent; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e2a3a"; e.currentTarget.style.color = "#475569"; }}
          style={{ background: "none", border: "1px solid #1e2a3a", color: "#475569", borderRadius: 7, width: 26, height: 26, cursor: "pointer", fontSize: 18, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}
        >+</button>
      </div>

      {/* cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
        {tasks.length === 0 && (
          <div style={{ border: "1.5px dashed #1e2a3a", borderRadius: 12, padding: "28px 16px", textAlign: "center", color: "#334155", fontSize: 12, fontFamily: "'DM Mono', monospace" }}>
            No tasks yet
          </div>
        )}
        {tasks.map(t => (
          <TaskCard key={t.id} task={t} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange} />
        ))}
      </div>
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────

function Modal({ task, onClose, onSave, defaultStatus }) {
  const [form, setForm] = useState(
    task || { title: "", description: "", status: defaultStatus || "todo", priority: "medium", project: "Design", due: "", assignee: "AK" }
  );
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const inputStyle = {
    width: "100%", background: "#0f1221", border: "1px solid #1e2a3a",
    borderRadius: 8, padding: "9px 12px", color: "#e2e8f0",
    fontSize: 13, fontFamily: "'DM Mono', monospace", outline: "none",
    boxSizing: "border-box", transition: "border-color 0.15s",
  };
  const labelStyle = {
    fontSize: 11, fontWeight: 700, color: "#475569",
    letterSpacing: "0.08em", textTransform: "uppercase",
    fontFamily: "'DM Mono', monospace", display: "block", marginBottom: 6,
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(5,8,20,0.82)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
      <div ref={ref} style={{ background: "#0f1629", border: "1px solid #1e2a3a", borderRadius: 16, padding: 28, width: "100%", maxWidth: 480, boxShadow: "0 24px 80px rgba(0,0,0,0.6)" }}>

        {/* header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, color: "#e2e8f0", margin: 0 }}>
            {task ? "Edit Task" : "New Task"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 22, lineHeight: 1 }}>×</button>
        </div>

        {/* fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Title</label>
            <input
              style={inputStyle} value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Task title..."
              onFocus={e => e.target.style.borderColor = "#6366f1"}
              onBlur={e => e.target.style.borderColor = "#1e2a3a"}
            />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              style={{ ...inputStyle, resize: "vertical", minHeight: 72 }}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Optional details..."
              onFocus={e => e.target.style.borderColor = "#6366f1"}
              onBlur={e => e.target.style.borderColor = "#1e2a3a"}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Status</label>
              <select style={inputStyle} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priority</label>
              <select style={inputStyle} value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                {Object.keys(PRIORITIES).map(p => <option key={p} value={p}>{PRIORITIES[p].label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Project</label>
              <select style={inputStyle} value={form.project} onChange={e => setForm(f => ({ ...f, project: e.target.value }))}>
                {PROJECTS.filter(p => p !== "All").map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Assignee</label>
              <select style={inputStyle} value={form.assignee} onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))}>
                {Object.entries(ASSIGNEES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={labelStyle}>Due Date</label>
            <input
              type="date" style={inputStyle} value={form.due}
              onChange={e => setForm(f => ({ ...f, due: e.target.value }))}
              onFocus={e => e.target.style.borderColor = "#6366f1"}
              onBlur={e => e.target.style.borderColor = "#1e2a3a"}
            />
          </div>
        </div>

        {/* actions */}
        <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ background: "none", border: "1px solid #1e2a3a", color: "#64748b", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontSize: 13, fontFamily: "'DM Mono', monospace" }}>
            Cancel
          </button>
          <button
            onClick={() => { if (form.title.trim()) { onSave(form); onClose(); } }}
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", color: "#fff", borderRadius: 8, padding: "9px 22px", cursor: "pointer", fontSize: 13, fontFamily: "'Syne', sans-serif", fontWeight: 700, boxShadow: "0 4px 16px rgba(99,102,241,0.35)" }}
          >
            {task ? "Save Changes" : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [tasks,          setTasks]          = useState(INITIAL_TASKS);
  const [activeProject,  setActiveProject]  = useState("All");
  const [search,         setSearch]         = useState("");
  const [view,           setView]           = useState("kanban");
  const [modal,          setModal]          = useState(null);
  const [defaultStatus,  setDefaultStatus]  = useState("todo");
  const [sidebarOpen,    setSidebarOpen]    = useState(true);
  const [filterPriority, setFilterPriority] = useState("all");

  // filtered tasks
  const filtered = tasks.filter(t => {
    const matchProject  = activeProject === "All" || t.project === activeProject;
    const matchSearch   = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
    const matchPriority = filterPriority === "all" || t.priority === filterPriority;
    return matchProject && matchSearch && matchPriority;
  });

  // stats
  const stats = {
    total:      tasks.length,
    done:       tasks.filter(t => t.status === "done").length,
    inProgress: tasks.filter(t => t.status === "in-progress").length,
    overdue:    tasks.filter(t => isOverdue(t.due) && t.status !== "done").length,
  };

  const handleSave         = (form) => { if (form.id) setTasks(ts => ts.map(t => t.id === form.id ? form : t)); else setTasks(ts => [...ts, { ...form, id: genId() }]); };
  const handleDelete       = (id)   => setTasks(ts => ts.filter(t => t.id !== id));
  const handleStatusChange = (id, status) => setTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t));
  const openAdd            = (status) => { setDefaultStatus(status); setModal({ _new: true }); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Mono:wght@400;500&display=swap');
      `}</style>

      <div style={{ display: "flex", height: "100vh", background: "#080c1a", fontFamily: "'DM Mono', monospace", overflow: "hidden" }}>

        {/* ── SIDEBAR ── */}
        <div style={{ width: sidebarOpen ? 220 : 0, minWidth: sidebarOpen ? 220 : 0, transition: "all 0.25s ease", overflow: "hidden", background: "#0a0f1e", borderRight: "1px solid #0f1a2e", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "22px 20px 18px" }}>

            {/* logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
              <div style={{ width: 32, height: 32, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✦</div>
              <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, color: "#e2e8f0" }}>Taskflow</span>
            </div>

            {/* stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 24 }}>
              {[["Total", stats.total, "#6366f1"], ["Done", stats.done, "#22c55e"], ["Active", stats.inProgress, "#f59e0b"], ["Overdue", stats.overdue, "#ef4444"]].map(([label, val, color]) => (
                <div key={label} style={{ background: "#0f1221", borderRadius: 10, padding: "10px 10px 8px", border: "1px solid #1e2a3a" }}>
                  <div style={{ fontSize: 18, fontFamily: "'Syne', sans-serif", fontWeight: 800, color }}>{val}</div>
                  <div style={{ fontSize: 10, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
                </div>
              ))}
            </div>

            {/* projects */}
            <div style={{ fontSize: 10, color: "#334155", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Projects</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {PROJECTS.map(p => {
                const count  = p === "All" ? tasks.length : tasks.filter(t => t.project === p).length;
                const active = activeProject === p;
                return (
                  <button
                    key={p}
                    onClick={() => setActiveProject(p)}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = "#0f1221"; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = "none"; }}
                    style={{ background: active ? "rgba(99,102,241,0.12)" : "none", border: "none", borderRadius: 8, padding: "8px 10px", textAlign: "left", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "all 0.15s" }}
                  >
                    <span style={{ fontSize: 13, color: active ? "#a5b4fc" : "#64748b", fontFamily: "'Syne', sans-serif", fontWeight: active ? 700 : 600 }}>{p}</span>
                    <span style={{ fontSize: 10, background: active ? "#6366f133" : "#1e2a3a", color: active ? "#a5b4fc" : "#334155", borderRadius: 8, padding: "1px 7px" }}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* team */}
          <div style={{ padding: "0 20px", marginTop: "auto", paddingBottom: 24 }}>
            <div style={{ fontSize: 10, color: "#334155", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Team</div>
            {Object.entries(ASSIGNEES).map(([k, v]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0" }}>
                <Avatar initials={k} color={v.color} size={26} />
                <span style={{ fontSize: 12, color: "#64748b" }}>{v.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid #0f1a2e", gap: 16, flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                onClick={() => setSidebarOpen(o => !o)}
                style={{ background: "none", border: "1px solid #1e2a3a", color: "#475569", borderRadius: 7, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}
              >☰</button>
              <div>
                <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: "#e2e8f0" }}>
                  {activeProject === "All" ? "All Tasks" : activeProject}
                </h1>
                <p style={{ fontSize: 11, color: "#334155" }}>{filtered.length} task{filtered.length !== 1 ? "s" : ""}</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, maxWidth: 420 }}>
              {/* search */}
              <div style={{ flex: 1, position: "relative" }}>
                <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#334155", fontSize: 14 }}>⌕</span>
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  style={{ width: "100%", background: "#0f1221", border: "1px solid #1e2a3a", borderRadius: 9, padding: "8px 12px 8px 30px", color: "#e2e8f0", fontSize: 12, fontFamily: "'DM Mono', monospace", outline: "none" }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "#1e2a3a"}
                />
              </div>
              {/* priority filter */}
              <select
                value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
                style={{ background: "#0f1221", border: "1px solid #1e2a3a", color: "#64748b", borderRadius: 8, padding: "8px 10px", fontSize: 12, fontFamily: "'DM Mono', monospace", cursor: "pointer" }}
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: 6 }}>
              {["kanban", "list"].map(v => (
                <button key={v} onClick={() => setView(v)} style={{ background: view === v ? "rgba(99,102,241,0.15)" : "none", border: `1px solid ${view === v ? "#6366f144" : "#1e2a3a"}`, color: view === v ? "#a5b4fc" : "#475569", borderRadius: 7, padding: "7px 14px", cursor: "pointer", fontSize: 12, fontFamily: "'DM Mono', monospace", textTransform: "capitalize" }}>
                  {v}
                </button>
              ))}
              <button
                onClick={() => openAdd("todo")}
                style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", color: "#fff", borderRadius: 8, padding: "7px 16px", cursor: "pointer", fontSize: 13, fontFamily: "'Syne', sans-serif", fontWeight: 700, boxShadow: "0 4px 14px rgba(99,102,241,0.4)", whiteSpace: "nowrap" }}
              >+ New Task</button>
            </div>
          </div>

          {/* board / list */}
          <div style={{ flex: 1, overflow: "auto", padding: 24 }}>

            {/* ── KANBAN VIEW ── */}
            {view === "kanban" && (
              <div style={{ display: "flex", gap: 18, alignItems: "flex-start", minWidth: 720 }}>
                {STATUSES.map(status => (
                  <KanbanColumn
                    key={status} status={status}
                    tasks={filtered.filter(t => t.status === status)}
                    onEdit={t => setModal(t)}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    onAdd={openAdd}
                  />
                ))}
              </div>
            )}

            {/* ── LIST VIEW ── */}
            {view === "list" && (
              <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
                {/* list header */}
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 80px 80px 80px 40px", gap: 12, padding: "8px 16px", marginBottom: 6, fontSize: 10, color: "#334155", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  <span>Title</span><span>Project</span><span>Priority</span><span>Assignee</span><span>Due</span><span>Status</span>
                </div>

                {filtered.length === 0 && (
                  <div style={{ textAlign: "center", color: "#334155", padding: 48, fontFamily: "'DM Mono', monospace", fontSize: 13 }}>No tasks found</div>
                )}

                {filtered.map((t, i) => {
                  const overdue  = isOverdue(t.due) && t.status !== "done";
                  const assignee = ASSIGNEES[t.assignee];
                  return (
                    <div
                      key={t.id}
                      className="task-anim"
                      style={{ animationDelay: `${i * 0.03}s`, display: "grid", gridTemplateColumns: "2fr 1fr 80px 80px 80px 40px", gap: 12, padding: "12px 16px", background: "#181c2e", border: "1px solid #1e2a3a", borderRadius: 10, marginBottom: 6, alignItems: "center", cursor: "pointer", transition: "background 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#1e2235"}
                      onMouseLeave={e => e.currentTarget.style.background = "#181c2e"}
                      onClick={() => setModal(t)}
                    >
                      <div>
                        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: t.status === "done" ? "#475569" : "#e2e8f0", textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.title}</div>
                        {t.description && <div style={{ fontSize: 11, color: "#334155", marginTop: 2, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{t.description}</div>}
                      </div>
                      <span style={{ fontSize: 11, color: "#64748b" }}>{t.project}</span>
                      <PriorityBadge priority={t.priority} />
                      <div>{assignee && <Avatar initials={t.assignee} color={assignee.color} size={26} />}</div>
                      <span style={{ fontSize: 11, color: overdue ? "#ef4444" : "#475569", fontFamily: "'DM Mono', monospace" }}>{formatDate(t.due)}</span>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_ACCENT[t.status], boxShadow: `0 0 6px ${STATUS_ACCENT[t.status]}88` }} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── MODAL ── */}
      {modal && (
        <Modal
          task={modal._new ? null : modal}
          defaultStatus={defaultStatus}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </>
  );
}