
import { useState } from "react";

import { Link } from "react-router-dom";
import RecoverySimulationControl
    from "./RecoverySimulationControl";
    import RecoveryApprovalControl
    from "./RecoveryApprovalControl";

import {
    Server,
    ShieldCheck,
    Clock3,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    Activity
} from "lucide-react";

import RecoveryStatusBadge
    from "./RecoveryStatusBadge";

import RiskBadge
    from "./RiskBadge";

import SimulationResults
    from "./SimulationResults";


function formatDate(value) {

    if (!value) return "N/A";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "N/A";
    }

    return date.toLocaleString("en-IN");

}


function formatActionType(value) {

    return (value || "UNKNOWN ACTION")
        .toLowerCase()
        .split("_")
        .map(word =>
            word.charAt(0).toUpperCase() +
            word.slice(1)
        )
        .join(" ");

}


function Information({ label, value }) {

    return (

        <div className="min-w-0">

            <p className="text-xs text-slate-500">
                {label}
            </p>

            <p className="text-sm text-slate-300 mt-1 break-all">

                {value ?? "N/A"}

            </p>

        </div>

    );

}

export default function RecoveryActionCard({
    action,
    onUpdated
}) {


    const [expanded, setExpanded] = useState(false);

    return (

        <article className="bg-[#111c30] border border-slate-800 rounded-xl overflow-hidden">

            {/* Action header */}

            <div className="p-5">

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex items-center gap-3">

                        <div className="p-3 bg-blue-500/10 rounded-xl">

                            <Server
                                size={22}
                                className="text-blue-400"
                            />

                        </div>

                        <div>

                            <h2 className="text-base font-semibold text-white">

                                {formatActionType(action.actionType)}

                            </h2>

                            <p className="text-xs text-slate-400 mt-1">

                                {action.targetService || "Unknown service"}

                            </p>

                        </div>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <RiskBadge risk={action.riskLevel} />

                        <RecoveryStatusBadge status={action.status} />

                    </div>

                </div>

                <p className="text-sm text-slate-300 mt-5">

                    {action.description}

                </p>

                <div className="bg-slate-900/60 rounded-lg p-4 mt-4">

                    <p className="text-xs font-medium text-slate-400">

                        Recommendation Rationale

                    </p>

                    <p className="text-sm text-slate-300 mt-2 leading-relaxed">

                        {action.rationale || "No rationale available."}

                    </p>

                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-5">

                    <div className="flex items-center gap-2 text-xs text-slate-500">

                        <Clock3 size={14} />

                        {formatDate(action.createdAt)}

                    </div>

                    {action.incidentId && (

                        <Link

                            to={`/incidents/${encodeURIComponent(action.incidentId)}`}

                            className="inline-flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300"

                        >

                            View Incident

                            <ExternalLink size={13} />

                        </Link>

                    )}

                </div>

            </div>
            <RecoverySimulationControl
    action={action}
    onUpdated={(updatedAction) => {

        setExpanded(true);

        onUpdated?.(updatedAction);

    }}
/>
<RecoveryApprovalControl

    action={action}

    onUpdated={(updatedAction) => {

        setExpanded(true);

        onUpdated?.(updatedAction);

    }}

/>

            {/* Expand action details */}

            <button

                type="button"

                aria-expanded={expanded}

                onClick={() =>
                    setExpanded(previous => !previous)
                }

                className="w-full flex items-center justify-between px-5 py-3 border-t border-slate-800 text-sm text-slate-300 hover:bg-slate-800/40 transition"

            >

                {expanded
                    ? "Hide Recovery Details"
                    : "View Recovery Details"}

                {expanded
                    ? <ChevronUp size={18} />
                    : <ChevronDown size={18} />}

            </button>

            {expanded && (

                <div className="border-t border-slate-800 p-5 space-y-6">

                    {/* Simulation */}

                    <SimulationResults
                        simulation={action.simulation}
                    />

                    {/* Approval history */}

                    <section className="space-y-4">

                        <div className="flex items-center gap-2">

                            <ShieldCheck
                                size={19}
                                className="text-purple-400"
                            />

                            <h3 className="text-sm font-semibold text-white">

                                Approval Record

                            </h3>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <Information
                                label="Decision"
                                value={
                                    action.approval?.decision ||
                                    "Not reviewed"
                                }
                            />

                            <Information
                                label="Reviewed By"
                                value={action.approval?.approvedBy}
                            />

                            <Information
                                label="Decision Time"
                                value={formatDate(
                                    action.approval?.decidedAt
                                )}
                            />

                            <Information
                                label="Comment"
                                value={
                                    action.approval?.comment ||
                                    "No comment"
                                }
                            />

                        </div>

                    </section>

                    {/* Execution history */}

                    <section className="space-y-4">

                        <div className="flex items-center gap-2">

                            <Activity
                                size={19}
                                className="text-emerald-400"
                            />

                            <h3 className="text-sm font-semibold text-white">

                                Execution Record

                            </h3>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            <Information
                                label="Execution Mode"
                                value={action.execution?.mode}
                            />

                            <Information
                                label="Started At"
                                value={formatDate(
                                    action.execution?.startedAt
                                )}
                            />

                            <Information
                                label="Completed At"
                                value={formatDate(
                                    action.execution?.completedAt
                                )}
                            />

                        </div>

                        {action.execution?.result && (

                            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">

                                <p className="text-sm text-slate-300 leading-relaxed">

                                    {action.execution.result}

                                </p>

                            </div>

                        )}

                        <p className="text-xs text-slate-500">

                            Execution is simulated. No real infrastructure
                            changes are performed.

                        </p>

                    </section>

                    {/* Identifiers */}

                    <div className="border-t border-slate-800 pt-4 grid grid-cols-1 gap-4">

                        <Information
                            label="Recovery Action ID"
                            value={action._id}
                        />

                        <Information
                            label="Incident ID"
                            value={action.incidentId}
                        />

                        <Information
                            label="Investigation ID"
                            value={action.investigationId}
                        />

                        <Information
                            label="Last Updated"
                            value={formatDate(action.updatedAt)}
                        />

                    </div>

                </div>

            )}

        </article>

    );

}
