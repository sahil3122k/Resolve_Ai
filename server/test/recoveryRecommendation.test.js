
import mongoose from "mongoose";


import Incident from "../src/models/Incident.js";

import generateRecoveryRecommendations
    from "../src/services/recoveryRecommendationService.js";

import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});
const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("\n--- Day 8 Recovery Recommendation Test ---");

        // Find the existing payment-service incident.
        const incident = await Incident.findOne({
            service: "payment-service"
        }).sort({ lastDetectedAt: -1 });

        if (!incident) {
            throw new Error("Payment-service incident not found");
        }

        console.log("\nIncident:", incident.title);
        console.log("Service:", incident.service);

        const result =
            await generateRecoveryRecommendations(incident);

        console.log(
            "\nRecovery Recommendations:"
        );

        console.log(
            JSON.stringify(result, null, 2)
        );

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

runTest();
