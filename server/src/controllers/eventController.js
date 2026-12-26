
import Event from "../models/Event.js";

import {
    processAnomalousEvent
} from "../services/incidentService.js";

import {
    detectAnomaly
} from "../services/mlService.js";


const createEvent = async (req, res, next) => {
    try {
        // STEP 1: Save the event first.
        const event = await Event.create(req.body);

        // STEP 2: Check whether this event has all ML features.
        const isMLReady =
            event.type === "metric" &&
            typeof event.cpu === "number" &&
            typeof event.memory === "number" &&
            typeof event.latency === "number" &&
            typeof event.errorRate === "number";

        if (isMLReady) {
            try {
                // STEP 3: Send metrics to the Python ML service.
                const mlResult = await detectAnomaly({
                    cpu: event.cpu,
                    memory: event.memory,
                    latency: event.latency,
                    errorRate: event.errorRate
                });

                // STEP 4: Extract the first prediction.
                const result = mlResult.results?.[0];

                if (!result) {
                    throw new Error(
                        "ML service returned no anomaly result"
                    );
                }

                // STEP 5: Save the ML result.
                event.anomaly = {
                    status: "analyzed",
                    detected: result.anomaly,
                    score: result.score,
                    prediction: result.prediction,
                    modelVersion: "isolation-forest-v1",
                    analyzedAt: new Date()
                };

                await event.save();

                console.log(
                    `[ML] ${event.service}: anomaly=${result.anomaly}, prediction=${result.prediction}`
                );

            } catch (mlError) {
                // ML failure must not delete the original event.
                event.anomaly = {
                    status: "failed",
                    error: mlError.message
                };

                await event.save();

                console.error(
                    `[ML] Anomaly detection failed: ${mlError.message}`
                );
            }

            // STEP 6: Create/update an incident only after
            // successful anomaly analysis.
            if (
                event.anomaly.status === "analyzed" &&
                event.anomaly.detected === true
            ) {
                await processAnomalousEvent(event);

                console.log(
                    `[INCIDENT] Processed anomaly for ${event.service}`
                );
            }
        }

        // STEP 7: Return the saved event.
        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: event
        });

    } catch (error) {
        next(error);
    }
};


const getEvents = async (req, res, next) => {
    try {
        const events = await Event.find()
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            success: true,
            count: events.length,
            data: events
        });

    } catch (error) {
        next(error);
    }
};


export {
    createEvent,
    getEvents
};
