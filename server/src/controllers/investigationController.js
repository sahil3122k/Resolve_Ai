
import mongoose from "mongoose";

import investigateIncident from "../services/investigationService.js";

import Investigation from "../models/Investigation.js";
import Incident from "../models/Incident.js";

/**
 * POST /api/investigations/:incidentId
 * Run a new AI investigation.
 */
export const runInvestigation = async (req, res, next) => {
    try {
        const { incidentId } = req.params;

        if (!mongoose.isObjectIdOrHexString(incidentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        const investigation = await investigateIncident(
            incidentId
        );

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

        next(error);
    }
};

/**
 * GET /api/investigations/:incidentId
 * Retrieve the latest saved investigation for an incident.
 */
export const getLatestInvestigation = async (
    req,
    res,
    next
) => {
    try {
        const { incidentId } = req.params;

        // Validate incident ID.
        if (!mongoose.isObjectIdOrHexString(incidentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        // Check whether the incident exists.
        const incidentExists = await Incident.exists({
            _id: incidentId
        });

        if (!incidentExists) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        // Retrieve the latest investigation.
        const investigation = await Investigation.findOne({
            incidentId
        })
            .sort({
                startedAt: -1,
                _id: -1
            })
            .select("-error -__v")
            .lean();

        return res.status(200).json({
            success: true,
            message: investigation
                ? "Investigation retrieved successfully"
                : "No investigation has been performed",
            data: investigation
        });

    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/investigations
 * Retrieve the latest 100 investigation records.
 */
export const getInvestigations = async (
    req,
    res,
    next
) => {
    try {
        const investigations = await Investigation.find()
            .sort({
                startedAt: -1,
                _id: -1
            })
            .limit(100)
            .select("-error -__v")
            .lean();

        return res.status(200).json({
            success: true,
            count: investigations.length,
            data: investigations
        });

    } catch (error) {
        next(error);
    }
};
