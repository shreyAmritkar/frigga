import { useCallback, useEffect, useState } from "react";

/**
 * Loads data when `request` changes, and again when `reload` is called.
 * Pass a memoised `request` (useCallback). `delay` debounces typing.
 */
export default function useFetch(request, delay = 0) {
  const [state, setState] = useState({ data: null, error: "" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false; // drops responses that arrive after the inputs changed

    const timer = setTimeout(async () => {
      try {
        const data = await request();
        if (!ignore) setState({ data, error: "" });
      } catch (err) {
        const error = err.response?.data?.message || "Could not reach the server. Try again.";
        if (!ignore) setState((previous) => ({ ...previous, error }));
      }
    }, delay);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [request, delay, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
