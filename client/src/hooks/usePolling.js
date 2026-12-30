import { useEffect, useRef, useState } from "react";
import { errorMessage, retryDelay } from "../utils/day9";

// next request starts after the previous request settles. No hidden-tab polling.
export default function usePolling(load, interval = 30000) {
  const [state, setState] = useState({ data: null, loading: true, error: "", updatedAt: null });
  const loader = useRef(load);
  const refreshRef = useRef(() => {});
  useEffect(() => { loader.current = load; }, [load]);
  useEffect(() => {
    let stopped = false, active = false, timer, controller, notBefore = 0;
    const schedule = (delay) => {
      clearTimeout(timer);
      if (!stopped) timer = setTimeout(poll, Math.max(delay, notBefore - Date.now()));
    };
    async function poll() {
      if (stopped || active) return;
      if (document.hidden) return schedule(interval);
      if (Date.now() < notBefore) return schedule(notBefore - Date.now());
      clearTimeout(timer);
      active = true;
      controller = new AbortController();
      let delay = interval;
      try {
        const data = await loader.current(controller.signal);
        if (stopped) return;
        delay = Math.max(interval, data?.nextDelay || 0);
        if (delay > interval) notBefore = Date.now() + delay;
        setState({ data, loading: false, error: "", updatedAt: new Date() });
      } catch (error) {
        if (stopped) return;
        delay = retryDelay(error, Math.max(interval, 60000));
        notBefore = Date.now() + delay;
        setState((previous) => ({ ...previous, loading: false, error: errorMessage(error) }));
      } finally {
        active = false;
        if (!stopped) schedule(delay);
      }
    }
    const onVisible = () => { if (!document.hidden) poll(); };
    refreshRef.current = poll;
    document.addEventListener("visibilitychange", onVisible);
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [interval]);
  return { ...state, refresh: () => refreshRef.current() };
}
