import { useState } from "react";

/** Runs a save action, blocking double submits and capturing the error. */
export default function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action) => {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}
