import mongoose from "mongoose";


const incidentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        service: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        severity: {
            type: String,
            required: true,
            enum: [
                "LOW",
                "MEDIUM",
                "HIGH",
                "CRITICAL"
            ]
        },

        status: {
            type: String,
            required: true,
            enum: [
                "OPEN",
                "INVESTIGATING",
                "MITIGATED",
                "RESOLVED"
            ],
            default: "OPEN"
        },

        source: {
            type: String,
            enum: [
                "ML_ANOMALY",
                "RULE"
            ],
            default: "ML_ANOMALY"
        },

        anomalyCount: {
            type: Number,
            default: 1,
            min: 1
        },

        affectedServices: {
            type: [String],
            default: []
        },

        firstDetectedAt: {
            type: Date,
            required: true
        },

        lastDetectedAt: {
            type: Date,
            required: true
        },

        resolvedAt: {
            type: Date
        },

        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        }
    },
    {
        timestamps: true
    }
);


incidentSchema.index({
    service: 1,
    status: 1,
    createdAt: -1
});

incidentSchema.index({
    severity: 1,
    status: 1,
    createdAt: -1
});

incidentSchema.index({
    status: 1,
    createdAt: -1
});


const Incident = mongoose.model(
    "Incident",
    incidentSchema
);


export default Incident;