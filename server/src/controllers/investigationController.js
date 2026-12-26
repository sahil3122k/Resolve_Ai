import mongoose from "mongoose";
import investigateIncident from "../services/investigationService.js";

export const runInvestigation = async (req, res, next) => {
    try {
        const { incidentId } = req.params;

        // 1. Validate MongoDB ObjectId.
        if (!mongoose.Types.ObjectId.isValid(incidentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        // 2. Run the AI investigation.
        const investigation = await investigateIncident(incidentId);

        // 3. Return the completed investigation.
        return res.status(201).json({
            success: true,
            message: "Incident investigation completed",
            data: investigation
        });

    } catch (error) {
        if (error.message === "Incident not found") {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        // Pass unexpected errors to the central error handler.
        next(error);
    }
};