import mongoose from "mongoose";
import { processRecoveryApproval } from "../services/recoveryApprovalService.js";

const handleApproval = async (req, res, next, decision) => {
    try {
        const { actionId } = req.params;
        const { approvedBy, comment = "" } = req.body;

        if (!mongoose.Types.ObjectId.isValid(actionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid recovery action ID"
            });
        }

        const action = await processRecoveryApproval({
            actionId,
            decision,
            approvedBy,
            comment
        });

        return res.status(200).json({
            success: true,
            message: `Recovery action ${decision.toLowerCase()} successfully`,
            data: action
        });

    } catch (error) {
        if (error.message === "Recovery action not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message.startsWith("Invalid") ||
            error.message.startsWith("Decision") ||
            error.message.startsWith("Approver") ||
            error.message.startsWith("Comment") ||
            error.message.startsWith("Action cannot")
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};

export const approveRecoveryAction = async (req, res, next) => {
    await handleApproval(req, res, next, "APPROVED");
};

export const rejectRecoveryAction = async (req, res, next) => {
    await handleApproval(req, res, next, "REJECTED");
};