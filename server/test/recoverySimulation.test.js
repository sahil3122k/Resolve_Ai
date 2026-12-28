import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import simulateRecoveryAction from "../src/services/recoverySimulationService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const ACTION_ID = "6b301a9998e2b1b5a6047898";

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("\n--- Recovery Simulation Test ---");

        const result = await simulateRecoveryAction(ACTION_ID);

        console.log("\nSimulation Result:");

        console.log(JSON.stringify({
            actionId: result._id,
            actionType: result.actionType,
            targetService: result.targetService,
            status: result.status,
            simulation: result.simulation
        }, null, 2));

        console.log("\nRecovery simulation completed successfully.");

    } catch (error) {
        console.error("\nSimulation Test Failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

runTest();