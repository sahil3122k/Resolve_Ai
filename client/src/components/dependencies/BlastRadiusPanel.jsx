
import {
    AlertTriangle,
    Network,
    RefreshCw
} from "lucide-react";

function ImpactList({
    title,
    services,
    color
}) {
    return (
        <div className="space-y-3">

            <h3 className="text-sm font-medium text-slate-300">
                {title}
            </h3>

            {services.length === 0 ? (
                <p className="text-xs text-slate-500">
                    No potentially impacted services.
                </p>
            ) : (
                services.map(service => (
                    <div
                        key={service}
                        className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-lg p-3"
                    >

                        <AlertTriangle
                            size={17}
                            className={color}
                        />

                        <span className="text-sm text-white">
                            {service}
                        </span>

                    </div>
                ))
            )}

        </div>
    );
}

export default function BlastRadiusPanel({
    selectedService,
    blastRadius,
    totalServices,
    loading,
    error
}) {
    const direct =
        blastRadius?.directAffected || [];

    const indirect =
        blastRadius?.indirectAffected || [];

    const affected =
        blastRadius?.blastRadiusCount || 0;

    const possibleAffected =
        Math.max(totalServices - 1, 0);

    const percentage =
        possibleAffected > 0
            ? Math.min(
                100,
                (affected / possibleAffected) * 100
            )
            : 0;

    return (
        <section className="bg-[#111c30] border border-slate-800 rounded-xl p-5 space-y-6">

            <div className="flex items-center gap-3">

                <Network
                    size={22}
                    className="text-blue-400"
                />

                <h2 className="text-lg font-semibold text-white">
                    Blast Radius Analysis
                </h2>

            </div>

            {!selectedService && (
                <p className="text-sm text-slate-400">
                    Select a service to begin analysis.
                </p>
            )}

            {selectedService && (
                <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4">

                    <p className="text-xs text-slate-400">
                        Simulated Failure Source
                    </p>

                    <p className="text-sm font-semibold text-red-400 mt-2">
                        {selectedService}
                    </p>

                </div>
            )}

            {loading && (
                <div className="flex items-center gap-3 py-6">

                    <RefreshCw
                        size={20}
                        className="animate-spin text-blue-400"
                    />

                    <p className="text-sm text-slate-400">
                        Calculating blast radius...
                    </p>

                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm text-red-300"
                >
                    {error}
                </div>
            )}

            {!loading && !error && blastRadius && (
                <>

                    <div className="grid grid-cols-2 gap-3">

                        <div className="bg-slate-900/60 rounded-lg p-4">

                            <p className="text-xs text-slate-400">
                                Direct Impact
                            </p>

                            <p className="text-2xl font-semibold text-orange-400 mt-2">
                                {direct.length}
                            </p>

                        </div>

                        <div className="bg-slate-900/60 rounded-lg p-4">

                            <p className="text-xs text-slate-400">
                                Indirect Impact
                            </p>

                            <p className="text-2xl font-semibold text-yellow-400 mt-2">
                                {indirect.length}
                            </p>

                        </div>

                    </div>

                    <ImpactList
                        title="Directly Impacted Services"
                        services={direct}
                        color="text-orange-400"
                    />

                    <ImpactList
                        title="Indirectly Impacted Services"
                        services={indirect}
                        color="text-yellow-400"
                    />

                    <div className="border-t border-slate-800 pt-5">

                        <p className="text-xs text-slate-400">
                            Potentially Impacted Services
                        </p>

                        <div className="flex items-center justify-between mt-3">

                            <p className="text-2xl font-semibold text-white">
                                {affected} / {possibleAffected}
                            </p>

                            <p className="text-sm text-orange-400">
                                {percentage.toFixed(1)}%
                            </p>

                        </div>

                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-4">

                            <div
                                className="h-full bg-orange-500 rounded-full transition-all"
                                style={{
                                    width: `${percentage}%`
                                }}
                            />

                        </div>

                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                        Potential impact is calculated from
                        configured service dependencies.
                        It does not confirm an actual outage.
                    </p>

                </>
            )}

        </section>
    );
}
