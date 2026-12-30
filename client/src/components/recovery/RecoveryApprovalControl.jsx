
import {
    useState,
    useRef,
    useEffect
} from "react";

import {
    ShieldCheck,
    ShieldX,
    RefreshCw,
    AlertTriangle,
    CheckCircle2
} from "lucide-react";

import RecoveryApprovalDialog
    from "./RecoveryApprovalDialog";

import {
    approveRecoveryAction,
    rejectRecoveryAction,
    getRecoveryActionById
} from "../../services/api";


export default function RecoveryApprovalControl({

    action,
    onUpdated,
    disabled = false

}) {

    const [decision, setDecision] =
        useState(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [reconciling, setReconciling] =
        useState(false);

    const [requiresRefresh, setRequiresRefresh] =
        useState(false);

    const [latestAction, setLatestAction] =
        useState(null);

    const [error, setError] =
        useState(null);

    const [message, setMessage] =
        useState(null);

    const busyRef = useRef(false);

    const mountedRef = useRef(false);


    useEffect(() => {

        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };

    }, []);


    const currentAction =

        latestAction &&
        new Date(latestAction.updatedAt).getTime() >=
        new Date(action.updatedAt).getTime()

            ? latestAction

            : action;


    const canReview =

        currentAction.status === "AWAITING_APPROVAL" &&

        currentAction.simulation?.status === "COMPLETED" &&

        currentAction.approval?.decision == null;


    const busy = submitting || reconciling;


    function openDialog(value) {

        if (
            busyRef.current ||
            requiresRefresh ||
            disabled ||
            !canReview
        ) {
            return;
        }

        setError(null);

        setMessage(null);

        setDecision(value);

    }


    // Submit the human review decision.

    async function handleDecision({

        approvedBy,
        comment

    }) {

        if (
            busyRef.current ||
            requiresRefresh ||
            disabled ||
            !canReview ||
            !["APPROVED", "REJECTED"].includes(decision)
        ) {
            return;
        }

        const requestedDecision = decision;

        busyRef.current = true;

        setSubmitting(true);

        setError(null);

        setMessage(null);

        try {

            const response =

                requestedDecision === "APPROVED"

                    ? await approveRecoveryAction(

                        action._id,
                        approvedBy,
                        comment

                    )

                    : await rejectRecoveryAction(

                        action._id,
                        approvedBy,
                        comment

                    );


            const updatedAction =
                response.data?.data;


            if (
                response.data?.success !== true ||
                updatedAction?._id !== action._id ||
                updatedAction?.status !== requestedDecision ||
                updatedAction?.approval?.decision !== requestedDecision
            ) {

                throw new Error(
                    "Unexpected recovery review response"
                );

            }


            if (!mountedRef.current) return;

            setLatestAction(updatedAction);

            setDecision(null);

            setMessage(

                requestedDecision === "APPROVED"

                    ? "Recovery action approved successfully. It is ready for simulated execution."

                    : "Recovery action rejected successfully. Execution is blocked."

            );

            onUpdated?.(updatedAction);

        } catch (err) {

            if (!mountedRef.current) return;

            setDecision(null);

            setRequiresRefresh(true);

            setError(

                "Review request failed or its outcome is uncertain. Refresh the saved action before submitting another decision."

            );

            console.error(
                "Recovery approval error:",
                err
            );

        } finally {

            busyRef.current = false;

            if (mountedRef.current) {

                setSubmitting(false);

            }

        }

    }


    // Reconcile the persisted state.

    async function handleReconcile() {

        if (busyRef.current) return;

        busyRef.current = true;

        setReconciling(true);

        setError(null);

        setMessage(null);

        try {

            const response =
                await getRecoveryActionById(
                    action._id
                );

            const savedAction =
                response.data?.data;

            if (
                response.data?.success !== true ||
                savedAction?._id !== action._id
            ) {

                throw new Error(
                    "Invalid recovery state response"
                );

            }

            if (!mountedRef.current) return;

            setLatestAction(savedAction);

            setRequiresRefresh(false);

            setMessage(

                `Saved recovery state refreshed: ${savedAction.status.replaceAll("_", " ")}.`

            );

            onUpdated?.(savedAction);

        } catch (err) {

            if (mountedRef.current) {

                setError(
                    "Unable to verify the saved recovery state. Please refresh again."
                );

            }

            console.error(
                "Recovery approval reconciliation error:",
                err
            );

        } finally {

            busyRef.current = false;

            if (mountedRef.current) {

                setReconciling(false);

            }

        }

    }


    if (
        !canReview &&
        !requiresRefresh &&
        !message &&
        !busy &&
        !decision
    ) {

        return null;

    }


    return (

        <div className="border-t border-slate-800 px-5 py-4 space-y-3">

            {/* Error */}

            {error && (

                <div

                    role="alert"

                    className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-3"

                >

                    <AlertTriangle
                        size={18}
                        className="text-red-400 shrink-0"
                    />

                    <p className="text-xs text-red-300 leading-relaxed">

                        {error}

                    </p>

                </div>

            )}


            {/* Result */}

            {message && (

                <div

                    role="status"

                    className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3"

                >

                    <CheckCircle2
                        size={18}
                        className="text-emerald-400 shrink-0"
                    />

                    <p className="text-xs text-emerald-300 leading-relaxed">

                        {message}

                    </p>

                </div>

            )}


            {/* Human review controls */}

            {canReview && !requiresRefresh && (

                <>

                    <p className="text-xs text-yellow-400">

                        Human approval required

                    </p>

                    <div className="grid grid-cols-2 gap-3">

                        <button

                            type="button"

                            disabled={busy || disabled || Boolean(decision)}

                            onClick={() =>
                                openDialog("APPROVED")
                            }

                            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg px-4 py-3 text-sm font-medium text-white disabled:opacity-50"

                        >

                            <ShieldCheck size={17} />

                            Approve

                        </button>

                        <button

                            type="button"

                            disabled={busy || disabled || Boolean(decision)}

                            onClick={() =>
                                openDialog("REJECTED")
                            }

                            className="inline-flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 rounded-lg px-4 py-3 text-sm disabled:opacity-50"

                        >

                            <ShieldX size={17} />

                            Reject

                        </button>

                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">

                        Review the simulation results before making a decision.

                    </p>

                </>

            )}


            {/* Refresh uncertain state */}

            {requiresRefresh && (

                <button

                    type="button"

                    disabled={busy}

                    onClick={handleReconcile}

                    className="w-full inline-flex items-center justify-center gap-2 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-lg px-4 py-3 text-sm disabled:opacity-50"

                >

                    <RefreshCw

                        size={16}

                        className={
                            reconciling ? "animate-spin" : ""
                        }

                    />

                    {reconciling

                        ? "Checking Saved State..."

                        : "Refresh Saved State"}

                </button>

            )}


            {/* Confirmation dialog */}

            {decision && (

                <RecoveryApprovalDialog

                    key={decision}

                    action={currentAction}

                    decision={decision}

                    submitting={submitting}

                    onConfirm={handleDecision}

                    onClose={() => {

                        if (!busyRef.current) {

                            setDecision(null);

                        }

                    }}

                />

            )}

        </div>

    );

}
