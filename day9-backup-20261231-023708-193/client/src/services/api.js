
import axios from "axios";

const api = axios.create({

    baseURL: "/api",

    headers: {
        "Content-Type": "application/json"
    },

    timeout: 10000

});


// ============================================
// INCIDENT APIs
// ============================================

export const getIncidents = () =>
    api.get("/incidents");


export const getIncidentById = (incidentId) =>
    api.get(
        `/incidents/${encodeURIComponent(incidentId)}`
    );


// ============================================
// EVENT APIs
// ============================================

export const getEvents = () =>
    api.get("/events");


// ============================================
// INVESTIGATION APIs
// ============================================

export const getInvestigations = () =>
    api.get("/investigations");


export const getLatestInvestigation = (incidentId) =>
    api.get(
        `/investigations/${encodeURIComponent(incidentId)}`
    );


export const runInvestigation = (incidentId) =>
    api.post(
        `/investigations/${encodeURIComponent(incidentId)}`,
        null,
        {
            timeout: 180000
        }
    );


// ============================================
// DEPENDENCY APIs
// ============================================

export const getDependencies = () =>
    api.get("/dependencies");


export const getBlastRadius = (service) =>
    api.get(
        `/dependencies/${encodeURIComponent(service)}/blast-radius`
    );


// ============================================
// RECOVERY APIs
// ============================================

export const getRecoveryActions = () =>
    api.get("/recovery-actions");


export const getRecoveryActionById = (actionId) =>
    api.get(
        `/recovery-actions/${encodeURIComponent(actionId)}`
    );


export const getIncidentRecoveryActions = (incidentId) =>
    api.get(
        `/recovery-actions/incidents/${encodeURIComponent(incidentId)}`
    );


export const generateRecoveryActions = (incidentId) =>
    api.post(
        `/recovery-actions/incidents/${encodeURIComponent(incidentId)}/generate`
    );


export const simulateRecoveryAction = (actionId) =>
    api.post(
        `/recovery-actions/${encodeURIComponent(actionId)}/simulate`
    );


export const approveRecoveryAction = (
    actionId,
    approvedBy,
    comment = ""
) =>
    api.post(
        `/recovery-actions/${encodeURIComponent(actionId)}/approve`,
        {
            approvedBy,
            comment
        }
    );


export const rejectRecoveryAction = (
    actionId,
    approvedBy,
    comment = ""
) =>
    api.post(
        `/recovery-actions/${encodeURIComponent(actionId)}/reject`,
        {
            approvedBy,
            comment
        }
    );


export const executeRecoveryAction = (actionId) =>
    api.post(
        `/recovery-actions/${encodeURIComponent(actionId)}/execute`
    );


// ============================================
// SYSTEM HEALTH APIs
// ============================================

export const getHealth = () =>
    api.get("/health");


export const getReadiness = () =>
    api.get("/ready");


export default api;
