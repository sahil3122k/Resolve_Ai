const RISK_STYLES = {

    LOW:
        "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",

    MEDIUM:
        "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",

    HIGH:
        "bg-red-500/10 text-red-400 border-red-500/20"

};

export default function RiskBadge({ risk }) {

    const style =
        RISK_STYLES[risk] ||
        "bg-slate-500/10 text-slate-400 border-slate-500/20";

    return (

        <span
            className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-medium ${style}`}
        >

            {risk || "UNKNOWN"} RISK

        </span>

    );

}
