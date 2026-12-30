export function responseData(response) {
  if (response?.data?.success !== true || !("data" in response.data)) {
    throw new Error("Unexpected API response. Verify the backend route and proxy.");
  }
  return response.data.data;
}
export function responseList(response) {
  const data = responseData(response);
  if (!Array.isArray(data)) throw new Error("API did not return a list.");
  return data;
}
export function errorMessage(error) {
  const status = error?.response?.status;
  if (status === 429) return "Rate limit reached. Wait for the cooldown before refreshing.";
  if (status === 502 || status === 504) return "Backend or proxy unavailable. Check the Node server and Vite proxy.";
  if (status === 503) return "Service unavailable. Check backend/database readiness.";
  const message = error?.response?.data?.message;
  return typeof message === "string" ? message : error?.message || "Request failed.";
}
export function retryDelay(error, fallback = 30000) {
  const value = error?.response?.headers?.["retry-after"];
  if (value == null) return fallback;
  const seconds = Number(value);
  const ms = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(ms) ? Math.max(fallback, ms) : fallback;
}
export const validId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
export const entityId = (value) => typeof value === "string" ? value : value?._id || "";
export const numberOrNull = (value) => value == null || value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
export const metricValue = (event, key) => numberOrNull(event?.[key] ?? event?.metrics?.[key]);
export const dateTime = (value) => value && Number.isFinite(new Date(value).getTime()) ? new Date(value).toLocaleString() : "—";
export const STATUS_TRANSITIONS = Object.freeze({
  OPEN: ["INVESTIGATING"],
  INVESTIGATING: ["MITIGATED", "OPEN"],
  MITIGATED: ["RESOLVED", "INVESTIGATING"],
  RESOLVED: [],
});
export function availableActions(action) {
  const simulated = action.simulation?.status === "COMPLETED";
  const decision = action.approval?.decision;
  return {
    simulate: action.status === "PROPOSED" && action.simulation?.status === "PENDING" && !decision,
    review: action.status === "AWAITING_APPROVAL" && simulated && !decision,
    execute: action.status === "APPROVED" && simulated && decision === "APPROVED" &&
      action.execution?.mode === "SIMULATED" && !action.execution?.startedAt && !action.execution?.completedAt,
  };
}
export function healthState(health, ready) {
  if (ready?.status === "fulfilled" && ready.value?.data?.status === "ready" &&
      ready.value.data.database === "connected") return "Ready";
  const body = ready?.reason?.response?.data;
  if (body?.status === "not_ready" && body.database === "disconnected") return "Database disconnected";
  if ([health, ready].some((result) => result?.reason?.response?.status === 429)) return "Rate limited";
  if (health?.status === "fulfilled" && health.value?.data?.status === "healthy") return "API online · readiness unknown";
  return "Backend unavailable";
}
