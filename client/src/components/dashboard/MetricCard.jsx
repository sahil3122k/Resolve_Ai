export default function MetricCard({ title, value, unit, detail, icon: Icon, color = "blue" }) {
  const colors = { blue: "bg-blue-500/10 text-blue-400", red: "bg-red-500/10 text-red-400", green: "bg-emerald-500/10 text-emerald-400", purple: "bg-purple-500/10 text-purple-400" };
  return <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5 min-w-0">
    <div className="flex items-center justify-between gap-2"><p className="text-sm text-slate-400">{title}</p>{Icon && <div className={`rounded-lg p-2 ${colors[color] || colors.blue}`}><Icon size={19}/></div>}</div>
    <div className="mt-4 flex items-baseline gap-1"><strong className="text-3xl font-bold text-white">{value ?? "—"}</strong>{unit && <span className="text-xs text-slate-400">{unit}</span>}</div>
    {detail && <p className="text-xs text-slate-500 mt-2">{detail}</p>}
  </div>;
}
