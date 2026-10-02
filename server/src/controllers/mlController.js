import Event from "../models/Event.js";

import {
    trainModel
} from "../services/mlService.js";


const trainMLModel = async (
    req,
    res,
    next
) => {
    try {
        const events = await Event.find({
            type: "metric",
            cpu: { $exists: true },
            memory: { $exists: true },
            latency: { $exists: true },
            errorRate: { $exists: true }
        })
            .sort({
                createdAt: -1
            })
            .limit(1000)
            .lean();

        if (events.length < 10) {
            return res.status(400).json({
                success: false,
                message:
                    "At least 10 metric events are required for ML training",
                availableSamples: events.length
            });
        }

        const samples = events.map(
            (event) => ({
                cpu: event.cpu,
                memory: event.memory,
                latency: event.latency,
                errorRate: event.errorRate
            })
        );

        const result = await trainModel(
            samples
        );

        return res.status(200).json({
            success: true,
            message:
                "ML model trained successfully",
            samplesUsed: samples.length,
            mlService: result
        });
    } catch (error) {
        next(error);
    }
};


export {
    trainMLModel
};