
import { useEffect, useState, useRef } from "react";

import {
  BrainCircuit,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Database,
  Lightbulb,
  Clock3,
  Cpu,
  MemoryStick,
  Timer,
  Search,
} from "lucide-react";

import {
  getLatestInvestigation,
  runInvestigation,
} from "../../services/api";

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleString("en-IN");
}

function parseEvidence(description) {
  try {
    const parsed = JSON.parse(description);

    return parsed && typeof parsed === "object"
      ? parsed
      : {};
  } catch {
    return {
      message: description || "No description",
    };
  }
}

function formatMetric(value, suffix, multiplier = 1) {
  if (!Number.isFinite(value)) {
    return "N/A";
  }

  return (
    Number((value * multiplier).toFixed(2))
      .toLocaleString("en-IN") + suffix
  );
}

function getDuration(startedAt, completedAt) {
  if (!startedAt || !completedAt) return "N/A";

  const duration =
    (new Date(completedAt).getTime() -
      new Date(startedAt).getTime()) / 1000;

  return Number.isFinite(duration) && duration >= 0
    ? `${duration.toFixed(2)} seconds`
    : "N/A";
}

function Metric({ title, value, icon: Icon }) {
  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-4">

      <div className="flex items-center justify-between gap-2">

        <p className="text-xs text-slate-400">
          {title}
        </p>

        <Icon size={17} className="text-blue-400" />

      </div>

      <p className="text-xl font-semibold text-white mt-3">
        {value}
      </p>

    </div>
  );
}

function EvidenceCard({ evidence }) {
  const event = parseEvidence(evidence.description);
  const metrics = event.metrics;

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4 space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-2">

        <div>

          <p className="text-sm font-semibold text-white">
            {event.service || evidence.source || "Event"}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            {formatDate(evidence.observedAt)}
          </p>

        </div>

        <span className="text-xs text-orange-400">
          {event.level || event.type || "EVIDENCE"}
        </span>

      </div>

      {event.message && (
        <p className="text-sm text-slate-300 break-words">
          {event.message}
        </p>
      )}

      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">

          <Metric
            title="CPU"
            value={formatMetric(metrics.cpu, "%")}
            icon={Cpu}
          />

          <Metric
            title="Memory"
            value={formatMetric(metrics.memory, "%")}
            icon={MemoryStick}
          />

          <Metric
            title="Latency"
            value={formatMetric(metrics.latency, " ms")}
            icon={Timer}
          />

          <Metric
            title="Error Rate"
            value={formatMetric(metrics.errorRate, "%", 100)}
            icon={AlertTriangle}
          />

        </div>
      )}

      {event.anomaly?.detected === true && (
        <p className="text-xs text-orange-400">
          ML anomaly detected
        </p>
      )}

      <p className="text-xs text-slate-500 break-all">
        Event ID: {evidence.eventId || "N/A"}
      </p>

    </div>
  );
}

