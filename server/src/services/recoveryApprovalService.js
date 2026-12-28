import mongoose from "mongoose";
import RecoveryAction from "../models/RecoveryAction.js";

export const processRecoveryApproval = async ({
    actionId,
    decision,
    approvedBy,
    comment = ""
}) => {

    // 1. Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(actionId)) {
        throw new Error("Invalid recovery action ID");
    }

    // 2. Validate decision
    if (!["APPROVED", "REJECTED"].includes(decision)) {
        throw new Error("Decision must be APPROVED or REJECTED");
    }

    // 3. Validate approver
    if (
        typeof approvedBy !== "string" ||
        !approvedBy.trim()
    ) {
        throw new Error("Approver identity is required");
    }

    // 4. Validate comment
    if (typeof comment !== "string" || comment.length > 1000) {
        throw new Error("Comment must be a string of at most 1000 characters");
    }

    // 5. Find and update only an action awaiting approval.
    // The status condition prevents approving/rejecting it twice.
    const updatedAction = await RecoveryAction.findOneAndUpdate(
        {
            _id: actionId,
            status: "AWAITING_APPROVAL",
            "approval.decision": null
        },
        {
            $set: {
                status: decision,
                "approval.decision": decision,
                "approval.approvedBy": approvedBy.trim(),
                "approval.comment": comment.trim(),
                "approval.decidedAt": new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedAction) {
        const existingAction = await RecoveryAction.findById(actionId);

        if (!existingAction) {
            throw new Error("Recovery action not found");
        }

        throw new Error(
            `Action cannot be reviewed in its current status: ${existingAction.status}`
        );
    }

    return updatedAction;
};