
import {
    useEffect,
    useState,
    useRef
} from "react";

import {
    BrainCircuit,
    RefreshCw,
    AlertTriangle,
    CheckCircle2,
    ShieldCheck
} from "lucide-react";

import {
    getIncidents,
    generateRecoveryActions,
    getIncidentRecoveryActions
} from "../../services/api";


export default function RecoveryGenerationPanel({
    onGenerated
}) {

    const [incidents, setIncidents] = useState([]);

    const [selectedIncidentId, setSelectedIncidentId] =
        useState("");

    const [loading, setLoading] = useState(true);

    const [generating, setGenerating] = useState(false);

    const [reconciling, setReconciling] = useState(false);

    const [requiresRefresh, setRequiresRefresh] =
        useState(false);

    const [error, setError] = useState(null);

    const [message, setMessage] = useState(null);

    const [refreshKey, setRefreshKey] = useState(0);

    const busyRef = useRef(false);

    const mountedRef = useRef(false);


    // Track component lifecycle.

    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);


    // Retrieve active incidents.

    useEffect(() => {

        let active = true;

        async function fetchIncidents() {

            setLoading(true);
            setError(null);

            try {

                const response = await getIncidents();

                if (
                    response.data?.success !== true ||
                    !Array.isArray(response.data?.data)
                ) {

                    throw new Error(
                        "Invalid incident response"
                    );

                }

                const activeIncidents =
                    response.data.data.filter(
                        incident =>
                            incident.status !== "RESOLVED"
                    );

                if (!active) return;

                setIncidents(activeIncidents);

                setSelectedIncidentId(previous => {

                    const exists = activeIncidents.some(
                        incident =>
                            incident._id === previous
                    );

                    return exists
                        ? previous
                        : "";

                });

            } catch (err) {

                if (active) {

                    setError(
                        "Unable to retrieve active incidents."
                    );

                }

                console.error(
                    "Incident loading error:",
                    err
                );

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        }

        fetchIncidents();

        return () => {
            active = false;
        };

    }, [refreshKey]);


    const selectedIncident = incidents.find(
        incident =>
            incident._id === selectedIncidentId
    );


    // Generate and persist recommendations.

    async function handleGenerate() {

        if (
            busyRef.current ||
            loading ||
            requiresRefresh ||
            !selectedIncident
        ) {
            return;
        }

        busyRef.current = true;

        setGenerating(true);
        setError(null);
        setMessage(null);

        try {

            const response =
                await generateRecoveryActions(
                    selectedIncidentId
                );

            const result = response.data?.data;

            if (
                response.data?.success !== true ||
                !result ||
                !Array.isArray(result.actions)
            ) {

                throw new Error(
                    "Invalid recovery generation response"
                );

            }

            if (!mountedRef.current) return;

            if (result.reusedExisting) {

                setMessage(
                    "Unfinished recovery actions already exist. Existing actions have been retrieved."
                );

            } else if (result.createdCount > 0) {

                setMessage(
                    `${result.createdCount} recovery recommendation(s) generated successfully.`
                );

            } else {

                setMessage(
                    "No recovery recommendations were generated from the available evidence."
                );

            }

            onGenerated?.();

        } catch (err) {

            if (!mountedRef.current) return;

            setRequiresRefresh(true);

            setError(
                "Generation request failed or its outcome is uncertain. Refresh the saved recovery state before retrying."
            );

            console.error(
                "Recovery generation error:",
                err
            );

        } finally {

            busyRef.current = false;

            if (mountedRef.current) {
                setGenerating(false);
            }

        }

    }


    // Reconcile persisted state after uncertain requests.

    async function handleReconcile() {

        if (
            busyRef.current ||
            !selectedIncidentId
        ) {
            return;
        }

        busyRef.current = true;

        setReconciling(true);
        setError(null);
        setMessage(null);

        try {

            const response =
                await getIncidentRecoveryActions(
                    selectedIncidentId
                );

            if (
                response.data?.success !== true ||
                !Array.isArray(response.data?.data)
            ) {

                throw new Error(
                    "Invalid recovery state response"
                );

            }

            if (!mountedRef.current) return;

            const unfinishedActions =
                response.data.data.filter(action =>
                    [
                        "PROPOSED",
                        "SIMULATED",
                        "AWAITING_APPROVAL",
                        "APPROVED"
                    ].includes(action.status)
                );

            setRequiresRefresh(false);

            setMessage(
                unfinishedActions.length > 0

                    ? `${unfinishedActions.length} unfinished recovery action(s) found. Review the recovery history before generating again.`

                    : "Saved recovery state refreshed. No unfinished actions were found."
            );

            onGenerated?.();

        } catch (err) {

            if (mountedRef.current) {

                setError(
                    "Unable to verify saved recovery state. Please refresh again."
                );

            }

            console.error(
                "Recovery reconciliation error:",
                err
            );

        } finally {

            busyRef.current = false;

            if (mountedRef.current) {
                setReconciling(false);
            }

        }

    }


    function handleIncidentChange(event) {

        if (
            busyRef.current ||
            requiresRefresh
        ) {
            return;
        }

        setSelectedIncidentId(event.target.value);

        setMessage(null);
        setError(null);

    }


    const busy = generating || reconciling;


    return (

        <section className="bg-[#111c30] border border-slate-800 rounded-xl p-5 space-y-5">

            {/* Header */}

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div className="flex items-start gap-3">

                    <div className="p-3 bg-blue-500/10 rounded-xl">

                        <BrainCircuit
                            size={24}
                            className="text-blue-400"
                        />

                    </div>

                    <div>

                        <h2 className="text-base font-semibold text-white">

                            Generate Recovery Recommendations

                        </h2>

                        <p className="text-sm text-slate-400 mt-2">

                            Select an active incident to generate
                            evidence-based recovery actions.

                        </p>

                    </div>

                </div>

                <button

                    type="button"

                    disabled={
                        loading ||
                        busy ||
                        requiresRefresh
                    }

                    onClick={() =>
                        setRefreshKey(previous => previous + 1)
                    }

                    className="inline-flex items-center gap-2 px-3 py-2 border border-slate-700 rounded-lg text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50"

                >

                    <RefreshCw

                        size={15}

                        className={
                            loading ? "animate-spin" : ""
                        }

                    />

                    Refresh Incidents

                </button>

            </div>


            {/* Incident selection */}

            <div>

                <label

                    htmlFor="recovery-incident"

                    className="block text-xs font-medium text-slate-400 mb-2"

                >

                    Select Active Incident

                </label>

                <select

                    id="recovery-incident"

                    value={selectedIncidentId}

                    onChange={handleIncidentChange}

                    disabled={
                        loading ||
                        busy ||
                        requiresRefresh
                    }

                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"

                >

                    <option value="">

                        {loading

                            ? "Loading incidents..."

                            : incidents.length === 0

                                ? "No active incidents available"

                                : "Choose an incident"}

                    </option>

                    {incidents.map(incident => (

                        <option

                            key={incident._id}

                            value={incident._id}

                        >

                            {incident.service}

                            {" — "}

                            {incident.severity}

                            {" — "}

                            {incident.status}

                            {" — "}

                            {incident._id.slice(-8)}

                        </option>

                    ))}

                </select>

            </div>


            {/* Selected incident details */}

            {selectedIncident && (

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">

                    <h3 className="text-sm font-semibold text-white">

                        {selectedIncident.title}

                    </h3>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                        {[
                            {
                                label: "Service",
                                value: selectedIncident.service
                            },
                            {
                                label: "Severity",
                                value: selectedIncident.severity
                            },
                            {
                                label: "Status",
                                value: selectedIncident.status
                            },
                            {
                                label: "Anomalies",
                                value: selectedIncident.anomalyCount
                            }

                        ].map(item => (

                            <div key={item.label}>

                                <p className="text-xs text-slate-500">

                                    {item.label}

                                </p>

                                <p className="text-sm text-slate-300 mt-1">

                                    {item.value ?? "N/A"}

                                </p>

                            </div>

                        ))}

                    </div>

                    <p className="text-xs text-slate-500 break-all">

                        Incident ID: {selectedIncident._id}

                    </p>

                </div>

            )}


            {/* Error message */}

            {error && (

                <div

                    role="alert"

                    className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-4"

                >

                    <AlertTriangle
                        size={19}
                        className="text-red-400 shrink-0"
                    />

                    <p className="text-sm text-red-300">

                        {error}

                    </p>

                </div>

            )}


            {/* Result message */}

            {message && (

                <div

                    role="status"

                    className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4"

                >

                    <CheckCircle2
                        size={19}
                        className="text-emerald-400 shrink-0"
                    />

                    <p className="text-sm text-emerald-300">

                        {message}

                    </p>

                </div>

            )}


            {/* Operation buttons */}

            <div className="flex flex-wrap gap-3">

                <button

                    type="button"

                    onClick={handleGenerate}

                    disabled={
                        loading ||
                        busy ||
                        requiresRefresh ||
                        !selectedIncident ||
                        Boolean(error)
                    }

                    className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-5 py-3 text-sm font-medium text-white transition"

                >

                    {generating

                        ? <RefreshCw
                            size={17}
                            className="animate-spin"
                        />

                        : <BrainCircuit size={17} />

                    }

                    {generating

                        ? "Generating Recommendations..."

                        : "Generate Recommendations"}

                </button>


                {requiresRefresh && (

                    <button

                        type="button"

                        onClick={handleReconcile}

                        disabled={busy}

                        className="inline-flex items-center gap-2 border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 rounded-lg px-4 py-3 text-sm disabled:opacity-50"

                    >

                        <RefreshCw

                            size={16}

                            className={
                                reconciling
                                    ? "animate-spin"
                                    : ""
                            }

                        />

                        {reconciling

                            ? "Checking Saved State..."

                            : "Refresh Saved State"}

                    </button>

                )}

            </div>


            {/* Safety information */}

            <div className="flex items-start gap-2">

                <ShieldCheck
                    size={16}
                    className="text-slate-500 shrink-0"
                />

                <p className="text-xs text-slate-500 leading-relaxed">

                    Generating recommendations does not execute
                    recovery actions. Simulation and human approval
                    are required before simulated execution.

                </p>

            </div>

        </section>

    );

}
