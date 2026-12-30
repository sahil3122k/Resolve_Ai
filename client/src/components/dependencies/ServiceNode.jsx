
import { memo } from "react";

import {
    Handle,
    Position
} from "@xyflow/react";

import {
    Server,
    AlertTriangle,
    Network
} from "lucide-react";

const IMPACT_STYLES = {
    SOURCE: {
        border: "border-red-500",
        background: "bg-red-950/60",
        text: "text-red-400",
        label: "Failure Source"
    },

    DIRECT: {
        border: "border-orange-500",
        background: "bg-orange-950/50",
        text: "text-orange-400",
        label: "Direct Impact"
    },

    INDIRECT: {
        border: "border-yellow-500",
        background: "bg-yellow-950/40",
        text: "text-yellow-400",
        label: "Indirect Impact"
    },

    UNAFFECTED: {
        border: "border-slate-600",
        background: "bg-[#111c30]",
        text: "text-slate-400",
        label: "Outside Blast Radius"
    },

    UNKNOWN: {
        border: "border-slate-600",
        background: "bg-[#111c30]",
        text: "text-slate-400",
        label: "Impact Not Evaluated"
    }
};

function ServiceNode({ data }) {
    const style =
        IMPACT_STYLES[data.impact] ||
        IMPACT_STYLES.UNKNOWN;

    const Icon =
        data.impact === "SOURCE"
            ? AlertTriangle
            : Server;

    return (
        <div
            className={`w-[230px] rounded-xl border-2 p-4 shadow-lg
                ${style.border}
                ${style.background}`}
        >

            <Handle
                type="target"
                position={Position.Top}
                isConnectable={false}
            />

            <div className="flex items-center gap-3">

                <div className="bg-slate-800/70 rounded-lg p-2">
                    <Icon
                        size={22}
                        className={style.text}
                    />
                </div>

                <div>
                    <p className="text-sm font-semibold text-white">
                        {data.service}
                    </p>

                    <p className={`text-[11px] mt-1 ${style.text}`}>
                        {style.label}
                    </p>
                </div>

            </div>

            <div className="border-t border-slate-700/60 mt-4 pt-3">

                <div className="flex items-center gap-2 text-[11px] text-slate-400">

                    <Network size={13} />

                    <span>
                        {data.dependencyCount} dependencies
                    </span>

                </div>

                <p className="text-[11px] text-slate-500 mt-1">
                    {data.dependentCount} dependents
                </p>

            </div>

            <Handle
                type="source"
                position={Position.Bottom}
                isConnectable={false}
            />

        </div>
    );
}

export default memo(ServiceNode);
