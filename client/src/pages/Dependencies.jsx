
import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useSearchParams
} from "react-router-dom";

import {
    Network,
    Server,
    GitBranch,
    AlertTriangle,
    RefreshCw,
    ArrowLeft
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";

import DependencyGraph from "../components/dependencies/DependencyGraph";

import BlastRadiusPanel from "../components/dependencies/BlastRadiusPanel";

import {
    getDependencies,
    getBlastRadius
} from "../services/api";

export default function Dependencies() {

    // URL query parameters

    const [searchParams, setSearchParams] =
        useSearchParams();

    const requestedService =
        searchParams.get("service") || "";

    const incidentId =
        searchParams.get("incidentId") || "";

    // Component states

    const [graph, setGraph] = useState([]);

    const [blastRadius, setBlastRadius] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [impactLoading, setImpactLoading] =
        useState(false);

    const [error, setError] =
        useState(null);

    const [impactError, setImpactError] =
        useState(null);

    const [refreshKey, setRefreshKey] =
        useState(0);

    // Validate requested service

    const requestedServiceExists = graph.some(
        item => item.service === requestedService
    );

    // Default service selection

    const defaultService = graph.some(
        item => item.service === "payment-service"
    )
        ? "payment-service"
        : graph[0]?.service || "";

    // Derive selected service directly from URL

    const selectedService = requestedService
        ? requestedServiceExists
            ? requestedService
            : ""
        : defaultService;

    // Fetch complete dependency graph

    useEffect(() => {

        let active = true;

        async function fetchGraph() {

            setLoading(true);
            setError(null);

            try {

                const response =
                    await getDependencies();

                if (
                    response.data?.success !== true ||
                    !Array.isArray(response.data?.data)
                ) {
                    throw new Error(
                        "Invalid dependency response"
                    );
                }

                if (!active) return;

                setGraph(response.data.data);

            } catch (err) {

                if (active) {
                    setError(
                        "Unable to retrieve service dependencies."
                    );
                }

                console.error(
                    "Dependency graph error:",
                    err
                );

            } finally {

                if (active) {
                    setLoading(false);
                }

            }

        }

        fetchGraph();

        return () => {
            active = false;
        };

    }, [refreshKey]);

    // Fetch blast radius whenever service changes

    useEffect(() => {

        if (!selectedService || loading || error) {

            setBlastRadius(null);
            setImpactLoading(false);
            setImpactError(null);

            return;
        }

        let active = true;

        async function fetchImpact() {

            setImpactLoading(true);
            setImpactError(null);
            setBlastRadius(null);

            try {

                const response =
                    await getBlastRadius(selectedService);

                const result = response.data?.data;

                if (
                    response.data?.success !== true ||
                    !result ||
                    result.failedService !== selectedService ||
                    !Array.isArray(result.directAffected) ||
                    !Array.isArray(result.indirectAffected) ||
                    !Number.isFinite(result.blastRadiusCount)
                ) {
                    throw new Error(
                        "Invalid blast radius response"
                    );
                }

                if (active) {
                    setBlastRadius(result);
                }

            } catch (err) {

                if (active) {
                    setImpactError({
                        service: selectedService,
                        message:
                            "Unable to calculate blast radius."
                    });
                }

                console.error(
                    "Blast radius error:",
                    err
                );

            } finally {

                if (active) {
                    setImpactLoading(false);
                }

            }

        }

        fetchImpact();

        return () => {
            active = false;
        };

    }, [
        selectedService,
        loading,
        error,
        refreshKey
    ]);

    // Handle node and dropdown selection

    function handleServiceSelect(service) {

        if (loading || error) return;

        const serviceExists = graph.some(
            item => item.service === service
        );

        if (!serviceExists) return;

        if (requestedService === service) return;

        const nextParams =
            new URLSearchParams(searchParams);

        nextParams.set("service", service);

        if (service !== selectedService) {

            setBlastRadius(null);
            setImpactError(null);
            setImpactLoading(true);

        }

        // Preserve associated incident ID

        setSearchParams(nextParams);

    }

    // Refresh topology and impact analysis

    function handleRefresh() {

        if (loading || impactLoading) return;

        setBlastRadius(null);
        setImpactError(null);
        setLoading(true);

        setRefreshKey(
            previous => previous + 1
        );

    }

    // Calculate summary metrics

    const totalServices = graph.length;

    const totalDependencies = graph.reduce(
        (total, service) =>
            total + (service.dependencies?.length || 0),
        0
    );

    // Prevent stale blast radius results

    const currentBlastRadius =
        !loading &&
        !error &&
        blastRadius?.failedService === selectedService
            ? blastRadius
            : null;

    const currentImpactError =
        impactError?.service === selectedService
            ? impactError.message
            : null;

    const isImpactPending =
        Boolean(selectedService) &&
        !error &&
        (
            loading ||
            impactLoading ||
            (!currentBlastRadius && !currentImpactError)
        );

    const directCount =
        currentBlastRadius?.directAffected.length;

    const indirectCount =
        currentBlastRadius?.indirectAffected.length;

    const unknownService =
        !loading &&
        !error &&
        Boolean(requestedService) &&
        !requestedServiceExists;

    return (

        <div className="space-y-6">

            {/* Back to associated incident */}

            {incidentId && (

                <Link
                    to={`/incidents/${encodeURIComponent(incidentId)}`}
                    className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition"
                >

                    <ArrowLeft size={17} />

                    Back to Incident

                </Link>

            )}

            {/* Page header */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-semibold text-white">
                        Dependency Intelligence
                    </h1>

                    <p className="text-sm text-slate-400 mt-2">
                        Visualize microservice relationships
                        and analyze potential failure propagation.
                    </p>

                </div>

                <button
                    onClick={handleRefresh}
                    disabled={loading || impactLoading}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-3 rounded-lg text-sm text-white transition"
                >

                    <RefreshCw
                        size={17}
                        className={
                            loading || impactLoading
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Refresh

                </button>

            </div>

            {/* Associated incident context */}

            {incidentId && (

                <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">

                    <div className="flex items-center gap-3">

                        <Network
                            size={20}
                            className="text-blue-400"
                        />

                        <div className="min-w-0">

                            <p className="text-sm font-medium text-blue-400">
                                Incident Context
                            </p>

                            <p className="text-xs text-slate-400 mt-1 break-all">
                                Associated Incident: {incidentId}
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                                Analyzing service dependencies
                                for the selected failure scenario.
                            </p>

                        </div>

                    </div>

                </div>

            )}

            {/* API error banner */}

            {error && (

                <div
                    role="alert"
                    className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm text-red-300"
                >

                    {error}

                    {" "}Previously loaded topology
                    may be outdated.

                </div>

            )}

            {/* Unknown service warning */}

            {unknownService && (

                <div
                    role="alert"
                    className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4"
                >

                    <AlertTriangle
                        size={20}
                        className="text-yellow-400 shrink-0"
                    />

                    <div>

                        <p className="text-sm font-medium text-yellow-400">
                            Unknown Service
                        </p>

                        <p className="text-xs text-yellow-300/80 mt-2">

                            The requested service
                            {" "}"{requestedService}"{" "}
                            is not registered in the
                            dependency graph.

                            Select an available service
                            to continue.

                        </p>

                    </div>

                </div>

            )}

            {/* Summary cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <MetricCard
                    title="Total Services"
                    value={
                        !graph.length && (loading || error)
                            ? "—"
                            : totalServices
                    }
                    detail="Configured microservices"
                    icon={Server}
                    color="blue"
                />

                <MetricCard
                    title="Dependencies"
                    value={
                        !graph.length && (loading || error)
                            ? "—"
                            : totalDependencies
                    }
                    detail="Directed service relationships"
                    icon={GitBranch}
                    color="purple"
                />

                <MetricCard
                    title="Direct Impact"
                    value={directCount ?? "—"}
                    detail="Immediate dependents"
                    icon={AlertTriangle}
                    color="orange"
                />

                <MetricCard
                    title="Indirect Impact"
                    value={indirectCount ?? "—"}
                    detail="Transitive dependents"
                    icon={Network}
                    color="red"
                />

            </div>

            {/* Service selection */}

            <section className="bg-[#111c30] border border-slate-800 rounded-xl p-5">

                <label
                    htmlFor="failure-service"
                    className="block text-sm font-medium text-white"
                >

                    Select Failure Scenario

                </label>

                <p className="text-xs text-slate-500 mt-2">

                    Choose a service to calculate its
                    potential blast radius.

                </p>

                <select
                    id="failure-service"

                    value={selectedService}

                    disabled={
                        loading ||
                        Boolean(error) ||
                        !graph.length
                    }

                    onChange={event =>
                        handleServiceSelect(
                            event.target.value
                        )
                    }

                    className="mt-4 w-full md:w-80 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                >

                    {!selectedService && (

                        <option value="" disabled>

                            {graph.length
                                ? "Select a service"
                                : "No services available"}

                        </option>

                    )}

                    {graph.map(item => (

                        <option
                            key={item.service}
                            value={item.service}
                        >

                            {item.service}

                        </option>

                    ))}

                </select>

            </section>

            {/* Graph loading state */}

            {loading && graph.length === 0 ? (

                <div className="bg-[#111c30] border border-slate-800 rounded-xl p-12 text-center">

                    <RefreshCw
                        size={26}
                        className="animate-spin text-blue-400 mx-auto"
                    />

                    <p className="text-sm text-slate-400 mt-4">

                        Loading service topology...

                    </p>

                </div>

            ) : graph.length === 0 ? (

                <div className="bg-[#111c30] border border-slate-800 rounded-xl p-12 text-center">

                    <Network
                        size={36}
                        className="text-slate-600 mx-auto"
                    />

                    <p className="text-sm text-slate-400 mt-4">

                        No dependency graph available.

                    </p>

                </div>

            ) : (

                /* Dependency graph and impact panel */

                <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] gap-6">

                    <div className="min-w-0">

                        <DependencyGraph

                            graph={graph}

                            selectedService={
                                selectedService
                            }

                            blastRadius={
                                currentBlastRadius
                            }

                            onServiceSelect={
                                handleServiceSelect
                            }

                        />

                    </div>

                    <BlastRadiusPanel

                        selectedService={
                            selectedService
                        }

                        blastRadius={
                            currentBlastRadius
                        }

                        totalServices={
                            totalServices
                        }

                        loading={
                            isImpactPending
                        }

                        error={
                            currentImpactError || error
                        }

                    />

                </div>

            )}

            {/* Analysis disclaimer */}

            <div className="bg-[#111c30] border border-slate-800 rounded-lg p-4">

                <p className="text-xs text-slate-500 leading-relaxed">

                    Dependency Intelligence analyzes
                    configured microservice relationships.
                    Potential blast radius does not confirm
                    an actual service outage or execute
                    any infrastructure changes.

                </p>

            </div>

        </div>

    );

}