export default function InvestigationPanel({
  incidentId,
}) {
  const [investigation, setInvestigation] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // Prevent duplicate submissions within this component.
  const submittingRef = useRef(false);

  // Prevent obsolete requests from updating the UI.
  const mountedRef = useRef(false);

  // Require a successful status refresh after a POST failure.
  const [requiresRefresh, setRequiresRefresh] =
    useState(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchInvestigation() {
      setLoading(true);
      setError(null);

      try {
        const response =
          await getLatestInvestigation(incidentId);

        if (response.data?.success !== true) {
          throw new Error("Invalid investigation response");
        }

        if (active) {
          setInvestigation(response.data.data ?? null);
          setRequiresRefresh(false);
        }

      } catch (err) {
        if (active) {
          setError(
            "Unable to retrieve saved investigation."
          );

          setRequiresRefresh(true);
        }

        console.error(err);

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInvestigation();

    return () => {
      active = false;
    };

  }, [incidentId, refreshKey]);

  async function handleRunInvestigation() {
    if (
      submittingRef.current ||
      loading ||
      requiresRefresh ||
      investigation?.status === "RUNNING"
    ) {
      return;
    }

    submittingRef.current = true;

    setRunning(true);
    setError(null);

    try {
      const response = await runInvestigation(
        incidentId
      );

      if (
        response.data?.success !== true ||
        !response.data?.data
      ) {
        throw new Error("Invalid investigation response");
      }

      if (mountedRef.current) {
        setInvestigation(response.data.data);
      }

    } catch (err) {
      if (!mountedRef.current) return;

      setRequiresRefresh(true);

      if (
        err.code === "ECONNABORTED" ||
        err.code === "ETIMEDOUT"
      ) {
        setError(
          "Request timed out. The backend may still be " +
          "processing the investigation. Refresh its " +
          "status before trying again."
        );
      } else {
        setError(
          "Investigation request failed. Refresh the " +
          "saved status before retrying."
        );
      }

      console.error(err);

    } finally {
      submittingRef.current = false;

      if (mountedRef.current) {
        setRunning(false);
      }
    }
  }

  function refreshInvestigation() {
    if (running || loading) return;

    setRefreshKey(previous => previous + 1);
  }

  const status = running
    ? "RUNNING"
    : investigation?.status || "NOT_STARTED";

  const isCompleted =
    investigation?.status === "COMPLETED";

  const rawConfidence =
    investigation?.rootCause?.confidence;

  const confidence =
    Number.isFinite(rawConfidence) &&
    rawConfidence >= 0 &&
    rawConfidence <= 1
      ? Math.round(rawConfidence * 100)
      : null;

  const evidence = Array.isArray(
    investigation?.evidence
  )
    ? investigation.evidence
    : [];

  const recommendations = Array.isArray(
    investigation?.recommendations
  )
    ? investigation.recommendations
    : [];

  const statusColors = {
    COMPLETED: "bg-green-500/10 text-green-400",
    RUNNING: "bg-blue-500/10 text-blue-400",
    FAILED: "bg-red-500/10 text-red-400",
    NOT_STARTED: "bg-slate-800 text-slate-400",
  };

  return (
    <section className="bg-[#111c30] border border-slate-800 rounded-xl p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="bg-purple-500/10 rounded-lg p-3">

            <BrainCircuit
              size={24}
              className="text-purple-400"
            />

          </div>

          <div>

            <h2 className="text-lg font-semibold text-white">
              AI Investigator
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Evidence-based incident intelligence
            </p>

          </div>

        </div>

        {!loading && (
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            statusColors[status] ||
            statusColors.NOT_STARTED
          }`}>
            {status.replaceAll("_", " ")}
          </span>
        )}

      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3">

        <button
          onClick={handleRunInvestigation}
          disabled={
            loading ||
            running ||
            requiresRefresh ||
            status === "RUNNING"
          }
          className="flex items-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-white text-sm"
        >

          {running ? (
            <RefreshCw
              size={17}
              className="animate-spin"
            />
          ) : (
            <BrainCircuit size={17} />
          )}

          {running
            ? "Investigating..."
            : investigation
            ? "Run New Investigation"
            : "Run AI Investigation"}

        </button>

        <button
          onClick={refreshInvestigation}
          disabled={running || loading}
          className="flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 rounded-lg text-sm text-white"
        >

          <RefreshCw size={16} />
          Refresh Status

        </button>

      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-4"
        >

          <AlertTriangle
            size={20}
            className="text-red-400 shrink-0"
          />

          <p className="text-sm text-red-300">
            {error}
          </p>

        </div>
      )}

      {/* Loading saved data */}
      {loading && (
        <div className="flex items-center gap-3 py-6">

          <RefreshCw
            size={20}
            className="animate-spin text-blue-400"
          />

          <p className="text-sm text-slate-400">
            Retrieving saved investigation...
          </p>

        </div>
      )}

      {/* Running state */}
      {!loading && status === "RUNNING" && (
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-6">

          <RefreshCw
            size={26}
            className="animate-spin text-blue-400 mb-4"
          />

          <h3 className="text-white font-medium">
            Investigation in progress
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            The investigation has not finished yet.
            Evidence collection and AI analysis may
            take several seconds or minutes.
          </p>

          {!running && (
            <p className="text-xs text-slate-500 mt-3">
              Use Refresh Status to check for completion.
            </p>
          )}

        </div>
      )}

      {/* No investigation */}
      {!loading && !investigation && !running && !error && (
        <div className="text-center py-8">

          <Search
            size={30}
            className="text-slate-600 mx-auto"
          />

          <p className="text-sm text-slate-400 mt-4">
            No saved investigation for this incident.
          </p>

          <p className="text-xs text-slate-500 mt-2">
            Run the AI investigator to analyze
            the available evidence.
          </p>

        </div>
      )}

      {/* Failed investigation */}
      {!loading && !running &&
        investigation?.status === "FAILED" && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-5">

          <p className="text-sm font-medium text-red-400">
            Previous investigation failed.
          </p>

          <p className="text-xs text-slate-400 mt-2">
            Check backend logs for the provider error
            before starting another investigation.
          </p>

        </div>
      )}

      {/* Completed investigation */}
      {!loading && !running && isCompleted && (
        <div className="space-y-6">

          {/* Provider information */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">

            <CheckCircle2
              size={17}
              className="text-green-400"
            />

            <span>
              {investigation.provider || "AI Provider"}
            </span>

            <span className="text-slate-600">|</span>

            <span>
              {investigation.model || "Unknown model"}
            </span>

          </div>

          {/* Summary */}
          <div className="bg-slate-900/60 rounded-lg p-5">

            <h3 className="text-sm font-semibold text-white mb-3">
              Investigation Summary
            </h3>

            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {investigation.summary ||
                "No summary available."}
            </p>

          </div>

          {/* Root cause */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-4">

            <h3 className="text-sm font-semibold text-white">
              Probable Root Cause
            </h3>

            <p className="text-sm text-purple-400">
              {investigation.rootCause?.service ||
                "Undetermined service"}
            </p>

            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
              {investigation.rootCause?.hypothesis ||
                "Insufficient evidence."}
            </p>

            <div className="flex justify-between items-center">

              <p className="text-xs text-slate-400">
                AI-reported Confidence
              </p>

              <p className="text-lg font-semibold text-amber-400">
                {confidence === null
                  ? "N/A"
                  : `${confidence}%`}
              </p>

            </div>

            {confidence !== null && (
              <div
                role="progressbar"
                aria-label="AI-reported confidence"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={confidence}
                className="h-2 bg-slate-700 rounded-full overflow-hidden"
              >

                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{
                    width: `${confidence}%`,
                  }}
                />

              </div>
            )}

            <p className="text-xs text-slate-500">
              Model-reported estimate, not a calibrated
              probability or confirmed root cause.
            </p>

          </div>

          {/* Evidence */}
          <div className="space-y-4">

            <div className="flex items-center gap-2">

              <Database
                size={18}
                className="text-blue-400"
              />

              <h3 className="text-sm font-semibold text-white">
                Observed Evidence ({evidence.length})
              </h3>

            </div>

            {evidence.length === 0 ? (
              <p className="text-sm text-slate-500">
                No evidence records available.
              </p>
            ) : (
              evidence.map((item, index) => (
                <EvidenceCard
                  key={item._id || item.eventId || index}
                  evidence={item}
                />
              ))
            )}

          </div>

          {/* Recommendations */}
          <div className="space-y-4">

            <div className="flex items-center gap-2">

              <Lightbulb
                size={19}
                className="text-yellow-400"
              />

              <h3 className="text-sm font-semibold text-white">
                AI Recommendations
              </h3>

            </div>

            {recommendations.length === 0 && (
              <p className="text-sm text-slate-500">
                No recommendations available.
              </p>
            )}

            {recommendations.map((recommendation, index) => (
              <div
                key={index}
                className="flex items-start gap-3 bg-slate-900/60 rounded-lg p-4"
              >

                <span className="bg-blue-500/10 text-blue-400 rounded-md px-2 py-1 text-xs">
                  {index + 1}
                </span>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {recommendation}
                </p>

              </div>
            ))}

            <p className="text-xs text-slate-500">
              Recommendations are advisory.
              No recovery action has been executed.
            </p>

          </div>

          {/* Execution information */}
          <div className="border-t border-slate-800 pt-5">

            <div className="flex items-center gap-2 mb-4">

              <Clock3
                size={18}
                className="text-blue-400"
              />

              <h3 className="text-sm font-semibold text-white">
                Execution Information
              </h3>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              <div>

                <p className="text-xs text-slate-500">
                  Started At
                </p>

                <p className="text-sm text-white mt-2">
                  {formatDate(investigation.startedAt)}
                </p>

              </div>

              <div>

                <p className="text-xs text-slate-500">
                  Completed At
                </p>

                <p className="text-sm text-white mt-2">
                  {formatDate(investigation.completedAt)}
                </p>

              </div>

              <div>

                <p className="text-xs text-slate-500">
                  Execution Duration
                </p>

                <p className="text-sm text-white mt-2">
                  {getDuration(
                    investigation.startedAt,
                    investigation.completedAt
                  )}
                </p>

              </div>

            </div>

            <p className="text-xs text-slate-500 mt-4 break-all">
              Investigation ID: {investigation._id}
            </p>

          </div>

        </div>
      )}

    </section>
  );
}
