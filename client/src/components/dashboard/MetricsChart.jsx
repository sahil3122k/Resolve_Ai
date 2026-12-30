import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { dateTime, metricValue } from "../../utils/day9";
import { field, panel } from "../day9-ui";

function Chart({ data, lines, percent }) {
  return <div className="h-56 min-w-0 w-full"><ResponsiveContainer width="100%" height="100%">
    <LineChart data={data} margin={{ top: 12, right: 10, bottom: 4, left: 0 }}>
      <CartesianGrid stroke="#263449" strokeDasharray="3 3"/>
      <XAxis dataKey="time" tick={{ fill: "#94a3b8", fontSize: 10 }} minTickGap={35}/>
      <YAxis domain={percent ? [0, Math.max(100, ...data.flatMap(row => lines.map(([key]) => row[key] ?? 0)))] : [0, "auto"]} tick={{ fill: "#94a3b8", fontSize: 11 }} unit={percent ? "%" : "ms"} width={56}/>
      <Tooltip contentStyle={{ backgroundColor: "#111c30", border: "1px solid #334155", borderRadius: 8 }} labelStyle={{ color: "#fff" }}/>
      <Legend wrapperStyle={{ fontSize: 12 }}/>
      {lines.map(([key, name, color]) => <Line key={key} type="linear" dataKey={key} name={name} stroke={color} strokeWidth={2} dot={data.length === 1} connectNulls={false} isAnimationActive={false}/>)}
    </LineChart>
  </ResponsiveContainer></div>;
}
export default function MetricsChart({ events = [] }) {
  const [selected, setSelected] = useState("");
  const services = [...new Set(events.filter((e) => e.type === "metric").map((e) => e.service).filter(Boolean))].sort();
  const service = services.includes(selected) ? selected : services[0] || "";
  const data = events.filter((e) => e.type === "metric" && e.service === service && Number.isFinite(Date.parse(e.createdAt)))
    .sort((a,b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)).slice(-50)
    .map((e) => ({ time: dateTime(e.createdAt), cpu: metricValue(e,"cpu"), memory: metricValue(e,"memory"), latency: metricValue(e,"latency"), errorRate: metricValue(e,"errorRate") === null ? null : metricValue(e,"errorRate") * 100 }));
  return <section className={panel}>
    <div className="flex flex-wrap items-start justify-between gap-3 mb-4"><div><h2 className="font-semibold text-white">Infrastructure metrics</h2><p className="text-xs text-slate-400">Latest 50 available samples for one service</p></div><select aria-label="Chart service" className={field} value={service} onChange={(e) => setSelected(e.target.value)} disabled={!services.length}>{!services.length && <option value="">No metrics</option>}{services.map((s) => <option key={s}>{s}</option>)}</select></div>
    {!data.length ? <p className="text-sm text-slate-400 py-10 text-center">No metric samples available.</p> : <>
      <Chart data={data} percent lines={[["cpu","CPU (%)","#60a5fa"],["memory","Memory (%)","#a78bfa"],["errorRate","Error rate (%)","#fb7185"]]}/>
      <Chart data={data} lines={[["latency","Latency (ms)","#fbbf24"]]}/>
    </>}
  </section>;
}
