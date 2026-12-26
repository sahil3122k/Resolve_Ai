
import Event from "../models/Event.js";

const MAX_EVIDENCE_EVENTS = 100;

const collectIncidentEvidence = async (incident) => {
    if (!incident) {
        throw new Error("Incident is required");
    }

    const services = [
        ...new Set([
            incident.service,
            ...(incident.affectedServices || [])
        ].filter(Boolean))
    ];

    if (!services.length) {
        throw new Error("No affected services found");
    }

    const firstDetectedAt = new Date(
        incident.firstDetectedAt
    );

    const lastDetectedAt = new Date(
        incident.lastDetectedAt
    );

    if (
        Number.isNaN(firstDetectedAt.getTime()) ||
        Number.isNaN(lastDetectedAt.getTime())
    ) {
        throw new Error("Invalid incident timestamps");
    }

    // Include 10 minutes before the first detection
    // to capture potentially relevant preceding events.
    const windowStart = new Date(
        firstDetectedAt.getTime() - 10 * 60 * 1000
    );

    // Include a small buffer after the last detection.
    const windowEnd = new Date(
        lastDetectedAt.getTime() + 60 * 1000
    );

    const events = await Event.find({
        service: { $in: services },
        createdAt: {
            $gte: windowStart,
            $lte: windowEnd
        }
    })
        .sort({ createdAt: -1 })
        .limit(MAX_EVIDENCE_EVENTS)
        .lean();

    // Return events in chronological order.
    events.reverse();

    const evidence = events.map((event) => ({
        source: "EVENT",
        eventId: event._id,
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
            status: event.anomaly?.status ?? "pending",
            detected: event.anomaly?.detected ?? null,
            score: event.anomaly?.score ?? null,
            prediction: event.anomaly?.prediction ?? null
        },
        observedAt: event.createdAt
    }));

    return {
        incident: {
            id: incident._id,
            title: incident.title,
            service: incident.service,
            severity: incident.severity,
            status: incident.status,
            anomalyCount: incident.anomalyCount,
            affectedServices: services,
            firstDetectedAt: incident.firstDetectedAt,
            lastDetectedAt: incident.lastDetectedAt
        },

        collection: {
            totalEvents: evidence.length,
            windowStart,
            windowEnd,
            truncated: evidence.length === MAX_EVIDENCE_EVENTS
        },

        evidence
    };
};

export default collectIncidentEvidence;
