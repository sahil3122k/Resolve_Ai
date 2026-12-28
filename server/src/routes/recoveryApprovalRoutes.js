import express from "express";

import {
    approveRecoveryAction,
    rejectRecoveryAction
} from "../controllers/recoveryApprovalController.js";

const router = express.Router();

router.post("/:actionId/approve", approveRecoveryAction);
router.post("/:actionId/reject", rejectRecoveryAction);

export default router;