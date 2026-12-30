
import { useEffect, useState } from "react";
import InvestigationPanel from "../components/investigations/InvestigationPanel";

import {
  useParams,
  Link,
} from "react-router-dom";

import {
  ArrowLeft,
  AlertTriangle,
  Activity,
  BrainCircuit,
  Network,
  ShieldCheck,
  Clock3,
  Server,
  Fingerprint,
  RefreshCw,
} from "lucide-react";

import IncidentBadge from "../components/incidents/IncidentBadge";
import { getIncidentById } from "../services/api";

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleString("en-IN");
}

function InformationCard({
  title,
  value,
  icon: Icon,
  color = "text-blue-400",
}) {
  return (
    <div className="bg-[#111c30] border border-slate-800 rounded-xl p-5">

      <div className="flex items-center justify-between">

        <p className="text-sm text-slate-400">
          {title}
        </p>

        <Icon size={19} className={color} />

      </div>

      <p className="text-xl font-semibold text-white mt-4 break-words">
        {value ?? "N/A"}
      </p>

    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="bg-[#111c30] border border-slate-800 rounded-xl p-6">

      <div className="flex items-center gap-3 mb-5">

        <Icon size={20} className="text-blue-400" />

        <h2 className="text-lg font-semibold text-white">
          {title}
        </h2>

      </div>

      {children}

    </section>
  );
}

