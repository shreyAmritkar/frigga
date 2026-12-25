import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getComplaints, getDashboard } from "../api/complaint.api";
import { getMembers, getWorkspace } from "../api/workspace.api";
import useFetch from "../hooks/useFetch";
import { label, PRIORITIES, STATUSES } from "../constants";
import Layout from "../components/Layout";
import MembersPanel from "../components/MembersPanel";
import { BackLink, ErrorText, Options, StatusBadge } from "../components/ui";

export default function WorkspacePage() {
  const { workspaceId } = useParams();
  const [filters, setFilters] = useState({ search: "", status: "", priority: "", page: 1 });
  const [showMembers, setShowMembers] = useState(false);

  const loadOverview = useCallback(async () => {
    const [d, w, m] = await Promise.all([
      getDashboard(workspaceId),
      getWorkspace(workspaceId),
      getMembers(workspaceId)
    ]);
    return {
      summary: d.data.dashboard.summary,
      workspace: w.data.workspace,
      role: w.data.role,
      members: m.data.members
    };
  }, [workspaceId]);

  const loadList = useCallback(
    async () => (await getComplaints(workspaceId, { ...filters, limit: 10 })).data,
    [workspaceId, filters]
  );

  const overview = useFetch(loadOverview);
  const list = useFetch(loadList, 300);
  const { summary, workspace, role, members } = overview.data || {};
  const pages = list.data?.pagination.totalPages || 1;

  // Any filter change returns to the first page.
  const filter = (key) => ({
    value: filters[key],
    onChange: (e) => setFilters({ ...filters, [key]: e.target.value, page: 1 })
  });
  const goTo = (page) => setFilters({ ...filters, page });

  return (
    <Layout>
      <BackLink to="/workspaces">Workspaces</BackLink>
      <ErrorText>{overview.error || list.error}</ErrorText>

      {workspace && (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold">{workspace.name}</h1>
              <p className="text-sm text-stone-600">{label(workspace.type)} workspace</p>
            </div>
            <div className="flex gap-2">
              <button className="btn-quiet" aria-expanded={showMembers} onClick={() => setShowMembers(!showMembers)}>Members</button>
              <Link className="btn" to="new">New complaint</Link>
            </div>
          </div>

          <dl className="panel mb-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[["Total", summary.total], ["Open", summary.open], ["In progress", summary.inProgress], ["Resolved", summary.resolved], ["Closed", summary.closed]].map(([name, value]) => (
              <div key={name}>
                <dt className="text-sm text-stone-600">{name}</dt>
                <dd className="text-2xl font-extrabold">{value}</dd>
              </div>
            ))}
          </dl>

          {showMembers && <MembersPanel workspaceId={workspaceId} members={members} role={role} onChange={overview.reload} />}
        </>
      )}

      <section className="panel">
        <div className="mb-3 flex flex-wrap gap-2">
          <input className="field flex-1" type="search" aria-label="Search complaints" placeholder="Search complaints" {...filter("search")} />
          <select className="field w-auto" aria-label="Status" {...filter("status")}>
            <option value="">All statuses</option>
            <Options values={STATUSES} />
          </select>
          <select className="field w-auto" aria-label="Priority" {...filter("priority")}>
            <option value="">All priorities</option>
            <Options values={PRIORITIES} />
          </select>
        </div>

        {!list.data && !list.error && <p className="py-6 text-center">Loading...</p>}
        {list.data?.complaints.length === 0 && <p className="py-6 text-center text-stone-600">No complaints match.</p>}
        <ul className="divide-y divide-stone-200">
          {list.data?.complaints.map((c) => (
            <li key={c._id}>
              <Link to={`complaints/${c._id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-stone-50">
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-xs text-stone-600">
                    {label(c.category)}, {label(c.priority).toLowerCase()} priority, by {c.createdBy?.name}.{" "}
                    {c.assignedTo ? `Assigned to ${c.assignedTo.name}` : "Unassigned"}
                  </p>
                </div>
                <StatusBadge status={c.status} />
              </Link>
            </li>
          ))}
        </ul>

        {pages > 1 && (
          <nav className="mt-4 flex items-center justify-between text-sm">
            <button className="btn-quiet" disabled={filters.page <= 1} onClick={() => goTo(filters.page - 1)}>Previous</button>
            <span>Page {filters.page} of {pages}</span>
            <button className="btn-quiet" disabled={filters.page >= pages} onClick={() => goTo(filters.page + 1)}>Next</button>
          </nav>
        )}
      </section>
    </Layout>
  );
}
