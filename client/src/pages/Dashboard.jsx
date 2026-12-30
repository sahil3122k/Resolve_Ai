import { useEffect, useRef } from "react";
import { Activity, AlertTriangle, Clock3, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import MetricCard from "../components/dashboard/MetricCard";
import MetricsChart from "../components/dashboard/MetricsChart";
import { Badge, Heading, Notice, panel, button } from "../components/day9-ui";
import { getEvents, getIncidents, getRecoveryActions } from "../services/api";
import usePolling from "../hooks/usePolling";
import { dateTime, errorMessage, metricValue, responseList, retryDelay } from "../utils/day9";

const services = ["api-gateway","order-service","payment-service","inventory-service","auth-service"];
const endpoints = { incidents: getIncidents, events: getEvents, actions: getRecoveryActions };
export default function Dashboard() {
  const cache = useRef({ incidents: null, events: null, actions: null });
  const { data, loading, error, updatedAt, refresh } = usePolling(async (signal) => {
    const errors = [];
    const results = await Promise.allSettled(Object.entries(endpoints).map(async ([name, request]) => {
      const list = responseList(await request({ signal }));
      return [name, list];
    }));
    if (signal.aborted) throw new Error("Cancelled");
    let nextDelay = 30000;
    results.forEach((result, index) => {
      if (result.status === "fulfilled") cache.current[result.value[0]] = result.value[1];
      else {
        errors.push(`${Object.keys(endpoints)[index]}: ${errorMessage(result.reason)}`);
        nextDelay = Math.max(nextDelay, retryDelay(result.reason, 60000));
      }
    });
    return { ...cache.current, errors, nextDelay };
  });
  // Hook calls are at component top level only.
  useEffect(() => { document.title = "ResolveAI | Dashboard"; }, []);
  const incidents = data?.incidents, events = data?.events, actions = data?.actions;
  const metrics = (events || []).filter((e) => e.type === "metric");
  const latency = metrics.map((e) => metricValue(e,"latency")).filter((v) => v !== null && v >= 0);
  const avg = latency.length ? Math.round(latency.reduce((sum, v) => sum + v, 0) / latency.length) : null;
  const shown = (value) => loading ? "…" : value ?? "—";
  const latest = [...metrics].sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const names = [...new Set([...services, ...latest.map((e) => e.service).filter(Boolean)])];
  return <div className="space-y-6">
    <Heading title="System Overview" subtitle="Stored incident and telemetry records · not a live infrastructure guarantee"><button onClick={refresh} className={button}>Refresh</button></Heading>
    <p className="text-xs text-slate-500">Automatic refresh every 30 seconds when visible; longer on API errors. Last check: {dateTime(updatedAt)}</p>
    {(error || data?.errors?.length > 0) && <Notice error>Some requests failed; last successful values are retained if available. {error || data.errors.join(" | ")}</Notice>}
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <MetricCard title="Fetched incidents" value={shown(incidents?.length)} icon={AlertTriangle} color="red" detail="Latest records returned by API"/>
      <MetricCard title="Active incidents" value={shown(incidents?.filter((i) => i.status !== "RESOLVED").length)} icon={Activity} color="purple"/>
      <MetricCard title="Active critical" value={shown(incidents?.filter((i) => i.severity === "CRITICAL" && i.status !== "RESOLVED").length)} icon={ShieldCheck} color="red"/>
      <MetricCard title="Average event latency" value={shown(avg)} unit={avg === null ? "" : "ms"} icon={Clock3} detail="Fetched metric events"/>
    </div>
    <div className={panel}><div className="flex justify-between gap-2"><h2 className="font-semibold text-white">Recovery workflow</h2><Link to="/recovery" className="text-sm text-blue-400">Open recovery center</Link></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">{["PROPOSED","AWAITING_APPROVAL","APPROVED","EXECUTED"].map((s) => <div key={s} className="bg-slate-900/70 rounded-lg p-3"><Badge value={s}/><p className="text-2xl font-bold mt-2">{shown(actions?.filter((a) => a.status === s).length)}</p></div>)}</div>
    </div>
    <div className="grid xl:grid-cols-3 gap-4"><div className="xl:col-span-2 min-w-0"><MetricsChart events={metrics}/></div>
      <section className={panel}><h2 className="font-semibold text-white">Latest service observations</h2><div className="mt-4 space-y-4">{names.map((name) => {const event=latest.find((e)=>e.service===name); const status=event?.anomaly?.detected === true ? "Anomaly detected" : event?.anomaly?.detected === false ? "No anomaly detected" : "Unknown"; return <div key={name} className="border-b border-slate-800 pb-3"><div className="flex justify-between gap-2 flex-wrap"><span className="text-sm break-all">{name}</span><span className={`text-xs ${status==="Anomaly detected"?"text-amber-300":"text-slate-400"}`}>{status}</span></div><p className="text-xs text-slate-500 mt-1">{dateTime(event?.createdAt)}</p></div>;})}</div></section>
    </div>
    <section className={panel}><h2 className="font-semibold text-white mb-4">Recent incidents</h2>{!incidents?.length ? <p className="text-sm text-slate-400">{incidents ? "No incidents found." : "Incident data unavailable."}</p> : <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm text-left"><thead className="text-slate-400"><tr><th className="pb-3">Incident</th><th>Service</th><th>Severity</th><th>Status</th></tr></thead><tbody>{incidents.slice(0,8).map((i) => <tr key={i._id} className="border-t border-slate-800"><td className="py-3 pr-3"><Link className="text-blue-400 hover:underline" to={`/incidents/${i._id}`}>{i.title}</Link></td><td className="pr-3">{i.service}</td><td className="pr-3"><Badge value={i.severity}/></td><td><Badge value={i.status}/></td></tr>)}</tbody></table></div>}</section>
  </div>;
}
