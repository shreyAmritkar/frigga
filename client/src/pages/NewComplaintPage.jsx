import { useNavigate, useParams } from "react-router-dom";
import { createComplaint } from "../api/complaint.api";
import Layout from "../components/Layout";
import ComplaintForm from "../components/ComplaintForm";
import { BackLink } from "../components/ui";

export default function NewComplaintPage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();

  const submit = async (form) => {
    await createComplaint(workspaceId, form);
    navigate(`/workspaces/${workspaceId}`);
  };

  return (
    <Layout>
      <BackLink to={`/workspaces/${workspaceId}`}>Back to complaints</BackLink>
      <div className="panel mx-auto max-w-2xl">
        <h1 className="mb-4 text-xl font-extrabold">New complaint</h1>
        <ComplaintForm submitLabel="Submit complaint" onSubmit={submit} />
      </div>
    </Layout>
  );
}
