import { apiRequest } from "./apiClient";

export function runAgent(payload) {
  return apiRequest("/agents/run", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
