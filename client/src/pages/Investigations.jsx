import { useState } from "react";
import { Link } from "react-router-dom";
import { getInvestigations } from "../services/api";
import usePolling from "../hooks/usePolling";
import { entityId, responseList } from "../utils/day9";
import { Heading, Notice, button, field, panel } from "../components/day9-ui";
import { InvestigationResult } from "../components/investigations/Day9InvestigationPanel";

export default function Investigations() {
  const [query,setQuery]=useState("");
  const {data,loading,error,refresh}=usePolling(async signal=>responseList(await getInvestigations({signal})),60000);
  const rows=(data||[]).filter(i=>`${i.summary} ${i.rootCause?.service} ${entityId(i.incidentId)}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="space-y-5"><Heading title="AI Investigations" subtitle="Saved investigation history"><button className={button} onClick={refresh}>Refresh</button></Heading><Notice>Open an incident to explicitly run a new investigation. This history page never calls the AI model.</Notice>
    {error&&<Notice error>{error}</Notice>}
    <input aria-label="Search investigations" className={field+" w-full"} placeholder="Search saved investigations" value={query} onChange={e=>setQuery(e.target.value)}/>
    {loading?<Notice>Loading investigations…</Notice>:!rows.length?<Notice>{data?"No matching saved investigations.":"Investigation history unavailable."}</Notice>:rows.map(i=><article key={i._id} className={panel+" space-y-3"}>{entityId(i.incidentId)&&<Link className="text-blue-400 text-sm break-all" to={`/incidents/${entityId(i.incidentId)}`}>Incident: {entityId(i.incidentId)}</Link>}<InvestigationResult result={i}/></article>)}
  </div>;
}
