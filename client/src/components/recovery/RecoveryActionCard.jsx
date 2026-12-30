import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Notice, button, primary, field, panel } from "../day9-ui";
import { availableActions, dateTime, entityId, numberOrNull } from "../../utils/day9";

function displayMetric(key, value) {
  const n = numberOrNull(value);
  if (n === null) return "—";
  return key === "errorRate" ? `${(n*100).toFixed(2)}%` : `${Number(n.toFixed(2))}${key === "latency" ? " ms" : "%"}`;
}
export default function RecoveryActionCard({ action, disabled, busy, onAction }) {
  const [reviewer, setReviewer] = useState("");
  const [comment, setComment] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const allowed = availableActions(action);
  const sim = action.simulation || {};
  const approval = action.approval || {};
  const execution = action.execution || {};
  const incidentId = entityId(action.incidentId);
  const updating = busy === action._id;
  return <article className={panel+" space-y-4"}>
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-lg text-white">{action.actionType?.replaceAll("_"," ")}</h3><p className="text-sm text-slate-400 break-words">{action.targetService} · {dateTime(action.createdAt)}</p>{incidentId&&<Link className="text-xs text-blue-400 break-all" to={`/incidents/${incidentId}`}>Incident: {incidentId}</Link>}</div><div className="flex gap-2 flex-wrap"><Badge value={action.riskLevel}/><Badge value={action.status}/></div></div>
    <p className="text-sm">{action.description}</p><p className="text-sm text-slate-400 break-words"><strong className="text-slate-300">Rationale:</strong> {action.rationale || "Not provided"}</p>
    {sim.status === "COMPLETED" && <div className="rounded-lg bg-slate-900/60 p-3"><h4 className="font-medium text-white mb-2">Simulation estimate</h4><p className="text-xs text-slate-400 mb-3">{sim.expectedOutcome || "Predicted values, not observed infrastructure changes."}</p><div className="overflow-x-auto"><table className="w-full text-left text-sm min-w-[240px]"><thead className="text-xs text-slate-400"><tr><th>Metric</th><th>Before</th><th>Predicted</th></tr></thead><tbody>{[["cpu","CPU"],["memory","Memory"],["latency","Latency"],["errorRate","Error rate"]].map(([key,label])=><tr key={key} className="border-t border-slate-800"><td className="py-2">{label}</td><td>{displayMetric(key,sim.beforeMetrics?.[key])}</td><td>{displayMetric(key,sim.predictedAfterMetrics?.[key])}</td></tr>)}</tbody></table></div><p className="text-xs text-slate-500 mt-2">{dateTime(sim.simulatedAt)}</p></div>}
    {sim.status === "FAILED" && <Notice error>Simulation failed. Review backend logs; execution is disabled.</Notice>}
    {approval.decision && <div className="bg-slate-900/60 p-3 rounded-lg text-sm"><p><Badge value={approval.decision}/> by {approval.approvedBy || "Unknown"} · {dateTime(approval.decidedAt)}</p>{approval.comment&&<p className="mt-2 break-words">{approval.comment}</p>}</div>}
    {(action.status === "EXECUTED" || execution.result) && <Notice><strong>Execution mode: {execution.mode || "Unknown"}</strong><p className="mt-1">{execution.result || "No result recorded."}</p><p className="text-xs mt-1">Completed: {dateTime(execution.completedAt)}</p></Notice>}
    {allowed.simulate && <button disabled={disabled} className={primary} onClick={()=>onAction("simulate",action)}>{updating?"Working…":"Simulate recovery"}</button>}
    {allowed.review && <div className="space-y-3 border-t border-slate-800 pt-4"><h4 className="text-sm font-semibold">Human review</h4><p className="text-xs text-slate-400">Local demo identity only; this is not authentication.</p><label className="block text-sm">Reviewer name<input className={field+" block w-full mt-1"} maxLength={100} value={reviewer} onChange={(e)=>setReviewer(e.target.value)} placeholder="Reviewer name" disabled={disabled}/></label><label className="block text-sm">Comment (optional)<textarea className={field+" block w-full mt-1"} maxLength={1000} rows={2} value={comment} onChange={(e)=>setComment(e.target.value)} disabled={disabled}/></label><div className="flex gap-2 flex-wrap"><button disabled={disabled||!reviewer.trim()} className={primary} onClick={()=>onAction("approve",action,reviewer.trim(),comment.trim())}>Approve</button><button disabled={disabled||!reviewer.trim()} className={button+" border-red-900 text-red-300"} onClick={()=>onAction("reject",action,reviewer.trim(),comment.trim())}>Reject</button></div></div>}
    {allowed.execute && <div className="space-y-3 border-t border-slate-800 pt-4"><label className="flex gap-2 items-start text-sm"><input type="checkbox" checked={confirmed} onChange={(e)=>setConfirmed(e.target.checked)} disabled={disabled} className="mt-1"/>I understand this records a simulated execution only; it does not repair a real service.</label><button disabled={disabled||!confirmed} className={primary} onClick={()=>{setConfirmed(false);onAction("execute",action);}}>{updating?"Working…":"Execute (simulated)"}</button></div>}
    {!allowed.simulate&&!allowed.review&&!allowed.execute&&action.status!=="EXECUTED"&&<p className="text-xs text-slate-400">No permitted operation in the saved state.</p>}
  </article>;
}
