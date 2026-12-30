
import {
  useEffect,
  useState,
  useMemo,
} from "react";

import { Link } from "react-router-dom";

import {
  BrainCircuit,
  CheckCircle2,
  AlertTriangle,
  Activity,
  RefreshCw,
  Search,
  Clock3,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import MetricCard from "../components/dashboard/MetricCard";

import { getInvestigations } from "../services/api";

const STATUSES = [
  "ALL",
  "COMPLETED",
  "RUNNING",
  "FAILED",
];

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleString("en-IN");
}

function getDuration(record) {
  if (!record.startedAt || !record.completedAt) {
    return null;
  }

  const duration =
    (new Date(record.completedAt).getTime() -
      new Date(record.startedAt).getTime()) / 1000;

  return Number.isFinite(duration) && duration >= 0
    ? duration
    : null;
}

function getConfidence(record) {
  if (record.status !== "COMPLETED") {
    return null;
  }

  const confidence = record.rootCause?.confidence;

  return Number.isFinite(confidence) &&
    confidence >= 0 &&
    confidence <= 1
    ? Math.round(confidence * 100)
    : null;
}

function getService(record) {
  if (record.rootCause?.service) {
    return record.rootCause.service;
  }

  const evidence = record.evidence?.[0];

  try {
    const event = JSON.parse(evidence?.description);

    return event?.service || "Unknown";
  } catch {
    return "Unknown";
  }
}

