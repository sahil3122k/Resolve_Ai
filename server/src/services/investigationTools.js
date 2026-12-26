import {
    calculateBlastRadius
} from "./dependencyGraphService.js";
import Event from "../models/Event.js";

const MAX_TOOL_EVENTS = 20;

export const createInvestigationTools = (incident) => {
    if (!incident) {
        throw new Error("Incident is required");
    }

    // The model can only access services belonging to this incident.
    const allowedServices = [
        ...new Set([
            incident.service,
            ...(incident.affectedServices || [])
        ].filter(Boolean))
    ];

    const windowStart = new Date(
        new Date(incident.firstDetectedAt).getTime()
        - 10 * 60 * 1000
    );

    const windowEnd = new Date(
        new Date(incident.lastDetectedAt).getTime()
        + 60 * 1000
    );

    // Tool declarations Gemini can understand.
    const declarations = [
        {
            name: "get_incident_details",
            description:
                "Retrieve the current incident details, severity, status, " +
                "affected services and detection timestamps.",
            parametersJsonSchema: {
                type: "object",
                properties: {},
                required: []
            }
        },
        {
            name: "get_recent_events",
            description:
                "Retrieve recent stored events for an affected service " +
                "within the incident evidence time window.",
            parametersJsonSchema: {
                type: "object",
                properties: {
                    service: {
                        type: "string",
                        description:
                            "An affected service name belonging to this incident."
                    }
                },

                required: ["service"]
            }
        },{
    name: "analyze_blast_radius",
    description:
        "Calculate the direct and indirect service impact if an affected service fails. This is a read-only dependency analysis. Do not claim that services are actually down based only on this calculation.",
    parametersJsonSchema: {
        type: "object",
        properties: {
            service: {
                type: "string",
                description:
                    "The affected service whose potential failure impact should be calculated."
            }
        },
        required: ["service"]
    }
}
    ];

    // Backend-controlled execution. Never execute arbitrary model code.
    const execute = async (name, args = {}) => {
        switch (name) {
            case "get_incident_details":
                return {
                    id: String(incident._id),
                    title: incident.title,
                    service: incident.service,
                    severity: incident.severity,
                    status: incident.status,
                    anomalyCount: incident.anomalyCount,
                    affectedServices: allowedServices,
                    firstDetectedAt: incident.firstDetectedAt,
                    lastDetectedAt: incident.lastDetectedAt
                };

            case "get_recent_events": {
                const service = args.service;

                if (
                    typeof service !== "string" ||
                    !allowedServices.includes(service)
                ) {
                    throw new Error(
                        "Requested service is not part of this incident"
                    );
                }

                const events = await Event.find({
                    service,
                    createdAt: {
                        $gte: windowStart,
                        $lte: windowEnd
                    }
                })
                    .sort({ createdAt: -1 })
                    .limit(MAX_TOOL_EVENTS)
                    .lean();

                return events.reverse().map(event => ({
                    id: String(event._id),
                    service: event.service,
                    type: event.type,
                    level: event.level,
                    message: event.message,
                    metrics: {
                        cpu: event.cpu ?? null,
                        memory: event.memory ?? null,
                        latency: event.latency ?? null,
                        errorRate: event.errorRate ?? null
                    },
                    anomaly: {
                        detected: event.anomaly?.detected ?? null,
                        score: event.anomaly?.score ?? null
                    },
                    observedAt: event.createdAt
                }));
            }
            case "analyze_blast_radius": {
    const service = args.service;

    if (
        typeof service !== "string" ||
        !allowedServices.includes(service)
    ) {
        throw new Error(
            "Requested service is not part of this incident"
        );
    }

    return calculateBlastRadius(service);
}

            default:
                throw new Error("Unknown investigation tool");
        }
    };

    return {
        declarations,
        execute
    };
};
