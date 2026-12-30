import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getIncidentById, updateIncidentStatus } from "../services/api";
import { dateTime, errorMessage, responseData, STATUS_TRANSITIONS, validId } from "../utils/day9";
import { Badge, Heading, Notice, panel, button, field, primary } from "../components/day9-ui";
import Day9InvestigationPanel from "../components/investigations/Day9InvestigationPanel";

export default function IncidentDetails() {
  const {incidentId}=useParams();
  return validId(incidentId)?<Details key={incidentId} incidentId={incidentId}/>:<Notice error>Invalid incident ID. <Link className="underline" to="/incidents">Return to incidents</Link></Notice>;
}
function Details({incidentId}) {
  const [incident,setIncident]=useState(null);
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const [needsRefresh,setNeedsRefresh]=useState(true);
  const [target,setTarget]=useState("");
  const alive=useRef(false), lock=useRef(false), reader=useRef(null);
  async function refresh() {
    if(lock.current)return;
    lock.current=true;setBusy("read");setError("");
    const controller=new AbortController();reader.current=controller;
    try{
      const value=responseData(await getIncidentById(incidentId,{signal:controller.signal}));
      if(alive.current&&!controller.signal.aborted){setIncident(value);setTarget("");setNeedsRefresh(false);}
    }catch(e){if(alive.current&&!controller.signal.aborted){setError(errorMessage(e));setNeedsRefresh(true);}}
    finally{if(alive.current&&!controller.signal.aborted){lock.current=false;setBusy("");}}
  }
  useEffect(()=>{alive.current=true;lock.current=false;refresh();return()=>{alive.current=false;reader.current?.abort();};},[incidentId]);
  const transitions=STATUS_TRANSITIONS[incident?.status]||[];
  async function changeStatus(){
    if(lock.current||needsRefresh||!transitions.includes(target))return;
    if(!window.confirm(`Change incident status to ${target}? Only mark mitigated or resolved when independently verified. A simulation does not fix a service.`))return;
    lock.current=true;setBusy("update");setError("");
    try{
      const value=responseData(await updateIncidentStatus(incidentId,incident.status,target));
      if(alive.current){setIncident(value);setTarget("");setNeedsRefresh(false);}
    }catch(e){if(alive.current){setError(errorMessage(e)+" Refresh the persisted incident before attempting another change.");setNeedsRefresh(true);}}
    finally{if(alive.current){lock.current=false;setBusy("");}}
  }
  return <div className="space-y-5">
    <Link to="/incidents" className="text-sm text-blue-400">← All incidents</Link>
    <Heading title={incident?.title||"Incident details"} subtitle={incident?.service||incidentId}><button className={button} disabled={Boolean(busy)} onClick={refresh}>Refresh</button></Heading>
    {error&&<Notice error>{error}</Notice>}
    {!incident?<Notice>{busy?"Loading incident…":"Incident unavailable."}</Notice>:<>
      <section className={panel+" space-y-4"}><div className="flex flex-wrap gap-2"><Badge value={incident.severity}/><Badge value={incident.status}/></div><p className="text-xs text-slate-500 break-all">ID: {incident._id}</p>
      <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">{[["Source",incident.source],["Anomaly count",incident.anomalyCount],["First detected",dateTime(incident.firstDetectedAt)],["Last detected",dateTime(incident.lastDetectedAt)],["Resolved",dateTime(incident.resolvedAt)],["Affected services",(incident.affectedServices||[]).join(", ")||"None recorded"]].map(([name,value])=><div key={name}><dt className="text-slate-400">{name}</dt><dd className="mt-1 break-words">{value??"—"}</dd></div>)}</dl>
      <details><summary className="cursor-pointer text-sm text-blue-400">Detection metadata</summary><pre className="mt-3 text-xs bg-slate-900 p-3 rounded-lg whitespace-pre-wrap break-all">{JSON.stringify(incident.metadata||{},null,2)}</pre></details>
      </section>
      <section className={panel+" space-y-3"}><h2 className="font-semibold text-white">Incident lifecycle</h2><p className="text-sm text-slate-400">Operator-controlled status. Simulated recovery does not establish that a real outage is resolved.</p>
      {transitions.length?<div className="flex flex-wrap gap-3"><select aria-label="New incident status" className={field} value={target} onChange={e=>setTarget(e.target.value)} disabled={Boolean(busy)||needsRefresh}><option value="">Choose next status</option>{transitions.map(s=><option key={s}>{s}</option>)}</select><button className={primary} disabled={Boolean(busy)||needsRefresh||!transitions.includes(target)} onClick={changeStatus}>{busy==="update"?"Saving…":"Update status"}</button></div>:<p className="text-sm text-slate-400">No further lifecycle transitions available.</p>}
      </section>
      <div className="grid sm:grid-cols-2 gap-4"><section className={panel}><h2 className="font-semibold text-white">Dependency intelligence</h2><p className="text-sm text-slate-400 mt-1 mb-3">Inspect modeled downstream impact.</p><Link to={`/dependencies?service=${encodeURIComponent(incident.service)}&incidentId=${incidentId}`} className="text-blue-400 text-sm">View blast radius →</Link></section><section className={panel}><h2 className="font-semibold text-white">Recovery actions</h2><p className="text-sm text-slate-400 mt-1 mb-3">Review only this incident’s recovery records.</p><Link to={`/recovery?incidentId=${incidentId}`} className="text-blue-400 text-sm">Open recovery center →</Link></section></div>
      <Day9InvestigationPanel key={incidentId} incidentId={incidentId}/>
    </>}
  </div>;
}
