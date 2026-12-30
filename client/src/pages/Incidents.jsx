import { useState } from "react";
import { Link } from "react-router-dom";
import { getIncidents } from "../services/api";
import usePolling from "../hooks/usePolling";
import { dateTime, responseList } from "../utils/day9";
import { Badge, Heading, Notice, field, button, panel } from "../components/day9-ui";

export default function Incidents() {
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("");
  const [severity,setSeverity]=useState("");
  const {data,loading,error,refresh}=usePolling(async (signal)=>responseList(await getIncidents({signal})));
  const rows=(data||[]).filter((i)=>(!status||i.status===status)&&(!severity||i.severity===severity)&&`${i.title} ${i.service} ${i._id}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="space-y-5"><Heading title="Incidents" subtitle="Review recorded anomalies and their lifecycle"><button className={button} onClick={refresh}>Refresh</button></Heading>
    {error&&<Notice error>{error} {data&&" Showing last saved response."}</Notice>}
    <section className={panel}><div className="flex flex-wrap gap-3 mb-5"><input className={field+" flex-1"} aria-label="Search incidents" placeholder="Search incidents" value={query} onChange={(e)=>setQuery(e.target.value)}/><select className={field} aria-label="Filter status" value={status} onChange={(e)=>setStatus(e.target.value)}><option value="">All statuses</option>{["OPEN","INVESTIGATING","MITIGATED","RESOLVED"].map((s)=><option key={s}>{s}</option>)}</select><select className={field} aria-label="Filter severity" value={severity} onChange={(e)=>setSeverity(e.target.value)}><option value="">All severities</option>{["LOW","MEDIUM","HIGH","CRITICAL"].map((s)=><option key={s}>{s}</option>)}</select></div>
    {loading?<p>Loading incidents…</p>:!rows.length?<p className="text-slate-400 text-sm">{data?"No matching incidents.":"Incidents unavailable."}</p>:<div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="text-slate-400"><tr><th className="pb-3">Incident</th><th>Service</th><th>Severity</th><th>Status</th><th>Last detected</th></tr></thead><tbody>{rows.map((i)=><tr key={i._id} className="border-t border-slate-800"><td className="py-4 pr-3"><Link to={`/incidents/${i._id}`} className="text-blue-400 hover:underline">{i.title}</Link></td><td className="pr-3">{i.service}</td><td className="pr-3"><Badge value={i.severity}/></td><td className="pr-3"><Badge value={i.status}/></td><td>{dateTime(i.lastDetectedAt)}</td></tr>)}</tbody></table></div>}</section>
  </div>;
}
