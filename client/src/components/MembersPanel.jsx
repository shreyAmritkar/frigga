import { useState } from "react";
import { regenerateInviteCode, updateMemberRole } from "../api/workspace.api";
import useAction from "../hooks/useAction";
import { label } from "../constants";
import { ErrorText, Options } from "./ui";

export default function MembersPanel({ workspaceId, members, role, onChange }) {
  const [code, setCode] = useState("");
  const { busy, error, run } = useAction();
  const isOwner = role === "OWNER";

  const changeRole = (memberId, newRole) =>
    run(async () => {
      await updateMemberRole(workspaceId, memberId, newRole);
      onChange();
    });

  const newCode = () =>
    run(async () => {
      const res = await regenerateInviteCode(workspaceId);
      setCode(res.data.inviteCode);
    });

  return (
    <section className="panel mb-6">
      <h2 className="mb-3 font-bold">Members</h2>
      <ErrorText>{error}</ErrorText>
      <ul className="divide-y divide-stone-200">
        {members.map((m) => (
          <li key={m._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div>
              <p className="text-sm font-semibold">{m.user?.name}</p>
              <p className="text-xs text-stone-600">{m.user?.email}</p>
            </div>
            {isOwner && m.role !== "OWNER" ? (
              <select
                aria-label={`Role for ${m.user?.name}`}
                className="field w-auto"
                value={m.role}
                disabled={busy}
                onChange={(e) => changeRole(m._id, e.target.value)}
              >
                <Options values={["MANAGER", "MEMBER"]} />
              </select>
            ) : (
              <span className="text-sm">{label(m.role)}</span>
            )}
          </li>
        ))}
      </ul>
      {isOwner && (
        <div className="mt-4">
          <button className="btn-quiet" onClick={newCode} disabled={busy}>Create new invite code</button>
          <p className="mt-2 text-xs text-stone-600">Creating a new code stops the old one from working.</p>
          {code && <p className="mt-2 font-mono text-lg font-bold tracking-widest">{code}</p>}
        </div>
      )}
    </section>
  );
}
