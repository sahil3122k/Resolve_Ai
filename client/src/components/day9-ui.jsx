export const panel = "rounded-xl border border-slate-800 bg-[#111c30] p-5";
export const button = "rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40";
export const primary = button + " bg-blue-600 border-blue-500 hover:bg-blue-500 text-white";
export const field = "min-w-0 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500";
const colors = {
  CRITICAL: "bg-red-500/15 text-red-300", HIGH: "bg-orange-500/15 text-orange-300",
  MEDIUM: "bg-amber-500/15 text-amber-300", LOW: "bg-slate-700 text-slate-200",
  OPEN: "bg-blue-500/15 text-blue-300", INVESTIGATING: "bg-purple-500/15 text-purple-300",
  MITIGATED: "bg-amber-500/15 text-amber-300", RESOLVED: "bg-emerald-500/15 text-emerald-300",
  PROPOSED: "bg-blue-500/15 text-blue-300", AWAITING_APPROVAL: "bg-amber-500/15 text-amber-300",
  APPROVED: "bg-emerald-500/15 text-emerald-300", EXECUTED: "bg-emerald-500/15 text-emerald-300",
  REJECTED: "bg-red-500/15 text-red-300", FAILED: "bg-red-500/15 text-red-300",
};
export function Badge({ value }) {
  return <span className={`inline-block rounded-md px-2 py-1 text-xs font-medium ${colors[value] || "bg-slate-800 text-slate-300"}`}>{String(value || "UNKNOWN").replaceAll("_", " ")}</span>;
}
export function Notice({ children, error = false }) {
  return <div role={error ? "alert" : "status"} className={`rounded-lg border p-3 text-sm break-words ${error ? "border-amber-800 bg-amber-950/30 text-amber-200" : "border-slate-700 bg-slate-900 text-slate-300"}`}>{children}</div>;
}
export function Heading({ title, subtitle, children }) {
  return <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold text-white">{title}</h1>{subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}</div>{children}</div>;
}
