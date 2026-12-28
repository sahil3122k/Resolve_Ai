import mongoose from "mongoose";
import RecoveryAction from "../models/RecoveryAction.js";
import Event from "../models/Event.js";

// These percentages are illustrative simulation assumptions,
// NOT guaranteed real-world improvements.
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

    // 1. Validate ID
    if (!mongoose.Types.ObjectId.isValid(actionId)) {
        throw new Error("Invalid recovery action ID");
    }

    // 2. Find recovery action
    const action = await RecoveryAction.findById(actionId);

    if (!action) {
        throw new Error("Recovery action not found");
    }

    // 3. Only proposed actions can be simulated
    if (action.status !== "PROPOSED") {
        throw new Error(
            `Cannot simulate an action with status: ${action.status}`
        );
    }

    // 4. Find the latest metric event for the target service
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

    // 5. Capture current metrics
    const beforeMetrics = {
        cpu: latestEvent.cpu,
        memory: latestEvent.memory,
        latency: latestEvent.latency,
        errorRate: latestEvent.errorRate
    };

    // 6. Check that all metrics are available
    const hasMissingMetrics = Object.values(beforeMetrics)
        .some(value => typeof value !== "number");

    if (hasMissingMetrics) {
        throw new Error(
            "Incomplete metric data. Cannot simulate recovery action."
        );
    }

    // 7. Get simulation factors
    const factors = IMPROVEMENT_FACTORS[action.actionType];

    if (!factors) {
        throw new Error(
            `Unsupported recovery action: ${action.actionType}`
        );
    }

    // 8. Calculate predicted metrics
    const predictedAfterMetrics = {
        cpu: Number((beforeMetrics.cpu * factors.cpu).toFixed(2)),
        memory: Number((beforeMetrics.memory * factors.memory).toFixed(2)),
        latency: Number((beforeMetrics.latency * factors.latency).toFixed(2)),
        errorRate: Number(
            (beforeMetrics.errorRate * factors.errorRate).toFixed(4)
        )
    };

    // 9. Generate expected outcome
    const expectedOutcome =
        `${action.actionType} simulation predicts ` +
        `CPU changing from ${beforeMetrics.cpu}% to ${predictedAfterMetrics.cpu}%, ` +
        `memory from ${beforeMetrics.memory}% to ${predictedAfterMetrics.memory}%, ` +
        `latency from ${beforeMetrics.latency}ms to ${predictedAfterMetrics.latency}ms, ` +
        `and error rate from ${beforeMetrics.errorRate} to ${predictedAfterMetrics.errorRate}. ` +
        `These are illustrative estimates, not guaranteed results.`;

    // 10. Save simulation results
    action.simulation.status = "COMPLETED";
    action.simulation.beforeMetrics = beforeMetrics;
    action.simulation.predictedAfterMetrics = predictedAfterMetrics;
    action.simulation.expectedOutcome = expectedOutcome;
    action.simulation.simulatedAt = new Date();

    // 11. Move action to human approval
    action.status = "AWAITING_APPROVAL";

    await action.save();

    return action;
};

export default simulateRecoveryAction;