function StatusBadge({ status }) {
  const styles = {
    COMPLETED: "bg-green-500/10 text-green-400",
    FAILED: "bg-red-500/10 text-red-400",
    RUNNING: "bg-blue-500/10 text-blue-400",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${
        styles[status] ||
        "bg-slate-800 text-slate-400"
      }`}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

function InvestigationDetails({ record }) {
  const recommendations = Array.isArray(
    record.recommendations
  )
    ? record.recommendations
    : [];

  return (
    <div className="p-5 bg-slate-900/60 space-y-5">

      <div>
        <h4 className="text-sm font-semibold text-white mb-2">
          Investigation Summary
        </h4>

        <p className="text-sm text-slate-400 leading-relaxed">
          {record.summary || "No summary available."}
        </p>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-white mb-2">
          Root Cause Hypothesis
        </h4>

        <p className="text-sm text-slate-400 leading-relaxed">
          {record.rootCause?.hypothesis ||
            "No hypothesis available."}
        </p>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-white mb-3">
          AI Recommendations
        </h4>

        {recommendations.length === 0 ? (
          <p className="text-sm text-slate-500">
            No recommendations available.
          </p>
        ) : (
          <ol className="space-y-2 list-decimal pl-5">
            {recommendations.map((item, index) => (
              <li
                key={index}
                className="text-sm text-slate-300"
              >
                {item}
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div>
          <p className="text-xs text-slate-500">
            Provider
          </p>

          <p className="text-sm text-white mt-1">
            {record.provider || "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Model
          </p>

          <p className="text-sm text-white mt-1">
            {record.model || "N/A"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Started At
          </p>

          <p className="text-sm text-white mt-1">
            {formatDate(record.startedAt)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            Completed At
          </p>

          <p className="text-sm text-white mt-1">
            {formatDate(record.completedAt)}
          </p>
        </div>

      </div>

      <p className="text-xs text-slate-500">
        Evidence records: {record.evidence?.length || 0}
      </p>

      <p className="text-xs text-slate-500 break-all">
        Investigation ID: {record._id}
      </p>

      <p className="text-xs text-slate-500">
        AI-generated hypotheses require independent
        verification.
      </p>

      {record.incidentId && (
        <Link
          to={`/incidents/${record.incidentId}`}
          className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
        >
          Open Associated Incident
          <ExternalLink size={15} />
        </Link>
      )}

    </div>
  );
}

export default function Investigations() {
  const [investigations, setInvestigations] =
    useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [expandedId, setExpandedId] =
    useState(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [lastUpdated, setLastUpdated] =
    useState(null);

  useEffect(() => {
    let active = true;

    async function fetchInvestigations() {
      setLoading(true);
      setError(null);

      try {
        const response = await getInvestigations();

        if (
          response.data?.success !== true ||
          !Array.isArray(response.data?.data)
        ) {
          throw new Error(
            "Invalid investigation history response"
          );
        }

        if (active) {
          setInvestigations(response.data.data);
          setLastUpdated(new Date());
        }

      } catch (err) {
        if (active) {
          setError(
            "Unable to retrieve investigation history."
          );
        }

        console.error(err);

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInvestigations();

    return () => {
      active = false;
    };

  }, [refreshKey]);

  // Summary calculations.

  const total = investigations.length;

  const completed = investigations.filter(
    item => item.status === "COMPLETED"
  ).length;

  const failed = investigations.filter(
    item => item.status === "FAILED"
  ).length;

  const running = investigations.filter(
    item => item.status === "RUNNING"
  ).length;

  const completionRate =
    total > 0
      ? ((completed / total) * 100).toFixed(1)
      : null;

  // Search and filter.

  const filteredInvestigations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return investigations.filter(record => {
      const searchableText = [
        record._id,
        record.incidentId,
        record.summary,
        record.model,
        record.provider,
        getService(record),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchableText.includes(query);

      const matchesStatus =
        status === "ALL" ||
        record.status === status;

      return matchesSearch && matchesStatus;
    });

  }, [investigations, search, status]);

  // Confidence trend data.

  const confidenceData = useMemo(() => {
    return investigations
      .filter(record => getConfidence(record) !== null)
      .slice()
      .sort(
        (a, b) =>
          new Date(a.startedAt) -
          new Date(b.startedAt)
      )
      .map((record, index) => ({
        run: `Run ${index + 1}`,
        confidence: getConfidence(record),
        date: formatDate(record.startedAt),
        service: getService(record),
      }));

  }, [investigations]);

  function handleRefresh() {
    if (loading) return;

    setRefreshKey(previous => previous + 1);
  }

  function toggleDetails(id) {
    setExpandedId(previous =>
      previous === id ? null : id
    );
  }

  return (
    <div className="space-y-6">

      {/* Page header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold text-white">
            Investigation Center
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Monitor and review AI-generated
            incident investigations.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg px-4 py-3 text-sm text-white"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>

      </div>

      {/* API error */}

      {error && (
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm text-red-300"
        >
          {error} Previously loaded data may be outdated.
        </div>
      )}

      {/* Summary cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <MetricCard
          title="Total Investigations"
          value={loading && !lastUpdated ? "—" : total}
          detail="Latest 100 records at most"
          icon={BrainCircuit}
          color="blue"
        />

        <MetricCard
          title="Completed"
          value={loading && !lastUpdated ? "—" : completed}
          detail={`${running} currently running`}
          icon={CheckCircle2}
          color="green"
        />

        <MetricCard
          title="Failed"
          value={loading && !lastUpdated ? "—" : failed}
          detail="Unsuccessful investigations"
          icon={AlertTriangle}
          color="red"
        />

        <MetricCard
          title="Completion Rate"
          value={completionRate ?? "—"}
          unit={completionRate === null ? "" : "%"}
          detail="Completed / fetched records"
          icon={Activity}
          color="purple"
        />

      </div>

      {/* Confidence trend */}

      <section className="bg-[#111c30] border border-slate-800 rounded-xl p-6">

        <h2 className="text-lg font-semibold text-white">
          AI Confidence Trend
        </h2>

        <p className="text-xs text-slate-500 mt-2">
          Model-reported confidence across completed
          investigations in chronological order.
        </p>

        {confidenceData.length > 0 ? (
          <div className="h-72 mt-6">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <LineChart data={confidenceData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#263348"
                  vertical={false}
                />

                <XAxis
                  dataKey="run"
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  domain={[0, 100]}
                  tickFormatter={value => `${value}%`}
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  formatter={value => [
                    `${value}%`,
                    "AI-reported confidence",
                  ]}
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.date || label
                  }
                />

                <Line
                  type="linear"
                  dataKey="confidence"
                  stroke="#818cf8"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-sm text-slate-500">
            No completed investigation confidence data.
          </div>
        )}

        <p className="text-xs text-slate-500 mt-3">
          Confidence scores are AI estimates, not
          calibrated probabilities or accuracy measurements.
        </p>

      </section>

      {/* Investigation history */}

      <section className="bg-[#111c30] border border-slate-800 rounded-xl overflow-hidden">

        <div className="p-6 space-y-5">

          <h2 className="text-lg font-semibold text-white">
            Investigation History
          </h2>

          <div className="flex flex-col md:flex-row gap-3">

            <div className="relative flex-1">

              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={event =>
                  setSearch(event.target.value)
                }
                placeholder="Search investigations..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              />

            </div>

            <select
              value={status}
              onChange={event =>
                setStatus(event.target.value)
              }
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white"
            >
              {STATUSES.map(item => (
                <option key={item} value={item}>
                  {item === "ALL"
                    ? "All Statuses"
                    : item}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setSearch("");
                setStatus("ALL");
              }}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm text-slate-300"
            >
              Clear Filters
            </button>

          </div>

          <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">

            <span>
              Showing {filteredInvestigations.length}
              {" "}of {total} fetched investigations
            </span>

            <span>
              Last updated: {formatDate(lastUpdated)}
            </span>

          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[950px] text-left">

            <thead className="bg-slate-900/70 border-y border-slate-800">

              <tr className="text-xs text-slate-400">

                {[
                  "Service",
                  "Status",
                  "Model",
                  "Confidence",
                  "Duration",
                  "Started At",
                  "Details",
                ].map(heading => (
                  <th
                    key={heading}
                    className="px-5 py-4 font-medium"
                  >
                    {heading}
                  </th>
                ))}

              </tr>

            </thead>

            {loading && !lastUpdated ? (
              <tbody>
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-12 text-sm text-slate-400"
                  >
                    Loading investigation history...
                  </td>
                </tr>
              </tbody>
            ) : filteredInvestigations.length === 0 ? (
              <tbody>
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-12 text-sm text-slate-500"
                  >
                    No matching investigations.
                  </td>
                </tr>
              </tbody>
            ) : (
              filteredInvestigations.map(record => {
                const confidence = getConfidence(record);
                const duration = getDuration(record);
                const expanded = expandedId === record._id;

                return (
                  <tbody
                    key={record._id}
                    className="border-b border-slate-800"
                  >

                    <tr className="hover:bg-slate-800/30">

                      <td className="px-5 py-4">

                        <p className="text-sm font-medium text-white">
                          {getService(record)}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          {record._id?.slice(-8)}
                        </p>

                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={record.status} />
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-400">
                        {record.model || "N/A"}
                      </td>

                      <td className="px-5 py-4">

                        <span className="text-sm font-medium text-purple-400">
                          {confidence === null
                            ? "—"
                            : `${confidence}%`}
                        </span>

                      </td>

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2 text-xs text-slate-400">

                          <Clock3 size={14} />

                          {duration === null
                            ? "—"
                            : `${duration.toFixed(2)}s`}

                        </div>

                      </td>

                      <td className="px-5 py-4 text-xs text-slate-400">
                        {formatDate(record.startedAt)}
                      </td>

                      <td className="px-5 py-4">

                        <button
                          onClick={() =>
                            toggleDetails(record._id)
                          }
                          aria-expanded={expanded}
                          className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
                        >
                          {expanded ? "Hide" : "View"}

                          {expanded
                            ? <ChevronUp size={15} />
                            : <ChevronDown size={15} />}
                        </button>

                      </td>

                    </tr>

                    {expanded && (
                      <tr>
                        <td colSpan={7}>
                          <InvestigationDetails
                            record={record}
                          />
                        </td>
                      </tr>
                    )}

                  </tbody>
                );
              })
            )}

          </table>

        </div>

      </section>

    </div>
  );
}