export default function IncidentDetails() {
  const { incidentId } = useParams();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchIncident() {
      setLoading(true);
      setError(null);
      setIncident(null);

      try {
        const response = await getIncidentById(
          incidentId
        );

        if (
          response.data?.success !== true ||
          !response.data?.data
        ) {
          throw new Error("Invalid incident response");
        }

        if (isMounted) {
          setIncident(response.data.data);
        }

      } catch (err) {
        if (!isMounted) return;

        const statusCode = err.response?.status;

        if (statusCode === 404) {
          setError("Incident not found.");
        } else if (statusCode === 400) {
          setError("Invalid incident ID.");
        } else {
          setError(
            "Unable to retrieve incident details."
          );
        }

        console.error(
          "Incident details request failed:",
          err
        );

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchIncident();

    return () => {
      isMounted = false;
    };

  }, [incidentId, refreshKey]);

  function refreshIncident() {
    setRefreshKey((previous) => previous + 1);
  }

  // Loading state.
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">

        <div className="text-center">

          <RefreshCw
            size={30}
            className="animate-spin text-blue-400 mx-auto"
          />

          <p className="text-slate-400 mt-4">
            Loading incident details...
          </p>

        </div>

      </div>
    );
  }

  // Error state.
  if (error || !incident) {
    return (
      <div className="space-y-5">

        <Link
          to="/incidents"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Incidents
        </Link>

        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-10 text-center">

          <AlertTriangle
            size={36}
            className="text-red-400 mx-auto"
          />

          <h2 className="text-lg text-red-400 font-semibold mt-4">
            {error || "Incident unavailable"}
          </h2>

          <button
            onClick={refreshIncident}
            className="mt-5 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white text-sm"
          >
            Try Again
          </button>

        </div>

      </div>
    );
  }

  const anomalyScore =
    incident.metadata?.anomalyScore;

  const affectedServices = Array.isArray(
    incident.affectedServices
  )
    ? incident.affectedServices
    : [];

  return (
    <div className="space-y-7">

      {/* Back navigation */}
      <Link
        to="/incidents"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
      >
        <ArrowLeft size={17} />
        Back to Incidents
      </Link>

      {/* Incident heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <div className="flex flex-wrap items-center gap-3">

            <h1 className="text-2xl font-bold text-white">
              {incident.title}
            </h1>

            <IncidentBadge value={incident.severity} />

            <IncidentBadge value={incident.status} />

          </div>

          <p className="text-xs text-slate-500 mt-3 break-all">
            Incident ID: {incident._id}
          </p>

        </div>

        <button
          onClick={refreshIncident}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm px-4 py-2 rounded-lg"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* Incident summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <InformationCard
          title="Affected Service"
          value={incident.service}
          icon={Server}
        />

        <InformationCard
          title="Anomaly Count"
          value={incident.anomalyCount ?? 0}
          icon={Activity}
          color="text-orange-400"
        />

        <InformationCard
          title="Anomaly Score"
          value={
            Number.isFinite(anomalyScore)
              ? anomalyScore.toFixed(4)
              : "N/A"
          }
          icon={AlertTriangle}
          color="text-red-400"
        />

        <InformationCard
          title="Detection Source"
          value={incident.source?.replaceAll("_", " ")}
          icon={BrainCircuit}
          color="text-purple-400"
        />

      </div>

      {/* Timeline and affected services */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <Section
          title="Incident Timeline"
          icon={Clock3}
        >

          <div className="space-y-6 border-l border-slate-700 ml-2 pl-5">

            <div className="relative">

              <div className="absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full bg-red-400" />

              <p className="text-sm font-medium text-white">
                First anomaly detected
              </p>

              <p className="text-xs text-slate-400 mt-2">
                {formatDate(incident.firstDetectedAt)}
              </p>

            </div>

            <div className="relative">

              <div className="absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full bg-blue-400" />

              <p className="text-sm font-medium text-white">
                Latest anomaly detected
              </p>

              <p className="text-xs text-slate-400 mt-2">
                {formatDate(incident.lastDetectedAt)}
              </p>

            </div>

            {incident.resolvedAt && (
              <div className="relative">

                <div className="absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full bg-green-400" />

                <p className="text-sm font-medium text-white">
                  Incident resolved
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  {formatDate(incident.resolvedAt)}
                </p>

              </div>
            )}

          </div>

        </Section>

        <Section
          title="Affected Services"
          icon={Network}
        >

          {affectedServices.length > 0 ? (
            <div className="space-y-3">

              {affectedServices.map((service) => (
                <div
                  key={service}
                  className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-lg p-4"
                >

                  <Server
                    size={18}
                    className="text-orange-400"
                  />

                  <span className="text-sm text-white">
                    {service}
                  </span>

                </div>
              ))}

            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No affected services recorded.
            </p>
          )}

          <p className="text-xs text-slate-500 mt-4">
            Services recorded in the incident document.
            Dependency-based impact analysis is separate.
          </p>

        </Section>

      </div>

{/* Dependency Intelligence */}

<Section
    title="Service Impact Analysis"
    icon={Network}
>

    <p className="text-sm text-slate-400 leading-relaxed">
        Analyze the potential impact of this incident
        across configured service dependencies.
    </p>

    <div className="mt-4 bg-slate-900/60 border border-slate-800 rounded-lg p-4">

        <p className="text-xs text-slate-500">
            Incident Source Service
        </p>

        <p className="text-sm font-semibold text-white mt-2">
            {incident.service}
        </p>

    </div>

    {incident.service && (

        <Link
            to={`/dependencies?${new URLSearchParams({
                service: incident.service,
                incidentId: incident._id
            }).toString()}`}

            className="mt-5 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-lg px-5 py-3 text-sm font-medium text-white transition"
        >

            <Network size={18} />

            Analyze Blast Radius

        </Link>

    )}

    <p className="text-xs text-slate-500 mt-3">
        Dependency analysis identifies potential impact,
        not confirmed service outages.
    </p>

</Section>


      {/* Detection evidence */}
      <Section
        title="Detection Evidence"
        icon={Fingerprint}
      >

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="bg-slate-900/60 rounded-lg p-4">

            <p className="text-xs text-slate-500">
              Detection Event ID
            </p>

            <p className="text-sm text-blue-400 mt-2 break-all">
              {incident.metadata?.eventId || "N/A"}
            </p>

          </div>

          <div className="bg-slate-900/60 rounded-lg p-4">

            <p className="text-xs text-slate-500">
              ML Prediction
            </p>

            <p className="text-sm text-white mt-2">
              {incident.metadata?.prediction === -1
                ? "Anomaly (-1)"
                : incident.metadata?.prediction === 1
                ? "Normal (1)"
                : "N/A"}
            </p>

          </div>

          <div className="bg-slate-900/60 rounded-lg p-4">

            <p className="text-xs text-slate-500">
              Created At
            </p>

            <p className="text-sm text-white mt-2">
              {formatDate(incident.createdAt)}
            </p>

          </div>

          <div className="bg-slate-900/60 rounded-lg p-4">

            <p className="text-xs text-slate-500">
              Last Updated
            </p>

            <p className="text-sm text-white mt-2">
              {formatDate(incident.updatedAt)}
            </p>

          </div>

        </div>

  {/* AI Investigator */}
<InvestigationPanel
  key={incidentId}
  incidentId={incidentId}
/>

        <p className="text-sm text-slate-400 leading-relaxed">
          Analyze incident evidence, identify probable root
          causes, evaluate service impact and generate
          recovery recommendations.
        </p>

        <button
          disabled
          className="mt-5 flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-600/30 text-blue-300/60 text-sm cursor-not-allowed"
        >
          <BrainCircuit size={18} />
          Run AI Investigation
        </button>

        <p className="text-xs text-slate-500 mt-3">
          Frontend investigation integration pending.
        </p>

      </Section>

      {/* Recovery integration placeholder */}
      <Section
        title="Recovery Actions"
        icon={ShieldCheck}
      >

        <p className="text-sm text-slate-400 leading-relaxed">
          Generate recovery recommendations, simulate their
          effects and review actions before simulated
          execution.
        </p>

        <p className="text-xs text-slate-500 mt-3">
          Recovery workflow integration pending.
        </p>

      </Section>

    </div>
  );
}
