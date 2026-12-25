import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { createWorkspace, getWorkspaces, joinWorkspace } from "../api/workspace.api";
import useAction from "../hooks/useAction";
import useFetch from "../hooks/useFetch";
import { label } from "../constants";
import Layout from "../components/Layout";
import { ErrorText, Options } from "../components/ui";

const blank = { name: "", type: "EDUCATIONAL", description: "" };

export default function WorkspacesPage() {
  const request = useCallback(async () => (await getWorkspaces()).data.workspaces, []);
  const { data: workspaces, error, reload } = useFetch(request);
  const [form, setForm] = useState(blank);
  const [inviteCode, setInviteCode] = useState("");
  const [createdCode, setCreatedCode] = useState("");
  const creating = useAction();
  const joining = useAction();
  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value })
  });

  const create = (e) => {
    e.preventDefault();
    creating.run(async () => {
      const res = await createWorkspace(form);
      setCreatedCode(res.data.inviteCode);
      setForm(blank);
      reload();
    });
  };

  const join = (e) => {
    e.preventDefault();
    joining.run(async () => {
      await joinWorkspace({ inviteCode });
      setInviteCode("");
      reload();
    });
  };

  return (
    <Layout>
      <h1 className="mb-4 text-2xl font-extrabold">Your workspaces</h1>
      <ErrorText>{error}</ErrorText>
      {createdCode && (
        <div role="status" className="panel mb-6 border-emerald-600">
          <p className="font-bold">Workspace created. Share this invite code now; it is shown only once.</p>
          <p className="mt-2 font-mono text-xl font-bold tracking-widest">{createdCode}</p>
        </div>
      )}
      {!workspaces && !error && <p>Loading...</p>}
      {workspaces?.length === 0 && <p className="panel">Create a workspace below, or join one with an invite code.</p>}
      <ul className="grid gap-3 md:grid-cols-3">
        {workspaces?.map(({ workspace, role }) => (
          <li key={workspace._id}>
            <Link to={`/workspaces/${workspace._id}`} className="panel block h-full hover:border-teal-700">
              <p className="font-bold">{workspace.name}</p>
              <p className="text-sm text-stone-600">{label(workspace.type)}, you are {label(role).toLowerCase()}</p>
              {workspace.description && <p className="mt-2 text-sm">{workspace.description}</p>}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <form onSubmit={create} className="panel space-y-3">
          <h2 className="font-bold">Create a workspace</h2>
          <input className="field" aria-label="Workspace name" placeholder="Workspace name" required minLength={2} maxLength={100} {...bind("name")} />
          <select className="field" aria-label="Workspace type" {...bind("type")}>
            <Options values={["RESIDENTIAL", "EDUCATIONAL", "CORPORATE"]} />
          </select>
          <textarea className="field" aria-label="Description" placeholder="Description (optional)" maxLength={500} {...bind("description")} />
          <ErrorText>{creating.error}</ErrorText>
          <button className="btn" disabled={creating.busy}>Create workspace</button>
        </form>
        <form onSubmit={join} className="panel space-y-3">
          <h2 className="font-bold">Join a workspace</h2>
          <input className="field" aria-label="Invite code" placeholder="Invite code" required minLength={6} value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase())} />
          <ErrorText>{joining.error}</ErrorText>
          <button className="btn" disabled={joining.busy}>Join workspace</button>
        </form>
      </div>
    </Layout>
  );
}
