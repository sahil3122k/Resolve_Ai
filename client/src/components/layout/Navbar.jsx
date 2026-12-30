import { Activity } from "lucide-react";
import { getHealth, getReadiness } from "../../services/api";
import usePolling from "../../hooks/usePolling";
import { healthState, retryDelay } from "../../utils/day9";

export default function Navbar() {
  const { data, loading, error } = usePolling(async (signal) => {
    const results = await Promise.allSettled([getHealth({ signal }), getReadiness({ signal })]);
    const state = healthState(...results);
    const failed = results.filter((r) => r.status === "rejected");
    return { state, nextDelay: failed.length ? Math.max(...failed.map((r) => retryDelay(r.reason, 60000))) : 30000 };
  });
  const status = error ? "Status unavailable" : loading ? "Checking system" : data?.state || "Unknown";
  const ready = status === "Ready";
  return <header className="min-h-20 bg-[#0c1424] border-b border-slate-800 px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
    <div><h2 className="text-lg font-semibold text-white">Command Center</h2><p className="text-xs text-slate-500">Monitor, investigate and recover</p></div>
    <div className={`flex items-center gap-2 text-xs sm:text-sm ${ready ? "text-emerald-400" : "text-amber-300"}`} role="status"><Activity size={16} />{status}</div>
  </header>;
}
