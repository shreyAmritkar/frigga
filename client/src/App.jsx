
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useParams
} from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  LogOut,
  Plus,
  ArrowLeft
} from "lucide-react";

import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import {
  getWorkspaces,
  createWorkspace,
  joinWorkspace,
  getWorkspace,
  getMembers,
  updateMemberRole
} from "./api/workspace.api";

import {
  getDashboard,
  getComplaints,
  createComplaint,
  getComplaint,
  updateComplaintStatus,
  addComment,
  getComments,
  getActivity
} from "./api/complaint.api";

const button =
  "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50";
const input =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500";

function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (mode === "register") await register(form);
      else await login({ email: form.email, password: form.password });

      navigate("/workspaces");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-2xl bg-white p-8 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CivicTrack</h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "register" ? "Create your account" : "Welcome back"}
          </p>
        </div>

        {mode === "register" && (
          <input
            className={input}
            placeholder="Full name"
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        )}

        <input
          className={input}
          type="email"
          placeholder="Email address"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          className={input}
          type="password"
          placeholder="Password"
          required
          minLength={mode === "register" ? 8 : 1}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button disabled={busy} className={`${button} w-full`}>
          {busy ? "Please wait..." : mode === "register" ? "Create account" : "Sign in"}
        </button>

        <p className="text-center text-sm text-slate-500">
          {mode === "register" ? "Already registered?" : "New to CivicTrack?"}{" "}
          <Link className="font-medium text-blue-600" to={mode === "register" ? "/login" : "/register"}>
            {mode === "register" ? "Sign in" : "Create account"}
          </Link>
        </p>
      </form>
    </div>
  );
}

function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/workspaces" className="text-xl font-bold text-slate-900">
            CivicTrack
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:block">{user?.name}</span>
            <button onClick={signOut} className="flex items-center gap-2 text-sm text-slate-600 hover:text-red-600">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-8">{children}</main>
    </div>
  );
}

