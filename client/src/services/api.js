import axios from "axios";

// Keep the existing Vite /api proxy. No secrets belong in client code.
const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});
const id = (value) => encodeURIComponent(value);
export const getIncidents = (config) => api.get("/incidents", config);
export const getIncidentById = (incidentId, config) =>
  api.get(`/incidents/${id(incidentId)}`, config);
export const updateIncidentStatus = (incidentId, expectedStatus, status) =>
  api.patch(`/incidents/${id(incidentId)}/status`, { expectedStatus, status });
export const getEvents = (config) => api.get("/events", config);
export const getDependencies = (config) => api.get("/dependencies", config);
export const getBlastRadius = (service, config) =>
  api.get(`/dependencies/${id(service)}/blast-radius`, config);
export const getHealth = (config) => api.get("/health", config);
export const getReadiness = (config) => api.get("/ready", config);
export const getInvestigations = (config) => api.get("/investigations", config);
export const getLatestInvestigation = (incidentId, config) =>
  api.get(`/investigations/${id(incidentId)}`, config);
export const runInvestigation = (incidentId) =>
  api.post(`/investigations/${id(incidentId)}`, null, { timeout: 180000 });
export const getRecoveryActions = (config) => api.get("/recovery-actions", config);
export const getRecoveryActionById = (actionId, config) =>
  api.get(`/recovery-actions/${id(actionId)}`, config);
export const getIncidentRecoveryActions = (incidentId, config) =>
  api.get(`/recovery-actions/incidents/${id(incidentId)}`, config);
export const generateRecoveryActions = (incidentId) =>
  api.post(`/recovery-actions/incidents/${id(incidentId)}/generate`, null, { timeout: 45000 });
export const simulateRecoveryAction = (actionId) =>
  api.post(`/recovery-actions/${id(actionId)}/simulate`, null, { timeout: 45000 });
export const approveRecoveryAction = (actionId, approvedBy, comment = "") =>
  api.post(`/recovery-actions/${id(actionId)}/approve`, { approvedBy, comment });
export const rejectRecoveryAction = (actionId, approvedBy, comment = "") =>
  api.post(`/recovery-actions/${id(actionId)}/reject`, { approvedBy, comment });
export const executeRecoveryAction = (actionId) =>
  api.post(`/recovery-actions/${id(actionId)}/execute`, null, { timeout: 45000 });
export default api;
