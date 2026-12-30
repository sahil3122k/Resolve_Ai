
import mongoose from "mongoose";

import RecoveryAction from "../models/RecoveryAction.js";
import Incident from "../models/Incident.js";

import {
    createRecoveryActions
} from "../services/recoveryActionService.js";

import simulateRecoveryAction
    from "../services/recoverySimulationService.js";

import executeRecoveryAction
    from "../services/recoveryExecutionService.js";


// Common error handler for recovery operations.

const handleRecoveryError = (error, res, next) => {

    const message = error.message || "";

    if (
        message === "Recovery action not found" ||
        message === "Incident not found"
    ) {
        return res.status(404).json({
            success: false,
            message
        });
    }

    if (
        message.startsWith("Invalid")
    ) {
        return res.status(400).json({
            success: false,
            message
        });
    }

    if (
        message.startsWith("Cannot simulate") ||
        message.startsWith("Recovery action has already") ||
        message.startsWith("Recovery action must be approved") ||
        message.startsWith("Recovery simulation must be completed") ||
        message.startsWith("Recovery action cannot")
    ) {
        return res.status(409).json({
            success: false,
            message
        });
    }

    if (
        message.startsWith("No metric evidence") ||
        message.startsWith("Incomplete metric data") ||
        message.startsWith("Unsupported recovery action")
    ) {
        return res.status(422).json({
            success: false,
            message
        });
    }

    next(error);
};


// GET /api/recovery-actions

export const getRecoveryActions = async (
    req,
    res,
    next
) => {

    try {

        const actions = await RecoveryAction.find()
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            success: true,
            count: actions.length,
            data: actions
        });

    } catch (error) {

        next(error);

    }

};


// GET /api/recovery-actions/:actionId

export const getRecoveryActionById = async (
    req,
    res,
    next
) => {

    try {

        const { actionId } = req.params;

        if (
            !mongoose.isObjectIdOrHexString(actionId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid recovery action ID"
            });
        }

        const action =
            await RecoveryAction.findById(actionId).lean();

        if (!action) {
            return res.status(404).json({
                success: false,
                message: "Recovery action not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: action
        });

    } catch (error) {

        next(error);

    }

};


// GET /api/recovery-actions/incidents/:incidentId

export const getIncidentRecoveryActions = async (
    req,
    res,
    next
) => {

    try {

        const { incidentId } = req.params;

        if (
            !mongoose.isObjectIdOrHexString(incidentId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        const incidentExists = await Incident.exists({
            _id: incidentId
        });

        if (!incidentExists) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        const actions = await RecoveryAction.find({
            incidentId
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            success: true,
            count: actions.length,
            data: actions
        });

    } catch (error) {

        next(error);

    }

};


// POST /api/recovery-actions/incidents/:incidentId/generate

export const generateIncidentRecoveryActions = async (
    req,
    res,
    next
) => {

    try {

        const { incidentId } = req.params;

        if (
            !mongoose.isObjectIdOrHexString(incidentId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid incident ID"
            });
        }

        const incident =
            await Incident.findById(incidentId).lean();

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        if (incident.status === "RESOLVED") {
            return res.status(409).json({
                success: false,
                message:
                    "Cannot generate recovery actions for a resolved incident"
            });
        }

        // Prevent ordinary repeated generation while
        // unfinished recovery actions already exist.

        const existingActions = await RecoveryAction.find({
            incidentId,

            status: {
                $in: [
                    "PROPOSED",
                    "SIMULATED",
                    "AWAITING_APPROVAL",
                    "APPROVED"
                ]
            }
        })
            .sort({ createdAt: -1 })
            .lean();

        if (existingActions.length > 0) {

            return res.status(200).json({
                success: true,

                message:
                    "Unfinished recovery actions already exist",

                data: {
                    incidentId,
                    createdCount: 0,
                    reusedExisting: true,
                    actions: existingActions
                }
            });

        }

        const result =
            await createRecoveryActions(incidentId);

        return res
            .status(result.createdCount > 0 ? 201 : 200)
            .json({
                success: true,
                message: result.message,
                data: {
                    ...result,
                    reusedExisting: false
                }
            });

    } catch (error) {

        return handleRecoveryError(
            error,
            res,
            next
        );

    }

};


// POST /api/recovery-actions/:actionId/simulate

export const simulateAction = async (
    req,
    res,
    next
) => {

    try {

        const { actionId } = req.params;

        if (
            !mongoose.isObjectIdOrHexString(actionId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid recovery action ID"
            });
        }

        const action =
            await simulateRecoveryAction(actionId);

        return res.status(200).json({
            success: true,
            message: "Recovery simulation completed",
            data: action
        });

    } catch (error) {

        return handleRecoveryError(
            error,
            res,
            next
        );

    }

};


// POST /api/recovery-actions/:actionId/execute

export const executeAction = async (
    req,
    res,
    next
) => {

    try {

        const { actionId } = req.params;

        if (
            !mongoose.isObjectIdOrHexString(actionId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid recovery action ID"
            });
        }

        const action =
            await executeRecoveryAction(actionId);

        return res.status(200).json({
            success: true,

            message:
                "Simulated recovery execution completed",

            data: action
        });

    } catch (error) {

        return handleRecoveryError(
            error,
            res,
            next
        );

    }

};
