
import mongoose from "mongoose";

import Incident from "../models/Incident.js";
import Investigation from "../models/Investigation.js";
import RecoveryAction from "../models/RecoveryAction.js";

import generateRecoveryRecommendations
    from "./recoveryRecommendationService.js";

export const createRecoveryActions = async (incidentId) => {
    if (!mongoose.Types.ObjectId.isValid(incidentId)) {
        throw new Error("Invalid incident ID");
    }

    // 1. Find incident
    const incident = await Incident.findById(incidentId);

    if (!incident) {
        throw new Error("Incident not found");
    }

    // 2. Find latest investigation for this incident
    const investigation = await Investigation.findOne({
        incidentId: incident._id
    }).sort({ createdAt: -1 });

    // 3. Generate recommendations
    const result =
        await generateRecoveryRecommendations(incident);

    if (result.recommendations.length === 0) {
        return {
            incidentId: String(incident._id),
            createdCount: 0,
            actions: [],
            message: result.message
        };
    }

    // 4. Convert recommendations into MongoDB documents
    const actionDocuments = result.recommendations.map(
        recommendation => ({
            incidentId: incident._id,

            investigationId: investigation?._id ?? null,

            actionType: recommendation.actionType,

            targetService: recommendation.targetService,

            description: recommendation.description,

            rationale: recommendation.rationale,

            riskLevel: recommendation.riskLevel,

            parameters: recommendation.parameters,

            status: "PROPOSED"
        })
    );

    // 5. Save recovery actions
    const savedActions = await RecoveryAction.insertMany(
        actionDocuments
    );

    return {
        incidentId: String(incident._id),
        createdCount: savedActions.length,
        actions: savedActions,
        message: "Recovery actions created successfully"
    };
};
