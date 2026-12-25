import { useCallback, useState } from "react";
import { useParams } from "react-router-dom";
import {
  addComment,
  assignComplaint,
  getActivity,
  getComments,
  getComplaint,
  updateComplaint,
  updateComplaintStatus
} from "../api/complaint.api";
import { getCurrentUser } from "../api/auth.api";
import { getMembers, getWorkspace } from "../api/workspace.api";
import useAction from "../hooks/useAction";
import useFetch from "../hooks/useFetch";
import { canManage, label, TRANSITIONS } from "../constants";
import Layout from "../components/Layout";
import ComplaintForm from "../components/ComplaintForm";
import { BackLink, ErrorText, StatusBadge } from "../components/ui";

const date = (value) => new Date(value).toLocaleString();

export default function ComplaintDetailsPage() {
  const { workspaceId, complaintId } = useParams();
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(false);
  const { busy, error, run } = useAction();

  const request = useCallback(async () => {
    const [c, cm, a, w, m, me] = await Promise.all([
      getComplaint(workspaceId, complaintId),
      getComments(workspaceId, complaintId),
      getActivity(workspaceId, complaintId),
      getWorkspace(workspaceId),
      getMembers(workspaceId),
      getCurrentUser()
    ]);
    return {
      complaint: c.data.complaint,
      comments: cm.data.comments,
      activity: a.data.activity,
      role: w.data.role,
      members: m.data.members,
      userId: me.data.user.id
    };
  }, [workspaceId, complaintId]);

  const { data, error: loadError, reload } = useFetch(request);
  const back = <BackLink to={`/workspaces/${workspaceId}`}>Back to complaints</BackLink>;

  if (!data) {
    return <Layout>{back}{loadError ? <ErrorText>{loadError}</ErrorText> : <p>Loading...</p>}</Layout>;
  }

  const { complaint, comments, activity, role, members, userId } = data;
  const manager = canManage(role);
  const canEdit = manager || (complaint.createdBy?._id === userId && complaint.status === "OPEN");

  // Run a change, then refresh the complaint and its history.
  const save = (action) => run(async () => {
    await action();
    reload();
  });

  const submitComment = async (e) => {
    e.preventDefault();
    if (await save(() => addComment(workspaceId, complaintId, message))) setMessage("");
  };

  const submitEdit = async ({ title, description, category, priority }) => {
    await updateComplaint(workspaceId, complaintId, { title, description, category, priority });
    setEditing(false);
    reload();
  };

  return (
    <Layout>
      {back}
      <ErrorText>{error || loadError}</ErrorText>
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="panel">
            {editing ? (
              <ComplaintForm initial={complaint} submitLabel="Save changes" onSubmit={submitEdit} onCancel={() => setEditing(false)} />
            ) : (
              <>
                <StatusBadge status={complaint.status} />
                <h1 className="mt-3 text-2xl font-extrabold">{complaint.title}</h1>
                <p className="text-sm text-stone-600">
                  {label(complaint.category)}, {label(complaint.priority).toLowerCase()} priority. Raised by {complaint.createdBy?.name} on {date(complaint.createdAt)}.
                </p>
                <p className="mt-4 whitespace-pre-wrap">{complaint.description}</p>
                {canEdit && <button className="btn-quiet mt-4" onClick={() => setEditing(true)}>Edit complaint</button>}
              </>
            )}

            <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-stone-200 pt-4">
              {manager ? (
                <label className="text-sm font-semibold">
                  Assigned to
                  <select
                    className="field mt-1"
                    disabled={busy}
                    value={complaint.assignedTo?._id || ""}
                    onChange={(e) => save(() => assignComplaint(workspaceId, complaintId, e.target.value || null))}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => <option key={m._id} value={m.user?._id}>{m.user?.name} ({m.user?.email})</option>)}
                  </select>
                </label>
              ) : (
                <p className="text-sm">Assigned to: {complaint.assignedTo?.name || "no one yet"}</p>
              )}
              {manager && (
                <div className="flex gap-2">
                  {TRANSITIONS[complaint.status].map((status) => (
                    <button key={status} className="btn" disabled={busy} onClick={() => save(() => updateComplaintStatus(workspaceId, complaintId, status))}>
                      {status === "OPEN" ? "Reopen" : `Mark ${label(status).toLowerCase()}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="panel">
            <h2 className="mb-3 font-bold">Comments</h2>
            {comments.length === 0 && <p className="text-sm text-stone-600">No comments yet.</p>}
            <ul className="divide-y divide-stone-200">
              {comments.map((c) => (
                <li key={c._id} className="py-3">
                  <p className="text-sm"><strong>{c.author?.name}</strong> <span className="text-stone-500">{date(c.createdAt)}</span></p>
                  <p className="mt-1 whitespace-pre-wrap">{c.message}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={submitComment} className="mt-3 space-y-2">
              <textarea className="field" rows="3" aria-label="Comment" placeholder="Write a comment" required maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
              <button className="btn" disabled={busy}>Add comment</button>
            </form>
          </section>
        </div>

        <aside className="panel">
          <h2 className="mb-3 font-bold">History</h2>
          <ol className="space-y-3 border-l-2 border-teal-700 pl-4">
            {activity.map((item) => (
              <li key={item._id}>
                <p className="text-sm font-semibold">
                  {label(item.action)}
                  {item.action === "STATUS_CHANGED" && `: ${label(item.oldValue)} to ${label(item.newValue)}`}
                </p>
                <p className="text-xs text-stone-600">{item.performedBy?.name}, {date(item.createdAt)}</p>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </Layout>
  );
}
