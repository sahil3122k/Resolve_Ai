import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import executeRecoveryAction from "../src/services/recoveryExecutionService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const ACTION_ID = "6b301a9998e2b1b5a6047898";

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("\n--- Recovery Execution Test ---");

        const result = await executeRecoveryAction(ACTION_ID);

        console.log("\nExecution Result:");

        console.log(JSON.stringify({
            actionId: result._id,
            actionType: result.actionType,
            targetService: result.targetService,
            status: result.status,
            execution: result.execution
        }, null, 2));

        console.log("\nSimulated recovery execution completed successfully.");

    } catch (error) {
        console.error("\nExecution Test Failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

runTest();