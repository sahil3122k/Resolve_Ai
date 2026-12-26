import Incident from "../models/Incident.js";


import {
    calculateSeverity
} from "./severityService.js";


const INCIDENT_DEDUP_WINDOW_MS =
    10 * 60 * 1000;


/**
 * Create or update an incident from
 * an anomalous metric event.
 */
const processAnomalousEvent = async (
    event
) => {

    if (!event.anomaly?.detected) {
        return null;
    }


    const detectedAt =
        event.createdAt || new Date();


    const severity = calculateSeverity({
        cpu: event.cpu,
        memory: event.memory,
        latency: event.latency,
        errorRate: event.errorRate,
        anomalyDetected: true
    });


    const windowStart = new Date(
        detectedAt.getTime() -
        INCIDENT_DEDUP_WINDOW_MS
    );


    const existingIncident =
        await Incident.findOne({
            service: event.service,

            status: {
                $in: [
                    "OPEN",
                    "INVESTIGATING",
                    "MITIGATED"
                ]
            },

            lastDetectedAt: {
                $gte: windowStart
            }
        }).sort({
            lastDetectedAt: -1
        });


    if (existingIncident) {

        existingIncident.anomalyCount += 1;

        existingIncident.lastDetectedAt =
            detectedAt;


        const severityRank = {
            LOW: 1,
            MEDIUM: 2,
            HIGH: 3,
            CRITICAL: 4
        };


        if (
            severityRank[severity] >
            severityRank[
                existingIncident.severity
            ]
        ) {
            existingIncident.severity =
                severity;
        }


        if (
            !existingIncident.affectedServices
                .includes(event.service)
        ) {
            existingIncident.affectedServices.push(
                event.service
            );
        }


        await existingIncident.save();

        return existingIncident;
    }


    const incident =
        await Incident.create({
            title:
                `Anomaly detected in ${event.service}`,

            service:
                event.service,

            severity,

            status: "OPEN",

            source: "ML_ANOMALY",

            anomalyCount: 1,

            affectedServices: [
                event.service
            ],

            firstDetectedAt:
                detectedAt,

            lastDetectedAt:
                detectedAt,

            metadata: {
                eventId: event._id,
                anomalyScore:
                    event.anomaly?.score,
                prediction:
                    event.anomaly?.prediction
            }
        });


    return incident;
};


export {
    processAnomalousEvent
};