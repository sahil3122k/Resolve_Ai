
import { useEffect, useState } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Server,
  ShieldCheck,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import MetricsChart from "../components/dashboard/MetricsChart";

import {
  getIncidents,
  getEvents,
  getRecoveryActions,
} from "../services/api";

const SERVICE_NAMES = [
  "api-gateway",
  "order-service",
  "payment-service",
  "inventory-service",
  "auth-service",
];

function StatusBadge({ status }) {
  const styles = {
    Healthy: "bg-emerald-500/10 text-emerald-400",
    Degraded: "bg-amber-500/10 text-amber-400",
    "No recent data": "bg-slate-700 text-slate-300",
    CRITICAL: "bg-red-500/10 text-red-400",
    HIGH: "bg-orange-500/10 text-orange-400",
    MEDIUM: "bg-yellow-500/10 text-yellow-400",
    LOW: "bg-slate-700 text-slate-300",
    OPEN: "bg-blue-500/10 text-blue-400",
    INVESTIGATING: "bg-purple-500/10 text-purple-400",
    MITIGATED: "bg-amber-500/10 text-amber-400",
    RESOLVED: "bg-emerald-500/10 text-emerald-400",
  };

  return (
    <span
      className={`px-2.5 py-1 rounded-md text-xs font-medium ${
        styles[status] || "bg-slate-700 text-slate-300"
      }`}
    >
      {status}
    </span>
  );
}

function getResponseData(response) {
  const data = response.data?.data;

  return Array.isArray(data) ? data : [];
}

