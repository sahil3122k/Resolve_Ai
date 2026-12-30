
const badgeStyles = {
  CRITICAL: "bg-red-500/10 text-red-400 border-red-500/20",
  HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  MEDIUM: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  LOW: "bg-slate-700 text-slate-300 border-slate-600",

  OPEN: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  INVESTIGATING: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  MITIGATED: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  RESOLVED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

export default function IncidentBadge({ value }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-medium ${
        badgeStyles[value] ||
        "bg-slate-700 text-slate-300 border-slate-600"
      }`}
    >
      {value || "UNKNOWN"}
    </span>
  );
}
