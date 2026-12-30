
import {
    Cpu,
    MemoryStick,
    Timer,
    AlertTriangle,
    ArrowRight,
    FlaskConical
} from "lucide-react";


const METRICS = [

    {
        key: "cpu",
        label: "CPU Utilization",
        unit: "%",
        multiplier: 1,
        icon: Cpu
    },

    {
        key: "memory",
        label: "Memory Utilization",
        unit: "%",
        multiplier: 1,
        icon: MemoryStick
    },

    {
        key: "latency",
        label: "Latency",
        unit: " ms",
        multiplier: 1,
        icon: Timer
    },

    {
        key: "errorRate",
        label: "Error Rate",
        unit: "%",
        multiplier: 100,
        icon: AlertTriangle
    }

];


function formatMetric(value, multiplier, unit) {

    if (!Number.isFinite(value)) {
        return "N/A";
    }

    return `${Number(
        (value * multiplier).toFixed(2)
    )}${unit}`;

}


function MetricComparison({

    label,
    before,
    after,
    multiplier,
    unit,
    icon: Icon

}) {

    const valid =
        Number.isFinite(before) &&
        Number.isFinite(after) &&
        before >= 0 &&
        after >= 0;

    const reduction =
        valid && before > 0
            ? ((before - after) / before) * 100
            : null;

    const scale =
        valid
            ? Math.max(before, after, 0.000001)
            : 1;

    const beforeWidth =
        valid ? (before / scale) * 100 : 0;

    const afterWidth =
        valid ? (after / scale) * 100 : 0;

    const improved = valid && after < before;

    const worsened = valid && after > before;

    return (

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">

            <div className="flex items-center justify-between gap-3">

                <div className="flex items-center gap-2">

                    <Icon
                        size={17}
                        className="text-blue-400"
                    />

                    <p className="text-xs text-slate-400">
                        {label}
                    </p>

                </div>

                {reduction !== null && (

                    <span
                        className={`text-xs font-medium ${
                            improved
                                ? "text-emerald-400"
                                : worsened
                                    ? "text-red-400"
                                    : "text-slate-400"
                        }`}
                    >

                        {Math.abs(reduction).toFixed(1)}%

                        {" "}

                        {improved
                            ? "reduction"
                            : worsened
                                ? "increase"
                                : "change"}

                    </span>

                )}

            </div>

            <div className="flex items-center gap-3 mt-4">

                <span className="text-lg font-semibold text-slate-300">

                    {formatMetric(
                        before,
                        multiplier,
                        unit
                    )}

                </span>

                <ArrowRight
                    size={16}
                    className="text-slate-500"
                />

                <span
                    className={`text-lg font-semibold ${
                        improved
                            ? "text-emerald-400"
                            : worsened
                                ? "text-red-400"
                                : "text-slate-300"
                    }`}
                >

                    {formatMetric(
                        after,
                        multiplier,
                        unit
                    )}

                </span>

            </div>

            <div className="space-y-2 mt-4">

                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">

                    <div
                        className="h-full bg-slate-500 rounded-full"
                        style={{
                            width: `${beforeWidth}%`
                        }}
                    />

                </div>

                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">

                    <div
                        className={`h-full rounded-full ${
                            improved
                                ? "bg-emerald-500"
                                : worsened
                                    ? "bg-red-500"
                                    : "bg-slate-500"
                        }`}
                        style={{
                            width: `${afterWidth}%`
                        }}
                    />

                </div>

            </div>

        </div>

    );

}


export default function SimulationResults({ simulation }) {

    if (simulation?.status !== "COMPLETED") {

        return (

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">

                <p className="text-sm text-slate-400">

                    {simulation?.status === "FAILED"
                        ? "Recovery simulation failed."
                        : "Recovery simulation has not been completed."}

                </p>

            </div>

        );

    }

    const before = simulation.beforeMetrics || {};

    const after = simulation.predictedAfterMetrics || {};

    return (

        <section className="space-y-4">

            <div className="flex items-center gap-2">

                <FlaskConical
                    size={19}
                    className="text-blue-400"
                />

                <h3 className="text-sm font-semibold text-white">

                    Recovery Simulation Results

                </h3>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {METRICS.map(metric => (

                    <MetricComparison

                        key={metric.key}

                        label={metric.label}

                        before={before[metric.key]}

                        after={after[metric.key]}

                        multiplier={metric.multiplier}

                        unit={metric.unit}

                        icon={metric.icon}

                    />

                ))}

            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400">

                <span className="flex items-center gap-2">

                    <span className="w-3 h-3 bg-slate-500 rounded-sm" />

                    Baseline

                </span>

                <span>

                    Second bar: predicted outcome

                </span>

            </div>

            <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">

                <p className="text-xs font-medium text-blue-400">

                    Expected Outcome

                </p>

                <p className="text-sm text-slate-300 mt-2 leading-relaxed">

                    {simulation.expectedOutcome ||
                        "No outcome description available."}

                </p>

            </div>

            <p className="text-xs text-slate-500 leading-relaxed">

                These results are rule-based simulation estimates,
                not guaranteed improvements or measured recovery outcomes.

            </p>

        </section>

    );

}
