const STATUS_STYLES = {

    PROPOSED:
        "bg-blue-500/10 text-blue-400 border-blue-500/20",

    SIMULATED:
        "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",

    AWAITING_APPROVAL:
        "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",

    APPROVED:
        "bg-purple-500/10 text-purple-400 border-purple-500/20",

    REJECTED:
        "bg-red-500/10 text-red-400 border-red-500/20",

    EXECUTED:
        "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

    FAILED:
        "bg-red-500/10 text-red-400 border-red-500/20"

};

export default function RecoveryStatusBadge({ status }) {

    const style =
        STATUS_STYLES[status] ||
        "bg-slate-500/10 text-slate-400 border-slate-500/20";

    return (

        <span
            className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-medium ${style}`}
        >

            {(status || "UNKNOWN").replaceAll("_", " ")}

        </span>

    );

}
