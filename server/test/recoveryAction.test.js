
import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    createRecoveryActions
} from "../src/services/recoveryActionService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

const runTest = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI not found");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("\n--- Recovery Action Persistence Test ---");

        const incidentId = "6b088442c40c457aadad20cc";

        const result = await createRecoveryActions(incidentId);

        console.log(
            JSON.stringify(result, null, 2)
        );

        console.log("\nRecovery actions saved successfully.");

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

runTest();
