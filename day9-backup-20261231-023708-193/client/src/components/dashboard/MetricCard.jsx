
export default function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  color = "blue",
  detail = "",
}) {
  const colorStyles = {
    blue: "bg-blue-500/10 text-blue-400",
    red: "bg-red-500/10 text-red-400",
    green: "bg-emerald-500/10 text-emerald-400",
    purple: "bg-purple-500/10 text-purple-400",
  };

  return (
    <div className="bg-[#111c30] border border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`p-2 rounded-lg ${colorStyles[color] || colorStyles.blue}`}>
          {Icon && <Icon size={19} />}
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-1">
        <h3 className="text-3xl font-bold text-white">
          {value}
        </h3>

        {unit && (
          <span className="text-sm text-slate-400">{unit}</span>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-500">
        {detail}
      </p>
    </div>
  );
}
