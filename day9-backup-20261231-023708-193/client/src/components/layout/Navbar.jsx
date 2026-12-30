
import { useEffect, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  CircleDot,
} from "lucide-react";

import { getHealth, getReadiness } from "../../services/api";

export default function Navbar() {
  const [systemStatus, setSystemStatus] = useState("checking");

  useEffect(() => {
    let isMounted = true;

    const checkSystemStatus = async () => {
      try {
        const [healthResponse, readinessResponse] =
          await Promise.all([
            getHealth(),
            getReadiness(),
          ]);

        const health = healthResponse.data;
        const readiness = readinessResponse.data;

        if (!isMounted) return;

        if (
          health.success &&
          health.status === "healthy" &&
          readiness.success &&
          readiness.status === "ready" &&
          readiness.database === "connected"
        ) {
          setSystemStatus("ready");
        } else {
          setSystemStatus("not-ready");
        }
      } catch (error) {
        if (isMounted) {
          setSystemStatus("offline");
        }
      }
    };

    checkSystemStatus();

    const intervalId = setInterval(checkSystemStatus, 10000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const statusConfig = {
    checking: {
      label: "Checking System",
      color: "text-amber-400",
      dot: "text-amber-400",
    },
    ready: {
      label: "System Ready",
      color: "text-emerald-400",
      dot: "text-emerald-400",
    },
    "not-ready": {
      label: "System Not Ready",
      color: "text-amber-400",
      dot: "text-amber-400",
    },
    offline: {
      label: "Backend Offline",
      color: "text-red-400",
      dot: "text-red-400",
    },
  };

  const currentStatus = statusConfig[systemStatus];

  return (
    <header className="h-20 bg-[#0c1424] border-b border-slate-800 px-8 flex items-center justify-between">

      <div>
        <h2 className="text-lg font-semibold text-white">
          Command Center
        </h2>

        <p className="text-xs text-slate-500 mt-1">
          Monitor, investigate and resolve incidents
        </p>
      </div>

      <div className="flex items-center gap-6">

        <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg">
          <Search size={16} className="text-slate-500" />

          <input
            type="text"
            placeholder="Search incidents..."
            className="bg-transparent outline-none text-sm text-white w-40"
          />

          <span className="text-xs text-slate-600">⌘ K</span>
        </div>

        <div
          className="flex items-center gap-2 text-sm"
          title={`Backend status: ${systemStatus}`}
        >
          <CircleDot
            size={10}
            className={currentStatus.dot}
          />

          <span className={currentStatus.color}>
            {currentStatus.label}
          </span>
        </div>

        <button className="relative text-slate-400 hover:text-white">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
            S
          </div>

          <ChevronDown size={15} className="text-slate-400" />
        </div>

      </div>
    </header>
  );
}
