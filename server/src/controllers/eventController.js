import Event from "../models/Event.js";

import {
    detectAnomaly
} from "../services/mlService.js";


const createEvent = async (
    req,
    res,
    next
) => {
    try {
        /*
         * 1. Save telemetry first.
         *
         * This is important because ML failure
         * must not cause telemetry loss.
         */
        const event = await Event.create(
            req.body
        );


        /*
         * 2. Only metric events containing
         *    all ML features are eligible
         *    for anomaly detection.
         */
        const isMLReady =
            event.type === "metric" &&
            typeof event.cpu === "number" &&
            typeof event.memory === "number" &&
            typeof event.latency === "number" &&
            typeof event.errorRate === "number";


        if (isMLReady) {
            try {
    event.anomaly.status = "pending";

    await event.save();

    const mlResult = await detectAnomaly({
        cpu: event.cpu,
        memory: event.memory,
        latency: event.latency,
        errorRate: event.errorRate
    });

    const result = mlResult.results?.[0];

    if (!result) {
        throw new Error(
            "ML service returned no anomaly result"
        );
    }

    event.anomaly = {
        status: "analyzed",
        detected: result.anomaly,
        score: result.score,
        prediction: result.prediction,
        modelVersion: "isolation-forest-v1",
        analyzedAt: new Date()
    };

    await event.save();

} catch (mlError) {

    event.anomaly = {
        status: "failed",
        error: mlError.message
    };

    await event.save();

    console.error(
        `[ML] Anomaly detection failed: ${mlError.message}`
    );
}


        }
   

            
       


        return res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: event
        });
    } catch (error) {
        next(error);
    }
};


const getEvents = async (
    req,
    res,
    next
) => {
    try {
        const events = await Event.find()
            .sort({
                createdAt: -1
            })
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