function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("EDUCATIONAL");
  const [description, setDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [createdCode, setCreatedCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const [role, setRole] = useState("");

  const load = async () => {
    const res = await getWorkspaces();
    setWorkspaces(res.data.workspaces);
  };

  useEffect(() => {
    load().catch(() => setError("Could not load workspaces"));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setCreatedCode("");

    try {
      const res = await createWorkspace({ name, type, description });
      setCreatedCode(res.data.inviteCode);
      setName("");
      setDescription("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Workspace creation failed");
    } finally {
      setBusy(false);
    }
  };

  const join = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await joinWorkspace({ inviteCode });
      setInviteCode("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not join workspace");
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold">Your workspaces</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">Choose a workspace or create/join one.</p>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {createdCode && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="font-semibold text-green-800">Workspace created successfully!</p>
          <p className="mt-1 text-sm text-green-700">Share this invite code with members:</p>
          <p className="mt-2 font-mono text-lg font-bold tracking-widest">{createdCode}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Create workspace</h2>
          <form onSubmit={create} className="space-y-3">
            <input className={input} placeholder="Workspace name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
            <select className={input} value={type} onChange={(e) => setType(e.target.value)}>
              <option value="RESIDENTIAL">Residential</option>
              <option value="EDUCATIONAL">Educational</option>
              <option value="CORPORATE">Corporate</option>
            </select>
            <textarea className={input} placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
            <button disabled={busy} className={button}>Create workspace</button>
          </form>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Join workspace</h2>
          <form onSubmit={join} className="flex flex-col gap-3 sm:flex-row">
            <input className={input} placeholder="Enter invite code" required value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} />
            <button className={button}>Join</button>
          </form>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-4 font-semibold">Available workspaces</h2>
        {workspaces.length === 0 ? (
          <p className="rounded-xl border bg-white p-6 text-sm text-slate-500">You haven't joined any workspaces yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workspaces.map((item) => {
              const ws = item.workspace;
              return (
                <button
                  key={ws._id}
                  onClick={() => navigate(`/workspaces/${ws._id}`)}
                  className="rounded-xl border bg-white p-5 text-left transition hover:border-blue-400 hover:shadow-sm"
                >
                  <p className="font-semibold">{ws.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{ws.type}</p>
                  <p className="mt-3 text-sm text-slate-600">{ws.description || "No description"}</p>
                  <span className="mt-4 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">{item.role}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </Layout>
  );
}

function WorkspacePage() {
  const { workspaceId } = useParams();
  const [dashboard, setDashboard] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [showMembers, setShowMembers] = useState(false);
  const navigate = useNavigate();
  const [role, setRole] = useState("");

  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        const [d, w, c] = await Promise.all([
          getDashboard(workspaceId),
          getWorkspace(workspaceId),
          getComplaints(workspaceId, { search, status, page: 1, limit: 20 })
        ]);
        if (ignore) return;
        setDashboard(d.data.dashboard);
        setWorkspace(w.data.workspace);
        setRole(w.data.role);
        setComplaints(c.data.complaints);
        setError("");
      } catch {
        if (!ignore) setError("Could not load workspace data");
      }
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [workspaceId, search, status]);

  const loadMembers = async () => {
    try {
      const res = await getMembers(workspaceId);
      setMembers(res.data.members);
      setShowMembers(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load members");
    }
  };

  const changeRole = async (memberId, role) => {
    try {
      await updateMemberRole(workspaceId, memberId, role);
      await loadMembers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update role");
    }
  };

  if (error && !dashboard) return <Layout><p className="text-red-600">{error}</p></Layout>;

  return (
    <Layout>
      <button onClick={() => navigate("/workspaces")} className="mb-4 flex items-center gap-2 text-sm text-slate-500">
        <ArrowLeft size={16} /> Workspaces
      </button>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{workspace?.name || "Workspace"}</h1>
          <p className="text-sm text-slate-500">{workspace?.type} workspace</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadMembers} className="flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm"><Users size={16} /> Members</button>
          <button onClick={() => navigate(`/workspaces/${workspaceId}/new`)} className={`${button} flex items-center gap-2`}><Plus size={16} /> New complaint</button>
        </div>
      </div>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total", dashboard?.summary.total],
          ["Open", dashboard?.summary.open],
          ["In progress", dashboard?.summary.inProgress],
          ["Resolved", dashboard?.summary.resolved]
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value ?? "—"}</p>
          </div>
        ))}
      </div>

      {showMembers && (
        <section className="mb-8 rounded-xl border bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Workspace members</h2>
            <button onClick={() => setShowMembers(false)} className="text-sm text-slate-500">Close</button>
          </div>
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m._id} className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <p className="text-sm font-medium">{m.user?.name}</p>
                  <p className="text-xs text-slate-500">{m.user?.email}</p>
                </div>
                <select className="rounded-lg border px-2 py-1 text-sm" value={m.role} disabled={role !== "OWNER" || m.role === "OWNER"} onChange={(e) => changeRole(m._id, e.target.value)}>
                  <option value="OWNER">OWNER</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="MEMBER">MEMBER</option>
                </select>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Complaints</h2>
          <div className="flex gap-2">
            <input className="rounded-lg border px-3 py-2 text-sm" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="rounded-lg border px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>

        {complaints.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No complaints found.</p>
        ) : (
          <div className="divide-y">
            {complaints.map((c) => (
              <button key={c._id} onClick={() => navigate(`/workspaces/${workspaceId}/complaints/${c._id}`)} className="flex w-full flex-wrap items-center justify-between gap-3 py-4 text-left hover:bg-slate-50">
                <div>
                  <p className="font-medium">{c.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{c.category} · {c.createdBy?.name}</p>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="rounded-full bg-slate-100 px-3 py-1">{c.priority}</span>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">{c.status}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}

function NewComplaintPage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "MAINTENANCE",
    priority: "MEDIUM"
  });
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      await createComplaint(workspaceId, form);
      navigate(`/workspaces/${workspaceId}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create complaint");
    }
  };

  return (
    <Layout>
      <button onClick={() => navigate(`/workspaces/${workspaceId}`)} className="mb-5 flex items-center gap-2 text-sm text-slate-500"><ArrowLeft size={16} /> Back</button>
      <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4 rounded-xl border bg-white p-6">
        <h1 className="text-xl font-bold">Create complaint</h1>
        <input className={input} placeholder="Complaint title" required minLength={5} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className={input} rows="5" placeholder="Describe the issue" required minLength={10} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select className={input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {["MAINTENANCE", "CLEANLINESS", "SECURITY", "FACILITIES", "IT", "OTHER"].map(x => <option key={x}>{x}</option>)}
        </select>
        <select className={input} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
          {["LOW", "MEDIUM", "HIGH"].map(x => <option key={x}>{x}</option>)}
        </select>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className={button}>Submit complaint</button>
      </form>
    </Layout>
  );
}


function ComplaintDetailsPage() {
  const { workspaceId, complaintId } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [comments, setComments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [message, setMessage] = useState("");
  const [nextStatus, setNextStatus] = useState("IN_PROGRESS");
  const [error, setError] = useState("");
  const [role, setRole] = useState("");
  const load = async () => {
    const [c, cm, a, w] = await Promise.all([
      getComplaint(workspaceId, complaintId),
      getComments(workspaceId, complaintId),
      getActivity(workspaceId, complaintId),
      getWorkspace(workspaceId)
    ]);

    setComplaint(c.data.complaint);
    setComments(cm.data.comments);
    setActivity(a.data.activity);
    setRole(w.data.role);
  };

  useEffect(() => {
    load().catch(() => setError("Could not load complaint"));
  }, [workspaceId, complaintId]);

  const submitComment = async (e) => {
    e.preventDefault();
    try {
      await addComment(workspaceId, complaintId, message);
      setMessage("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add comment");
    }
  };

  const changeStatus = async () => {
    try {
      setError("");
      await updateComplaintStatus(workspaceId, complaintId, selected);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  };

  if (!complaint) {
    return <Layout><p>{error || "Loading complaint..."}</p></Layout>;
  }

  const transitions = {
    OPEN: ["IN_PROGRESS"],
    IN_PROGRESS: ["RESOLVED"],
    RESOLVED: ["CLOSED", "OPEN"],
    CLOSED: []
  };
  const options = transitions[complaint.status];
  const selected = options.includes(nextStatus) ? nextStatus : options[0];
  const canManage = role === "OWNER" || role === "MANAGER";

  return (
    <Layout>
      <button
        onClick={() => navigate(`/workspaces/${workspaceId}`)}
        className="mb-5 flex items-center gap-2 text-sm text-slate-500"
      >
        <ArrowLeft size={16} /> Back to complaints
      </button>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border bg-white p-6">
            <div className="mb-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">{complaint.status}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{complaint.priority} PRIORITY</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{complaint.category}</span>
            </div>

            <h1 className="text-2xl font-bold">{complaint.title}</h1>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {complaint.description}
            </p>

            <div className="mt-6 border-t pt-4 text-sm text-slate-500">
              Created by {complaint.createdBy?.name || "Unknown"} ·{" "}
              {new Date(complaint.createdAt).toLocaleString()}
            </div>

            {canManage && options.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <select
                  className="rounded-lg border px-3 py-2 text-sm"
                  value={selected}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  {options.map((s) => (
                    <option key={s} value={s}>{s.replace("_", " ")}</option>
                  ))}
                </select>
                <button className={button} onClick={changeStatus}>
                  Update status
                </button>
              </div>
            )}
          </div>

          <div className="rounded-xl border bg-white p-6">
            <h2 className="mb-4 font-semibold">Comments</h2>

            <form onSubmit={submitComment} className="mb-5 space-y-3">
              <textarea
                className={input}
                rows="3"
                placeholder="Write a comment..."
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button className={button}>Add comment</button>
            </form>

            <div className="space-y-4">
              {comments.length === 0 && (
                <p className="text-sm text-slate-500">No comments yet.</p>
              )}
              {comments.map(comment => (
                <div key={comment._id} className="border-t pt-3">
                  <p className="text-sm font-semibold">{comment.author?.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{comment.message}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Activity history</h2>
          <div className="space-y-4">
            {activity.map(item => (
              <div key={item._id} className="border-l-2 border-blue-200 pl-3">
                <p className="text-sm font-medium">
                  {item.action.replaceAll("_", " ")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.performedBy?.name || "User"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
            {activity.length === 0 && (
              <p className="text-sm text-slate-500">No activity yet.</p>
            )}
          </div>
        </aside>
      </div>
    </Layout>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/workspaces" element={<WorkspacesPage />} />
        <Route path="/workspaces/:workspaceId" element={<WorkspacePage />} />
        <Route path="/workspaces/:workspaceId/new" element={<NewComplaintPage />} />
        <Route
          path="/workspaces/:workspaceId/complaints/:complaintId"
          element={<ComplaintDetailsPage />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/workspaces" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

