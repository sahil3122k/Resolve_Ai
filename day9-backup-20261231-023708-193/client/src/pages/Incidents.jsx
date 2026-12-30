
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";

import {
  AlertTriangle,
  Activity,
  ShieldCheck,
  CheckCircle2,
  Search,
  RefreshCw,
  Clock3,
  X,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import IncidentBadge from "../components/incidents/IncidentBadge";

import { getIncidents } from "../services/api";

const SEVERITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const STATUSES = [
  "OPEN",
  "INVESTIGATING",
  "MITIGATED",
  "RESOLVED",
];

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString("en-IN");
}

export default function Incidents() {
  // Incident data.
  const [incidents, setIncidents] = useState([]);

  // Request states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states.
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch incidents from the backend.
  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getIncidents();

      if (
        response.data?.success !== true ||
        !Array.isArray(response.data?.data)
      ) {
        throw new Error("Invalid incident API response");
      }

      setIncidents(response.data.data);
      setLastUpdated(new Date());

    } catch (err) {
      console.error("Failed to fetch incidents:", err);

      setError(
        "Unable to retrieve incidents. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data fetching.
  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  // Calculate incident summary.
  const totalIncidents = incidents.length;

  const activeIncidents = incidents.filter(
    (incident) => incident.status !== "RESOLVED"
  ).length;

  const criticalIncidents = incidents.filter(
    (incident) => incident.severity === "CRITICAL"
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "RESOLVED"
  ).length;

  // Apply search and filters.
  const filteredIncidents = incidents.filter((incident) => {
    const searchTerm = search.trim().toLowerCase();

    const searchableFields = [
      incident._id,
      incident.title,
      incident.service,
      incident.source,
      ...(incident.affectedServices || []),
    ];

    const matchesSearch = searchableFields.some(
      (field) =>
        String(field ?? "")
          .toLowerCase()
          .includes(searchTerm)
    );

    const matchesSeverity =
      severity === "ALL" ||
      incident.severity === severity;

    const matchesStatus =
      status === "ALL" ||
      incident.status === status;

    return (
      matchesSearch &&
      matchesSeverity &&
      matchesStatus
    );
  });

  function clearFilters() {
    setSearch("");
    setSeverity("ALL");
    setStatus("ALL");
  }

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-white">
            Incident Management
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Monitor and manage detected production incidents.
          </p>
        </div>

        <button
          onClick={fetchIncidents}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium text-white transition"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          {loading ? "Refreshing..." : "Refresh"}
        </button>

      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">

          <p className="text-sm text-red-400">
            {error}
          </p>

          <p className="text-xs text-slate-400 mt-2">
            Previously loaded data may be outdated.
          </p>

        </div>
      )}

      {/* Incident summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <MetricCard
          title="Fetched Incidents"
          value={loading ? "..." : totalIncidents}
          detail="Latest 100 records at most"
          icon={AlertTriangle}
          color="blue"
        />

        <MetricCard
          title="Active Incidents"
          value={loading ? "..." : activeIncidents}
          detail="Not yet resolved"
          icon={Activity}
          color="purple"
        />

        <MetricCard
          title="Critical Incidents"
          value={loading ? "..." : criticalIncidents}
          detail="Critical severity"
          icon={ShieldCheck}
          color="red"
        />

        <MetricCard
          title="Resolved Incidents"
          value={loading ? "..." : resolvedIncidents}
          detail="Resolved records"
          icon={CheckCircle2}
          color="green"
        />

      </div>

      {/* Search and filter controls */}
      <div className="bg-[#111c30] border border-slate-800 rounded-xl p-5">

        <div className="flex flex-wrap items-center gap-4">

          {/* Search */}
          <div className="flex flex-1 min-w-[220px] items-center gap-3 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5">

            <Search
              size={17}
              className="text-slate-500"
            />

            <input
              type="text"
              aria-label="Search incidents"
              placeholder="Search by incident, ID or service..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full bg-transparent outline-none text-sm text-white placeholder:text-slate-500"
            />

          </div>

          {/* Severity filter */}
          <select
            aria-label="Filter by severity"
            value={severity}
            onChange={(event) =>
              setSeverity(event.target.value)
            }
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-300 outline-none"
          >

            <option value="ALL">
              All Severities
            </option>

            {SEVERITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

          {/* Status filter */}
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-300 outline-none"
          >

            <option value="ALL">
              All Statuses
            </option>

            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

          {/* Reset filters */}
          <button
            onClick={clearFilters}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
          >
            <X size={16} />
            Clear Filters
          </button>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">

          <p className="text-xs text-slate-500">
            Showing {filteredIncidents.length} of{" "}
            {incidents.length} fetched incidents
          </p>

          {lastUpdated && (
            <div className="flex items-center gap-2 text-xs text-slate-500">

              <Clock3 size={13} />

              Last updated:{" "}
              {lastUpdated.toLocaleTimeString("en-IN")}

            </div>
          )}

        </div>

      </div>

      {/* Incident table */}
      <div className="bg-[#111c30] border border-slate-800 rounded-xl overflow-hidden">

        <div className="p-5 border-b border-slate-800">

          <h2 className="font-semibold text-white">
            Incident Records
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Incidents retrieved from the ResolveAI backend
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-[950px]">

            <thead className="bg-slate-900/50 text-xs uppercase text-slate-500">

              <tr>
                <th className="px-5 py-4">Incident</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Anomalies</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Detected At</th>
              </tr>

            </thead>

            <tbody>

              {filteredIncidents.map((incident) => (
                <tr
                  key={incident._id}
                  className="border-t border-slate-800 hover:bg-slate-800/30 transition"
                >

                  {/* Incident information */}
                  <td className="px-5 py-4">

                   <Link
  to={`/incidents/${incident._id}`}
  className="text-sm font-medium text-white hover:text-blue-400 transition"
>
  {incident.title}
</Link>

                    <p className="text-xs text-blue-400 mt-1">
                      {incident._id}
                    </p>

                  </td>

                  {/* Service */}
                  <td className="px-5 py-4 text-sm text-slate-300">
                    {incident.service}
                  </td>

                  {/* Severity */}
                  <td className="px-5 py-4">
                    <IncidentBadge
                      value={incident.severity}
                    />
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <IncidentBadge
                      value={incident.status}
                    />
                  </td>

                  {/* Anomaly count */}
                  <td className="px-5 py-4 text-sm font-medium text-slate-300">
                    {incident.anomalyCount ?? 0}
                  </td>

                  {/* Incident source */}
                  <td className="px-5 py-4 text-xs text-slate-400">
                    {incident.source?.replaceAll("_", " ") ||
                      "UNKNOWN"}
                  </td>

                  {/* Detection time */}
                  <td className="px-5 py-4 text-xs text-slate-400">
                    {formatDate(incident.firstDetectedAt)}
                  </td>

                </tr>
              ))}

              {/* Loading state */}
              {loading && incidents.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    Loading incident records...
                  </td>
                </tr>
              )}

              {/* Empty state */}
              {!loading && filteredIncidents.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-slate-500"
                  >
                    {error
                      ? "Incident data is unavailable."
                      : "No matching incidents found."}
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
