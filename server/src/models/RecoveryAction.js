
import mongoose from "mongoose";

const recoveryActionSchema = new mongoose.Schema(
    {
        incidentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: true,
            index: true
        },

        investigationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Investigation",
            default: null
        },

        actionType: {
            type: String,
            enum: [
                "RESTART_SERVICE",
                "SCALE_SERVICE",
                "CLEAR_CACHE",
                "ROLLBACK_DEPLOYMENT"
            ],
            required: true
        },

        targetService: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        rationale: {
            type: String,
            required: true,
            trim: true
        },

        riskLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH"],
            required: true
        },

        status: {
            type: String,
            enum: [
                "PROPOSED",
                "SIMULATED",
                "AWAITING_APPROVAL",
                "APPROVED",
                "REJECTED",
                "EXECUTED",
                "FAILED"
            ],
            default: "PROPOSED",
            index: true
        },

        parameters: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        simulation: {
            status: {
                type: String,
                enum: ["PENDING", "COMPLETED", "FAILED"],
                default: "PENDING"
            },

            expectedOutcome: {
                type: String,
                default: ""
            },

            beforeMetrics: {
                type: mongoose.Schema.Types.Mixed,
                default: {}
            },

            predictedAfterMetrics: {
                type: mongoose.Schema.Types.Mixed,
                default: {}
            },

            simulatedAt: {
                type: Date,
                default: null
            }
        },

        approval: {
            decision: {
                type: String,
                enum: ["APPROVED", "REJECTED"],
                default: null
            },

            approvedBy: {
                type: String,
                default: null
            },

            comment: {
                type: String,
                default: ""
            },

            decidedAt: {
                type: Date,
                default: null
            }
        },

        execution: {
            mode: {
                type: String,
                enum: ["SIMULATED"],
                default: "SIMULATED"
            },

            result: {
                type: String,
                default: ""
            },

            startedAt: {
                type: Date,
                default: null
            },

            completedAt: {
                type: Date,
                default: null
            }
        }
    },
    {
        timestamps: true
    }
);

recoveryActionSchema.index({
    incidentId: 1,
    createdAt: -1
});

const RecoveryAction = mongoose.model(
    "RecoveryAction",
    recoveryActionSchema
);

export default RecoveryAction;
  