
const LEGEND = [
    {
        label: "Failure Source",
        color: "bg-red-500"
    },
    {
        label: "Direct Impact",
        color: "bg-orange-500"
    },
    {
        label: "Indirect Impact",
        color: "bg-yellow-500"
    },
    {
        label: "Outside Blast Radius / Not Evaluated",
        color: "bg-slate-500"
    }
];

export default function GraphLegend() {
    return (
        <div className="flex flex-wrap gap-x-6 gap-y-3">

            {LEGEND.map(item => (
                <div
                    key={item.label}
                    className="flex items-center gap-2"
                >

                    <span
                        className={`w-3 h-3 rounded-full ${item.color}`}
                    />

                    <span className="text-xs text-slate-400">
                        {item.label}
                    </span>

                </div>
            ))}

        </div>
    );
}
