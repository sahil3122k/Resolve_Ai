import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createRecoveryActions } from "../src/services/recoveryActionService.js";
import simulateRecoveryAction from "../src/services/recoverySimulationService.js";
import { processRecoveryApproval } from "../src/services/recoveryApprovalService.js";
import executeRecoveryAction from "../src/services/recoveryExecutionService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const INCIDENT_ID = "6b088442c40c457aadad20cc";

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("\n--- Recovery Rejection and Safety Test ---");

        // 1. Create a separate recovery action
        const created = await createRecoveryActions(INCIDENT_ID);

        if (!created.actions?.length) {
            throw new Error("No recovery action was created");
        }

        const actionId = String(created.actions[0]._id);

        console.log("Created action:", actionId);

        // 2. Simulate the action
        await simulateRecoveryAction(actionId);

        console.log("Simulation completed");

        // 3. Reject the action
        const rejected = await processRecoveryApproval({
            actionId,
            decision: "REJECTED",
            approvedBy: "admin",
            comment: "Rejected during safety verification"
        });

        console.log("Rejection status:", rejected.status);

        // 4. Verify execution is blocked
        try {
            await executeRecoveryAction(actionId);

            throw new Error(
                "Safety failure: rejected action was executed"
            );

        } catch (error) {
            if (
                error.message ===
                "Recovery action must be approved before execution"
            ) {
                console.log(
                    "Safety check passed: rejected action cannot execute"
                );
            } else {
                throw error;
            }
        }

        console.log("\nAll rejection and safety tests passed.");

    } catch (error) {
        console.error("\nTest failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

runTest();