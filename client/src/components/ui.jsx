import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { label } from "../constants";

const statusColors = {
  OPEN: "bg-amber-100 text-amber-900",
  IN_PROGRESS: "bg-sky-100 text-sky-900",
  RESOLVED: "bg-emerald-100 text-emerald-900",
  CLOSED: "bg-stone-200 text-stone-700"
};

export const StatusBadge = ({ status }) => (
  <span className={`rounded px-2 py-1 text-xs font-semibold ${statusColors[status]}`}>
    {label(status)}
  </span>
);

export const ErrorText = ({ children }) =>
  children ? <p role="alert" className="my-2 text-sm text-red-700">{children}</p> : null;

export const BackLink = ({ to, children }) => (
  <Link to={to} className="mb-4 inline-flex items-center gap-2 text-sm text-stone-600 hover:underline">
    <ArrowLeft size={16} /> {children}
  </Link>
);

export const Options = ({ values }) =>
  values.map((value) => <option key={value} value={value}>{label(value)}</option>);
