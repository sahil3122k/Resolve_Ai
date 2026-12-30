import { Activity, LayoutDashboard, AlertTriangle, BrainCircuit, Network, ShieldCheck, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";
const links = [
  ["/", "Dashboard", LayoutDashboard], ["/incidents", "Incidents", AlertTriangle],
  ["/investigations", "AI Investigations", BrainCircuit], ["/dependencies", "Service Dependencies", Network],
  ["/recovery", "Recovery Center", ShieldCheck], ["/settings", "Settings", Settings],
];
export default function Sidebar() {
  return <aside className="w-full lg:w-64 lg:shrink-0 bg-[#0c1424] border-b lg:border-b-0 lg:border-r border-slate-800">
    <div className="h-20 flex items-center px-5 gap-3 border-b border-slate-800">
      <div className="rounded-xl bg-blue-600 p-2"><Activity size={22} className="text-white" /></div>
      <div><h1 className="font-bold text-white text-lg">ResolveAI</h1><p className="text-[10px] text-slate-400 tracking-widest">INCIDENT INTELLIGENCE</p></div>
    </div>
    <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:gap-2 lg:p-4">
      {links.map(([path, name, Icon]) => <NavLink key={path} end={path === "/"} to={path} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-sm whitespace-nowrap ${isActive ? "bg-blue-600/20 text-blue-300" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}><Icon size={18} />{name}</NavLink>)}
    </nav>
  </aside>;
}
