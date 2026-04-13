import { apiRequest } from "./apiClient";

export function listWorkflows() {
  return apiRequest("/workflows", { method: "GET" });
}

export function createWorkflow(payload) {
  return apiRequest("/workflows", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