export default function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [events, setEvents] = useState([]);
  const [recoveryActions, setRecoveryActions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  // Fetch dashboard data and refresh every 5 seconds.
  useEffect(() => {
    let isMounted = true;
    let isFetching = false;

    async function fetchDashboardData() {
      if (!isMounted || isFetching) return;

      isFetching = true;

      try {
        const results = await Promise.allSettled([
          getIncidents(),
          getEvents(),
          getRecoveryActions(),
        ]);

        if (!isMounted) return;

        const [
          incidentResult,
          eventResult,
          recoveryResult,
        ] = results;

        const failedRequests = [];

        if (incidentResult.status === "fulfilled") {
          setIncidents(
            getResponseData(incidentResult.value)
          );
        } else {
          failedRequests.push("Incidents");
        }

        if (eventResult.status === "fulfilled") {
          setEvents(
            getResponseData(eventResult.value)
          );
        } else {
          failedRequests.push("Events");
        }

        if (recoveryResult.status === "fulfilled") {
          setRecoveryActions(
            getResponseData(recoveryResult.value)
          );
        } else {
          failedRequests.push("Recovery actions");
        }

        setErrors(failedRequests);

      } catch (error) {
        if (isMounted) {
          setErrors(["Dashboard data"]);
          console.error("Dashboard error:", error);
        }
      } finally {
        isFetching = false;

        if (isMounted) {
          setLoading(false);
        }
      }
    }

    // Initial API request.
    fetchDashboardData();

    // Poll the backend every 5 seconds.
    const intervalId = setInterval(
      fetchDashboardData,
      5000
    );

    // Cleanup when the component unmounts.
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  // Calculate incident metrics.
  const activeIncidents = incidents.filter(
    (incident) => incident.status !== "RESOLVED"
  );

  const criticalIncidents = incidents.filter(
    (incident) => incident.severity === "CRITICAL"
  );

  // Only metric events are used for metric calculations.
  const metricEvents = events.filter(
    (event) => event.type === "metric"
  );

  const latencyValues = metricEvents
    .filter(
      (event) =>
        event.latency !== null &&
        event.latency !== undefined
    )
    .map((event) => Number(event.latency))
    .filter(
      (value) => Number.isFinite(value) && value >= 0
    );

  const averageLatency = latencyValues.length
    ? Math.round(
        latencyValues.reduce(
          (sum, value) => sum + value,
          0
        ) / latencyValues.length
      )
    : null;

  // Find the newest metric event for each service.
  const services = SERVICE_NAMES.map((name) => {
    const serviceEvents = metricEvents
      .filter((event) => event.service === name)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

    const latestEvent = serviceEvents[0];

    let status = "No recent data";

    if (latestEvent?.anomaly?.detected === true) {
      status = "Degraded";
    } else if (
      latestEvent?.anomaly?.detected === false
    ) {
      status = "Healthy";
    }

    return { name, status };
  });

  const healthyServices = services.filter(
    (service) => service.status === "Healthy"
  ).length;

  // Retrieve the five most recent incidents.
  const recentIncidents = [...incidents]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  // Dashboard API status.
  const dashboardStatus = loading
    ? {
        label: "Connecting...",
        style: "text-blue-400 bg-blue-500/10",
      }
    : errors.length > 0
    ? {
        label: "Data refresh issue",
        style: "text-amber-400 bg-amber-500/10",
      }
    : {
        label: "Dashboard connected",
        style: "text-emerald-400 bg-emerald-500/10",
      };

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            System Overview
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Monitor your services and investigate production incidents.
          </p>
        </div>

        <div
          className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${dashboardStatus.style}`}
        >
          <Activity size={15} />
          {dashboardStatus.label}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-sm text-blue-400">
          Loading dashboard data...
        </div>
      )}

      {/* API error state */}
      {errors.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <p className="text-sm text-red-400 font-medium">
            Some dashboard data could not be refreshed.
          </p>

          <p className="text-xs text-red-300 mt-1">
            Failed APIs: {errors.join(", ")}
          </p>

          <p className="text-xs text-slate-400 mt-2">
            Previously loaded values may be outdated.
            Retrying automatically.
          </p>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">

        <MetricCard
          title="Total Incidents"
          value={loading ? "..." : incidents.length}
          detail="Fetched incidents"
          icon={AlertTriangle}
          color="red"
        />

        <MetricCard
          title="Active Incidents"
          value={loading ? "..." : activeIncidents.length}
          detail="Not yet resolved"
          icon={Activity}
          color="purple"
        />

        <MetricCard
          title="Critical Incidents"
          value={loading ? "..." : criticalIncidents.length}
          detail="Critical severity"
          icon={ShieldCheck}
          color="red"
        />

        <MetricCard
          title="Healthy Services"
          value={loading ? "..." : `${healthyServices}/${SERVICE_NAMES.length}`}
          detail="Based on latest metric events"
          icon={CheckCircle2}
          color="green"
        />

        <MetricCard
          title="Avg Event Latency"
          value={loading ? "..." : averageLatency ?? "N/A"}
          unit={averageLatency !== null ? "ms" : ""}
          detail="From fetched metric events"
          icon={Clock3}
          color="blue"
        />

      </div>

      {/* Recovery actions */}
      <div className="bg-[#111c30] border border-slate-800 rounded-xl p-5">

        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white">
              Recovery Actions
            </h3>

            <p className="text-xs text-slate-500 mt-1">
              Persisted recovery workflow records
            </p>
          </div>

          <Server
            size={19}
            className="text-blue-400"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">

          {[
            "PROPOSED",
            "AWAITING_APPROVAL",
            "APPROVED",
            "EXECUTED",
          ].map((status) => (
            <div
              key={status}
              className="bg-slate-900/50 rounded-lg p-3"
            >
              <p className="text-xs text-slate-400">
                {status.replaceAll("_", " ")}
              </p>

              <p className="text-2xl font-bold text-white mt-2">
                {loading
                  ? "..."
                  : recoveryActions.filter(
                      (action) => action.status === status
                    ).length}
              </p>
            </div>
          ))}

        </div>
      </div>

      {/* Chart and services */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Metrics chart */}
        <div className="xl:col-span-2">
          <MetricsChart events={metricEvents} />
        </div>

        {/* Service health */}
        <div className="bg-[#111c30] border border-slate-800 rounded-xl p-5">

          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-white">
                Service Health
              </h3>

              <p className="text-xs text-slate-500 mt-1">
                Based on latest metric events
              </p>
            </div>

            <Server
              size={19}
              className="text-blue-400"
            />
          </div>

          <div className="space-y-5">

            {services.map((service) => (
              <div
                key={service.name}
                className="flex items-center justify-between gap-2"
              >

                <div className="flex items-center gap-3 min-w-0">

                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      service.status === "Healthy"
                        ? "bg-emerald-400"
                        : service.status === "Degraded"
                        ? "bg-amber-400"
                        : "bg-slate-500"
                    }`}
                  />

                  <span className="text-sm text-slate-300 truncate">
                    {service.name}
                  </span>

                </div>

                <StatusBadge status={service.status} />

              </div>
            ))}

          </div>
        </div>
      </div>

      {/* Recent incidents */}
      <div className="bg-[#111c30] border border-slate-800 rounded-xl overflow-hidden">

        <div className="p-5 border-b border-slate-800">
          <h3 className="font-semibold text-white">
            Recent Incidents
          </h3>

          <p className="text-xs text-slate-500 mt-1">
            Latest incidents retrieved from MongoDB
          </p>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-[650px]">

            <thead className="bg-slate-900/50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-4">Incident</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody>

              {recentIncidents.map((incident) => (
                <tr
                  key={incident._id}
                  className="border-t border-slate-800 hover:bg-slate-800/30"
                >

                  <td className="px-5 py-4 text-xs text-blue-400">
                    {incident._id}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-300">
                    {incident.service}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-300">
                    {incident.title}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={incident.severity} />
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={incident.status} />
                  </td>

                </tr>
              ))}

              {loading && recentIncidents.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-8 text-sm text-slate-500"
                  >
                    Loading incidents...
                  </td>
                </tr>
              )}

              {!loading && recentIncidents.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-8 text-sm text-slate-500"
                  >
                    {errors.includes("Incidents") ||
                    errors.includes("Dashboard data")
                      ? "Incident data is currently unavailable."
                      : "No incidents found."}
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
}
