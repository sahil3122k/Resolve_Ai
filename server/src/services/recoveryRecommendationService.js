
import Event from "../models/Event.js";

const generateRecoveryRecommendations = async (incident) => {
    if (!incident) {
        throw new Error("Incident is required");
    }

    const service = incident.service;

    // Collect events around the incident detection window.
    const windowStart = new Date(
        new Date(incident.firstDetectedAt).getTime() -
        10 * 60 * 1000
    );

    const windowEnd = new Date(
        new Date(incident.lastDetectedAt).getTime() +
        60 * 1000
    );

    const events = await Event.find({
        service,
        createdAt: {
            $gte: windowStart,
            $lte: windowEnd
        }
    })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean();

    if (events.length === 0) {
        return {
            incidentId: String(incident._id),
            service,
            recommendations: [],
            message: "Insufficient event evidence for recovery recommendations"
        };
    }

    // Extract metric events that contain numeric measurements.
    const metricEvents = events.filter(
        event =>
            event.type === "metric" &&
            (
                typeof event.cpu === "number" ||
                typeof event.memory === "number" ||
                typeof event.latency === "number" ||
                typeof event.errorRate === "number"
            )
    );

    const latestMetric = metricEvents[0];

    const recommendations = [];

    // Rule 1: Resource saturation.
    if (
        latestMetric &&
        (
            latestMetric.cpu >= 90 ||
            latestMetric.memory >= 90
        )
    ) {
        recommendations.push({
            actionType: "SCALE_SERVICE",
            targetService: service,
            riskLevel: "MEDIUM",
            description:
                `Increase available capacity for ${service}.`,
            rationale:
                `Resource saturation detected. CPU: ${latestMetric.cpu ?? "unknown"}%, Memory: ${latestMetric.memory ?? "unknown"}%.`,
            parameters: {
                reason: "RESOURCE_SATURATION"
            }
        });
    }

    // Rule 2: High error rate following a deployment.
    const deploymentDetected = events.some(
        event => event.type === "deployment"
    );

    if (
        latestMetric &&
        latestMetric.errorRate >= 0.2 &&
        deploymentDetected
    ) {
        recommendations.push({
            actionType: "ROLLBACK_DEPLOYMENT",
            targetService: service,
            riskLevel: "HIGH",
            description:
                `Evaluate rollback of the recent deployment for ${service}.`,
            rationale:
                `High error rate (${(latestMetric.errorRate * 100).toFixed(1)}%) and a deployment event were observed in the incident window. This correlation does not prove the deployment caused the incident.`,
            parameters: {
                reason: "ERROR_RATE_AFTER_DEPLOYMENT"
            }
        });
    }

    return {
        incidentId: String(incident._id),
        service,
        analyzedEvents: events.length,
        recommendations,
        message: recommendations.length > 0
            ? "Recovery recommendations generated"
            : "No evidence-backed recovery action could be recommended"
    };
};

export default generateRecoveryRecommendations;
