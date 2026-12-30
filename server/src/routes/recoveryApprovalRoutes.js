import express from "express";

import {
    getRecoveryActions,
    getRecoveryActionById,
    getIncidentRecoveryActions,
    generateIncidentRecoveryActions,
    simulateAction,
    executeAction
} from "../controllers/recoveryActionController.js";

import {
    approveRecoveryAction,
    rejectRecoveryAction
} from "../controllers/recoveryApprovalController.js";

const router = express.Router();

router.get("/", getRecoveryActions);

router.get(
    "/incidents/:incidentId",
    getIncidentRecoveryActions
);

router.post(
    "/incidents/:incidentId/generate",
    generateIncidentRecoveryActions
);

router.get("/:actionId", getRecoveryActionById);

router.post("/:actionId/simulate", simulateAction);

router.post("/:actionId/approve", approveRecoveryAction);

router.post("/:actionId/reject", rejectRecoveryAction);

router.post("/:actionId/execute", executeAction);

export default router;