import { useEffect, useRef, useState } from "react";
import { getLatestInvestigation, runInvestigation } from "../../services/api";
import { dateTime, errorMessage, numberOrNull, responseData, validId } from "../../utils/day9";
import { Badge, Notice, panel, primary, button } from "../day9-ui";

export function InvestigationResult({ result }) {
  const confidence=numberOrNull(result?.rootCause?.confidence);
  return <div className="space-y-4 text-sm">
    <div className="flex gap-2 flex-wrap items-center"><Badge value={result.status}/><span className="text-slate-400">{result.provider} · {result.model}</span></div>
    <p className="text-xs text-slate-400">{dateTime(result.completedAt||result.createdAt)}</p>
    <p className="break-words">{result.summary||"No summary recorded."}</p>
    {result.rootCause&&<div className="bg-slate-900/70 p-4 rounded-lg"><h4 className="font-medium text-white">Probable root cause</h4><p className="mt-2 break-words">{result.rootCause.service}: {result.rootCause.hypothesis}</p><p className="text-xs mt-2 text-slate-400">Model-reported confidence: {confidence===null?"Not provided":confidence>=0&&confidence<=1?`${Math.round(confidence*100)}%`:"Invalid value"} (not independently verified)</p></div>}
    {Array.isArray(result.recommendations)&&result.recommendations.length>0&&<div><h4 className="font-medium text-white">Recommendations</h4><ul className="mt-2 list-disc pl-5 space-y-1">{result.recommendations.map((r,i)=><li key={i} className="break-words">{typeof r==="string"?r:JSON.stringify(r)}</li>)}</ul></div>}
    {Array.isArray(result.evidence)&&result.evidence.length>0&&<details><summary className="cursor-pointer text-blue-400">Evidence ({result.evidence.length})</summary><div className="mt-3 space-y-2">{result.evidence.map((e,i)=><div className="rounded-lg border border-slate-800 p-3" key={e._id||i}><p className="text-xs text-slate-500">{e.source} · {dateTime(e.observedAt)}</p><p className="mt-2 whitespace-pre-wrap break-words">{typeof e.description==="string"?e.description:JSON.stringify(e.description)}</p></div>)}</div></details>}
  </div>;
}
export default function Day9InvestigationPanel({ incidentId }) {
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState("");
  const [checked,setChecked]=useState(false);
  const [uncertain,setUncertain]=useState(false);
  const live=useRef(false);
  const lock=useRef(false);
  const reader=useRef(null);
  async function refresh() {
    if(lock.current||!validId(incidentId))return;
    lock.current=true;setBusy("read");setError("");
    const controller=new AbortController();reader.current=controller;
    try{
      const data=responseData(await getLatestInvestigation(incidentId,{signal:controller.signal}));
      if(live.current&&!controller.signal.aborted){setResult(data);setChecked(true);setUncertain(false);}
    }catch(e){if(live.current&&!controller.signal.aborted){setError(errorMessage(e));setChecked(false);}}
    finally{if(live.current&&!controller.signal.aborted){lock.current=false;setBusy("");}}
  }
  useEffect(()=>{live.current=true;lock.current=false;refresh();return()=>{live.current=false;reader.current?.abort();};},[incidentId]);
  async function run() {
    if(lock.current||!checked||uncertain)return;
    if(!window.confirm("Run a new AI investigation? This may consume API quota. Existing saved results remain available."))return;
    lock.current=true;setBusy("run");setError("");
    try{
      const data=responseData(await runInvestigation(incidentId));
      if(live.current){setResult(data);setChecked(true);}
    }catch(e){if(live.current){setError(errorMessage(e)+" Check saved results before running again.");setChecked(false);setUncertain(true);}}
    finally{if(live.current){lock.current=false;setBusy("");}}
  }
  return <section className={panel+" space-y-4"}><div className="flex gap-2 flex-wrap items-start justify-between"><div><h2 className="font-semibold text-white">AI investigation</h2><p className="text-xs text-slate-400">Saved evidence and model-generated hypotheses</p></div><div className="flex gap-2 flex-wrap"><button className={button} disabled={Boolean(busy)} onClick={refresh}>Refresh saved result</button><button className={primary} disabled={Boolean(busy)||!checked||uncertain} onClick={run}>{busy==="run"?"Investigating…":"Run investigation"}</button></div></div>
    {error&&<Notice error>{error}</Notice>}
    {result?<InvestigationResult result={result}/>:<p className="text-sm text-slate-400">{busy==="read"?"Checking saved investigation…":checked?"No saved investigation.":"Saved investigation unavailable."}</p>}
  </section>;
}
