
import mongoose from "mongoose";
import Incident from "../models/Incident.js";

/**
 * GET /api/incidents
 * Fetch the latest 100 incidents.
 */
const getIncidents = async (req, res, next) => {
    try {
        const incidents = await Incident.find()
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            success: true,
            count: incidents.length,
            data: incidents
        });

    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/incidents/:incidentId
 * Fetch a specific incident by its MongoDB ID.
 */
const getIncidentById = async (req, res, next) => {
    try {
        const { incidentId } = req.params;

        // Validate MongoDB ObjectId.
        if (!mongoose.isObjectIdOrHexString(incidentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        // Retrieve the incident.
        const incident = await Incident.findById(
            incidentId
        ).lean();

        // Handle missing incident.
        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        // Return the incident.
        return res.status(200).json({
            success: true,
            data: incident
        });

    } catch (error) {
        next(error);
    }
};

export {
    getIncidents,
    getIncidentById
};
