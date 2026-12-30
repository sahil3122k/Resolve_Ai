
import {
    useState,
    useRef,
    useEffect
} from "react";

import {
    FlaskConical,
    RefreshCw,
    AlertTriangle,
    CheckCircle2
} from "lucide-react";

import {
    simulateRecoveryAction,
    getRecoveryActionById
} from "../../services/api";


export default function RecoverySimulationControl({

    action,
    onUpdated

}) {

    const [simulating, setSimulating] =
        useState(false);

    const [reconciling, setReconciling] =
        useState(false);

    const [requiresRefresh, setRequiresRefresh] =
        useState(false);

    const [error, setError] =
        useState(null);

    const [message, setMessage] =
        useState(null);

    const [latestAction, setLatestAction] =
        useState(null);

    const busyRef = useRef(false);

    const mountedRef = useRef(false);


    // Track component lifecycle.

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


    const busy = simulating || reconciling;


    // Execute simulation request.

    async function handleSimulate() {

        if (
            busyRef.current ||
            requiresRefresh ||
            currentAction.status !== "PROPOSED"
        ) {
            return;
        }

        busyRef.current = true;

        setSimulating(true);

        setError(null);

        setMessage(null);

        try {

            const response =
                await simulateRecoveryAction(
                    action._id
                );

            const updatedAction =
                response.data?.data;

            if (
                response.data?.success !== true ||
                updatedAction?._id !== action._id ||
                updatedAction?.status !==
                    "AWAITING_APPROVAL" ||
                updatedAction?.simulation?.status !==
                    "COMPLETED"
            ) {

                throw new Error(
                    "Unexpected simulation response"
                );

            }

            if (!mountedRef.current) return;

            setLatestAction(updatedAction);

            setMessage(
                "Recovery simulation completed successfully. Human approval is now required."
            );

            onUpdated?.(updatedAction);

        } catch (err) {

            if (!mountedRef.current) return;

            setRequiresRefresh(true);

            setError(
                "Simulation request failed or its outcome is uncertain. Refresh the saved action before retrying."
            );

            console.error(
                "Recovery simulation error:",
                err
            );

        } finally {

            busyRef.current = false;

            if (mountedRef.current) {

                setSimulating(false);

            }

        }

    }


    // Retrieve persisted state after an uncertain request.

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
                    "Invalid saved recovery action"
                );

            }

            if (!mountedRef.current) return;

            setLatestAction(savedAction);

            setRequiresRefresh(false);

            if (
                savedAction.simulation?.status ===
                "COMPLETED"
            ) {

                setMessage(
                    "Saved simulation results were found. Recovery state has been refreshed."
                );

            } else {

                setMessage(
                    `Saved recovery state: ${savedAction.status}. Review the current state before continuing.`
                );

            }

            onUpdated?.(savedAction);

        } catch (err) {

            if (mountedRef.current) {

                setError(
                    "Unable to verify the saved recovery state. Please refresh again."
                );

            }

            console.error(
                "Recovery state refresh error:",
                err
            );

        } finally {

            busyRef.current = false;

            if (mountedRef.current) {

                setReconciling(false);

            }

        }

    }


    // Hide controls for actions that cannot be simulated.

    if (
        currentAction.status !== "PROPOSED" &&
        !requiresRefresh &&
        !message &&
        !busy
    ) {

        return null;

    }


    return (

        <div className="border-t border-slate-800 px-5 py-4 space-y-3">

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


            {currentAction.status === "PROPOSED" &&
                !requiresRefresh && (

                <button

                    type="button"

                    onClick={handleSimulate}

                    disabled={busy}

                    className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-4 py-3 text-sm font-medium text-white transition"

                >

                    {simulating

                        ? <RefreshCw
                            size={17}
                            className="animate-spin"
                        />

                        : <FlaskConical size={17} />

                    }

                    {simulating

                        ? "Simulating Recovery..."

                        : "Simulate Recovery"

                    }

                </button>

            )}


            {requiresRefresh && (

                <button

                    type="button"

                    onClick={handleReconcile}

                    disabled={busy}

                    className="w-full inline-flex items-center justify-center gap-2 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-lg px-4 py-3 text-sm disabled:opacity-50"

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

                        : "Refresh Saved State"

                    }

                </button>

            )}


            {currentAction.status === "PROPOSED" && (

                <p className="text-xs text-slate-500 leading-relaxed">

                    Simulation estimates the potential impact of
                    recovery. It does not modify real infrastructure.

                </p>

            )}

        </div>

    );

}
