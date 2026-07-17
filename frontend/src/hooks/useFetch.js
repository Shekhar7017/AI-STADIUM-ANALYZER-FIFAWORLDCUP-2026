import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export function useFetch(path, deps = [], intervalMs = 0) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let timer = null;
    const run = async () => {
      try {
        const r = await api.get(path);
        if (mounted) { setData(r.data); setError(null); }
      } catch (e) {
        if (mounted) setError(e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    if (intervalMs > 0) timer = setInterval(run, intervalMs);
    return () => { mounted = false; if (timer) clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, loading, error };
}
