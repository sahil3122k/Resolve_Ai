import mongoose from "mongoose";

const investigationSchema = new mongoose.Schema(
    {
        incidentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Incident",
            required: true,
            index: true
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "RUNNING",
                "COMPLETED",
                "FAILED"
            ],
            default: "PENDING"
        },

        provider: {
            type: String,
            default: null
        },

        model: {
            type: String,
            default: null
        },

        summary: {
            type: String,
            default: ""
        },

        rootCause: {
            service: {
                type: String,
                default: null
            },

            hypothesis: {
                type: String,
                default: ""
            },

            confidence: {
                type: Number,
                min: 0,
                max: 1,
                default: 0
            }
        },

        evidence: [
            {
                source: {
                    type: String,
                    enum: ["EVENT", "INCIDENT"],
                    required: true
                },

                eventId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Event",
                    default: null
                },

                description: {
                    type: String,
                    required: true
                },

                observedAt: {
                    type: Date,
                    default: null
                }
            }
        ],

        recommendations: [{
            type: String,
            trim: true
        }],

        startedAt: {
            type: Date,
            default: null
        },

        completedAt: {
            type: Date,
            default: null
        },

        error: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

investigationSchema.index({
    incidentId: 1,
    createdAt: -1
});

const Investigation = mongoose.model(
    "Investigation",
    investigationSchema
);

export default Investigation;

