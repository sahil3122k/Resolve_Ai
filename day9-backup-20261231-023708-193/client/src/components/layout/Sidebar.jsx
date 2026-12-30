
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  AlertTriangle,
  BrainCircuit,
  Network,
  ShieldCheck,
  Settings,
  Activity,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        icon: LayoutDashboard,
        path: "/",
      },
      {
        name: "Incidents",
        icon: AlertTriangle,
        path: "/incidents",
      },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      {
        name: "AI Investigations",
        icon: BrainCircuit,
        path: "/investigations",
      },
      {
        name: "Service Dependencies",
        icon: Network,
        path: "/dependencies",
      },
    ],
  },
  {
    title: "RECOVERY",
    items: [
      {
        name: "Recovery Center",
        icon: ShieldCheck,
        path: "/recovery",
      },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 min-h-screen bg-[#0c1424] border-r border-slate-800 flex flex-col">

      {/* Logo */}
      <div className="h-20 flex items-center px-6 border-b border-slate-800">

        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
          <Activity size={21} className="text-white" />
        </div>

        <div className="ml-3">

          <h1 className="text-lg font-bold text-white">
            ResolveAI
          </h1>

          <p className="text-[10px] tracking-widest text-slate-400">
            INCIDENT INTELLIGENCE
          </p>

        </div>

      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-8">

        {navigation.map((section) => (
          <div key={section.title}>

            <p className="text-[10px] font-semibold tracking-widest text-slate-500 mb-3 px-3">
              {section.title}
            </p>

            <div className="space-y-1">

              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                        isActive
                          ? "bg-blue-600/15 text-blue-400 font-medium"
                          : "text-slate-400 hover:bg-slate-800 hover:text-white"
                      }`
                    }
                  >

                    <Icon size={18} />

                    <span>{item.name}</span>

                    <ChevronRight
                      size={14}
                      className="ml-auto opacity-40"
                    />

                  </NavLink>
                );
              })}

            </div>
          </div>
        ))}

      </nav>

      {/* Settings */}
      <div className="p-4 border-t border-slate-800">

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
              isActive
                ? "bg-blue-600/15 text-blue-400 font-medium"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`
          }
        >

          <Settings size={18} />

          <span>Settings</span>

        </NavLink>

      </div>

    </aside>
  );
}
