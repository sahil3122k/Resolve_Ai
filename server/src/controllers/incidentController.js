import mongoose from "mongoose";
import Incident from "../models/Incident.js";

const transitions = Object.freeze({
    OPEN: ["INVESTIGATING"],
    INVESTIGATING: ["MITIGATED", "OPEN"],
    MITIGATED: ["RESOLVED", "INVESTIGATING"],
    RESOLVED: []
});
const validId = (id) => mongoose.isObjectIdOrHexString(id);
const fail = (res, status, message) => res.status(status).json({ success: false, message });

export const getIncidents = async (req, res, next) => {
    try {
        const incidents = await Incident.find().sort({ createdAt: -1 }).limit(100).lean();
        return res.status(200).json({ success: true, count: incidents.length, data: incidents });
    } catch (error) { next(error); }
};

export const getIncidentById = async (req, res, next) => {
    try {
        const { incidentId } = req.params;
        if (!validId(incidentId)) return fail(res, 400, "Invalid incident ID");
        const incident = await Incident.findById(incidentId).lean();
        if (!incident) return fail(res, 404, "Incident not found");
        return res.status(200).json({ success: true, data: incident });
    } catch (error) { next(error); }
};

// Compare-and-set: stale status updates must fail instead of overwriting another
// operator's decision. This local demo endpoint is not a substitute for RBAC.
export const updateIncidentStatus = async (req, res, next) => {
    try {
        const { incidentId } = req.params;
        const { expectedStatus, status } = req.body || {};
        if (!validId(incidentId)) return fail(res, 400, "Invalid incident ID");
        if (typeof expectedStatus !== "string" || typeof status !== "string" ||
            !Object.hasOwn(transitions, expectedStatus) || !transitions[expectedStatus].includes(status)) {
            return fail(res, 400, "Invalid incident status transition");
        }
        const update = status === "RESOLVED"
            ? { $set: { status, resolvedAt: new Date() } }
            : { $set: { status }, $unset: { resolvedAt: "" } };
        const incident = await Incident.findOneAndUpdate(
            { _id: incidentId, status: expectedStatus },
            update,
            { returnDocument: "after", runValidators: true }
        ).lean();
        if (!incident) {
            if (!await Incident.exists({ _id: incidentId })) return fail(res, 404, "Incident not found");
            return fail(res, 409, "Incident status changed. Refresh and review before updating.");
        }
        return res.status(200).json({ success: true, message: "Incident status updated", data: incident });
    } catch (error) { next(error); }
};
