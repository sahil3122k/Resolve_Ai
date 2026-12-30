import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getIncidents, getRecoveryActions, getIncidentRecoveryActions, getIncidentById, generateRecoveryActions, simulateRecoveryAction, approveRecoveryAction, rejectRecoveryAction, executeRecoveryAction } from "../services/api";
import { availableActions, errorMessage, responseData, responseList, validId } from "../utils/day9";
import { Badge, Heading, Notice, panel, field, button, primary } from "../components/day9-ui";
import RecoveryActionCard from "../components/recovery/RecoveryActionCard";

export default function Recovery() {
  const [params,setParams]=useSearchParams();
  const incidentId=params.get("incidentId")||"";
  return <RecoveryContent key={incidentId||"all"} scope={incidentId} setScope={(id)=>setParams(id?{incidentId:id}:{})}/>;
}
function RecoveryContent({scope,setScope}) {
  const [actions,setActions]=useState(null);
  const [incidents,setIncidents]=useState([]);
  const [incident,setIncident]=useState(null);
  const [selected,setSelected]=useState(scope);
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("");
  const [risk,setRisk]=useState("");
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [needsRefresh,setNeedsRefresh]=useState(true);
  const [uncertain,setUncertain]=useState(false);
  const lock=useRef(false);
  const mounted=useRef(false);
  const activeReader=useRef(null);
  const scopeValid=!scope||validId(scope);

  async function fetchSaved(signal) {
    const config={signal};
    const results=await Promise.allSettled([
      scope?getIncidentRecoveryActions(scope,config):getRecoveryActions(config),
      getIncidents(config),
      scope?getIncidentById(scope,config):Promise.resolve(null)
    ]);
    if (!mounted.current||signal?.aborted) throw new Error("Cancelled");
    const failures=[];
    if(results[0].status==="fulfilled"){
      try {setActions(responseList(results[0].value));} catch(e){failures.push(errorMessage(e));}
    }else failures.push(errorMessage(results[0].reason));
    if(results[1].status==="fulfilled"){
      try {setIncidents(responseList(results[1].value));} catch(e){failures.push(errorMessage(e));}
    }else failures.push(errorMessage(results[1].reason));
    if(scope){
      if(results[2].status==="fulfilled"){
        try{setIncident(responseData(results[2].value));}catch(e){failures.push(errorMessage(e));}
      }else failures.push(errorMessage(results[2].reason));
    }
    if(failures.length) throw new Error(failures.join(" | "));
  }
  async function refresh() {
    if(lock.current||!scopeValid)return;
    lock.current=true;setBusy("refresh");setError("");
    const controller=new AbortController();activeReader.current=controller;
    try{
      await fetchSaved(controller.signal);
      if(mounted.current&&!controller.signal.aborted){
        setNeedsRefresh(false);
        if(uncertain){setNotice("Saved state refreshed. Check the current status before any new operation. A prior timed-out request may still have completed.");setUncertain(false);}
      }
    }catch(e){if(mounted.current&&!controller.signal.aborted){setNeedsRefresh(true);setError(errorMessage(e));}}
    finally{if(mounted.current&&!controller.signal.aborted){lock.current=false;setBusy("");}}
  }
  useEffect(()=>{
    mounted.current=true;
    lock.current=false;
    if(scopeValid)refresh();
    return()=>{mounted.current=false;activeReader.current?.abort();};
  },[scope]); // Scope change also remounts this component via key.

  async function mutate(kind,action,reviewer,comment) {
    if(lock.current||needsRefresh||!scopeValid)return;
    const allowed=action&&availableActions(action);
    if(kind==="generate"&&(!validId(selected)||!(scope?incident:incidents.find(i=>i._id===selected))|| (scope?incident:incidents.find(i=>i._id===selected)).status==="RESOLVED"))return;
    if(kind!=="generate" && (!action || !(kind==="simulate"?allowed.simulate:kind==="execute"?allowed.execute:allowed.review)))return;
    if((kind==="approve"||kind==="reject")&&!reviewer?.trim())return;
    lock.current=true;setBusy(action?._id||"generate");setError("");setNotice("");
    try{
      const calls={
        generate:()=>generateRecoveryActions(selected),
        simulate:()=>simulateRecoveryAction(action._id),
        approve:()=>approveRecoveryAction(action._id,reviewer,comment),
        reject:()=>rejectRecoveryAction(action._id,reviewer,comment),
        execute:()=>executeRecoveryAction(action._id),
      };
      const result=responseData(await calls[kind]());
      if(!mounted.current)return;
      setNotice(kind==="generate"?(result?.reusedExisting?"Existing unfinished actions were reused.":`Generated ${result?.createdCount??"new"} recovery action(s).`):`Server accepted ${kind}. Verifying saved state…`);
      const controller=new AbortController();activeReader.current=controller;
      await fetchSaved(controller.signal);
      if(mounted.current&&!controller.signal.aborted){
        setNeedsRefresh(false);setUncertain(false);
        if(kind!=="generate")setNotice("Request accepted; saved action records refreshed.");
      }
    }catch(e){
      if(mounted.current){
        setError(`${errorMessage(e)} The outcome may be uncertain. Do not repeat the operation blindly; refresh saved state first.`);
        setNeedsRefresh(true);setUncertain(true);
      }
    }finally{if(mounted.current){lock.current=false;setBusy("");}}
  }
  const current=scope?incident:incidents.find(i=>i._id===selected);
  const filtered=(actions||[]).filter(a=>(!status||a.status===status)&&(!risk||a.riskLevel===risk)&&`${a.actionType} ${a.targetService} ${a.description} ${a._id}`.toLowerCase().includes(query.toLowerCase().trim()));
  const disabled=Boolean(busy)||needsRefresh;
  return <div className="space-y-5">
    <Heading title="Recovery Center" subtitle="Generate, simulate, review and record recovery actions"><button className={button} onClick={refresh} disabled={Boolean(busy)||!scopeValid}>{busy==="refresh"?"Refreshing…":"Refresh saved state"}</button></Heading>
    <Notice>Simulation-only environment. Execution never changes real infrastructure or automatically resolves an incident.</Notice>
    {!scopeValid&&<Notice error>Invalid incident ID. <Link className="underline" to="/recovery">Return to all actions.</Link></Notice>}
    {scope&&scopeValid&&<div className="flex flex-wrap gap-3 items-center text-sm"><Link className="text-blue-400" to={`/incidents/${scope}`}>← Incident details</Link><span className="text-slate-400 break-all">{incident?.title||scope}</span><button onClick={()=>setScope("")} disabled={Boolean(busy)} className={button}>Show all actions</button></div>}
    {error&&<Notice error>{error}</Notice>}{notice&&<Notice>{notice}</Notice>}
    <section className={panel+" space-y-3"}><h2 className="font-semibold text-white">Generate recovery recommendations</h2>
      {!scope&&<label className="block text-sm">Incident<select aria-label="Incident for recovery" className={field+" block w-full mt-2"} value={selected} onChange={(e)=>setSelected(e.target.value)} disabled={Boolean(busy)}><option value="">Choose an incident</option>{incidents.filter(i=>i.status!=="RESOLVED").map(i=><option key={i._id} value={i._id}>{i.title} · {i.status}</option>)}</select></label>}
      {current?.status==="RESOLVED"&&<p className="text-amber-300 text-sm">Resolved incidents cannot generate new actions.</p>}
      <div className="flex gap-2 flex-wrap"><button className={primary} disabled={disabled||!current||current.status==="RESOLVED"} onClick={()=>mutate("generate")}>{busy==="generate"?"Generating…":"Generate actions"}</button>{!scope&&selected&&<button className={button} disabled={Boolean(busy)} onClick={()=>setScope(selected)}>View incident actions</button>}</div>
    </section>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{["PROPOSED","AWAITING_APPROVAL","APPROVED","EXECUTED"].map(s=><div key={s} className={panel}><Badge value={s}/><p className="text-2xl font-bold mt-3">{actions===null?"—":actions.filter(a=>a.status===s).length}</p></div>)}</div>
    <div className="flex flex-wrap gap-3"><input aria-label="Search recovery actions" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search action or service" className={field+" flex-1"}/><select aria-label="Filter recovery status" className={field} value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{["PROPOSED","SIMULATED","AWAITING_APPROVAL","APPROVED","REJECTED","EXECUTED","FAILED"].map(s=><option key={s}>{s}</option>)}</select><select aria-label="Filter recovery risk" className={field} value={risk} onChange={e=>setRisk(e.target.value)}><option value="">All risks</option>{["LOW","MEDIUM","HIGH"].map(s=><option key={s}>{s}</option>)}</select></div>
    {actions===null?<Notice>{busy?"Loading saved actions…":"Saved actions unavailable."}</Notice>:filtered.length? <div className="grid lg:grid-cols-2 gap-4 items-start">{filtered.map(a=><RecoveryActionCard key={a._id} action={a} busy={busy} disabled={disabled} onAction={mutate}/>)}</div>:<Notice>No matching recovery actions.</Notice>}
  </div>;
}
