
import {
    useEffect,
    useState,
    useMemo
} from "react";
import RecoveryGenerationPanel
    from "../components/recovery/RecoveryGenerationPanel";

import {
    ShieldCheck,
    Clock3,
    CheckCircle2,
    XCircle,
    Search,
    RefreshCw,
    AlertTriangle,
    Layers
} from "lucide-react";

import MetricCard
    from "../components/dashboard/MetricCard";

import RecoveryActionCard
    from "../components/recovery/RecoveryActionCard";

import {
    getRecoveryActions
} from "../services/api";


const STATUSES = [

    "ALL",
    "PROPOSED",
    "SIMULATED",
    "AWAITING_APPROVAL",
    "APPROVED",
    "REJECTED",
    "EXECUTED",
    "FAILED"

];


const RISKS = [

    "ALL",
    "LOW",
    "MEDIUM",
    "HIGH"

];


export default function Recovery() {

    const [actions, setActions] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    const [search, setSearch] = useState("");

    const [status, setStatus] = useState("ALL");

    const [risk, setRisk] = useState("ALL");

    const [refreshKey, setRefreshKey] = useState(0);

    const [lastUpdated, setLastUpdated] = useState(null);
    function handleRecoveryGenerated() {

    setLoading(true);

    setRefreshKey(previous => previous + 1);

}
function handleRecoveryUpdated(updatedAction) {

    setActions(previous =>

        previous.map(action =>

            action._id === updatedAction._id

                ? updatedAction

                : action

        )

    );

    setLoading(true);

    setRefreshKey(previous => previous + 1);

}


    // Fetch persisted recovery actions.

    useEffect(() => {

        let active = true;

        async function fetchActions() {

            setLoading(true);
            setError(null);

            try {

                const response =
                    await getRecoveryActions();

                if (
                    response.data?.success !== true ||
                    !Array.isArray(response.data?.data)
                ) {

                    throw new Error(
                        "Invalid recovery response"
                    );

                }

                if (!active) return;

                setActions(response.data.data);

                setLastUpdated(new Date());

            } catch (err) {

                if (active) {

                    setError(
                        "Unable to retrieve recovery actions."
                    );

                }

                console.error(
                    "Recovery Center error:",
                    err
                );

            } finally {

                if (active) {

                    setLoading(false);

                }

            }

        }

        fetchActions();

        return () => {
            active = false;
        };

    }, [refreshKey]);


    // Summary metrics.

    const totalActions = actions.length;

    const awaitingApproval = actions.filter(
        action => action.status === "AWAITING_APPROVAL"
    ).length;

    const executedActions = actions.filter(
        action => action.status === "EXECUTED"
    ).length;

    const rejectedActions = actions.filter(
        action => action.status === "REJECTED"
    ).length;


    // Search and filtering.

    const filteredActions = useMemo(() => {

        const query = search.trim().toLowerCase();

        return actions.filter(action => {

            const searchableText = [

                action._id,

                action.incidentId,

                action.targetService,

                action.actionType,

                action.actionType?.replaceAll("_", " "),

                action.description,

                action.rationale,

                action.approval?.approvedBy

            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !query || searchableText.includes(query);

            const matchesStatus =
                status === "ALL" ||
                action.status === status;

            const matchesRisk =
                risk === "ALL" ||
                action.riskLevel === risk;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesRisk
            );

        });

    }, [actions, search, status, risk]);


    function clearFilters() {

        setSearch("");
        setStatus("ALL");
        setRisk("ALL");

    }


    function handleRefresh() {

        if (loading) return;

        setLoading(true);

        setRefreshKey(previous => previous + 1);

    }


    function displayCount(value) {

        if (!lastUpdated && (loading || error)) {
            return "—";
        }

        return value;

    }


    return (

        <div className="space-y-6">

            {/* Header */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <div className="flex items-center gap-3">

                        <ShieldCheck
                            size={27}
                            className="text-blue-400"
                        />

                        <h1 className="text-2xl font-semibold text-white">

                            Recovery Center

                        </h1>

                    </div>

                    <p className="text-sm text-slate-400 mt-2">

                        Monitor recovery recommendations,
                        simulation results and human approval history.

                    </p>

                </div>

                <button

                    type="button"

                    onClick={handleRefresh}

                    disabled={loading}

                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg px-4 py-3 text-sm text-white transition"

                >

                    <RefreshCw

                        size={17}

                        className={
                            loading ? "animate-spin" : ""
                        }

                    />

                    Refresh

                </button>

            </div>

            {/* Safety information */}

            <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">

                <ShieldCheck
                    size={22}
                    className="text-blue-400 shrink-0"
                />

                <div>

                    <p className="text-sm font-medium text-blue-400">

                        Simulated Recovery Environment

                    </p>

                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">

                        Recovery execution requires successful simulation
                        and human approval. No real infrastructure
                        changes are performed.

                    </p>

                </div>

            </div>

            {/* Error banner */}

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

                        {" "}

                        Previously loaded records may be outdated.

                    </p>

                </div>

            )}

            {/* Summary cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                <MetricCard

                    title="Recovery Actions"

                    value={displayCount(totalActions)}

                    detail="Latest 100 records at most"

                    icon={Layers}

                    color="blue"

                />

                <MetricCard

                    title="Awaiting Approval"

                    value={displayCount(awaitingApproval)}

                    detail="Pending human review"

                    icon={Clock3}

                    color="purple"

                />

                <MetricCard

                    title="Executed"

                    value={displayCount(executedActions)}

                    detail="Simulated executions"

                    icon={CheckCircle2}

                    color="green"

                />

                <MetricCard

                    title="Rejected"

                    value={displayCount(rejectedActions)}

                    detail="Actions rejected by reviewers"

                    icon={XCircle}

                    color="red"

                />

            </div>
            <RecoveryGenerationPanel
    onGenerated={handleRecoveryGenerated}
/>

            {/* Filters */}

            <section className="bg-[#111c30] border border-slate-800 rounded-xl p-5 space-y-4">

                <div className="flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-sm font-semibold text-white">

                        Recovery Action History

                    </h2>

                    <button

                        type="button"

                        onClick={clearFilters}

                        className="text-xs text-blue-400 hover:text-blue-300"

                    >

                        Clear Filters

                    </button>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_1fr_1fr] gap-3">

                    <div className="relative">

                        <Search
                            size={17}
                            className="absolute left-3 top-3.5 text-slate-500"
                        />

                        <input

                            type="text"

                            aria-label="Search recovery actions"

                            value={search}

                            onChange={event =>
                                setSearch(event.target.value)
                            }

                            placeholder="Search service, action or incident..."

                            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-blue-500"

                        />

                    </div>

                    <select

                        aria-label="Filter by recovery status"

                        value={status}

                        onChange={event =>
                            setStatus(event.target.value)
                        }

                        className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500"

                    >

                        {STATUSES.map(item => (

                            <option key={item} value={item}>

                                {item === "ALL"
                                    ? "All Statuses"
                                    : item.replaceAll("_", " ")}

                            </option>

                        ))}

                    </select>

                    <select

                        aria-label="Filter by risk level"

                        value={risk}

                        onChange={event =>
                            setRisk(event.target.value)
                        }

                        className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500"

                    >

                        {RISKS.map(item => (

                            <option key={item} value={item}>

                                {item === "ALL"
                                    ? "All Risk Levels"
                                    : `${item} RISK`}

                            </option>

                        ))}

                    </select>

                </div>

                <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">

                    <span>

                        Showing {filteredActions.length} of {totalActions} fetched actions

                    </span>

                    {lastUpdated && (

                        <span>

                            Last updated: {lastUpdated.toLocaleString("en-IN")}

                        </span>

                    )}

                </div>

            </section>

            {/* Recovery records */}

            {loading && !lastUpdated ? (

                <div className="bg-[#111c30] border border-slate-800 rounded-xl p-12 text-center">

                    <RefreshCw
                        size={26}
                        className="animate-spin text-blue-400 mx-auto"
                    />

                    <p className="text-sm text-slate-400 mt-4">

                        Loading recovery actions...

                    </p>

                </div>

            ) : error && !lastUpdated ? (

                <div className="bg-[#111c30] border border-slate-800 rounded-xl p-12 text-center">

                    <p className="text-sm text-slate-400">

                        Recovery records could not be loaded.

                    </p>

                </div>

            ) : filteredActions.length === 0 ? (

                <div className="bg-[#111c30] border border-slate-800 rounded-xl p-12 text-center">

                    <ShieldCheck
                        size={36}
                        className="text-slate-600 mx-auto"
                    />

                    <p className="text-sm text-slate-400 mt-4">

                        {actions.length === 0
                            ? "No recovery actions available."
                            : "No recovery actions match your filters."}

                    </p>

                </div>

            ) : (

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">

                    {filteredActions.map(action => (

                        <RecoveryActionCard

                            key={action._id}

                            action={action}

                        />

                    ))}

                </div>

            )}

        </div>

    );

}
