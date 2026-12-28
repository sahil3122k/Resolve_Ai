import mongoose from "mongoose";
import RecoveryAction from "../models/RecoveryAction.js";

const executeRecoveryAction = async (actionId) => {

    // 1. Validate action ID
    if (!mongoose.Types.ObjectId.isValid(actionId)) {
        throw new Error("Invalid recovery action ID");
    }

    // 2. Record execution timestamps
    const startedAt = new Date();
    const completedAt = new Date();

    // 3. Prepare simulated execution result
    const result =
        "SIMULATED EXECUTION SUCCESSFUL. " +
        "The recovery action was recorded successfully. " +
        "No real infrastructure changes were performed.";

    // 4. Update only approved actions with completed simulations.
    // This conditional update prevents duplicate execution.
    const executedAction = await RecoveryAction.findOneAndUpdate(
        {
            _id: actionId,
            status: "APPROVED",
            "approval.decision": "APPROVED",
            "simulation.status": "COMPLETED",
            "execution.completedAt": null
        },
        {
            $set: {
                status: "EXECUTED",
                "execution.mode": "SIMULATED",
                "execution.result": result,
                "execution.startedAt": startedAt,
                "execution.completedAt": completedAt
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    // 5. Handle unsuccessful state transition
    if (!executedAction) {

        const existingAction = await RecoveryAction.findById(actionId);

        if (!existingAction) {
            throw new Error("Recovery action not found");
        }

        if (existingAction.status === "EXECUTED") {
            throw new Error("Recovery action has already been executed");
        }

        if (
            existingAction.status !== "APPROVED" ||
            existingAction.approval?.decision !== "APPROVED"
        ) {
            throw new Error("Recovery action must be approved before execution");
        }

        if (existingAction.simulation?.status !== "COMPLETED") {
            throw new Error("Recovery simulation must be completed first");
        }

        throw new Error("Recovery action cannot be executed");
    }

    return executedAction;
};

export default executeRecoveryAction;