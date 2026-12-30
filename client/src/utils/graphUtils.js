
import { MarkerType } from "@xyflow/react";

const SERVICE_POSITIONS = {
    "api-gateway": { x: 300, y: 30 },
    "order-service": { x: 100, y: 220 },
    "auth-service": { x: 500, y: 220 },
    "payment-service": { x: 0, y: 410 },
    "inventory-service": { x: 300, y: 410 }
};

export const IMPACT_COLORS = {
    SOURCE: "#ef4444",
    DIRECT: "#f97316",
    INDIRECT: "#eab308",
    UNAFFECTED: "#64748b",
    UNKNOWN: "#64748b"
};

export function getImpactType(
    service,
    selectedService,
    blastRadius
) {
    if (service === selectedService) {
        return "SOURCE";
    }

    if (
        !blastRadius ||
        blastRadius.failedService !== selectedService
    ) {
        return "UNKNOWN";
    }

    if (
        blastRadius.directAffected?.includes(service)
    ) {
        return "DIRECT";
    }

    if (
        blastRadius.indirectAffected?.includes(service)
    ) {
        return "INDIRECT";
    }

    return "UNAFFECTED";
}

export function buildGraphElements(
    graph,
    selectedService,
    blastRadius
) {
    const knownServices = new Set(
        graph.map(item => item.service)
    );

    const nodes = graph.map((item, index) => ({
        id: item.service,

        type: "serviceNode",

        position:
            SERVICE_POSITIONS[item.service] || {
                x: 850 + (index % 3) * 300,
                y: Math.floor(index / 3) * 190
            },

        data: {
            service: item.service,

            dependencyCount:
                item.dependencies?.length || 0,

            dependentCount:
                item.dependents?.length || 0,

            impact: getImpactType(
                item.service,
                selectedService,
                blastRadius
            )
        }
    }));

    const edges = graph.flatMap(item =>
        (item.dependencies || [])
            .filter(dependency =>
                knownServices.has(dependency)
            )
            .map(dependency => {

                const sourceImpact = getImpactType(
                    item.service,
                    selectedService,
                    blastRadius
                );

                const targetImpact = getImpactType(
                    dependency,
                    selectedService,
                    blastRadius
                );

                const highlighted =
                    ["DIRECT", "INDIRECT"].includes(
                        sourceImpact
                    ) &&
                    ["SOURCE", "DIRECT", "INDIRECT"].includes(
                        targetImpact
                    );

                const color = highlighted
                    ? "#f97316"
                    : "#475569";

                return {
                    id: `${item.service}->${dependency}`,

                    source: item.service,

                    target: dependency,

                    type: "smoothstep",

                    animated: highlighted,

                    markerEnd: {
                        type: MarkerType.ArrowClosed,
                        color
                    },

                    style: {
                        stroke: color,
                        strokeWidth: highlighted ? 2.5 : 1.5
                    }
                };
            })
    );

    return { nodes, edges };
}
