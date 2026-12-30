
import mongoose from "mongoose";

import RecoveryAction from "../models/RecoveryAction.js";
import Event from "../models/Event.js";


// Illustrative simulation assumptions.
// These are not guaranteed real-world improvements.

const IMPROVEMENT_FACTORS = {

    SCALE_SERVICE: {
        cpu: 0.75,
        memory: 0.90,
        latency: 0.80,
        errorRate: 0.70
    },

    RESTART_SERVICE: {
        cpu: 0.65,
        memory: 0.75,
        latency: 0.70,
        errorRate: 0.50
    },

    CLEAR_CACHE: {
        cpu: 0.90,
        memory: 1.00,
        latency: 0.75,
        errorRate: 0.90
    },

    ROLLBACK_DEPLOYMENT: {
        cpu: 0.90,
        memory: 1.00,
        latency: 0.80,
        errorRate: 0.50
    }

};


const simulateRecoveryAction = async (actionId) => {

    // 1. Validate recovery action ID.

    if (
        !mongoose.isObjectIdOrHexString(actionId)
    ) {
        throw new Error(
            "Invalid recovery action ID"
        );
    }


    // 2. Retrieve recovery action.

    const action =
        await RecoveryAction.findById(actionId).lean();

    if (!action) {
        throw new Error(
            "Recovery action not found"
        );
    }


    // 3. Validate action state.

    if (action.status !== "PROPOSED") {
        throw new Error(
            `Cannot simulate an action with status: ${action.status}`
        );
    }


    // 4. Retrieve latest metric evidence.

    const latestEvent = await Event.findOne({

        service: action.targetService,

        type: "metric"

    })
        .sort({ createdAt: -1 })
        .lean();

    if (!latestEvent) {
        throw new Error(
            "No metric evidence available for simulation"
        );
    }


    // 5. Capture baseline metrics.

    const beforeMetrics = {

        cpu: latestEvent.cpu,

        memory: latestEvent.memory,

        latency: latestEvent.latency,

        errorRate: latestEvent.errorRate

    };


    // 6. Validate metric values.

    const invalidMetrics = Object.values(
        beforeMetrics
    ).some(value =>
        !Number.isFinite(value) || value < 0
    );

    if (
        invalidMetrics ||
        beforeMetrics.cpu > 100 ||
        beforeMetrics.memory > 100 ||
        beforeMetrics.errorRate > 1
    ) {
        throw new Error(
            "Incomplete metric data or invalid metric values. Cannot simulate recovery action."
        );
    }


    // 7. Retrieve action-specific factors.

    const factors =
        IMPROVEMENT_FACTORS[action.actionType];

    if (!factors) {
        throw new Error(
            `Unsupported recovery action: ${action.actionType}`
        );
    }


    // 8. Calculate predicted metrics.

    const predictedAfterMetrics = {

        cpu: Number(
            (beforeMetrics.cpu * factors.cpu)
                .toFixed(2)
        ),

        memory: Number(
            (beforeMetrics.memory * factors.memory)
                .toFixed(2)
        ),

        latency: Number(
            (beforeMetrics.latency * factors.latency)
                .toFixed(2)
        ),

        errorRate: Number(
            (beforeMetrics.errorRate * factors.errorRate)
                .toFixed(4)
        )

    };


    // 9. Generate human-readable outcome.

    const expectedOutcome =

        `${action.actionType} simulation predicts ` +

        `CPU changing from ${beforeMetrics.cpu}% ` +
        `to ${predictedAfterMetrics.cpu}%, ` +

        `memory from ${beforeMetrics.memory}% ` +
        `to ${predictedAfterMetrics.memory}%, ` +

        `latency from ${beforeMetrics.latency}ms ` +
        `to ${predictedAfterMetrics.latency}ms, ` +

        `and error rate from ` +
        `${(beforeMetrics.errorRate * 100).toFixed(2)}% ` +
        `to ${(predictedAfterMetrics.errorRate * 100).toFixed(2)}%. ` +

        `These are illustrative estimates, not guaranteed results.`;


    // 10. Atomically persist simulation results.

    const updatedAction =
        await RecoveryAction.findOneAndUpdate(

            {
                _id: actionId,

                status: "PROPOSED",

                "simulation.status": "PENDING",

                "approval.decision": null
            },

            {
                $set: {

                    status: "AWAITING_APPROVAL",

                    "simulation.status":
                        "COMPLETED",

                    "simulation.beforeMetrics":
                        beforeMetrics,

                    "simulation.predictedAfterMetrics":
                        predictedAfterMetrics,

                    "simulation.expectedOutcome":
                        expectedOutcome,

                    "simulation.simulatedAt":
                        new Date()

                }
            },

            {
                returnDocument: "after",

                runValidators: true
            }

        );


    // 11. Handle concurrent state changes.

    if (!updatedAction) {

        const existingAction =
            await RecoveryAction.findById(actionId);

        if (!existingAction) {
            throw new Error(
                "Recovery action not found"
            );
        }

        throw new Error(
            `Cannot simulate an action with status: ${existingAction.status} or its current simulation state`
        );

    }


    return updatedAction;

};


export default simulateRecoveryAction;
