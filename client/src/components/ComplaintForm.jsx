import { useState } from "react";
import { CATEGORIES, PRIORITIES } from "../constants";
import useAction from "../hooks/useAction";
import { ErrorText, Options } from "./ui";

const empty = { title: "", description: "", category: "MAINTENANCE", priority: "MEDIUM" };

export default function ComplaintForm({ initial = empty, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial);
  const { busy, error, run } = useAction();
  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value })
  });

  const submit = (e) => {
    e.preventDefault();
    run(() => onSubmit(form));
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-semibold">
        Title
        <input className="field mt-1" required minLength={5} maxLength={150} {...bind("title")} />
      </label>
      <label className="block text-sm font-semibold">
        What is wrong, and where?
        <textarea className="field mt-1" rows="5" required minLength={10} maxLength={5000} {...bind("description")} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Category
          <select className="field mt-1" {...bind("category")}><Options values={CATEGORIES} /></select>
        </label>
        <label className="text-sm font-semibold">
          Priority
          <select className="field mt-1" {...bind("priority")}><Options values={PRIORITIES} /></select>
        </label>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{busy ? "Saving..." : submitLabel}</button>
        {onCancel && <button type="button" className="btn-quiet" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
